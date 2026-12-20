const test = require('node:test')
const assert = require('node:assert/strict')
const { palettes, encodeGradient } = require('./gradients')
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
