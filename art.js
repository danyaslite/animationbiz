/* Coordinates in CSS pixels. Artwork and scroll use a common 0…3 timeline. */
const clamp=x=>Math.min(1,Math.max(0,x))
const smooth=(a,b,x)=>{let k=clamp((x-a)/(b-a));return k*k*(3-2*k)}
const mix=(a,b,t)=>a+(b-a)*t
const {sin,cos,PI}=Math
function random(i){let n=sin(i*478.88+72.013)*14733.37;return n-Math.floor(n)}
const glyphs={
 Р(x,w,h){const y=h*.67
  x.moveTo(0,h);x.lineTo(0,.017*h);x.lineTo(w*.58,h*.017)
  x.bezierCurveTo(w*1.14,.017*h,w*1.14,y,w*.58,y)
  x.lineTo(w*.32,y);x.lineTo(w*.32,h);x.closePath()
  x.moveTo(w*.32,.245*h);x.lineTo(w*.54,.245*h);x.bezierCurveTo(w*.735,.245*h,w*.735,h*.449,w*.54,h*.449);x.lineTo(w*.32,h*.449);x.closePath()
 },
 О(x,w,h){for(const r of [1,.455]){x.moveTo(w*.5*(1+r),h*.506);x.ellipse(w/2,h*.506,r*w/2,r*h*.506,0,0,2*PI,false)}},
 Т(x,w,h){x.rect(0,.017*h,w,h*.255);x.rect(.35*w,.272*h,.3*w,.728*h)}
}
function word(ctx,x,y,w,h){
 ctx.save();ctx.translate(x,y);ctx.fillStyle='#13161d'
 let widths=[.194,.212,.193,.212,.194]
 for(let [i,c] of Array.from('РОТОР').entries()){
  ctx.beginPath();glyphs[c](ctx,w*widths[i],h);ctx.fill('evenodd')
  ctx.translate(w*(widths[i]+[.007,.005,.005,.011,0][i]),0)
 }
 ctx.restore()
}
function shadow(ctx,x,y,w,h,opacity=.17){
 ctx.save();ctx.translate(x,y);ctx.scale(w,h)
 const g=ctx.createRadialGradient(0,0,0,0,0,1)
 g.addColorStop(0,'rgba(17,13,12,'+opacity+')');g.addColorStop(1,'rgba(20,16,15,0)')
 ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()
}
// Keep the timing chain's pitch constant along a moving path.
function chain(ctx,atlas,w,h,t,p,sm){
 if(!atlas.links)return
 const pitch=Math.min(46,Math.max(sm?20:21,w/42))
 const a=smooth(.06,.95,p),b=smooth(1.22,2.12,p)
 let travel=t*.87+p*12
 const start=-pitch*3
 let line=x=>{
  let u=x/w
  let base=sm?.69+.067*cos(2*PI*(u+.08))-.057*u:.66+.133*cos(2*PI*(u+.121)*1.12)-.182*(u-.45)
  let next=(sm?.55:.5)+.23*cos(PI*u)-.094*sin(PI*u*2)
  return h*(mix(base,next,a)-b*(.77+.25*u)+.012*sin(6.28*u+t*.72))
 }
 // Measure arc length from a fixed point. The repeating links then cross the
 // viewport edges at a constant speed even when the curve changes slope.
 let x=start,y=line(start),distance=0,next=(travel%2)*pitch,previous=null,i=0
 while(x<w+pitch*3){
  const xx=x+pitch*.32, yy=line(xx)
  const length=Math.hypot(xx-x,yy-y)
  while(next<=distance+length){
   const amount=(next-distance)/length
   const point=[mix(x,xx,amount),mix(y,yy,amount)]
   if(previous){
    const dx=point[0]-previous[0],dy=point[1]-previous[1],side=pitch*1.79
    ctx.save()
    ctx.translate(previous[0]+dx/2,previous[1]+dy/2)
    ctx.rotate(Math.atan2(dy,dx))
    ctx.drawImage(atlas.links,i%2*200,0,200,200,-side/2,-side/2,side,side)
    ctx.restore()
   }
   previous=point;i++;next+=pitch
  }
  x=xx;y=yy;distance+=length
 }
}
// A pitched radial fan seen slightly off-axis. The vanes peel apart along their normals.
const vanes=Array.from({length:32},(_,i)=>({
 angle:2*PI*i/32,thrust:.69+random(i+8)*1.56,offset:random(i+21),twist:random(i+16)-.4
}))
function turbine(ctx,x,y,d,t,p,enter,mx,my){
 let spin=t*.106+p*1.21-(1-enter)*1.3
 let open=smooth(.035,.87,p)
 let angle=-.18+.04*sin(.7*t)+mx*.089
 let skew=Math.sin(angle),tilt=.18+my*.075
 let blades=[]
 for(let b of vanes){
  let a=b.angle+spin, sn=sin(a),cs=cos(a)
  let twist=.648+.226*sin(t*.77+b.angle*2)+b.twist*open*5
  let dist=.377+(.114*(1-enter)+open)*b.thrust
  let depth=.06*sin(a*2+t*.32)+b.twist*open
  let size=1-smooth(.26+b.offset*.29,.91,p)
  if(size<.015)continue
  let center=dist*cs*skew+tilt*dist*sn+depth
  function corner(j,k,l){
   let radius=j*.125*size
   let shift=k*(.035+j*.011)*size, z=l*.023*size
   let dy=cos(twist)*shift+sin(twist)*z+.20*radius
   let dz=cos(twist)*z-sin(twist)*shift+depth
   let xx=(radius+dist)*cs-dy*sn,yy=(radius+dist)*sn+dy*cs
   let per=d*(1+.36*(xx*skew+yy*tilt+dz))
   return [x+(xx*cos(angle)-skew*dz)*per,y+(yy*cos(tilt)-tilt*dz)*per]
  }
  let v=[]
  for(let z of [1,-1])for(let [j,k]of [[-1,-1],[1,-1],[1,1],[-1,1]])v.push(corner(j,k,z))
  blades.push({z:center,v,shine:.5+.5*cos(a-3.9+twist*.82),size})
 }
 blades.sort((a,b)=>a.z-b.z)
 ctx.save()
 ctx.lineJoin='round'
 ctx.lineWidth=Math.max(.5,d*.0022)
 for(let {v,shine,size}of blades){
  ctx.globalAlpha=Math.min(1,size*1.8)
  function face(ids,color,edge){
   ctx.beginPath()
   for(let i of ids)ctx.lineTo(...v[i])
   ctx.closePath()
   ctx.fillStyle=color
   ctx.fill()
   ctx.strokeStyle=edge||color
   ctx.stroke()
  }
  face([4,5,6,7],'#09277e')
  face([0,1,5,4],'#072bb0')
  face([2,3,7,6],'#001f91')
  face([0,3,7,4],'#123bc0')
  face([1,2,6,5],'#0c37da','#2048f9')
  let g=ctx.createLinearGradient(...v[0],...v[2])
  g.addColorStop(0,'#062acc')
  g.addColorStop(.42,'#1446ff')
  g.addColorStop(1,'rgb('+Math.round(24+shine*48)+','+Math.round(77+shine*57)+',255)')
  face([0,1,2,3],g,'rgba(141,185,255,.58)')
 }
 ctx.restore()
}
const fasteners=[
 ['nut0',-.6,-.304,.106],['bolt0',.586,-.419,.136],['washer0',.591,.174,.129],
 ['bolt1',-.563,.26,.138],['nut1',.525,.509,.088],['washer1',-.351,-.509,.077]
]
function flakes(ctx,A,x,y,d,t,p,enter,sm,mx,my){
 for(let [i,[name,dx,dy,w]]of fasteners.entries()){
  let a=t*.71+i*3.7, k=1+smooth(.048,.79,p)*(.61+random(i))
  let s=d*w*(1-smooth(.1+random(i)*.38,.86,p))*enter
  if(s<1||!A[name])continue
  let u=x+(dx*k+.018*cos(a)+mx*w*.5)*d,v=y+(dy*k+.026*sin(a)+my*w*.5)*d
  ctx.save()
  ctx.translate(u,v);ctx.rotate(sin(a)*.32+p*(i%2?2:-2))
  ctx.drawImage(A[name],-s/2,-s/2,s,s);ctx.restore()
 }
}
function drawArt(ctx,A,w,h,t,p,enter=1,mx=0,my=0,still=false){
 ctx.clearRect(0,0,w,h)
 let sm=(w<=760&&h>=w*.98)||h>=w*1.15
 let rise=smooth(0,.61,p),blow=smooth(1.77,2.61,p)
 let diameter=sm?Math.min(w*.712,h*.385):Math.min(w*.309,h*.49)
 let x=w*.5+mx*diameter*.027
 let y=h*(sm?.57:.437)+sin(t*1.28)*h*.007+my*diameter*.021
 if(p<.7){
  let hh=sm?Math.min(w*.261,h*.154):Math.min(h*.299,w*.232)
  ctx.save();ctx.globalAlpha=1-smooth(.125,.54,p)
  word(ctx,w*.024,h*(sm?.919:.976)-hh+(rise+(1-enter)*.24)*h*.47,w*.924,hh)
  ctx.restore()
 }
 if(p<1)turbine(ctx,x,y,diameter,t,p,enter,mx,my,sm)
 if(p<2.16)chain(ctx,A,w,h,t,p,sm)
 if(p<1.1)flakes(ctx,A,x,y,diameter,t,p,enter,sm,mx,my)
 let base=sm?Math.min(w*1.05,h*.536):Math.min(w*.478,h*.701)
 let side=mix(base,Math.min(w*(sm?1.04:.573),h*(sm?.556:.841)),rise)
 let cy=mix(y,h*(sm?.463:.552),rise)
 x+=sin(t*.8)*diameter*.008
 let num=191*smooth(.02,1.96,p)
 let img=A.hero
 const settle=smooth(2.32,2.87,p)
 const k=Math.min(w*(sm?1.09:mix(.68,.56,settle)),h*(sm?.726:.92))
 const ex=w*(sm?.5:.5+.181*settle)
 const ey=h*(sm?.39:.51)
 const partsReady=A.parts.filter(Boolean).length===5
 if(img&&(p<2.33||(!partsReady&&!A.running))){
  const fit=smooth(1.84,2.32,p)
  ctx.save()
  ctx.translate(mix(x,ex-k*.089,fit),mix(cy,ey+k*.053,fit))
  ctx.rotate(.037*sin(t*.88)+.039*mx+(1-enter)*.32+fit*.08)
  let s=mix(side,k*.46,fit)*(.92+.08*enter)
  ctx.globalAlpha=partsReady||A.running?1-smooth(2.078,2.32,p):1
  shadow(ctx,0,s*.457,s*.19,s*.019,rise*.12)
  if(num<.7||!A.spin.some(Boolean)){
   ctx.drawImage(img,-s/2,-s/2,s,s)
  }else{
   const n=Math.floor(num)
   const draw=(v,index)=>ctx.drawImage(v,index%4*592,Math.floor(index/4)*704,592,704,-s*296/704,-s/2,s*592/704,s)
   let current=Math.floor(n/16)
   if(A.spin[current]){
    draw(A.spin[current],n%16)
    const next=A.spin[Math.floor((n+1)/16)]
    if(next&&(num-n)>.035){
     ctx.globalAlpha*=num-n
     draw(next,(n+1)%16)
    }
   }else{
    let closest=0
    A.spin.forEach((v,i)=>{if(v&&(!A.spin[closest]||Math.abs(i-current)<Math.abs(closest-current)))closest=i})
    draw(A.spin[closest],closest<current?15:0)
   }
  }
  ctx.restore()
 }
 if(p>1.84){
  ctx.save();ctx.translate(ex,ey)
  shadow(ctx,0,k*.32,k*.404,k*.027,.18*blow)
  if((p<2.62||!A.running)&&partsReady){
   for(let i of [4,0,1,2,3]){
    let u=smooth([1.97,2.06,1.92,2.01,1.84][i],[2.54,2.32,2.44,2.59,2.49][i],p)
    let dx=[-.45,0,.12,.48,.18][i]*(1-u)
    let dy=[-.2,.01,-.56,-.28,.6][i]*(1-u)
    ctx.save();ctx.translate(dx*k,dy*k);ctx.rotate((1-u)*[.5,0,.36,-.4,-.25][i])
    ctx.globalAlpha=smooth(0,.91,u)
    ctx.drawImage(A.parts[i],-k/2,-k*.35,k,k*.7)
    ctx.restore()
   }
  }else{
   const frame=still?0:Math.floor(A.turn)%60
   const sheet=A.engine[Math.floor(frame/12)]
   if(sheet){
    ctx.globalAlpha=smooth(2.04,2.31,p)
    ctx.drawImage(sheet,frame%3*728,Math.floor(frame%12/3)*511,728,511,-400*k/960,-272*k/960,832*k/960,584*k/960)
   }
  }
  ctx.restore()
 }
}
