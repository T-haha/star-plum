'use strict'
const field=document.querySelector('#stars')
const fog=document.querySelector('#mist')
const pen=fog.getContext('2d')
const heading=document.querySelector('h1')
const wish=document.querySelector('p')
const still=matchMedia('(prefers-reduced-motion: reduce)')
const TAU=Math.PI*2
const rnd=randomStream(58)
const ease=(a,b,v)=>{
  const f=Math.max(0,Math.min(1,(v-a)/(b-a)))
  return f*f*(3-2*f)
}
const motes=Array.from({length:390},()=>[rnd(),rnd(),rnd(),rnd()])
const bursts=Array.from({length:5},()=>Array.from({length:95},()=>[rnd()*TAU,.26+rnd()*.76,rnd(),rnd()]))
const layout={}
let renderer,camera,scene,geometry,uniforms,rows=[]
let density=(navigator.hardwareConcurrency||4)<5 ? .6 : 1
function createCloud(){
  const items=plumTree()
  for(let i=0;i<3100;i++){
    const a=rnd(),lane=Math.floor(rnd()*3),spark=i%4!==0
    items.push([a,lane,rnd()**3*.88+.035,0,0,0,1,.62+lane*.083,.2+lane*.13,spark ? .024+rnd()*.05 : .35,spark?5:6,0,rnd()])
  }
  for(let i=0;i<3650;i++){
    const r=i<1100?(.9+Math.floor(rnd()*4)*.62+rnd()*.045):rnd()**1.85*6
    items.push([rnd()*TAU,r,rnd()**5*.13,0,0,0,1,.57+rnd()*.29,.19+rnd()*.3,.015+rnd()*.046,7,0,rnd()])
  }
  // Interleave all categories so reducing the draw range keeps the complete silhouette.
  for(let i=items.length-1;i>0;i--){
    const j=Math.floor(rnd()*(i+1))
    const entry=items[i];items[i]=items[j];items[j]=entry
  }
  return items
}
function setup(){
  if(!window.THREE)return
  rows=createCloud()
  const gl=field.getContext('webgl2',{alpha:true,antialias:false,powerPreference:'high-performance'})||
            field.getContext('webgl',{alpha:true,antialias:false})
  if(!gl)return
  renderer=new THREE.WebGLRenderer({canvas:field,context:gl,alpha:true,antialias:false})
  renderer.setClearColor(0,0)
  camera=new THREE.PerspectiveCamera(42,1,.1,80)
  camera.position.z=26
  scene=new THREE.Scene()
  geometry=new THREE.BufferGeometry()
  for(const [key,start,n] of [['position',0,3],['offset',3,3],['tint',6,3],['info',9,4]]){
    const data=new Float32Array(rows.length*n)
    rows.forEach((row,i)=>{for(let c=0;c<n;c++)data[i*n+c]=row[start+c]})
    geometry.setAttribute(key,new THREE.Float32BufferAttribute(data,n))
  }
  uniforms={}
  for(const key of ['clock','originY','unit','stretch','strength','drift'])uniforms[key]={value:1}
  const material=new THREE.ShaderMaterial({
    vertexShader:plumVertex,fragmentShader:plumFragment,uniforms,
    transparent:true,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending
  })
  const cloud=new THREE.Points(geometry,material)
  cloud.frustumCulled=false
  uniforms.mirror={value:0}
  scene.add(cloud)
  const water=new THREE.Points(geometry,new THREE.ShaderMaterial({
    vertexShader:plumVertex,fragmentShader:plumFragment,uniforms:{...uniforms,mirror:{value:1}},
    transparent:true,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending
  }))
  water.frustumCulled=false
  scene.add(water)
}
function resize(){
  const box=document.querySelector('main')
  if(!window.CSS||!CSS.supports('height','100dvh'))box.style.height=innerHeight+'px'
  const w=box.clientWidth,h=box.clientHeight,portrait=w/h<=.8
  const base=h*(portrait?.787:.852)
  const scale=Math.min(w/10.92,h*.079)
  const stretch=Math.min(1.78,(base-h*(portrait?.31:.288))/(7.2*scale))
  const dpr=Math.min(devicePixelRatio||1,density<.55?1.35:2,Math.sqrt(2900000/(w*h)))
  Object.assign(layout,{w,h,base,scale,dpr,stretch,portrait})
  drawSky(document.querySelector('#sky'),layout)
  fog.width=Math.round(w*dpr);fog.height=Math.round(h*dpr)
  pen.setTransform(dpr,0,0,dpr,0,0)
  if(!renderer)return
  renderer.setPixelRatio(dpr);renderer.setSize(w,h,false)
  camera.aspect=w/h
  camera.fov=Math.atan(h/2/scale/26)*360/Math.PI
  camera.updateProjectionMatrix()
  uniforms.unit.value=scale*dpr
  uniforms.stretch.value=stretch
  uniforms.originY.value=1-2*base/h
}
function dot(x,y,r,color){
  pen.fillStyle=color
  pen.beginPath();pen.arc(x,y,r,0,TAU);pen.fill()
}
function snow(t){
  const {w,h,base,scale}=layout
  const u=Math.min(h,w)/520
  const time=t/10
  for(let i=0;i<Math.min(220,75+w/11);i++){
    const [a,b,z,f]=motes[i]
    const phase=(time+f*8)%1
    const v=b+(phase-.5)*.41
    const x=w*a+Math.sin(f*TAU+t*.63)*13
    const y=h*v
    const opacity=(.38+.54*z)*ease(0,.09,v)*(1-ease(.83,1,v))*ease(0,.12,phase)*(1-ease(.86,1,phase))
    pen.globalAlpha=opacity*(.58+.42*ease(3.4,5,t))
    const r=(.69+1.87*z**4)*u
    if(z>.958)tint(pen,x,y,r*4,'#bfe1ffb0')
    dot(x,y,Math.max(.46,r),'#e7f6ff')
    if(i%17===1){
      const len=Math.max(3.1,r*3.9)
      pen.save()
      pen.translate(x,y)
      pen.rotate(time*TAU+a*8)
      pen.lineWidth=.64
      pen.strokeStyle='#ecf7ff'
      pen.beginPath()
      for(let arm=0;arm<6;arm++){
        pen.rotate(TAU/6)
        pen.moveTo(0,0);pen.lineTo(0,len)
        pen.moveTo(-len*.21,len*.8);pen.lineTo(0,len*.56);pen.lineTo(len*.21,len*.8)
      }
      pen.stroke();pen.restore()
    }
  }
  const on=ease(1.47,2.67,t)*(1-ease(9.45,10,t))
  pen.save()
  pen.translate(w/2,base)
  pen.scale(1,.15)
  pen.globalAlpha=on
  tint(pen,0,0,scale*2.5,'#ffbb508c')
  pen.restore()
  for(let i=0;i<260;i++){
    const [a,b,z,f]=motes[i]
    const y=b*(h-base)
    const x=(a-.5)*scale*(1.1+4.6*b)
    pen.globalAlpha=on*(1-b)*z*(.53+.43*Math.sin(t*4.4+f*41))
    pen.fillStyle=i%5?'#ffc377':'#ff5868'
    pen.fillRect(w/2+x+Math.sin(t*1.88+f*22)*u*3,y+base,(2+f*13)*u,.5+u*.6)
  }
  pen.globalAlpha=1
}
function fireworks(t){
  const {w,h,portrait}=layout
  const points=portrait?[[.13,.119,7.85,.22],[.887,.328,8.11,.184],[.125,.372,8.47,.161],[.64,.07,8.68,.162],[.916,.59,8.99,.153]]:
    [[.188,.285,7.86,.18],[.81,.346,8.11,.2],[.092,.55,8.43,.122],[.713,.16,8.72,.127],[.89,.555,8.93,.135]]
  const colors=['#ffb697','#ffda83','#adccff','#ff677d','#ffecb9']
  for(const [k,[cx,cy,start,r]] of points.entries()){
    const age=t-start
    if(age<0||age>=1.4)continue
    const radius=r*Math.min(h,w)
    const x=w*cx,y=h*cy
    const amp=(1-ease(.58,1.38,age))*(1-ease(9.51,9.96,t))
    pen.globalAlpha=amp*(1-ease(0,.56,age))
    tint(pen,x,y,radius*.47,colors[k]+'a3')
    for(const [theta,len,s,z] of bursts[k]){
      const dx=Math.cos(theta)*radius*len,dy=Math.sin(theta)*radius*len
      const bright=amp*(.49+.51*s)
      const travel=1-Math.exp(-age*3.5)
      const px=x+dx*travel,py=y+dy*travel+age*age*radius*.188
      const trail=Math.max(0,age-.24)
      const back=1-Math.exp(-trail*3.5)
      pen.globalAlpha=bright*.72
      pen.strokeStyle=colors[k]
      pen.lineWidth=.55+z*Math.max(1,Math.min(1.75,radius/100))
      pen.beginPath()
      pen.moveTo(x+dx*back,y+dy*back+trail*trail*radius*.188)
      pen.quadraticCurveTo(px,py-age*radius*.054,px,py)
      pen.stroke()
      pen.globalAlpha=bright
      dot(px,py,(.74+z*1.2)*Math.max(.88,Math.min(1.6,radius/115)),s>.5?'#fffbe6':colors[k])
      if(s>.71){
        tint(pen,px,py,6+z*4,colors[k]+'75')
        if(s>.88)glint(pen,px,py,4+z*3,colors[k])
      }
    }
  }
  pen.globalAlpha=1
}
function render(time){
  const t=still.matches?8.65:time
  const {w,h}=layout
  pen.clearRect(0,0,w,h)
  pen.globalCompositeOperation='lighter'
  if(renderer&&!renderer.getContext().isContextLost()){
    uniforms.clock.value=t
    uniforms.strength.value=1/Math.pow(density,.67)
    uniforms.drift.value=still.matches?0:1
    geometry.setDrawRange(0,Math.floor(rows.length*density))
    renderer.render(scene,camera)
  }else drawBackup(t)
  snow(t)
  fireworks(t)
  for(const [el,start] of [[heading,4.86],[wish,7.74]]){
    const f=ease(start,start+.57,t)
    el.style.opacity=f*(1-ease(9.48,9.97,t))
    el.style.transform='translateY('+((1-f)*10)+'px)'
  }
}
let elapsed=0,prev=0,request=0,samples=0,spent=0
function tick(now){
  if(document.hidden)return
  if(!still.matches)request=requestAnimationFrame(tick)
  const dt=prev?now-prev:0
  if(dt&&dt<1000/62&&!still.matches)return
  prev=now
  elapsed=(elapsed+dt*.001)%10
  render(elapsed)
  if(dt>0&&dt<300){
    samples++;spent+=dt
    if(samples>=48){
      const avg=spent/samples
      const wasLow=density<.55
      if(avg>36)density=Math.max(.36,density-.16)
      else if(avg<21)density=Math.min(1,density+.035)
      if(wasLow!==(density<.55))resize()
      samples=0;spent=0
    }
  }
}
function start(){
  cancelAnimationFrame(request);prev=0
  if(!document.hidden)request=requestAnimationFrame(tick)
}
window.addEventListener('resize',()=>{resize();start()})
document.addEventListener('visibilitychange',start)
if(still.addEventListener)still.addEventListener('change',start)
else still.addListener(start)
try{setup()}catch{renderer=null}
resize();start()

