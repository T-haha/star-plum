'use strict'
// When the host disables WebGL, project a smaller sample of the same 3D cloud.
let sprites
function makeSprites(){
  const colors=['#ffbd55','#ffebaa','#ff4146','#ff9474','#fff2bf','#ffbb52']
  return colors.map((color,i)=>{
    const image=document.createElement('canvas')
    image.width=image.height=32
    const g=image.getContext('2d')
    const radial=g.createRadialGradient(16,16,0,16,16,16)
    radial.addColorStop(0,color)
    radial.addColorStop(.3,color+(i===5?'65':'bd'))
    radial.addColorStop(1,color+'00')
    g.fillStyle=radial
    g.fillRect(0,0,32,32)
    return image
  })
}
function drawBackup(t){
  if(!sprites)sprites=makeSprites()
  const {base,scale,stretch,w}=layout
  const angle=.21*Math.sin(t*TAU/10)-.064
  const c=Math.cos(angle),s=Math.sin(angle)
  const scatter=ease(9.48,10,t)
  const n=Math.min(rows.length,Math.floor(9200*density))
  for(let i=0;i<n;i++){
    const [px,py,pz,dx,dy,dz,r,g,b,size,kind,birth,seed]=rows[i]
    let x=px,y=py*stretch,z=pz,alpha=.8
    let diameter=size*1.84
    let sprite=0
    if(kind<4.5){
      const bloom=ease(birth,birth+.5,t)
      const phase=ease(Math.max(1.93,birth-.46),birth+.38,t)*(1-scatter)
      const a=seed*TAU
      const spin=a+t*(1+i%3*.24)
      const pull=ease(0,1.3+.25*(i%3),t)*(1-scatter)
      const ring=3.5+.31*(i%3)
      const aimX=Math.cos(spin)*ring
      const aimZ=Math.sin(spin)*ring
      const aimY=3.86*stretch+.93*Math.sin(spin)+Math.cos(spin)+.24*Math.sin(spin*2+t)
      x=(px+dx*bloom)*phase+(1-phase)*(aimX*pull+Math.cos(a)*(2+i%8)*(1-pull))
      y=(py*stretch+dy*bloom)*phase+(1-phase)*(aimY*pull+stretch*(3.7+Math.sin(a)*(1+i%6))*(1-pull))
      z=(pz+dz*bloom)*phase+(1-phase)*aimZ
      if(kind===1){alpha=.11;diameter=size*1.5;sprite=5}
      if(kind===3){alpha=.54*bloom;diameter=size;sprite=2}
      if(kind===4){diameter=.13;sprite=4}
      if(kind===2&&bloom>.3)sprite=g>.45?4:g>.18?3:2
      if(phase<1){
        if(i%3!==0 && phase<.1)continue
        diameter=diameter*phase+.092*(1-phase)
        if(phase<.6)sprite=1
      }
    }else if(kind<6.5){
      const a=t*2.28-px*10.35+py*.17
      const radius=2+2.15*px+py*.043
      x=Math.cos(a)*radius+pz*(seed-.5);z=Math.sin(a)*radius
      y=(.35+2.77*(1-px)+.14*Math.sin(a*2+t)+.052*py)*stretch
      alpha=(1-px)*ease(4.12,5.35,t)*(1-ease(8.62,9.64,t))
      if(kind===6)alpha*=.14
      sprite=1
    }else{
      x=Math.cos(px+t*.18)*py;z=Math.sin(px+t*.18)*py;y=pz-.075
      alpha=.73*ease(1.44,2.6,t)*(1-scatter)
    }
    if(alpha<.003)continue
    const depth=z*c-x*s, factor=scale*26/(26-depth)
    const rad=Math.max(1,diameter*factor*.5)
    pen.globalAlpha=alpha
    pen.drawImage(sprites[sprite],w/2+(x*c+z*s)*factor-rad,base-(y-.126*depth)*factor-rad,rad*2,rad*2)
  }
  pen.globalAlpha=1
}
