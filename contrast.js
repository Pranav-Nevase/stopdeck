/* WCAG relative luminance for opaque 8-bit sRGB pixels. */
const linear = Array.from({length:256}, (_,i)=>{
  const v=i/255
  return v<=0.04045 ? v/12.92 : ((v+0.055)/1.055)**2.4
})

function weakest(data, white, opacity=0){
  const scale=1-opacity/100, bias=white ? 0 : 255*(1-scale)
  const channel=v=>linear[Math.round(v*scale+bias)]
  let ratio=Infinity, pixel=0
  for(let i=0;i<data.length;i+=4){
    const y=.2126*channel(data[i])+.7152*channel(data[i+1])+.0722*channel(data[i+2])
    const r=white ? 1.05/(y+.05) : (y+.05)/.05
    if(r<ratio){ ratio=r; pixel=i/4 }
  }
  return {ratio,pixel}
}

// With black or white type the opposite overlay only improves contrast.
function recommend(data,white,target){
  const before=weakest(data,white)
  let low=0,high=before.ratio>=target ? 0 : 100
  while(low<high){
    const mid=Math.floor((low+high)/2)
    if(weakest(data,white,mid).ratio>=target)high=mid
    else low=mid+1
  }
  return {before, opacity:low, after:weakest(data,white,low)}
}

function drawBackground(ctx,colors,angle,photo,strength){
  const {width:w,height:h}=ctx.canvas
  ctx.fillStyle='#fff'
  ctx.fillRect(0,0,w,h)
  if(photo){
    const scale=Math.max(w/photo.width,h/photo.height)
    const pw=photo.width*scale,ph=photo.height*scale
    ctx.drawImage(photo,(w-pw)/2,(h-ph)/2,pw,ph)
  }
  const a=angle*Math.PI/180, x=Math.sin(a), y=-Math.cos(a)
  const d=(Math.abs(w*x)+Math.abs(h*y))/2
  const g=ctx.createLinearGradient(w/2-x*d,h/2-y*d,w/2+x*d,h/2+y*d)
  colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c))
  ctx.globalAlpha=photo ? strength/100 : 1
  ctx.fillStyle=g
  ctx.fillRect(0,0,w,h)
  ctx.globalAlpha=1
}
if(typeof module!=='undefined')module.exports={weakest,recommend,drawBackground}
