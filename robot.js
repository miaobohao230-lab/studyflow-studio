'use strict';
// Millimetre-like scene units. The round plinth is the origin of the robot cell.
function articulatedLine(surface){
 const T=THREE, V=T.Vector3, PI=Math.PI,{cos,sin,atan2,hypot,acos}=Math;
 const renderer=new T.WebGLRenderer({canvas:surface,antialias:true,alpha:true,powerPreference:'high-performance'});
 renderer.setClearColor(0x0,0);
 renderer.toneMapping=T.ACESFilmicToneMapping;
 renderer.toneMappingExposure=.78;
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-542,1130,446,-495,1,4500);
 const elev=.289;
 cam.position.set(0,2100*sin(elev),2100*cos(elev));cam.lookAt(0,0,0);
 // Studio HDR light cards, floor bounce, cool rims and narrow highlight strips.
 const texels=new Float32Array(512*256*4);
 for(let j=0;j<256;j++)for(let i=0;i<512;i++){
   const u=i/512,v=j/256,l=(u-.5)*PI*2,b=(v-.5)*PI;
   const x=cos(l)*cos(b),y=sin(b),z=sin(l)*cos(b);
   const soft=(a,w)=>Math.exp(-Math.pow(Math.abs(a/w),12));
   let k=.012+.105*Math.max(0,y)+.17*Math.exp(-((y+.42)**2)/.034);
   let warm=soft(x+.74,.23)*soft(y-.43,.36)*9+soft(x+.32,.026)*soft(y,.65)*3;
   let cool=soft(x-.74,.13)*soft(y-.48,.43)*8+(z<0?soft(y-.34,.09)*14:0);
   let top=soft(y-.96,.048)*7+soft(y-.08,.026)*3+soft(y+.48,.027)*1.4;
   texels.set([k+warm+cool*.62+top,k+warm*.7+cool*.8+top,k+warm*.44+cool+top,1],(j*512+i)*4)
 }
 const hdr=new T.DataTexture(texels,512,256,T.RGBAFormat,T.FloatType);
 hdr.mapping=T.EquirectangularReflectionMapping;hdr.needsUpdate=true;
 const gen=new T.PMREMGenerator(renderer);scene.environment=gen.fromEquirectangular(hdr).texture;hdr.dispose();gen.dispose();
 function lamp(color,power,x,y,z){let l=new T.DirectionalLight(color,power);l.position.set(x,y,z);scene.add(l)}
 lamp(0xffdbba,1.9,-5,6,2);lamp(0xbfdaff,2.4,4,6,-5);lamp(0xff8942,.4,0,-5,6);
 const mat=(color,metalness=.75,roughness=.255)=>new T.MeshStandardMaterial({color,metalness,roughness});
 const enamel=mat(0xf44d01,.38,.26),red=mat(0xac3104,.46,.31),silver=mat(0xb6ada8,.93,.26),shiny=mat(0xe6e0da,.94,.14),gun=mat(0x343740,.86,.28),coal=mat(0x09080b,.38,.49),rubber=mat(0x111013,.22,.42),brass=mat(0xd39451,.85,.22);
 function group(parent,x=0,y=0,z=0){const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
 function mesh(parent,geo,m,x,y,z){let obj=new T.Mesh(geo,m);obj.position.set(x,y,z);parent.add(obj);return obj}
 function block(parent,x,y,z,a,b,c,m,bevel=0){
  if(!bevel)return mesh(parent,new T.BoxGeometry(a,b,c),m,x,y,z);
  const shape=new T.Shape(),w=a/2-bevel,h=b/2-bevel;
  shape.moveTo(-w,h);shape.lineTo(w,h);shape.lineTo(w,-h);shape.lineTo(-w,-h);shape.closePath();
  const geo=new T.ExtrudeGeometry(shape,{depth:c-2*bevel,bevelThickness:bevel,bevelSize:bevel,bevelSegments:3});geo.center();
  return mesh(parent,geo,m,x,y,z)
 }
 function disk(g,x,y,z,r,h,m,axis='y',sides=48,r2=r){
  let c=mesh(g,new T.CylinderGeometry(r,r2,h,sides),m,x,y,z);
  if(axis==='z')c.rotation.x=PI/2;
  if(axis==='x')c.rotation.z=-PI/2;
  return c
 }
 function ring(g,x,y,z,r,b,m){return mesh(g,new T.TorusGeometry(r,b,7,48),m,x,y,z)}
 function screw(g,x,y,z,r){
   disk(g,x,y,z,r,r*.6,shiny,'z',12);
   disk(g,x,y,z+r*.32,r*.61,.5,coal,'z',6)
 }
 // Batch rigid parts by material, keeping the animated pivot hierarchy intact.
 function fuse(parent){
   const parts=new Map();
   for(let n of [...parent.children]){
    if(!n.isMesh)continue;
    n.updateMatrix();const a=n.geometry.index?n.geometry.toNonIndexed():n.geometry;
    a.applyMatrix4(n.matrix);let list=parts.get(n.material)||[];list.push(a);parts.set(n.material,list);parent.remove(n)
   }
   for(const [mat,list] of parts){
    const geo=new T.BufferGeometry();
    for(const key of ['position','normal']){
     const dest=new Float32Array(list.reduce((s,e)=>s+e.attributes[key].array.length,0));let pos=0;
     for(const e of list){dest.set(e.attributes[key].array,pos);pos+=e.attributes[key].array.length}
     geo.setAttribute(key,new T.BufferAttribute(dest,3))
    }
    mesh(parent,geo,mat,0,0,0)
   }
 }
 const root=group(scene);
 for(const [y,r,h,m,r2] of [[4,89,8,gun],[10,83,5,shiny],[15,80,6,red],[24,78,14,enamel,81],[35,67,11,enamel,77],[46,62,12,enamel],[55,61,6,red],[60,61,5,gun],[64,60,4,silver],[78,55,26,enamel]])disk(root,0,y,0,r,h,m,'y',64,r2);
 for(let j=0;j<10;j++){
  let x=72*cos(j*PI*.2),z=72*sin(j*PI*.2);
  disk(root,x,31,z,5,4,gun);disk(root,x,34,z,3.9,4,shiny,'y',6)
 }
 block(root,0,93,-30,92,74,64,enamel,8);
 function joint(g,r,z,depth=90){
   disk(g,0,0,z,r,depth,enamel,'z',64);
   for(let sign of [-1,1]){
    let edge=z+sign*depth*.5;
    disk(g,0,0,edge,r*.96,7,red,'z');disk(g,0,0,edge+sign*4,r*.94,6,gun,'z');
    disk(g,0,0,edge+sign*10,r*.86,9,enamel,'z');
    disk(g,0,0,edge+sign*16,r*.77,5,shiny,'z');disk(g,0,0,edge+sign*20,r*.69,5,silver,'z');
    ring(g,0,0,edge+sign*23,r*.42,1,gun);
    disk(g,0,0,edge+sign*23,r*.39,2,gun,'z');
    disk(g,0,0,edge+sign*24,r*.35,3,silver,'z');
    if(sign>0)for(let i=0;i<6;i++)screw(g,r*.57*cos(i*PI/3),r*.56*sin(i*PI/3),edge+24,r*.073)
   }
 }
 const base=group(root,0,116,0);joint(base,58,3,105);
 const L=202,M=228;
 const upper=group(base),elbow=group(upper,L,0,0),fore=group(elbow),wrist=group(fore,M,0,0);
 function cast(g,len,z,depth,ra,rb){
   const f=new T.Shape();
   f.moveTo(0,-ra);f.bezierCurveTo(55,-ra,42,-rb+7,len,-rb);
   f.lineTo(len,rb);f.bezierCurveTo(50,rb-7,52,ra,0,ra);f.closePath();
   mesh(g,new T.ExtrudeGeometry(f,{depth:depth-14,bevelThickness:7,bevelSize:7,bevelSegments:5,curveSegments:22}),enamel,0,0,z-depth/2+7)
 }
 cast(upper,L,24,49,38,30);joint(elbow,48,9,86);
 cast(fore,M,-6,54,30,19);
 for(const [x,r,l,m] of [[53,40,6,gun],[61,39,9,enamel],[126,34,120,enamel],[171,35,4,red],[183,34,4,gun],[194,32,12,enamel],[205,29,7,gun]])disk(fore,x,0,-6,r,l,m,'x',48,x===126?38:r);
 for(let i=0;i<6;i++)screw(fore,162,23*cos(i*PI/3),-5+24*sin(i*PI/3),2);
 joint(wrist,33,0,57);
 for(const [y,r,l,m] of [[-25,30,24,enamel],[-40,32,9,enamel],[-46,31,4,gun],[-53,28,9,coal],[-60,27,5,shiny],[-67,21,10,gun],[-75,20,8,silver],[-82,20,7,gun]])disk(wrist,0,y,0,r,l,m);
 const tool=group(wrist,0,-86,0);
 block(tool,0,0,0,56,15,32,gun,3);
 const jaws=[-1,1].map(k=>{
  const jaw=group(tool);
  const bar=block(jaw,k*9,-15,0,15,41,19,silver,2);bar.rotation.z=k*.55;
  block(jaw,19*k,-50,0,11,48,15,gun,2);
  block(jaw,17*k,-69,0,12,16,15,shiny,1);
  block(jaw,12*k,-69,0,2,13,16,rubber);
  for(const [x,y] of [[0,-3],[19,-29],[19,-64]])screw(jaw,x*k,y,10,3);
  fuse(jaw);return jaw
 });
 for(let g of [root,base,upper,elbow,fore,wrist,tool])fuse(g);
 // Flexible harness with fixed retainers along both castings.
 const wire=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,12),rubber,172);
 const clamps=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,20),silver,8);
 scene.add(wire,clamps);wire.frustumCulled=clamps.frustumCulled=false;
 const cord=new T.Object3D(),up=new V(0,1,0),direction=new V();
 function cable(){
  function point(g,x,y,z){return g.localToWorld(new V(x,y,z))}
  let pts=[point(root,-54,40,0),point(base,-77,-8,24),point(upper,36,60,29),point(upper,141,54,29),point(elbow,-8,63,30),point(elbow,27,64,10),point(fore,71,53,3),point(fore,178,48,4),point(fore,226,43,0),point(wrist,38,14,0),point(wrist,29,-29,0)];
  
  const path=new T.CatmullRomCurve3(pts).getPoints(172);let c=0;
  for(let j=0;j<172;j++){
   const a=path[j],b=path[j+1];direction.subVectors(b,a);let len=direction.length();
   cord.position.copy(a).lerp(b,.5);cord.quaternion.setFromUnitVectors(up,direction.normalize());
   let r=j%2?6.4:5.3;cord.scale.set(r,len+.56,r);cord.updateMatrix();wire.setMatrixAt(j,cord.matrix);
   if([10,37,54,68,110,129,145,165].includes(j)){cord.scale.set(8,8,8);cord.updateMatrix();clamps.setMatrixAt(c++,cord.matrix)}
  }
  wire.instanceMatrix.needsUpdate=clamps.instanceMatrix.needsUpdate=true;
 }
 // The part is a hollow machined flange. Each bore has a lip, wall and bolt circle.
 const stock=group(scene),carrier=group(scene),blank=group(scene);
 block(blank,0,0,0,53,44,52,silver,4);
 block(stock,0,0,0,53,44,52,silver,4);
 for(let face of [0,1,2]){
  let f=group(stock);
  if(face===1)f.rotation.x=-PI/2;
  if(face===2)f.rotation.y=-PI/2;
  let z=face===1?22:26;
  disk(f,0,0,z,18,3,gun,'z',32);
  ring(f,0,0,z+2,17,1.8,shiny);
  disk(f,0,0,z+2,14,1,coal,'z',32);
  ring(f,1,-1,z+2.5,12,1,silver);
  ring(f,2,-2,z+2.7,10,1,gun);
  for(let i of [-1,1])for(let k of [-1,1])screw(f,i*20,k*17,z,2.3);
  fuse(f)
 }
 fuse(stock);
 block(carrier,0,5,0,66,10,61,gun,1);
 block(carrier,0,12,0,64,4,59,shiny,1);
 block(carrier,0,15,0,58,3,57,coal,1);
 fuse(carrier);
 // Folding case around the pallet. Side walls rise, two lids pivot and the tape rolls on.
 const paper=mat(0x99512a,.02,.78),tan=mat(0xc58643,.13,.46),ink=mat(0x44240c,.1,.7);
 function makeCase(){
  const base=group(scene),walls=group(base);
  for(const j of [-1,1]){
   block(walls,0,31,j*32,72,62,1.8,paper,.5);
   block(walls,j*35,31,0,2,62,63,paper,.45);
   block(walls,j*35,61.9,0,2,.6,63,tan)
  }
  for(let i=0;i<10;i++)block(walls,-28+i*1.35,9,33.1,i%3===0?1:.48,8,.35,ink);
  fuse(walls);
  const lids=[-1,1].map(k=>{
   const l=group(base);
   block(l,-17.8*k,0,0,35.6,1.65,65,paper,.45);
   block(l,-35.1*k,.72,0,.6,.6,64,ink);return l
  });
  const strip=group(base);
  block(strip,0,63.6,-32.5,13,.8,65,tan);
  block(strip,0,64,-32.5,.42,.22,65,ink);
  const seal=block(base,0,53,33.2,13,20,.9,tan);
  const ease=ProductionLine.ease;
  return {base,fold(t){
   const h=ease(t,0,.34);
   walls.scale.y=h;
   lids.forEach((l,i)=>{
    l.position.set(i?35.8:-35.8,62.2*h,0);
    l.rotation.z=(i?-1:1)*(1-ease(t,.34,.715))*.99;
    l.scale.x=Math.max(.001,h)
   });
   strip.position.z=32.5;strip.scale.z=ease(t,.73,.947);
   seal.visible=t>.947;seal.scale.y=ease(t,.947,1);seal.position.y=63-10*seal.scale.y;
   strip.visible=t>.73
  }}
 }
 const cases=[makeCase(),makeCase(),makeCase()];
 function batch(proto,max){
  proto.updateMatrixWorld();let draws=[];
  proto.traverse(node=>{
   if(!node.isMesh)return;
   let item=new T.InstancedMesh(node.geometry,node.material,max);item.frustumCulled=false;
   scene.add(item);draws.push({item,local:node.matrixWorld.clone()})
  });
  scene.remove(proto);let obj=new T.Object3D(),mt=new T.Matrix4();
  return list=>{
   list.forEach(([x,y,z,turn,f],i)=>{
    obj.position.set(x,y,z);obj.rotation.y=turn;obj.scale.setScalar(f);obj.updateMatrix();
    for(let {item,local} of draws)item.setMatrixAt(i,mt.multiplyMatrices(obj.matrix,local))
   });
   for(let {item} of draws){item.count=list.length;item.instanceMatrix.needsUpdate=true}
  }
 }
 const parts=batch(stock,24),sleds=batch(carrier,24),blanks=batch(blank,3);
 const pose=(x,y,z,grip,twist)=>{
   let f=hypot(x,z),h=y+155-116;
   const c=(f*f+h*h-L*L-M*M)/(2*L*M);
   let b=-acos(Math.min(1,Math.max(-1,c))),a=atan2(h,f)-atan2(M*sin(b),L+M*cos(b));
   root.rotation.y=-atan2(z,x);
   upper.rotation.z=a;fore.rotation.z=b;wrist.rotation.z=-a-b;
   tool.rotation.y=twist-root.rotation.y;
   jaws[0].position.x=-14-grip*13;jaws[1].position.x=14+grip*13;
   root.updateMatrixWorld();cable()
 };
 let dimension=0;
 function draw(arm,items,scale,phase){
   if(scale!==dimension){renderer.setSize(Math.round(1672*scale),Math.round(941*scale),false);dimension=scale}
   pose(...arm);
   const loads=[],rails=[],raw=[];let cnt=0;
   for(const p of items){
    const x=p.x,y=ProductionLine.bed(x),z=(y-446-32*cos(elev))/sin(elev);
    rails.push([x-542,-32,z,.59,.95]);
    (p.p<.56?raw:loads).push([x-542,5.05+p.lift,z,.59,.95]);
    if(p.wrap>0){
     const c=cases[cnt++];
     c.base.visible=true;c.base.position.set(x-542,-32,z);c.base.rotation.y=.59;
     c.fold(p.wrap)
    }
   }
   for(;cnt<cases.length;cnt++)cases[cnt].base.visible=false;
   parts(loads);sleds(rails);blanks(raw);
   renderer.render(scene,cam)
 }
 function color(hex){enamel.color.set(hex);red.color.set(hex).multiplyScalar(.57)}
 return {draw,color}
}
// The same pick trajectory positions the tool and product. The gripper
// descends before closing and retracts only after release.
function cellPose(ph){
 const s=ProductionLine.ease;
 const x=616+160*s(ph,.275,.485)-160*s(ph,.72,.97);
 const z=(ProductionLine.bed(x)-446-32*Math.cos(.289))/Math.sin(.289);
 const h=103*(1-s(ph,0,.11))+137*s(ph,.175,.30)*(1-s(ph,.47,.57))+103*s(ph,.652,.75);
 const grip=1-s(ph,.11,.172)+s(ph,.58,.65);
 return [x-542,5.05+h,z,grip,.59]
}
function localFrames(surface){
 const ctx=surface.getContext('2d'),frames=new Image();frames.src='arm.webp';
 surface.width=1672;surface.height=941;
 return {color(){},draw(arm,items,scale,phase){
   if(!frames.naturalWidth)return;
   const idx=Math.min(63,Math.round(phase*63));
   ctx.clearRect(0,0,1672,941);
   const tile=(n,x,y)=>ctx.drawImage(frames,n%16*144,3600+Math.floor(n/16)*144,144,144,x-72,y-108,144,144);
   for(const job of items){
    const y=ProductionLine.bed(job.x);
    if(job.lift>0){tile(2,job.x,y);tile(3,job.x,y-job.lift*.958)}
    else tile(job.p<.56?0:job.wrap>0?4+Math.round(job.wrap*27):1,job.x,y)
   }
   ctx.drawImage(frames,idx%8*360,Math.floor(idx/8)*450,360,450,392,0,480,600)
 }};
}