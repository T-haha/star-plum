'use strict'
const plumVertex=`
uniform float mirror,clock, unit, stretch, originY, strength, drift;
attribute vec3 offset;
attribute vec3 tint;
attribute vec4 info;
varying vec4 shade;
varying float kind;
const float TAU=6.28318530718;
float random(float n){return fract(sin(n*132.71)*437.5);}
void main(){
 float t=clock, seed=info.w;
 float size=info.x;
 kind=info.y;
 float a=TAU*seed;
 float rnd=random(seed);
 float r2=random(seed+11.);
 float r3=random(seed+29.);
 float flick=.8+.2*sin(4.8*t+a*7.);
 vec3 rgb=tint;
 float power=1.;
 vec3 p=position;
 float level=stretch;
 float d=drift;
 if(kind<4.5){
   float birth=info.z;
   bool bud=(kind==2.||kind==3.||kind==4.);
   float grow=smoothstep(birth-.12,birth+.58,t);
   float bloom=smoothstep(birth,birth+.53,t);
   float flight=smoothstep(max(1.93,birth-.46),birth+.38,t);
   p.y*=stretch;
   p+=offset*bloom;
   p.x+=.045*d*sin(clock*1.23+p.y*.64+p.z)*position.y*.17;
   if(kind==0.)power=.29+.5*r2;
   if(kind==1.)power=.066;
   if(kind==2.)power=.83;
   if(kind==3.)power=.38;
   if(kind==4.)power=.67;
   power*=flick*strength;
   // Fold particles along three inclined elliptical orbits before branches grow.
   float layer=floor(rnd*3.);
   float speed=1.+.32*layer;
   float theta=a+speed*t+.28*layer;
   float rad=3.49+.33*layer+(r2-.5)*.36;
   vec3 ring=vec3(cos(theta)*rad,(3.86+.27*sin(theta*2.+layer*1.43+t*1.4))*level,sin(theta)*rad);
   ring.y+=.88*cos(theta)+1.18*sin(theta);
   vec3 outside=vec3(cos(a)*(1.4+7.8*rnd),level*(3.76+sin(a)*(1.2+5.76*r2)),(r3-.5)*14.);
   float gather=smoothstep(.04,1.18+.47*rnd,t);
   float release=smoothstep(9.48,10.0,t);
   vec3 spiral=mix(outside,ring,gather);
   spiral+=vec3(sin(theta),cos(theta+a),cos(theta))*sin(gather*3.14159)*2.3;
   vec3 curl=vec3(sin(theta+birth),cos(theta*2.),sin(theta))*.74*sin(flight*3.14159);
   p=mix(spiral,p,flight)+curl;
   p=mix(p,outside,release);
   float lit=flight*(1.-release);
   float travel=step(r3,.19)*(.66+rnd*.41)*(.76+.24*sin(a*12.+clock*6.));
   rgb=mix(vec3(1.,.53+.32*rnd,.12+.25*rnd),rgb,bud?bloom*(1.-release):lit);
   float appearance=kind==3.?bloom:lit;
   size=mix(.034+.083*r2*r2,size,appearance);
   power=mix(travel,power,kind==3.?bloom*(1.-release):lit);
   if(kind==2.)power*=mix(1.,.3+.7*bloom,lit);
   if(kind==3.)size*=bloom;
   if(kind==4.)power*=grow;
   if(kind==1. && lit<.95){size+=.49*(1.-lit);power*=mix(.17,1.,lit);}
 }else if(kind<6.5){
   // A comet unwinds from the roots, passing in front of and behind the branches.
   float age=position.x, lane=position.y;
   float theta=t*2.28-age*10.35+lane*.17;
   float radius=2.+2.15*age+lane*.043;
   float haze=position.z;
   p=vec3(cos(theta)*radius,(.35+2.77*(1.-age)+.14*sin(theta*2.+t)+.052*lane)*level,sin(theta)*radius);
   p+=haze*(vec3(rnd,r2,r3)-.5);
   power=(1.13-age)*smoothstep(4.12,5.35,t)*(1.-smoothstep(8.62,9.64,t));
   power*=kind==5.?(.8+.32*flick):.115;
 }else{
   // Scattered grains and ripples form a reflecting pool at the root.
   float angle=position.x+clock*.18;
   float radius=position.y;
   p=vec3(cos(angle)*radius,position.z-.075,sin(angle)*radius);
   p.y+=.022*sin(6.*radius-2.*t);
   power=flick*(.29+.53*rnd)*smoothstep(1.44,2.6,t)*(1.-smoothstep(9.48,10.,t));
 }
 float cs=cos(.21*sin(t*TAU/10.)*d-.064),sn=sin(.21*sin(t*TAU/10.)*d-.064);
 p.xz=mat2(cs,-sn,sn,cs)*p.xz;
 p.y-=p.z*.126;
 if(mirror>.5){
   float ripple=sin(94.*p.y+t*2.)+.6*sin(48.*p.y-t*3.)+.6*sin(p.y*237.+t);
   p.x+=ripple*.068*(1.+abs(p.y)*.3);
   p.y=-abs(p.y)*.44-.032;
   p.z=0.;
   power*=.27*max(0.,1.+p.y*.33)*(.88+.35*ripple);
   size*=1.57;
 }
 vec4 view=modelViewMatrix*vec4(p,1.);
 gl_Position=projectionMatrix*view;
 gl_Position.y+=originY*gl_Position.w;
 float perspective=26./(-view.z);
 float px=size*unit*perspective;
 float lens=smoothstep(1.65,6.2,abs(p.z));
 float point=max(1.45,px)*(1.+.52*lens);
 gl_PointSize=point;
 if(power<.003){gl_Position=vec4(3.,3.,3.,1.);gl_PointSize=1.;}
 shade=vec4(rgb,power*(1.-.34*lens)*min(1.,.32+px*.61));
}`
const plumFragment=`
varying vec4 shade;
varying float kind;
void main(){
 vec2 v=gl_PointCoord*2.-1.;
 float r=dot(v,v);
 if(r>1.)discard;
 float a=exp(-r*3.5);
 if(kind==1.||kind==3.||kind==6.) a=exp(-r*4.5)*(1.-r);
 if(kind==4.)a=exp(-r*8.)+.64*exp(-min(abs(v.x),abs(v.y))*35.)*(1.-r);
 gl_FragColor=vec4(shade.rgb,clamp(a*shade.a,0.,1.));
}`

