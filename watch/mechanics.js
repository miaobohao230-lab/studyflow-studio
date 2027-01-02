'use strict';
const Horology=(()=>{
const Pi=Math.PI,TAU=2*Pi,deg=Pi/180, sin=Math.sin,cos=Math.cos,atan=Math.atan2;
const rot=([x,y],a)=>[x*cos(a)-y*sin(a),y*cos(a)+x*sin(a)];
const sum=([x,y],[u,v])=>[x+u,y+v],sub=([x,y],[u,v])=>[x-u,y-v],times=([x,y],k)=>[x*k,y*k];
const polar=(r,a)=>[r*cos(a),r*sin(a)],len=v=>Math.hypot(...v);
const turn=(p,c,a)=>sum(c,rot(sub(p,c),a)), angle=v=>atan(v[1],v[0]);
const range=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const smooth=x=>(x=range(x),x*x*(3-2*x));
const mm=1,origin=[0,0],second=[0,-8.6];
function intersect(a,b,r,t,hand){
 const v=sub(b,a),d=len(v),x=(r*r-t*t+d*d)/(2*d),y=hand*Math.sqrt(r*r-x*x);
 return sum(a,rot([x,y],angle(v)))
}
const barrel=polar(54*.13,121*deg),third=intersect(origin,second,45*.13,42.5*.14,-1),
 escape=[3.25,second[1]+Math.sqrt((44*.135)**2-3.25**2)],balance=[10.04,-5.9];
const escDir=angle(sub(balance,escape)),escR=2.46,pivot=sum(escape,polar(escR/cos(Pi/6),escDir));
const spacing=len(sub(balance,pivot)),arm=spacing*.819,pin=spacing-arm;
const crownGear=[9.77,0],middle=intersect(barrel,crownGear,8.56,6.4,1);
// All meshing pairs have their own module and share one rolling circle.
// Angle is measured counterclockwise from the dial side. Speeds are turns/hour.
const pairs=[];
function mesh(name,from,to,za,zb,m,z,rate,phase=0){
 const theta=angle(sub(to,from)),a={at:from,n:za,phase,rate,r:za*m/2},
 b={at:to,n:zb,r:zb*m/2,phase:theta+Pi-(Pi-(theta-phase)*za)/zb,rate:-rate*za/zb};
 if(Math.abs(len(sub(to,from))-a.r-b.r)>.00001)throw Error('Centre distance '+name);
 for(let x of [a,b]){x.m=m;x.z=z;x.roll=Math.min(a.r,b.r)*.47}
 let p={name,a,b};pairs.push(p);return p
}
const drum=mesh('barrel',barrel,origin,96,12,.13,.34,1/8);
const centre=mesh('centre',origin,third,80,10,.13,-.42,-1);
const intermediate=mesh('third',third,second,75,10,.14,-1.04,8);
const seconds=mesh('fourth',second,escape,80,8,.135,.34,-60);
const wind=mesh('ratchet',barrel,middle,72,35,.16,1.24,1);
const crown=mesh('crown',middle,crownGear,35,45,.16,1.24,wind.b.rate,wind.b.phase);
// Contrate teeth cut into the underside of the crown wheel, with an axial pinion.
const faceDrive={m:.101,n:45,pinion:24,plane:.951};
faceDrive.radius=faceDrive.n*faceDrive.m/2;
faceDrive.r=faceDrive.pinion*faceDrive.m/2;
faceDrive.phase=Pi-(Pi+crown.b.phase*faceDrive.n)/faceDrive.pinion;
faceDrive.z=faceDrive.plane-faceDrive.r;
// Motion works share a stud. 12:36 and 10:40, two external meshes.
const minuterie=polar(3.6,-37*deg);
const minutes=mesh('cannon',origin,minuterie,12,36,.15,1.99,-1);
const hours=mesh('hour',minuterie,origin,10,40,.144,2.46,1/3);
// Cycloidal addenda and dedenda. The shared generating circle makes
// the addendum of one wheel conjugate to the dedendum of its mate.
function profile(w){
 const {r,n,m,roll:q}=w;
 function flank(external){
  const rr=external?r+q:r-q,tgt=r+(external?.88:-1.05)*m;
  const end=Math.acos(range((rr*rr+q*q-tgt*tgt)/(2*rr*q)*(external?1:-1),-1,1))*q/r;
  const p=[];
  for(let i=0;i<=6;i++){
   const t=end*i/6;
   const x=rr*cos(t)+(external?-1:1)*q*cos(rr/q*t), y=rr*sin(t)-q*sin(rr/q*t);
   const half=Pi*.482/n+(external?-1:1)*Math.abs(atan(y,x));
   p.push([Math.hypot(x,y),half])
  }
  return p
 }
 const f=flank(false).reverse().concat(flank(true).slice(1)),out=[];
 for(let i=0;i<n;i++){
  const a=i*TAU/n;
  for(const [d,b] of f)out.push(polar(d,a-b));
  for(let j=f.length-1;j>=0;j--)out.push(polar(f[j][0],a+f[j][1]))
 }
 return out
}
// Rounded pawl riding on the ratchet. Intersect the sweep of a follower
// with the approaching flank in the frame of the click pivot.
const clickPivot=[-10.77,8.03],clickArm=2.141,clickRad=.134;
const pawlContour=[];
const cut=profile(wind.a);
for(let i=0;i<26;i++){
 const a=cut[i],v=sub(cut[i+1],a),n=Math.ceil(len(v)/.012);
 for(let k=0;k<n;k++)pawlContour.push(sum(a,times(v,k/n)))
}
function clickAngle(rotation){
 let stop=-.42,inc=TAU/wind.a.n,offset=sub(barrel,clickPivot);
 const base=rotation%inc+Pi-2*inc
 for(let i=0;i<5;i++){
   let a=base+i*inc,u=cos(a),v=sin(a);
   for(let [x,y] of pawlContour){
     let m=offset[0]+u*x-v*y,n=offset[1]+v*x+u*y,d=Math.hypot(m,n);
     if(Math.abs(d-clickArm)>clickRad)continue
     const gap=Math.acos(range((d*d+clickArm*clickArm-clickRad*clickRad)/(2*d*clickArm),-1,1))
     stop=Math.min(stop,atan(n,m)-gap)
   }
 }
 return stop
}
// Swiss lever in escape-wheel coordinates; 15 teeth, lock points 60 degrees apart.
// One release per half swing. Contact is found from the working profiles, not
// by turning the escape wheel continuously at its mean speed.
const pinAxis=[1/cos(Pi/6),0],bank=5.125*deg,unbank=3.38*deg,dropAt=4.88*deg;
const tip=polar(1,0),heel=polar(1.032,-4.5*deg);
const tooth=[polar(.715,-12*deg),polar(.87,-6.6*deg),polar(1.007,-5.6*deg),heel,tip,polar(.95,-1.32*deg),polar(.848,-3.0*deg),polar(.715,-3.5*deg)];
const recoil=.29*deg,push=10.20*deg;
function pallet(sign){
 const alpha=-sign*Pi/6;
 // Entry and exit are drawn at the release and end of impulse.
 const P=turn(rot(tip,alpha-recoil),pinAxis,sign*unbank);
 const Q=turn(rot(heel,alpha+push),pinAxis,-sign*dropAt);
 const L=turn(rot(tip,alpha),pinAxis,sign*bank);
 const axis=times(sub(L,P),1/len(sub(L,P)));
 return [P,Q,sum(Q,times(axis,.34)),sum(P,times(axis,.34))]
}
const stones=[pallet(1),pallet(-1)];
function axisHit(a,b,r){
 const v=sub(b,a),f=len(v)**2,d=a[0]*v[0]+a[1]*v[1],dis=d*d-f*(len(a)**2-r*r);
 if(dis<0)return null;
 for(let s of [-1,1]){
  const t=(-d+s*Math.sqrt(dis))/f;
  if(t>=-1e-6&&t<=1.000001)return sum(a,times(v,t))
 }
 return null
}
function contact(sign,phi){
 const [p,q,,l]=stones[sign>0?0:1].map(v=>turn(v,pinAxis,phi)),a=-sign*Pi/6;
 const sol=[];
 function check(v){if(v>=-1.5*deg&&v<11*deg)sol.push(v)}
 for(const [A,B] of [[p,l],[p,q]]){
  const t=axisHit(A,B,1); if(t)check(angle(t)-a);
  const h=axisHit(A,B,len(heel));if(h)check(angle(h)-a-angle(heel))
 }
 for(let corner of [p,q]){
  const z=axisHit(tip,heel,len(corner)); if(z)check(angle(corner)-angle(z)-a)
 }
 if(!sol.length)throw Error('lost contact at '+(phi/deg));
 return Math.min(...sol)
}
const lift=Math.asin(spacing*sin(bank)/pin); // pin angle relative to the fork
const halfArc=lift-bank;
function engage(sign,v){
 // v: normalised angle across the balance impulse arc. The impulse jewel
 // stays in the slot while inside the horns, then clears them completely.
 const b=(1-2*v)*halfArc*sign;
 const lever=atan(-pin*sin(b),spacing-pin*cos(b));
 let wheel,phase;
 if(sign*lever>=dropAt){
  wheel=push+(12*deg-push)*range((sign*lever-dropAt)/(bank-dropAt));
  phase='drop'
 }else{
  wheel=contact(sign,lever);phase=sign*lever< -unbank?'unlock':'impulse'
 }
 return {wheel,lever,phase}
}
// Polar ribbon with fixed end points, length and minimum separation.
function coil(turns,drum){
 const l=drum?.83:.44,r=drum?5.48:3.36,d=r-l,target=drum?152:158.97
 const span=TAU*turns,sep=(drum?.156:.112)*turns/d
 let x=(target/span-l)/d
 const radius=(t,mean)=>{
   const v=(mean-.5*sep)/(1-sep)
   const exp=1/Math.min(v,1-v)-1
   return l+d*(sep*t+(1-sep)*(v<.5?Math.pow(t,exp):1-Math.pow(1-t,exp)))
 }
 // Correct the first moment of the radius for the radial slope.
 for(let j=0;j<3;j++){
   let add=0,a=l
   for(let i=1;i<=56;i++){
    let b=radius(i/56,x),v=(b+a)*span/112
    add+=Math.hypot(v,b-a)-v;a=b
   }
   x=((target-add)/span-l)/d
 }
 return t=>radius(t,x)
}
// Cycle-averaged, work-driven oscillator. SI units throughout. The state q2
// is squared excursion at the last turning point, not a reserve-to-angle lookup.
const I0=2e-9,K0=I0*(TAU*2.5)**2,c0=Math.sqrt(I0*K0)/180
const nominal=(274*deg)**2,baseWork=.5*K0*nominal*(1-Math.exp(-Pi/180))*Math.exp(Pi/360)
// Available train torque tails off near the end of the usable spring travel.
function torque(s){return (.62+.38*range(s/144000))*(.066+.934*smooth(s/195))}
class Calibre{
 constructor(){
  this.turns=0;this.age=0;this.tune=1;this.energy=28*3600;this.paused=false;this.speed=1;this.coast=0;this.stepTo=null;this.restart=0
  this.drag=1;this.inertia=1;this.stiffness=1
  this.q2=nominal*torque(this.energy)
 }
 get I(){return I0*this.inertia}
 get K(){return K0*this.stiffness/this.tune}
 get rate(){return Math.sqrt(this.stiffness/(this.inertia*this.tune))}
 get deviation(){return 86400*(this.rate-1)}
 get loss(){return Pi*c0*this.drag/Math.sqrt(this.K*this.I)}
 get running(){return this.energy>0&&!this.paused}
 get amp(){return Math.sqrt(this.q2)}
 wind(n){
  const gain=range(n*9600,0,144000-this.energy)
  if(gain&&this.energy===0){
   this.kickFrom=Math.abs(this.pose().swing);this.q2=Math.max(this.kickFrom,43*deg)**2
   this.restart=.12;this.coast=0;this.paused=false
  }
  this.turns+=gain/9600;this.energy+=gain;return gain
 }
 advance(t){
  if(this.paused)return
  if(!this.energy){this.coast+=t;return}
  if(this.restart>0){const delay=Math.min(t,this.restart);this.restart-=delay;t-=delay}
  let work=t*this.speed*this.rate
  if(this.stepTo!==null)work=Math.min(work,Math.max(0,(this.stepTo-this.age)/5))
  const use=Math.min(this.energy,work),old=Math.floor(this.age),reserve=this.energy
  this.energy-=use;this.age+=use*5
  if(this.stepTo!==null&&this.age>=this.stepTo-1e-7){this.age=this.stepTo;this.paused=true;this.stepTo=null}
  if(this.energy<1e-8){this.energy=0;this.age=Math.round(this.age);this.stepTo=null;this.coast=0}
  const n=Math.floor(this.age)-old
  if(n>0){
    const decay=Math.exp(-this.loss),gain=2*baseWork/this.K*Math.sqrt(decay)
    // At extreme time compression discard only terms smaller than round-off.
    const from=Math.max(0,n-Math.ceil(42/this.loss))
    if(from)this.q2=0
    for(let i=from;i<n;i++){
     const reserveAtImpulse=reserve+(this.age-use*5-old-i-.5)*.2
     this.q2=this.q2*decay+gain*torque(reserveAtImpulse)
    }
  }
 }
 pose(){
  const base=Math.floor(this.age),f=this.age-base,sign=base%2?-1:1,u=Pi*f
  // Integrated viscous loss over a harmonic arc; impulse distributed only
  // inside the working lift, after unlocking and before drop.
  const loss=this.loss,L=loss*(f-sin(2*u)/TAU),D=2*loss*sin(u)**2
  const aq=this.q2*Math.exp(-L),a0=Math.sqrt(aq),theta0=a0*cos(u)
  const start=halfArc*.619,end=-halfArc*.927
  const v=range((start-theta0)/(start-end)),h=smooth(v)
  const dv=a0*(Pi*sin(u)+D*.5*cos(u))/(start-end)
  const W=2*baseWork*torque(this.energy+(f-.5)/5)/this.K*Math.exp(loss*.5-L)
  const q=aq+W*h,A=Math.sqrt(q),dA=(-D*q+W*6*v*(1-v)*dv)/(2*A)
  let swing=sign*A*cos(u),velocity=sign*(dA*cos(u)-Pi*A*sin(u))*5*this.rate
  if(!this.energy){
   const x=this.coast*7
   swing=sign*(halfArc+(this.amp-halfArc)*(1+x)*Math.exp(-x))
   velocity=-sign*(this.amp-halfArc)*7*x*Math.exp(-x)
  }
  if(this.restart>0){
   const k=1-this.restart/.12
   swing=sign*(this.kickFrom+(this.amp-this.kickFrom)*smooth(k))
   velocity=sign*(this.amp-this.kickFrom)*6*k*(1-k)/.12
  }
  let lever=-sign*bank,wheel=0,phase='free'
  if(!this.energy||this.restart>0)phase=this.energy?'start':'stop'
  else if(Math.abs(swing)<=halfArc)({lever,wheel,phase}=engage(sign,(1-swing*sign/halfArc)/2))
  else if(f>.5){wheel=12*deg;lever=sign*bank}
  const beat=base+wheel/(12*deg),secs=beat/5
  const Ek=.5*this.I*velocity**2,Ep=.5*this.K*swing**2
  return {beat,sign,phase,lever,swing,secs,esc:-Pi/6+escDir+beat*12*deg,locked:lever<0?0:1,
   velocity,Ek,Ep,amplitude:this.energy?this.amp:Math.abs(swing),work:this.energy?baseWork*torque(this.energy):0}
 }
}
return {Calibre,coil,Pi,TAU,deg,rot,sum,sub,polar,len,angle,turn,times,smooth,range,origin,barrel,third,second,escape,balance,escDir,escR,pivot,spacing,pin,arm,drum,centre,intermediate,seconds,wind,crown,faceDrive,clickAngle,clickArm,clickPivot,clickRad,minutes,hours,pairs,profile,stones,tooth,bank,pinAxis,halfArc,engage,contact}
})();
if(typeof module!=='undefined')module.exports=Horology;