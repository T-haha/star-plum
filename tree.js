'use strict'
// Branch centre lines are in world space, with the root at the origin.
// The paths define the silhouette. Smaller branches grow in three dimensions.
function plumTree(){
  const rand=randomStream(17479)
  const V=THREE.Vector3, tau=Math.PI*2
  const vec=(x,y,z)=>new V(x,y,z)
  const origin=vec(0,0,0)
  const items=[]
  function grain(pos,color,size,start,kind=0,offset=origin){
    items.push([pos.x,pos.y,pos.z,offset.x,offset.y,offset.z,...color,size,kind,start,rand()])
  }
  const gold=[1,.51,.112], ember=[1,.29,.035], pale=[1,.81,.42]
  const flowerCenters=[]
  function blossom(center,r,start,pink){
    for(const anchor of flowerCenters){
      if(anchor.distanceToSquared(center)<r*r*.82)return
    }
    flowerCenters.push(center)
    const tilt=(rand()-.5)*1.74, turn=(rand()-.5)*1.95
    const rot=rand()*tau
    const right=vec(Math.cos(turn),0,-Math.sin(turn))
    const up=vec(Math.sin(turn)*Math.sin(tilt),Math.cos(tilt),Math.cos(turn)*Math.sin(tilt))
    const normal=right.clone().cross(up)
    const bud=r<.104
    const ruby=pink?[1,.092,.118]:[1,.017,.029]
    const edge=pink?[1,.33,.3]:[1,.098,.056]
    grain(center,[1,.025,.038],r*5.1,start,3)
    const n=bud?3:5
    for(let p=0;p<n;p++){
      const a=rot+tau*p/n
      const dir=right.clone().multiplyScalar(Math.cos(a)).addScaledVector(up,Math.sin(a))
      const across=normal.clone().cross(dir)
      const count=bud?4:Math.round(5+55*r)
      for(let j=0;j<count;j++){
        const phi=rand()*tau, rim=j%3===1
        const rad=rim?1:Math.sqrt(rand())
        const along=.56+.44*rad*Math.cos(phi)
        const offset=dir.clone().multiplyScalar(along*r)
        offset.addScaledVector(across,.345*r*rad*Math.sin(phi))
        offset.addScaledVector(normal,r*(along*along*.32+rand()*.12))
        grain(center,rim&&along>.7?edge:ruby,(.032+r*.235)*(.64+rand()*.7),start,2,offset)
      }
    }
    for(let i=0;i<(bud?1:6);i++){
      const a=tau*i/5
      const off=right.clone().multiplyScalar(r*.184*Math.cos(a)).addScaledVector(up,r*.184*Math.sin(a)).addScaledVector(normal,r*.28)
      grain(center,i===0?[1,1,.87]:[1,.61,.155],.032+rand()*.02,start+.07,2,off)
    }
    if(r>.18)grain(center,[1,.65,.26],.29,start+.09,4)
  }
  function branch(path,radius,begin,end,twig=false){
    const curve=new THREE.CatmullRomCurve3(path,false,'centripetal')
    const len=curve.getLength()
    const sections=Math.ceil(len*(twig?26:43))
    const phase=rand()*tau
    const count=Math.ceil(2+radius*66)
    let side=vec(0,0,1)
    for(let i=0;i<=sections;i++){
      const t=i/sections
      const center=curve.getPointAt(t)
      const axis=curve.getTangentAt(t)
      const binormal=axis.clone().cross(side).normalize()
      side=binormal.clone().cross(axis).normalize()
      const thick=radius*(.08+.92*(1-t)**.88)*(.95+.1*Math.cos(t*21+phase))
      const time=begin+(end-begin)*t
      for(let j=0;j<Math.max(1.25,count*(1-t*.68));j++){
        const a=phase+j*2.4+t*len*2.8+.32*Math.sin(j*1.3+t*len*4)+(rand()-.5)*.18
        const radiusAt=thick*(.69+rand()*.35)+.003
        const pos=center.clone().addScaledVector(side,Math.cos(a)*radiusAt)
        pos.addScaledVector(binormal,Math.sin(a)*radiusAt).addScaledVector(axis,(rand()-.5)*.038)
        const color=j%5===0?pale:j%3===0?ember:gold
        grain(pos,color,(.032+.035*rand())*(twig ? .76 : 1),time+rand()*.16)
      }
      if(i%3===0)grain(center,gold,.14+thick*2.7,time,1)
      if(i%4===0){
        const dust=center.clone().addScaledVector(side,(rand()-.5)*(.23+thick*4)).addScaledVector(binormal,(rand()-.5)*.38)
        grain(dust,gold,rand()*.043+.013,time+rand()*.37)
      }
      if(rand()<.027)grain(center,pale,.28+rand()*.17,time+.05,4)
    }
    return curve
  }
  function stem(points,radius,start,end,forks){
    const curve=branch(points.map(p=>vec(...p)),radius,start,end)
    const sign=Math.sign(points[points.length-1][0])||1
    for(let j=0;j<forks;j++){
      const at=.22+.76*(j+rand()*.85)/forks
      const node=curve.getPointAt(at), tangent=curve.getTangentAt(at)
      const angle=rand()*tau
      const s=j%2===0?sign:-sign
      const length=.39+rand()*.79
      const aim=vec(s*(.25+rand()*.7),rand()*.85+.24,Math.cos(angle)*1.2)
      aim.addScaledVector(tangent,.84).normalize()
      if(Math.abs(node.x)>4.18)aim.x*=.2
      if(node.y>6.38)aim.y*=.32
      const mid=node.clone().addScaledVector(aim,.52*length)
      mid.y-=.065
      const tip=node.clone().addScaledVector(aim,length)
      tip.y+=.09
      const born=start+(end-start)*at
      const sprig=branch([node,mid,tip],.018+rand()*.022,born,born+.29,true)
      const bloomTime=3.14+tip.y*.147+rand()*.37
      for(const t of [.49,.83,1]){
        const pt=sprig.getPointAt(t)
        const size=.058+rand()**2*.205
        blossom(pt,size,bloomTime+.18*(t-.6),rand()<.31)
      }
      if(j%2===0){
        const extra=mid.clone().add(vec(-.29*sign,.24+rand()*.28,rand()-.5))
        branch([mid,extra],.018,born+.07,born+.37,true)
        blossom(extra,.11+rand()*.117,bloomTime+.12,rand()<.3)
      }
    }
    if(forks>0)blossom(curve.getPoint(1),.15,end+.47,false)
  }
  const A=[0,0,0],B=[-.55,1.15,.1],C=[.32,2.49,0],D=[-.14,3.52,-.24],E=[.73,4.6,-.27],F=[1.28,5.28,0]
  stem([A,[-.3,.42,.22],B,[-.36,1.74,.19],C,[.21,3.03,-.13],D,[.16,4.04,-.36],E,F,[1.36,6.15,.2],[2.2,6.93,.32]],.285,1.8,3.46,5)
  stem([C,[-.28,2.92,.36],[-1.48,3.51,.58],[-2.24,3.66,.3],[-3.13,4.23,.2],[-4.35,4.64,-.25]],.134,2.33,3.32,7)
  stem([[-1.48,3.51,.58],[-1.68,4.24,.57],[-2.18,4.85,.86],[-2.04,5.79,.41],[-2.32,6.26,.26]],.072,2.65,3.52,5)
  stem([[-2.24,3.66,.3],[-2.82,3.39,.25],[-3.39,3.52,.39],[-4.38,3.1,.3]],.043,2.7,3.4,5)
  stem([[-3.13,4.23,.2],[-3.3,4.87,.27],[-3.81,5.28,.55]],.039,2.96,3.53,4)
  stem([B,[-.88,1.86,-.38],[-1.67,2.22,-.84],[-2.77,2.18,-1.27],[-3.36,2.71,-1.64]],.083,2.17,3.23,5)
  stem([D,[-.63,4.4,-.14],[-.68,5.25,-.35],[-1.38,5.97,-.55],[-1.34,6.85,-.67]],.111,2.6,3.59,6)
  stem([[-.68,5.25,-.35],[-.39,5.63,-.56],[-.24,6.24,-.62],[.35,6.77,-.3]],.056,2.91,3.63,5)
  stem([E,[1.57,4.71,-.72],[2.16,5.31,-.97],[3.16,5.66,-1.06],[3.81,6.34,-.97]],.086,2.83,3.57,6)
  stem([F,[1.97,5.62,.5],[2.34,6.47,.68],[3,6.88,.87]],.046,3,3.68,5)
  stem([C,[.94,2.94,.13],[1.78,3.01,.27],[2.53,3.51,.41],[3.72,3.77,.33],[4.38,4.5,-.08]],.138,2.37,3.43,7)
  stem([[1.78,3.01,.27],[2.11,3.87,.46],[2.94,4.46,1],[3.4,5.12,1.47]],.084,2.69,3.47,6)
  stem([[2.53,3.51,.41],[3.05,3.03,.92],[3.97,2.94,1.09],[4.41,2.56,.79]],.05,2.77,3.41,5)
  stem([D,[.29,3.78,1],[.39,4.33,1.62],[1.08,4.74,2.14]],.066,2.72,3.56,5)
  stem([B,[-.13,1.88,1.1],[-.75,2.33,1.9],[-1.44,2.45,2.24]],.057,2.32,3.16,4)
  // Flared roots and stray sparks anchor the trunk to the luminous water.
  for(let j=0;j<13;j++){
    const a=tau*j/13,dx=Math.cos(a),dz=Math.sin(a)
    const r=.79+rand()*1.13
    branch([vec(-.19,.35,0),vec(.29*dx,.12,.33*dz),vec(.71*dx,.045,.69*dz),vec(dx*r,.01,r*dz)],.052+rand()*.06,1.78,2.31,true)
  }
  for(let i=0;i<items.length;i++){
    const j=i+Math.floor(rand()*(items.length-i))
    ;[items[i],items[j]]=[items[j],items[i]]
  }
  return items
}
