const test = require('node:test')
const assert = require('node:assert/strict')
const { palettes, encodeGradient, presetFocusIndex } = require('./gradients')
test('preset focus stops at each end and leaves activation to the button', () => {
  const last = palettes.length - 1
  assert.equal(presetFocusIndex(0, 'ArrowLeft'), 0)
  assert.equal(presetFocusIndex(0, 'ArrowRight'), 1)
  assert.equal(presetFocusIndex(last, 'ArrowLeft'), last - 1)
  assert.equal(presetFocusIndex(last, 'ArrowRight'), last)
  assert.equal(presetFocusIndex(last, 'Home'), 0)
  assert.equal(presetFocusIndex(0, 'End'), last)
  for (const key of ['Enter', ' ', 'Tab', 'ArrowDown']) assert.equal(presetFocusIndex(1, key), null)
})
test('unique names', () => assert.equal(new Set(palettes.map(p=>p[0].toLowerCase())).size,palettes.length))
for (const [name,angle,colors] of palettes) test(name,()=>{
  assert.match(name,/^[a-z0-9 ]+$/i)
  assert.ok(Number.isInteger(angle) && angle>=0 && angle<360)
  assert.ok(colors.length>=2 && colors.length<=5)
  for(const c of colors) assert.match(c,/^#[0-9a-f]{6}$/i)
  assert.deepEqual(JSON.parse(encodeGradient(colors,angle,'JSON')),{angle,colors})
  assert.equal(encodeGradient(colors,angle,'CSS'),'.gradient { background: linear-gradient('+angle+'deg, '+colors.join(', ')+'); }')
  const svg=encodeGradient(colors,angle,'SVG')
  assert.deepEqual([...svg.matchAll(/stop-color="([^"]+)"/g)].map(m=>m[1]),colors)
})
for(const [angle,coords] of [[0,[.5,1,.5,0]],[90,[0,.5,1,.5]],[135,[0,0,1,1]],[270,[1,.5,0,.5]]]){
  test('SVG direction '+angle,()=>{
    const svg=encodeGradient(['#000000','#ffffff'],angle,'SVG')
    assert.deepEqual([...svg.matchAll(/[xy][12]="([^"]+)"/g)].map(m=>Number(m[1])),coords)
  })
}

// Issue #10: SVG stops stay evenly spaced for two to five colors.
const spacingSets = {
  2: ['#071b33', '#ffc58e'],
  3: ['#18144f', '#166ada', '#83f9e3'],
  4: ['#36196a', '#c04185', '#ff7354', '#ffdf87'],
  5: ['#100c25', '#552da1', '#ff70ec', '#83f9e3', '#fff6b0']
}
for (const [count, colors] of Object.entries(spacingSets)) {
  test('SVG stops evenly spaced for ' + count + ' colors', () => {
    const n = Number(count)
    assert.equal(colors.length, n)
    assert.equal(new Set(colors).size, n)
    const svg = encodeGradient(colors, 125, 'SVG')
    const offsets = [...svg.matchAll(/<stop offset="([^"]+)"/g)].map(m => Number(m[1]))
    assert.equal(offsets.length, n)
    assert.equal(offsets[0], 0)
    assert.equal(offsets[n - 1], 1)
    offsets.forEach((o, i) => assert.ok(Math.abs(o - i / (n - 1)) < 1e-9, 'stop ' + i + ' at ' + o))
  })
}

// Issue #24: CSS custom properties export.
const { tokens } = require('./gradients')
test('Tokens export for two colors', () => {
  assert.equal(encodeGradient(['#071b33', '#ffc58e'], 115, 'Tokens'), [
    ':root {',
    '  --stopdeck-angle: 115deg;',
    '  --stopdeck-color-1: #071b33;',
    '  --stopdeck-color-2: #ffc58e;',
    '}'
  ].join('\n'))
})
test('Tokens export for five colors in stop order', () => {
  const colors = ['#100c25', '#552da1', '#ff70ec', '#83f9e3', '#fff6b0']
  const out = tokens(colors, 210)
  assert.deepEqual([...out.matchAll(/--stopdeck-color-(\d): (#[0-9a-f]{6});/g)].map(m => m[2]), colors)
  assert.match(out, /--stopdeck-angle: 210deg;/)
  assert.equal(encodeGradient(colors, 210, 'Tokens'), out)
})
test('Tokens export follows reversed stop order', () => {
  const colors = ['#18144f', '#166ada', '#83f9e3']
  const reversed = [...colors].reverse()
  const out = encodeGradient(reversed, 45, 'Tokens')
  assert.deepEqual([...out.matchAll(/--stopdeck-color-\d: (#[0-9a-f]{6});/g)].map(m => m[1]), reversed)
  assert.notEqual(out, encodeGradient(colors, 45, 'Tokens'))
})
test('existing formats are unchanged by the Tokens export', () => {
  const colors = ['#18144f', '#166ada', '#83f9e3']
  assert.equal(encodeGradient(colors, 45, 'CSS'), '.gradient { background: linear-gradient(45deg, #18144f, #166ada, #83f9e3); }')
  assert.deepEqual(JSON.parse(encodeGradient(colors, 45, 'JSON')), { angle: 45, colors })
  assert.match(encodeGradient(colors, 45, 'SVG'), /^<svg /)
})
