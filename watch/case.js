'use strict';
function Casework(S,F){
 const H=Horology,T=THREE,{Pi,TAU,deg,polar,sum,rot,angle,len}=H,{obj,metal,tex,M,random}=S
 const {group,mesh,uv,lathe,ring,disc,tor,box,beam,poly,hole,extr,rose,screw,batch}=F
 const shell=group(obj),face=group(obj),glass=group(obj),hands=group(obj)
 // Longitudinally brushed case band with continuous rounded bright-cut lips.
 ring(shell,20.22,2.65,-.03,6.9,M.satin,.63)
 ring(shell,18.04,.5,.05,6.8,M.shadow,.24)
 for(const [z,r,h,m] of [[-3.68,19.88,.8,M.edge],[-4.18,19.5,.43,M.rose],[-4.5,18.95,.52,M.edge],[3.03,20.35,.88,M.edge],[3.52,20.0,.42,M.rose],[3.73,19.87,.23,M.edge]]){
  ring(shell,r,r-17.55,z,h,m,Math.min(.2,h*.36))
 }
 for(let [z,r,t] of [[2.1,20.21,.064],[-2.55,20.21,.076],[-3.04,20.14,.087],[3.7,17.77,.084]])tor(shell,0,0,z,r,t,M.edge)
 disc(shell,0,0,-4.42,17.56,.42,M.satin)
 disc(shell,0,0,-4.69,17.0,.16,M.satin)
 for(let r of [8.3,8.5,15.8,16,16.5,18.45])tor(shell,0,0,r>17?-4.75:-4.78,r,.04,M.edge)
 for(let i=0;i<8;i++)screw(shell,...polar(18.45,i*Pi/4+.16),-4.81,.37,.5+i)
 for(let r of [12,12.14,14.55,15.8,16.35,17.2])tor(shell,0,0,-4.19,r,.049,M.edge)
 for(let i=0;i<12;i++){
  let [x,y]=polar(16.78,(i+.3)*TAU/12)
  disc(shell,x,y,-4.189,.34,.074,M.bronze)
  tor(shell,x,y,-4.13,.362,.045,M.edge)
  disc(shell,x,y,-4.126,.213,.02,M.shadow)
 }
 // Engine-turned case back, viewed from the outside.
 const med=group(shell,0,0,-4.79);med.rotation.y=Pi
 disc(med,0,0,0,8.29,.12,M.gun)
 tor(med,0,0,.062,7.85,.058,M.light)
 for(let i=0;i<48;i++){
   let a=TAU*i/48
   tor(med,...polar(3.26,a),.081,4.29,.014,M.edge,96)
   beam(med,polar(i%4?15.37:14.94,a),polar(15.66,a),.088,.048,.075,M.edge)
 }
 disc(med,0,0,.105,1.44,.12,M.satin)
 rose(med,0,0,.162,.93)
 // Cast tapered lugs with real strap bars.
 for(let sign of [-1,1])for(let side of [-1,1]){
  let l=group(shell)
  const outline=new T.Shape()
  outline.moveTo(7.6,17.0);outline.lineTo(12.94,14.6)
  outline.bezierCurveTo(12.35,17.6,11.85,21,11.36,25.0)
  outline.lineTo(9.69,25.08);outline.lineTo(9.69,19.2);outline.lineTo(7.6,17.0)
  const lug=extr(l,outline,-.5,4.52,M.satin,.42,M.edge)
  let v=lug.geometry.attributes.position
  for(let i=0;i<v.count;i++){let y=v.getY(i),d=Math.max(0,(y-16)/9);v.setZ(i,v.getZ(i)*(1-.33*d)-2.9*d*d)}
  lug.geometry.computeVertexNormals()
  l.scale.set(side,sign,1)
  let bar=group(shell,0,22.65*sign,-2.1);bar.rotation.y=Pi/2
  if(side===1)disc(bar,0,0,0,.61,22.3,M.steel)
  disc(bar,0,0,side*11.22,.66,.29,M.rose)
 }
 const crown=group(obj)
 const knob=group(crown,21.99,0,H.faceDrive.z);knob.rotation.y=Pi/2
 disc(knob,0,0,-1.62,1.48,1.8,M.bronze)
 disc(knob,0,0,-.73,2.4,.48,M.edge,.175)
 disc(knob,0,0,.42,2.77,2.25,M.rose,.29)
 disc(knob,0,0,1.62,2.29,.38,M.edge,.16)
 tor(knob,0,0,1.8,1.82,.09,M.edge)
 disc(knob,0,0,1.85,1.68,.14,M.satin,.06)
 for(let i=0;i<46;i++){
  let a=TAU*i/46,g=group(knob,...polar(2.73,a),.42)
  g.rotation.z=a
  lathe(g,[[0,-1.02],[.13,-.99],[.165,-.855],[.165,.855],[.13,.99],[0,1.02]],M.edge,0,0,0,8)
 }
 // Leather pebble-grain map and independent relief. A curved surface closes around each spring bar.
 const leatherCanvas=tex(1024,2048,(c,w,h)=>{
   c.fillStyle='#3a2018';c.fillRect(0,0,w,h)
   for(let j=-1;j<=10;j++){
    const rows=4+(j%3===0?1:0)
    for(let i=-1;i<=rows;i++){
      let x=i*w/rows+(j%2)*72,y=j*h/10
      let a=w/rows-6,b=h/10-6;
      let light=c.createLinearGradient(x,y,x+a*.13,y+b)
      ;['#402018','#9a7161','#a77e68','#966e5c','#542c21'].forEach((v,k)=>light.addColorStop([0,.056,.5,.92,1][k],v))
      c.fillStyle=light;c.beginPath();c.roundRect(x+3,y+2,a+3,b+2,[12+random()*14,14,14+random()*19,10]);c.fill()
    }
   }
   for(let i=0;i<18500;i++){
     const x=random()*w,y=random()*h,r=.6+2.4*random()
     c.fillStyle='rgba(39,12,8,.29)';c.beginPath();c.ellipse(x,y,r*.83,r*.52,.33,0,TAU);c.fill()
     c.fillStyle='rgba(245,190,164,.24)';c.fillRect(x-r*.65,y+r*.66,r*1.3,.93)
   }
   const d=c.getImageData(0,0,w,h)
   for(let i=0;i<d.data.length;i+=4){const v=(random()-.5)*49;for(let k=0;k<3;k++)d.data[i+k]+=v}
   c.putImageData(d,0,0)
 },true)
 const calf=metal(0x45271e,.32,.069,{map:leatherCanvas,bumpMap:leatherCanvas,bumpScale:.77})
 const wax=metal(0xb88d6d,.64,.05)
 for(const sign of [-1,1]){
  const p=group(shell);p.rotation.z=sign>0?0:Pi
  function shape(x,t){
    let y=20.6+42*t,z=-1.27-3*t-60*t*t-12*t*t*t
    const k=t*11.1,rows=Math.floor(k)%3===0?5:4
    const xd=(x+1)*.5*rows-(Math.floor(k)%2)*.07*rows
    const lobe=Math.pow(Math.max(0,Math.abs(Math.sin(Pi*xd)*Math.sin(Pi*k))),.33)
    z+=.14*(lobe-.65)
    return new T.Vector3(x*(9.5-.91*t),y,z+1.23*(1-x*x)-.68*Math.pow(Math.abs(x),16)+.136*Math.sin(t*69.74-1.57))
  }
  let a=[],tri=[],u=[]
  for(let i=0;i<=160;i++)for(let j=0;j<=48;j++){
   const x=j/24-1,t=i/160,pt=shape(x,t)
   a.push(...pt.toArray());u.push(j/48,t*1.11)
   if(j&&i){let k=i*49+j;tri.push(k-50,k-49,k,k-50,k,k-1)}
  }
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(tri);g.computeVertexNormals()
  mesh(p,g,calf)
  const back=mesh(p,g,metal(0x301e1a,.62,0));back.material.side=T.DoubleSide;back.position.z=-1.48
  for(const s of [-1,1]){
   const pts=Array.from({length:64},(_,i)=>shape(s,i/63))
   mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts),60,.69,8,false),metal(0x301a15,.54,.06)).position.z=-.43
   for(let j=0;j<29;j++){
     const x=s*.874,t=.032+j*.029
     const A=shape(x,t),B=shape(x,t+.019),m=A.clone().lerp(B,.5);m.z+=.11
     mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3([A,m,B]),6,.088,7),wax)
     for(const h of [A,B])disc(p,h.x,h.y,h.z+.025,.135,.038,M.shadow,.006,12)
   }
  }
  const end=group(p,0,21.84,-1.89);end.rotation.y=Pi*.5;disc(end,0,0,0,1.51,18.98,calf,.22)
 }
 // Engine-turned dial: two intersecting rose-engine cuts on an indigo sunburst.
 const relief=tex(2048,2048,(c,w,h)=>{
   const img=c.createImageData(w,h)
   for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const x=i-w/2,y=j-h/2,r=Math.hypot(x,y),a=Math.atan2(y,x)
    let v=128+17*Math.sin(a*228+1.3*Math.sin(a*13+r*.063))+12*Math.sin(a*228+.89*Math.sin(r*.11-a*13))
    v+=Math.cos(a*456+r*.059)*10+Math.sin(a*810)*6+(random()-.5)*14
    const k=(j*w+i)*4;img.data[k]=img.data[k+1]=img.data[k+2]=v;img.data[k+3]=255
   }
   c.putImageData(img,0,0)
 })
 const lacquer=metal(0x1a3954,.37,.69,{map:relief,bumpMap:relief,bumpScale:.143})
 lacquer.customProgramCacheKey=()=>'wave';
 lacquer.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec2 q=vMapUv-.5;float radius=length(q),a0=atan(q.y,q.x);
    float cut=diffuseColor.r/.00517;
    float spoke=sin(96.*a0+sin(radius*101.+a0*9.)*1.95);
    float lightAng=a0+normal.x*.95+normal.y*.6;
    float glow=pow(abs(cos(lightAng*2.+.18)),4.);
    float vignette=1.-smoothstep(.245,.51,radius)*.78;
    vec3 steel=vec3(.057,.141,.25);
    float g=cut*cut*cut;
    outgoingLight=(outgoingLight*.48+steel*((.36+glow*.82)*g+spoke*.17+.23))*vignette;
    #include <opaque_fragment>`)
 }
 const d=disc(face,0,0,3.66,17.58,.45,lacquer,.11,256)
 uv(d.geometry,35.2,0)
 ring(face,17.66,.27,3.86,.23,M.edge,.05)
 ring(face,17.35,1.41,3.908,.062,M.dial,.02)
 for(let r of [15.94,16.04,17.19,17.34])tor(face,0,0,3.962,r,.021,M.light)
 // Resolved facets on every applied hour marker and hand.
 function facets(p,outline,z,h,mats){
  let v=[],ms=[]
  for(let i=0;i<outline.length;i++){
   let a=outline[i],b=outline[(i+1)%outline.length]
   v.push(...a,z,...b,z,0,0,z+h);ms.push(i%mats.length)
  }
  let g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals()
  for(let i=0;i<ms.length;i++)g.addGroup(i*3,3,ms[i])
  const n=mesh(p,g,mats);n.userData.live=true;return n
 }
 const mirror=[M.edge,M.light,M.satin,M.rose]
 for(let i=0;i<60;i++){
   let a=Pi/2-i*TAU/60
   box(face,...polar(i%5?16.81:16.67,a),3.964,i%5?.555:.88,i%5?.059:.123,.044,i%5?M.white:M.light,a)
   if(i%5||i===30)continue
   const big=(i===0||i===15||i===45),size=big?3.84:3.17
   for(let k of i?[0]:[-.57,.57]){
    let [x,y]=rot([15.5-size/2,k],a),g=group(face,x,y,0)
    g.rotation.z=a;
    const h=(i?big?.56:.43:.395),m=size/2
    extr(g,poly([[-m,-h*.65],[m,-h],[m,h],[-m,h*.65]]),4.013,.225,M.rose,.05,M.edge)
    facets(g,[[-m,-h*.65],[m,-h],[m,h],[-m,h*.65]],4.125,.18,mirror)
   }
 }
 const small=group(face,...H.second,0)
 disc(small,0,0,3.94,4.78,.14,M.dial)
 tor(small,0,0,4.024,4.76,.068,M.light)
 for(let i=0;i<34;i++)tor(small,0,0,4.013,.35+i*.107,.018,M.gun,72)
 for(let i=0;i<60;i++){
  let a=i*TAU/60;box(small,...polar(i%5?4.41:4.31,a),4.04,i%5?.29:.54,i%5?.036:.096,.04,M.white,a)
 }
 function hand(p,l,w,z){
  const n=group(p)
  let outline=[[-1.36,0],[0,-w*.7],[l*.25,-w],[l,0],[l*.25,w],[0,w*.7]]
  extr(n,poly(outline),z,.095,M.rose,.022,M.edge)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute([0,0,z+.24,l*.25,-w,z+.06,l,0,z+.06,0,0,z+.24,l,0,z+.06,l*.25,w,z+.06,0,0,z+.24,-1.36,0,z+.06,l*.25,-w,z+.06,0,0,z+.24,l*.25,w,z+.06,-1.36,0,z+.06],3))
  g.computeVertexNormals();g.addGroup(0,3,0);g.addGroup(3,3,1);g.addGroup(6,6,0)
  mesh(n,g,[M.edge,M.rose])
  disc(n,0,0,z+.11,w*1.34,.26,M.edge,.05)
  return n
 }
 let hr=hand(hands,10.7,.79,4.63),min=hand(hands,15.86,.501,5.095)
 const sec=group(hands,...H.second,0)
 beam(sec,[-1.68,0],[4.4,0],.13,4.23,.125,M.light)
 disc(sec,0,0,4.29,.375,.18,M.edge);disc(sec,0,0,4.4,.16,.078,M.blued)
 const cap=group(hands)
 disc(cap,0,0,5.42,.39,.127,M.blued,.052)
 disc(hands,0,0,4.51,.375,1.6,M.gold)
 disc(sec,0,0,4.065,.192,.51,M.gold)
 ring(shell,19.83,1.57,4.09,.89,M.rose,.274)
 ring(shell,19.55,1.29,4.59,.34,M.edge,.144)
 ring(glass,18.22,.68,5.28,1.06,M.rose,.22)
 tor(glass,0,0,5.79,17.94,.099,M.edge)
 tor(glass,0,0,5.15,17.85,.13,M.bronze)
 tor(glass,0,0,5.26,17.54,.073,M.edge)
 const crystal=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{},vertexShader:`
 varying vec3 N;varying vec3 p;
 void main(){N=normalize(normalMatrix*normal);p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,fragmentShader:`
 varying vec3 N;varying vec3 p;
 void main(){
 vec3 n=normalize(N);float r=length(p.xy)/17.6;
 float u=(p.x*.8+p.y*.6)/17.6+dot(n.xy,vec2(.55,.37));
 float edge=pow(r,28.);
 float stripe=smoothstep(.66,1.1,u)*(1.-smoothstep(1.09,1.13,u));
 float a=.016+.206*stripe+.245*exp(-pow(abs(u+.91)*7.,2.))+.26*edge+.055*pow(1.-abs(n.z),2.);
 gl_FragColor=vec4(.81,.91,1.,a);
 }`})
 S.sapphire(lathe(glass,[[17.53,5.2],[17.53,5.68],[17.49,5.87],[17.32,6.01],[17.1,6.08],[16.9,6.105],[14,6.22],[10,6.32],[3,6.42],[0,6.43]],crystal,0,0,0,224))
 for(const o of [crown,shell,hr,min,sec,cap,hands,face,glass])batch(o)
 return {shell,crown,glass,face,hands,hr,min,sec,cap,tick(state,pose){
  const t=pose.secs+10*3600+9*60+33;
  hr.rotation.z=Pi/2-t*TAU/43200
  min.rotation.z=Pi/2-t*TAU/3600
  sec.rotation.z=Pi/2-t*TAU/60
  crown.rotation.x=-state.turns*TAU
 }}
}