'use strict'
// A repeatable sky keeps every orientation and animation cycle visually stable.
function randomStream(seed){
  return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
}
function tint(ctx,x,y,r,inner,outer='rgba(0,0,0,0)'){
  const g=ctx.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,inner)
  g.addColorStop(1,outer)
  ctx.fillStyle=g
  ctx.fillRect(x-r,y-r,2*r,2*r)
}
function glint(g,x,y,r,color){
  g.save()
  g.translate(x,y)
  g.fillStyle=color
  g.beginPath()
  g.moveTo(0,-r)
  g.quadraticCurveTo(.035*r,-.055*r,r*.65,0)
  g.quadraticCurveTo(.035*r,.055*r,0,r)
  g.quadraticCurveTo(-.035*r,.055*r,-r*.65,0)
  g.quadraticCurveTo(-.035*r,-.055*r,0,-r)
  g.fill()
  g.restore()
}
function drawSky(canvas,layout){
  const {w,h,base,dpr}=layout
  const g=canvas.getContext('2d')
  canvas.width=Math.round(w*dpr)
  canvas.height=Math.round(h*dpr)
  g.scale(dpr,dpr)
  const rnd=randomStream(625)
  const s=Math.min(w,h), water=base-h*.022
  const sky=g.createLinearGradient(0,0,0,water)
  sky.addColorStop(0,'#02061c')
  sky.addColorStop(.5,'#07173a')
  sky.addColorStop(.82,'#0b2d57')
  sky.addColorStop(1,'#20558a')
  g.fillStyle=sky
  g.fillRect(0,0,w,h)
  g.globalCompositeOperation='lighter'
  tint(g,w*.23,h*.35,h*.44,'#0b24505e')
  tint(g,w*.72,h*.32,h*.5,'#20165875')
  // Overlapping translucent clouds and star grains trace the Milky Way.
  for(let i=0;i<720;i++){
    const u=rnd(),x=u*w,y=h*(.59-.54*u+(rnd()+rnd()-1)*.32)
    const radius=(.012+rnd()*.094)*s
    g.globalAlpha=.012+rnd()*.026
    tint(g,x,y,radius,rnd()>.47?'#255296':'#633976')
  }
  g.globalAlpha=1
  for(let i=0;i<Math.min(5600,w*h/178+580);i++){
    const x=rnd()*w,y=rnd()*water
    const b=rnd()**8,r=.18+rnd()*.38+b*.64
    g.globalAlpha=(.24+.7*b)*(.55+rnd()*.45)
    g.fillStyle=rnd()<.84?'#badfff':'#ffdfa1'
    g.beginPath();g.arc(x,y,r,0,7);g.fill()
    if(b>.9){
      tint(g,x,y,6+r*3,'#388fff80')
      if(rnd()>.74)glint(g,x,y,r*4.3,'#d4eaff')
    }
  }
  g.globalAlpha=1
  const portrait=w/h<=.8
  const moonX=w*(portrait?.857:.824),moonY=h*(portrait?.084:.144)
  const r=s*(portrait?.044:.036)
  tint(g,moonX,moonY,5.8*r,'#6caaff40')
  tint(g,moonX,moonY,2.4*r,'#c2e9ff36')
  g.save()
  g.translate(moonX,moonY);g.rotate(-.52)
  g.shadowColor='#fff0c0';g.shadowBlur=8*dpr
  g.fillStyle='#fff2ce'
  g.beginPath()
  g.arc(0,0,r,-1.2,1.2,true)
  g.bezierCurveTo(-r*1.03,r*.78,-r*1.03,-r*.78,r*Math.cos(1.2),-r*Math.sin(1.2))
  g.fill()
  g.restore()
  glint(g,moonX+r*.65,moonY-r*.12,r*.28,'#fffac9')
  g.globalCompositeOperation='source-over'
  // Distant ink-blue ranges are traced by a fine dusting of cool luminous grains.
  for(let k=0;k<4;k++){
    const ridge=[]
    let noise=0
    for(let x=0;x<=w;x++){
      const u=x/w, edge=Math.pow(Math.abs(u-.5)*2,.89)
      noise=noise*.89+(rnd()-.5)*1.35
      const wave=.035*Math.sin(u*14+k*2.4)+.02*Math.sin(u*37+k*4.8)+.009*Math.sin(u*77+k)+.004*Math.sin(u*207)
      const y=water-h*(.028+edge*(.127+wave))*(1-k*.206)+noise
      ridge.push(y)
    }
    const fill=g.createLinearGradient(0,water-h*.15,0,water)
    fill.addColorStop(0,['#163664','#0c2349','#091836','#06102b'][k])
    fill.addColorStop(1,['#347bb3','#195084','#0c3560','#081e40'][k])
    g.fillStyle=fill;g.beginPath();g.moveTo(0,water+1)
    ridge.forEach((y,x)=>g.lineTo(x,y))
    g.lineTo(w,water+1);g.fill()
    for(let i=0;i<2*w;i++){
      const x=Math.floor(rnd()*w)
      g.fillStyle='rgba(111,192,252,'+(.08+rnd()*.34)+')'
      g.fillRect(x,ridge[x]+rnd()**3*11,1,.7)
    }
  }
  const ground=g.createLinearGradient(0,water,0,h)
  ground.addColorStop(0,'#154277');ground.addColorStop(.28,'#0a2650');ground.addColorStop(1,'#02061c')
  g.fillStyle=ground;g.fillRect(0,water,w,h-water)
  g.globalCompositeOperation='lighter'
  for(let i=0;i<1900;i++){
    const u=rnd(),x=w*rnd(),y=water+u**1.8*(h-water)
    const length=(.8+rnd()*11)*(.3+u)
    g.fillStyle='rgba(57,145,224,'+(.04+rnd()*.21)+')'
    g.fillRect(x,y,length,.4+rnd()*.7)
  }
  g.save()
  g.translate(w/2,base);g.scale(1,.14)
  tint(g,0,0,s*.54,'#8bbcff48')
  g.restore()
  g.globalCompositeOperation='source-over'
}
