'use strict';
function MakeMovement(S,F){
 const H=Horology,T=THREE,{Pi,TAU,deg,times,sum,sub,rot,polar,range,angle,origin:O,third:C,escape:E,balance:B,second:D,barrel:A,pivot:P,escDir:axis,escR:R}=H
 const {group,mesh,ring,disc,tor,box,beam,poly,extr,rose,screw,wheel,batch,hole,arcCut}=F
 const {obj,M,metal}=S
 const base=group(obj),casePlate=group(base),going=group(base),bridge=group(base),upper=group(base),cover=group(base),winding=group(base),motion=group(base)
 const bolts=group(base),sockets=group(base),esc=group(base),escape=group(esc,...E),fork=group(esc,...P),roller=group(esc,...B),rim=group(esc,...B),spring=group(esc,...B)
 const rotors=[],train=[],wind=[],motionW=[],levels=[]
 // Keep serviceable parts as separate rigid bodies inside their original groups.
 const arch=group(bridge),leftBar=group(bridge),lowerBar=group(bridge)
 const fasteners=[],pawl=group(winding)
 function capScrew(parent,x,y,z,r,slot,thread=false){
   const node=group(parent,x,y,z)
   if(thread){
    const depth=parent===bolts?1.58:parent===cover?.38:.51
    post(node,O,-depth,.03,r*.35)
    for(let j=0;j<5;j++)tor(node,0,0,-depth*.9+j*.135*depth,r*.35,.021,M.gun,28)
   }
   screw(node,0,0,0,r,slot)
   fasteners.push(node)
 }
 function paired(i,parent,...args){
   const part=group(parent)
   wheel(part,...args)
   batch(part)
   levels.push({part,i})
 }
 const moving=(p,pos,r,arr)=>{let n=group(p,...pos);arr.push({node:n,r});rotors.push(n);return n}
 function pedestal(g,x,y,r,z=-1.27){
   disc(g,x,y,z-.115,r,.16,M.shadow)
   ring(g,r*.93,r*.4,z,.18,M.bronze,.035,x,y)
   ring(g,r*.68,r*.32,z+.045,.18,M.gold,.04,x,y)
   disc(g,x,y,z+.12,r*.32,.11,M.ruby)
 }
 function post(g,p,z0,z1,r,m=M.steel){disc(g,...p,(z0+z1)/2,r,z1-z0,m)}
 function block(g,path,z,h,m=M.bars,bores=[]){
   const s=new T.Shape()
   for(let v of path){
    if(v.length===2){if(v===path[0])s.moveTo(...v);else s.lineTo(...v)}
    else if(v.length===4)s.quadraticCurveTo(...v)
    else s.bezierCurveTo(...v)
   }
   s.closePath()
   for(const [x,y,r] of bores)hole(s,x,y,r)
   return extr(g,s,z,h,m,Math.min(.135,h*.21),M.mirror)
 }
 const crownWheel=H.crown.b.at,idler=H.wind.b.at
 // Machined pillar plate and stepped seating for the dial.
 disc(casePlate,0,0,-2.12,17.28,1.04,M.engine,.17,196)
 disc(casePlate,0,0,-2.69,16.76,.31,M.bars,.075)
 ring(casePlate,17.38,.84,-.44,3.94,M.damask,.11)
 ring(casePlate,17.03,.49,1.906,.766,M.bars,.09)
 ring(casePlate,17.505,.918,-1.93,.47,M.satin,.1)
 for(let z of [-2.06,-1.515,-1.324,.91,1.336,1.47])tor(casePlate,0,0,z,17.391,.043,z>0?M.mirror:M.edge)
 for(let i=0;i<48;i++)disc(casePlate,...polar(16.79,i*TAU/48),2.293,.087,.036,M.bronze)
 tor(casePlate,0,0,2.31,17.1,.08,M.mirror)
 for(const p of [C,O,D,A,B,E,P,idler,crownWheel]){
  pedestal(casePlate,...p,.91,-1.33)
  rose(casePlate,...p,-2.98,.75)
 }
 for(let i=0;i<12;i++){
  const a=i*TAU/12+.16
  let [x,y]=polar(15.6,a)
  disc(casePlate,x,y,-1.565,.48,.05,M.gun)
  ring(casePlate,.49,.112,-1.528,.045,M.mirror,.02,x,y)
  screw(casePlate,x,y,-2.91,.53,a)
 }
 for(let [x,y] of [[-13,5],[-12,-7],[4,13],[9,-11],[7.5,10],[-9,11],[-13.7,.9]]){
   post(sockets,[x,y],-1.55,1.48,.75,M.damask)
   tor(sockets,x,y,1.37,.65,.106,M.mirror)
 }
 // Four serial compound meshes. Wheels at different depths share one spindle per pair.
 const barrel=moving(going,A,1/8,train),centre=moving(going,O,-1,train),third=moving(going,C,8,train),fourth=moving(going,D,-60,train)
 const escapePinion=moving(going,E,600,train)
 paired(0,barrel,H.drum.a,6,.34,.39,M.gold,false)
 ring(barrel,5.91,.39,.275,.564,M.brass,.092)
 disc(barrel,0,0,.02,5.9,.115,M.brass)
 disc(barrel,0,0,.54,5.76,.072,M.shadow)
 tor(barrel,0,0,.573,5.81,.061,M.light)
 paired(0,centre,H.drum.b,0,.34,.49,M.steel)
 paired(1,centre,H.centre.a,5,-.42,.28)
 paired(1,third,H.centre.b,0,-.42,.47,M.steel)
 paired(2,third,H.intermediate.a,5,-1.04,.268,M.gold)
 paired(2,fourth,H.intermediate.b,0,-1.04,.41,M.steel)
 paired(3,fourth,H.seconds.a,6,.34,.27)
 paired(3,escapePinion,H.seconds.b,0,.34,.367,M.steel)
 for(const [g,l,h,r] of [[centre,-1.235,2.98,.296],[third,-1.34,1.9,.31],[fourth,-1.35,3.36,.232],[escapePinion,.09,1.56,.163]]){
  post(g,O,l,h,r);ring(g,r*1.52,r*.57,h-.2,.1,M.gold)
 }
 // Motion works reduce the cannon pinion twelvefold to the hour pipe.
 const cannon=moving(motion,O,-1,motionW),minute=moving(motion,H.minutes.b.at,1/3,motionW),hour=moving(motion,O,-1/12,motionW)
 paired(4,cannon,H.minutes.a,0,1.99,.26,M.damask)
 paired(4,minute,H.minutes.b,4,1.99,.237,M.brass)
 paired(5,minute,H.hours.a,0,2.46,.228,M.steel)
 paired(5,hour,H.hours.b,5,2.46,.23,M.gold)
 ring(hour,.64,.275,2.95,.73,M.light)
 post(minute,O,1.76,2.77,.16,M.blued)
 // Crown wheel, intermediate wheel and ratchet are isolated from the barrel drum.
 const ratchet=moving(winding,A,1,wind),inter=moving(winding,idler,H.wind.b.rate,wind),crown=moving(winding,crownWheel,H.crown.b.rate,wind)
 const drive=H.faceDrive
 const shaft=moving(winding,[0,0],-3,wind);shaft.position.z=drive.z
 const shaftG=group(shaft);shaftG.rotation.y=Pi/2
 disc(shaftG,0,0,16.36,.33,9.47,M.mirror)
 for(let x of [12.94,13.46,16.2,16.75])disc(shaftG,0,0,x,.83,.35,M.steel)
 // The shaft enters radially below a face gear. Its top pitch velocity is tangential (+Y).
 wheel(shaftG,{r:drive.r,m:drive.m,n:drive.pinion,roll:.47*drive.r,phase:drive.phase},0,crownWheel[0]+drive.radius,.528,M.blued,false)
 ring(crown,drive.radius+.36,.72,1.067,.074,M.steel)
 for(let i=0;i<drive.n;i++){
   const a=i*TAU/drive.n+H.crown.b.phase
   box(crown,...polar(drive.radius,a),.971,.596,.113,.154,M.steel,a)
 }
 wheel(ratchet,H.wind.a,5,1.24,.31,M.damask)
 wheel(inter,H.wind.b,5,1.24,.31,M.gold)
 wheel(crown,H.crown.b,5,1.24,.31,M.damask)
 for(const [g,l] of [[inter,1.43],[crown,1.62],[ratchet,1.78]]){
  post(g,O,g===ratchet?-.05:g===inter?-.184:.12,l,.65,M.brass)
  screw(g,0,0,l,.666,.45)
  tor(g,0,0,l-.05,.81,.064,M.edge)
 }
 // Coiled mainspring ribbon: fixed outer hook in the drum and inner hook on the ratchet arbor.
 function ribbon(p,N,m,z,t,h){
  const geom=new T.BufferGeometry(),a=new Float32Array(12*N),nn=new Float32Array(12*N),idx=[]
  for(let i=0;i<N-1;i++)for(let k=0;k<4;k++){let a=i*4+k,b=i*4+(k+1)%4;idx.push(a,b,a+4,b,b+4,a+4)}
  geom.setAttribute('position',new T.BufferAttribute(a,3));geom.setAttribute('normal',new T.BufferAttribute(nn,3));geom.setIndex(idx)
  const o=mesh(p,geom,m,0,0,z);o.frustumCulled=false;o.userData.live=true
  return (start,end,drum=false)=>{
   const radial=H.coil(Math.abs((end-start)/TAU),drum)
   for(let i=0;i<N;i++){
    let x=i/(N-1),r=radial(x),ph=start+(end-start)*x;
    const c=Math.cos(ph),s=Math.sin(ph)
    for(let k=0;k<4;k++){
     const l=k===0||k===3?-1:1,u=k>=2?1:-1,q=r+t*l/2,j=i*12+k*3
     a[j]=q*c;a[j+1]=q*s;a[j+2]=u*h/2
     nn[j]=.72*c*l;nn[j+1]=.72*s*l;nn[j+2]=.694*u
    }
   }
   geom.attributes.position.needsUpdate=true;geom.attributes.normal.needsUpdate=true
  }
 }
 const reservoir=group(base,...A),mainCoil=ribbon(reservoir,1060,M.satin,.755,.13,.306)
 post(reservoir,O,.4,.975,.711,M.bronze);tor(reservoir,0,0,.97,.668,.048,M.edge)
 // Click held against the winding ratchet.
 const click=group(pawl,...H.clickPivot)
 beam(click,[0,0],[1.37,0],.62,1.24,.297,M.damask,true)
 beam(click,[1.15,0],[H.clickArm,0],H.clickRad*2,1.24,.278,M.steel,true)
 disc(click,0,0,1.24,.578,.301,M.damask)
 disc(click,H.clickArm,0,1.24,H.clickRad,.28,M.blued)
 beam(pawl,[-12.82,5.32],[-11.57,6.62],.142,1.28,.235,M.blued,true)
 beam(pawl,[-11.57,6.62],[-10.37,6.72],.142,1.28,.235,M.blued,true)
 screw(pawl,-12.82,5.32,1.385,.32,.3)
 screw(pawl,-10.77,8.03,1.41,.43,1)
 // The fork and the Swiss club-tooth wheel are drawn from the same profiles as the contact solver.
 const shape=poly(Array.from({length:15},(_,k)=>H.tooth.map(p=>rot(times(p,R),k*TAU/15))).flat())
 for(let i=0;i<5;i++)arcCut(shape,.53,.628*R,i*TAU/5,(i+1)*TAU/5,.094)
 hole(shape,0,0,.182)
 extr(escape,shape,.93,.185,M.gold,.003,M.light)
 tor(escape,0,0,1.02,R*.663,.031,M.light,64)
 disc(escape,0,0,1.06,.371,.18,M.steel)
 screw(escape,0,0,1.18,.235)
 const forkCore=group(fork);forkCore.rotation.z=axis
 const lifts=[]
 for(let j=0;j<2;j++){
  const points=H.stones[j].map(p=>times(sub(p,H.pinAxis),R))
  const k=group(forkCore);extr(k,poly(points),.93,.308,M.ruby,.003,M.jewel);lifts.push(k)
  const q=times(sum(points[2],points[3]),.5),hand=j?1:-1
  beam(forkCore,[0,0],[.36,hand*1.16],.375,1.3,.2,M.damask,true)
  beam(forkCore,[.36,hand*1.16],q,.34,1.3,.2,M.damask,true)
  beam(forkCore,q,sum(q,times(sub(points[0],points[3]),.29)),.319,1.16,.36,M.steel,true)
 }
 const reach=H.spacing*Math.cos(H.bank)-H.pin*Math.cos(H.halfArc+H.bank)
 const nose=reach-.075
 block(forkCore,[[-.19,-.16],[1.36,-.14],[nose-.5,-.16],[nose-.25,-.36],[nose-.045,-.368],[nose,-.115],[nose-.49,-.115],[nose-.49,.115],[nose,.115],[nose-.045,.368],[nose-.25,.36],[nose-.5,.16],[1.36,.14],[-.19,.16]],1.31,.206,M.damask)
 disc(forkCore,0,0,1.334,.339,.25,M.steel)
 rose(forkCore,0,0,1.415,.258)
 const support=group(esc,...P);support.rotation.z=axis
 for(let side of [-1,1]){
   const y=(.139+.122)/Math.cos(H.bank)+2*Math.tan(H.bank)
   disc(support,2,side*y,1.14,.122,.61,M.gold)
   disc(support,2,side*y,1.48,.09,.12,M.mirror)
 }
 post(fork,O,-.12,1.37,.132)
 // Impulse jewel sits under the balance; its locus follows the roller.
 const table=group(roller);table.rotation.z=axis
 const rollerDisc=group(table)
 disc(rollerDisc,0,0,1.663,1.02,.25,M.damask)
 beam(table,[0,0],[-H.pin,0],.182,1.605,.135,M.damask,true)
 disc(table,-H.pin,0,1.614,.114,.16,M.jewel)
 disc(table,-H.pin,0,1.325,.112,.46,M.jewel)
 tor(rollerDisc,0,0,1.79,.81,.04,M.gold);batch(rollerDisc)
 post(roller,O,-1.31,2.83,.216,M.steel)
 // Split-spoke balance with poising screws.
 ring(rim,4.51,.377,2.048,.418,M.gold,.071)
 tor(rim,0,0,2.25,4.334,.055,M.light)
 ring(rim,4.108,.081,2.061,.202,M.bronze,.04)
 for(let i=0;i<3;i++){
  const g=group(rim);g.rotation.z=i*TAU/3+.4
  block(g,[[0,-.169],[3.56,-.12],[4.15,-.46],[4.22,-.36],[4.22,.36],[4.15,.46],[3.56,.12],[0,.169]],2.04,.263,M.brass)
 }
 for(let i=0;i<18;i++){
  const a=i*TAU/18+.4,p=polar(4.369,a)
  if(i%3===0)screw(rim,...p,2.25,.157,a+.52)
  else disc(rim,...p,2.25,.095,.039,M.bronze)
 }
 disc(rim,0,0,2.119,.49,.32,M.rose)
 const hair=ribbon(spring,580,M.cobalt,2.474,.076,.165)
 const stud=sum(B,polar(3.36,.45))
 post(spring,polar(3.36,.45),2.36,2.828,.19,M.gold)
 tor(spring,0,0,2.4,.45,.085,M.blued)
 rose(spring,0,0,2.64,.495)
 // Bridge and cock edges carry broad mirror-polished anglage.
 block(arch,[[-15.63,1.1],[-15.55,5.2,-11.3,10.35],[-6,15.4,1.6,15.9],[6.3,15.7,10.67,11.26],[8.21,9.49],[6.8,10.2,3.2,10.29],[.4,10.4,-.23,11.22],[-4.5,14.3,-10.9,10.02],[-13,7.88,-12.4,5.64],[-11.8,2,-15.63,1.1]],1.94,.72,M.bars)
 block(leftBar,[[-15.7,.46],[-15.74,-4.02,-12.69,-9.1],[-11.2,-11.28,-7.24,-13.98],[-4.3,-15.26,-.72,-15.74],[-3.21,-13.56,-6.8,-11.98],[-8.4,-10.36,-7.1,-7.42],[-6.18,-5.85,-3.98,-5.52],[-2.06,-5.3,-2.69,-3.92],[-3.4,-2.85,-6.0,-3.38],[-10.07,-4.48,-10.84,-2.51],[-11.82,1.04,-15.7,.46]],1.448,.68)
 rose(leftBar,...C,1.79,.848)
 ring(leftBar,.396,.068,1.15,.91,M.steel,.014,...C)
 block(lowerBar,[[2.4,-15.58],[3.63,-13.21,4.13,-11.37],[4.44,-9.05,1.32,-9.22],[-.16,-9.88,-1.12,-8.99],[-1.74,-7.29,1.49,-7.45],[5.4,-7.29,6.79,-10.71],[6.86,-12.9,7.9,-13.3],[5.34,-14.93,2.4,-15.58]],1.534,.59,M.bars,[[0,-8.6,.352]])
 rose(lowerBar,...D,1.804,.74)
 for(const [x,y,z,s] of [[-14.14,3.73,2.3,.65],[-6.68,12.79,2.3,.49],[3.33,13.09,2.3,.72],[8.17,11.31,2.3,.42],[-13.56,-3.6,1.79,.66],[-9.49,-9.21,1.78,.53],[4.95,-12.32,1.84,.57]]){
   const plate=y>0?arch:(x<0?leftBar:lowerBar)
   disc(plate,x,y,z+.004,s*.72,.037,M.shadow)
   tor(plate,x,y,z+.022,s*.771,.032,M.mirror)
   capScrew(x>2||x<-13?bolts:plate,x,y,z+.044,s,x*.48,true)
 }
 // Removable upper bridge covering the winding works.
 block(upper,[[1,13.35],[3.07,8.29,3.59,4.48],[3.76,2.8,6.27,3.05],[7.19,3.6,7.19,5.87],[7.45,9.12,10.89,8.8],[13.6,7.9,15.87,2.05],[15.66,5.95,12.17,9.09],[6.01,14.26,1,13.35]],2.12,.54)
 rose(upper,...idler,2.41,.77)
 capScrew(upper,9.28,10.07,2.424,.47,.65,true)
 // Hairspring bridge and regulator, removable for observation.
 block(cover,[[15.53,-.23],[15.16,-4.26,12.15,-5.17],[11.25,-5.27,10.21,-5.05],[8.27,-4.98,8.77,-6.46],[9.33,-7.86,11.43,-7.41],[14.63,-6.6,15.53,-.23]],2.966,.423)
 rose(cover,...B,3.177,.693)
 capScrew(cover,13.73,-4.84,3.245,.374,.65,true)
 const index=group(esc,...B)
 beam(index,[0,0],[3.468,0],.25,2.742,.155,M.brass,true)
 for(let dx of [-.124,.124])post(index,[3.34+dx,0],2.325,2.78,.05,M.steel)
 for(const item of [...fasteners,arch,leftBar,lowerBar,bolts,shaft,escape,roller,rim,fork,support,index,...rotors.filter(v=>v!==shaft),casePlate,sockets,bridge,upper,cover])batch(item)
 for(let [k,g] of train.entries())S.dress(g.node,k)
 for(let [g,k] of [[casePlate,7],[reservoir,0],[escape,4],[support,5],[fork,5],[roller,6],[spring,6],[rim,6],[index,6]])S.dress(g,k)
 let coiled=-99,previous=-99,reg=-99
 function tick(a,pose){
   const w=TAU*pose.secs/3600
   for(let k of train)k.node.rotation.z=w*k.r
   for(let k of motionW)k.node.rotation.z=w*k.r
   for(let k of wind){const turn=a.turns*TAU/3;if(k.node===shaft)k.node.rotation.x=turn*k.r;else k.node.rotation.z=turn*k.r}
   escape.rotation.z=pose.esc
   fork.rotation.z=pose.lever
   rim.rotation.z=roller.rotation.z=pose.swing
   index.rotation.z=.45-(.26+(1.003-a.tune)*47.45)
   if(coiled!==a.turns||Math.abs(previous-pose.secs)>.15){
    click.rotation.z=H.clickAngle(ratchet.rotation.z)
    mainCoil(TAU*a.turns/3,TAU*(-9.4)+w/8,true)
    coiled=a.turns;previous=pose.secs
   }
   if(reg!==pose.swing){hair(.45-TAU*13.31+pose.swing,.45);reg=pose.swing}
 }
 return {arch,leftBar,lowerBar,fasteners,pawl,base,levels,reservoir,rollerDisc,bolts,casePlate,going,bridge,upper,cover,winding,motion,sockets,esc,escape,fork,support,roller,rim,spring,index,tick,train,wind,motionW}
}