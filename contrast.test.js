const {test}=require('node:test')
const assert=require('node:assert/strict')
const {weakest,recommend}=require('./contrast')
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
