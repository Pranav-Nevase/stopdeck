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
