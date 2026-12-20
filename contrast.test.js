const {test}=require('node:test')
const assert=require('node:assert/strict')
const {weakest,recommend,drawBackground}=require('./contrast')
const {palettes}=require('./gradients')
const pixels=(...levels)=>levels.flatMap(n=>[n,n,n,255])
test('maximum and minimum contrast',()=>{
  assert.equal(weakest(pixels(0),true).ratio,21)
  assert.equal(weakest(pixels(255),true).ratio,1)
  assert.equal(weakest(pixels(0),false).ratio,1)
})
test('interior extremes count',()=>{
  assert.equal(weakest(pixels(0,255,0),true).pixel,1)
  assert.equal(weakest(pixels(255,0,255),false).pixel,1)
})
test('do not round up failing ratios',()=>{
  assert.ok(weakest(pixels(119),true).ratio<4.5)
  assert.ok(weakest(pixels(118),true).ratio>=4.5)
})
for(const white of [true,false]) for(const target of [3,4.5,7]){
  test('minimum whole percent for '+(white?'white':'black')+' at '+target,()=>{
    for(const [,,colors] of palettes){
      const data=colors.flatMap(c=>[...c.slice(1).match(/../g).map(s=>parseInt(s,16)),255])
      const {opacity,after}=recommend(data,white,target)
      assert.ok(after.ratio>=target)
      if(opacity)assert.ok(weakest(data,white,opacity-1).ratio<target)
    }
  })
}

// Issue #15: contrast math on opaque saturated primaries, with luminance derived independently.
const lin = v => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4 }
const lum = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
const rgb = (...px) => px.flatMap(([r, g, b]) => [r, g, b, 255])
const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) < tol, a + ' vs ' + b)
const primaries = { red: [255, 0, 0], green: [0, 255, 0], blue: [0, 0, 255] }
for (const [name, [r, g, b]] of Object.entries(primaries)) {
  test('contrast of saturated ' + name, () => {
    const y = lum(r, g, b)
    near(weakest(rgb([r, g, b]), true).ratio, 1.05 / (y + 0.05))
    near(weakest(rgb([r, g, b]), false).ratio, (y + 0.05) / 0.05)
  })
}
test('weakest pixel among mixed primaries', () => {
  const px = [primaries.red, primaries.green, primaries.blue]
  const whiteRatios = px.map(([r, g, b]) => 1.05 / (lum(r, g, b) + 0.05))
  const blackRatios = px.map(([r, g, b]) => (lum(r, g, b) + 0.05) / 0.05)
  const w = weakest(rgb(...px), true)
  near(w.ratio, Math.min(...whiteRatios))
  assert.equal(w.pixel, whiteRatios.indexOf(Math.min(...whiteRatios))) // green is lightest
  const k = weakest(rgb(...px), false)
  near(k.ratio, Math.min(...blackRatios))
  assert.equal(k.pixel, blackRatios.indexOf(Math.min(...blackRatios))) // blue is darkest
})

// Issue #11: the photo background covers the canvas, stays centered and keeps its aspect ratio.
function recordingContext(width,height){
  const draws=[]
  return {
    canvas:{width,height},
    draws,
    fillStyle:'',
    globalAlpha:1,
    fillRect(){},
    createLinearGradient(){return{addColorStop(){}}},
    drawImage(...args){draws.push(args)},
  }
}
function coverDraw(canvasWidth,canvasHeight,photoWidth,photoHeight){
  const ctx=recordingContext(canvasWidth,canvasHeight)
  drawBackground(ctx,['#000000','#ffffff'],0,{width:photoWidth,height:photoHeight},50)
  assert.equal(ctx.draws.length,1)
  const [photo,x,y,w,h]=ctx.draws[0]
  assert.equal(photo.width,photoWidth)
  assert.equal(photo.height,photoHeight)
  // Cover: no axis is short, and at least one is filled exactly.
  assert.ok(w>=canvasWidth&&h>=canvasHeight)
  assert.equal(Math.min(w/canvasWidth,h/canvasHeight),1)
  // Center: the drawn rectangle's midpoint is the canvas midpoint on both axes.
  assert.equal(x+w/2,canvasWidth/2)
  assert.equal(y+h/2,canvasHeight/2)
  assert.equal(w/h,photoWidth/photoHeight)
}
test('square photo covers a wide canvas',()=>{
  coverDraw(200,100,40,40)
})
test('wide photo covers a square canvas',()=>{
  coverDraw(100,100,80,40)
})

test('drawBackground centered photo crop covers canvas, centers, and preserves aspect ratio', () => {
  const cases = [
    { name: 'portrait source on wide canvas', canvas: { width: 1200, height: 600 }, photo: { width: 600, height: 1200 } },
    { name: 'landscape source on portrait canvas', canvas: { width: 600, height: 1200 }, photo: { width: 1200, height: 600 } },
  ]
  for (const { name, canvas, photo } of cases) {
    const calls = []
    const ctx = {
      canvas,
      fillStyle: '',
      globalAlpha: 1,
      fillRect() {},
      drawImage(...args) { calls.push(args) },
      createLinearGradient() { return { addColorStop() {} } },
    }
    drawBackground(ctx, ['#111111', '#eeeeee'], 135, photo, 40)
    assert.equal(calls.length, 1, name + ': drawImage called once')
    const [img, dx, dy, dw, dh] = calls[0]
    assert.equal(img, photo, name + ': passes photo')
    // Covers both axes (cover fit: drawn rect spans [0, w] x [0, h]).
    assert.ok(dx <= 0 && dx + dw >= canvas.width - 1e-9, name + ': covers x axis')
    assert.ok(dy <= 0 && dy + dh >= canvas.height - 1e-9, name + ': covers y axis')
    // Matches at least one axis tightly (no unnecessary upscaling).
    assert.ok(Math.abs(dw - canvas.width) < 1e-9 || Math.abs(dh - canvas.height) < 1e-9, name + ': tight cover fit')
    // Centered on both axes.
    near(dx + dw / 2, canvas.width / 2)
    near(dy + dh / 2, canvas.height / 2)
    // Preserves source aspect ratio.
    near(dw / dh, photo.width / photo.height)
  }
})