'use strict';
function WatchForms(S){
 const {M,obj,tex,random,metal}=S,T=THREE,H=Horology,{Pi,TAU,rot,sum,sub,times,polar,len,angle,deg}=H
 const group=(p=obj,x=0,y=0,z=0)=>{
  const g=new T.Group();p.add(g);g.position.set(x,y,z);return g
 }
 const mesh=(p,g,m,x=0,y=0,z=0)=>{
  let n=new T.Mesh(g,m);n.position.set(x,y,z);p.add(n);return n
 }
 function uv(g,d,theta=.4){
  const a=g.attributes.position,u=g.attributes.uv,c=Math.cos(theta),s=Math.sin(theta)
  for(let i=0;i<a.count;i++)u.setXY(i,(c*a.getX(i)-s*a.getY(i))/d+.5,(s*a.getX(i)+c*a.getY(i))/d+.5)
  return g
 }
 // Axial solids, including polished bevels. Profiles use the local (radius, height) plane.
 function lathe(p,pr,m,x=0,y=0,z=0,n=128){
   const g=new T.LatheGeometry(pr.map(([r,h])=>new T.Vector2(r,h)),n)
   g.rotateX(Pi/2)
   return mesh(p,g,m,x,y,z)
 }
 function ring(p,r,w,z,h,m,b=.033,x=0,y=0,n=0){
  b=Math.min(b,w*.38,h*.42)
  const a=Math.max(.00001,r-w),t=h/2;
  const pr=[[a,-t+b],[a+b,-t],[r-b,-t],[r,-t+b],[r,t-b],[r-b,t],[a+b,t],[a,t-b],[a,-t+b]]
  const o=lathe(p,pr,m,x,y,z,n||Math.max(32,Math.min(224,Math.ceil(r*14))))
  if(m.map||m.bumpMap)uv(o.geometry,m===M.engine?15:m===M.bars?27:17)
  return o
 }
 function disc(p,x,y,z,r,h,m,b=.018,n=0){return ring(p,r,r,z,h,m,b,x,y,n)}
 function tor(p,x,y,z,r,t,m,n=0){
   return mesh(p,new T.TorusGeometry(r,t,10,n||Math.max(36,Math.ceil(r*16))),m,x,y,z)
 }
 function box(p,x,y,z,w,d,h,m,a=0){
  let n=mesh(p,new T.BoxGeometry(w,d,h),m,x,y,z);n.rotation.z=a;return n
 }
 function beam(p,u,v,w,z,h,m,round=false){
   let t=sub(v,u),a=angle(t)
   if(!round)return box(p,(u[0]+v[0])/2,(u[1]+v[1])/2,z,len(t),w,h,m,a)
   const s=new T.Shape(),r=w/2,l=len(t);s.moveTo(0,-r);s.lineTo(l,-r);s.absarc(l,0,r,-Pi/2,Pi/2,false);s.lineTo(0,r);s.absarc(0,0,r,Pi/2,-Pi/2,false);
   let o=extr(p,s,z,h,m,Math.min(.036,w*.095));o.position.set(u[0],u[1],z);o.rotation.z=a;return o
 }
 function poly(points){
   const s=new T.Shape();s.moveTo(...points[0]);
   for(const v of points.slice(1))s.lineTo(...v);s.closePath();return s
 }
 function hole(shape,x,y,r){
   const h=new T.Path();h.absarc(x,y,r,0,TAU,true);shape.holes.push(h)
 }
 function extr(p,s,z,h,m,b=0,bm=M.mirror){
   const g=new T.ExtrudeGeometry(s,{depth:h-2*b,bevelEnabled:b>0,bevelSegments:2,bevelThickness:b,bevelSize:b*.75,curveSegments:16,steps:1})
   g.translate(0,0,-h/2+b)
   if(m.map||m.bumpMap)uv(g,m===M.engine?15:m===M.bars?27:15)
   return mesh(p,g,b?[m,bm]:m,0,0,z)
 }
 function arcCut(s,inner,outer,a,b,space){
   const pi=new T.Path(),low=Math.asin(space/inner),high=Math.asin(space/outer)
   pi.absarc(0,0,inner,a+low,b-low,false)
   pi.lineTo(...polar(outer,b-high))
   pi.absarc(0,0,outer,b-high,a+high,true)
   pi.closePath();s.holes.push(pi)
 }
 function rose(p,x,y,z,r,m=M.ruby){
  disc(p,x,y,z,r,.08,M.shadow)
  ring(p,r*.98,.17*r,z+.07,.12,M.gold,.04,x,y)
  tor(p,x,y,z+.132,.83*r,.038*r,M.light)
  ring(p,.79*r,.58*r,z+.1,.145,m,.055,x,y)
  ring(p,.64*r,.24*r,z+.17,.04,M.jewel,.01,x,y)
  tor(p,x,y,z+.175,.34*r,.035*r,M.shadow)
  disc(p,x,y,z+.143,.22*r,.09,M.mirror)
 }
 function screw(p,x,y,z,r=.42,a=.65){
   const g=group(p,x,y,z)
   ring(g,r*1.31,r*.5,0,.05,M.gun,.022)
   ring(g,r*1.17,r*.32,.033,.065,M.hole)
   disc(g,0,0,.058,r,.14,M.blued,.045)
   tor(g,0,0,.117,r*.81,.016,M.cobalt)
   box(g,0,0,.131,r*1.8,r*.226,.012,M.black,a)
   const d=polar(r*.11,a+Pi/2)
   box(g,...d,.14,r*1.72,.018,.012,M.steel,a)
 }
 function wheel(p,w,ns,z,h,material=M.gold,open=true){
   const r=w.r,big=w.n>=30
   const s=poly(H.profile(w)),rim=r-w.m*(big?2.65:1.6);
   if(open&&big){
     const hub=r*.27
     for(let i=0;i<ns;i++)arcCut(s,hub,rim,i*TAU/ns,(i+1)*TAU/ns,.042*r)
   }
   hole(s,0,0,Math.min(.20,r*.18))
   const o=extr(p,s,z,h,material,0);o.rotation.z=w.phase
   if(big){
    tor(p,0,0,z+h/2+.002,rim+.045,.024,M.light,112)
    tor(p,0,0,z+h/2+.002,r-w.m*1.53,.015,M.bronze,112)
    ring(p,r*.237,r*.055,z+h/2+.018,.061,M.bronze)
    tor(p,0,0,z+h/2+.044,r*.218,.025,M.light)
   }
   return o
 }
 // Merge static surfaces per material in a single local frame, preserving moving subgroups.
 function batch(p){
   const chunks=new Map(),list=[];
   function visit(o,mat){
     if(o!==p&&o.userData.live)return
     o.updateMatrix()
     let m=o===p?new T.Matrix4():new T.Matrix4().multiplyMatrices(mat,o.matrix)
     if(o.isMesh&&!o.isInstancedMesh){
       if(!o.visible)return
       let g=o.geometry,index=g.index,arr=Array.isArray(o.material)?o.material:[o.material]
       for(let part of arr.length===1?[{start:0,count:index?index.count:g.attributes.position.count,materialIndex:0}]:g.groups){
         let chosen=arr[part.materialIndex];if(!chosen)continue
         if(!chunks.has(chosen))chunks.set(chosen,[])
         chunks.get(chosen).push({g,part,m})
       }
       list.push(o)
     }
     for(let c of o.children)visit(c,m)
   }
   visit(p,null)
   for(let [material,seq] of chunks){
    const count=seq.reduce((n,k)=>n+k.part.count,0)
    const g=new T.BufferGeometry(),P=new Float32Array(count*3),N=new Float32Array(count*3),U=new Float32Array(count*2)
    let i=0,vec=new T.Vector3()
    for(let {g,part:{start,count},m} of seq){
     const norm=new T.Matrix3().getNormalMatrix(m),at=g.attributes
     const mirrored=m.determinant()<0
     for(let k=start;k<start+count;k++){
       const id=mirrored?k+[0,1,-1][(k-start)%3]:k
       const j=g.index?g.index.getX(id):id
       vec.fromBufferAttribute(at.position,j).applyMatrix4(m).toArray(P,i*3)
       vec.fromBufferAttribute(at.normal,j).applyMatrix3(norm).normalize().toArray(N,i*3)
       if(at.uv){U[i*2]=at.uv.getX(j);U[i*2+1]=at.uv.getY(j)}
       i++
     }
    }
    for(let [key,data,num] of [['position',P,3],['normal',N,3],['uv',U,2]])g.setAttribute(key,new T.BufferAttribute(data,num))
    mesh(p,g,material)
   }
   for(let n of list){n.removeFromParent();n.geometry.dispose()}
   p.userData.live=true;return p
 }
 return {group,mesh,uv,lathe,ring,disc,tor,box,beam,poly,hole,extr,arcCut,rose,screw,wheel,batch}
}
