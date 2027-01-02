'use strict'
// One rig from the closed watch through the axial exploded view.
function Disassembly(){
 const sections=['Full Watch','Plates','Winding','Going Train','Motion','Escapement']
 const notes=[
  'Click any part to inspect its assembly position. Drag to orbit and examine how each layer stacks.',
  'Mainplate and bridges support the arbors from both sides. Follow the jewel bearings to match each wheel.',
  'Turning the stem drives the crown wheel and intermediate wheel into the ratchet, coiling the mainspring.',
  'Each arbor carries a wheel and coaxial pinion turning together. Adjacent arbors rotate in opposite directions.',
  'The canon pinion drives the minute wheel and pinion to step the hour wheel down by a 12:1 ratio.',
  'The pallet fork alternately locks and impulses the escape wheel while the hairspring meters every swing.'
 ]
 const items=[],map=new Map()
 const [barrel,centre,third,fourth,pinion]=mov.train.map(x=>x.node)
 const [ratchet,idler,drive,stem]=mov.wind.map(x=>x.node)
 const [minute,transfer,hour]=mov.motionW.map(x=>x.node)
 function unit(section,name,source,travel,about){
   const nodes=Array.isArray(source)?source:[source]
   const item={section,name,nodes,travel,about,no:items.length}
   for(const node of nodes)map.set(node,item)
   items.push(item)
   return item
 }
 const plate=unit(1,'Mainplate',[casePlate,sockets,mov.support],[-34,0.22,0.94],
   'Precision jewel bores fix the center distances of every wheel. Ruby bearings, pillars and banking pins seat directly here.')
 const arch=unit(1,'Barrel Bridge',mov.arch,[28,0.17,0.96],
   'An arched bridge spans the upper calibre, anchored to the mainplate by blued case screws.')
 const side=unit(1,'Third-Wheel Bridge',mov.leftBar,[23,0.21,0.94],
   'The ruby jewel at the bridge tip supports the third-wheel pivot. Flip to the back to inspect the bearing seat.')
 const lower=unit(1,'Fourth-Wheel Bridge',mov.lowerBar,[20,0.23,0.94],
   'This extended bridge arm supports the fourth wheel, whose extended pivot passes through to carry the small seconds hand.')
 const top=unit(1,'Winding Bridge',upper,[26,0.15,0.91],
   'Straddles the winding train and controls axial endshake of the intermediate wheel.')
 const cock=unit(1,'Balance Cock',cover,[24,0.18,0.91],
   'Anchored on one side while its ruby jewel bearing supports the upper pivot of the balance staff.')
 const screws=mov.fasteners.map(n=>unit(1,'Bridge Screw',n,[6.4,0,.45],
   'Secures the bridge in axial alignment. Orbit sideways to see the screw threads and slotted head.'))
 const box=unit(2,'Mainspring Barrel',barrel,[-3,0.42,0.995],
   'Its 96 outer teeth drive the center pinion. The outer end of the mainspring hooks into the barrel wall.')
 const mainspring=unit(2,'Mainspring & Arbor',mov.reservoir,[4.5,0.39,0.96],
   'Coiled around the central arbor when wound; shown here at its live state of tension for the current power reserve.')
 const rat=unit(2,'Ratchet Wheel',ratchet,[13,0.29,0.9],
   'Mounted squarely on the barrel arbor. Turns during winding and is prevented from unwinding by the click.')
 const middle=unit(2,'Intermediate Wheel',idler,[12.3,0.326,0.95],
   'Transfers torque from the crown wheel to the ratchet wheel. Two external meshes keep ratchet and crown wheel in the same sense.')
 const gear=unit(2,'Crown Wheel',drive,[5.5,0.33,0.93],
   'Contrate teeth on the underside engage the winding pinion, turning the drive axis through a right angle.')
 const shaft=unit(2,'Winding Stem',stem,[0,0,1],
   'Extends from the external crown into the calibre, carrying the winding pinion that engages the crown wheel.')
 const pawl=unit(2,'Click & Spring',mov.pawl,[12,0.3,0.9],
   'Rides over the ratchet teeth while winding, then drops into a tooth root to hold mainspring tension.')
 const central=unit(3,'Center Wheel',centre,[-15,0.43,1],
   'Its 12-leaf pinion is driven by the barrel; the coaxial 80-tooth wheel makes one revolution every hour.')
 const next=unit(3,'Third Wheel',third,[-22.9,0.42,1],
   'A 10-leaf pinion driven by the center wheel shares an arbor with a 75-tooth wheel driving the fourth wheel.')
 const second=unit(3,'Fourth Wheel',fourth,[-10,0.43,1],
   'Coaxial with the small seconds hand at one turn per minute. Its 80 teeth drive the escape pinion.')
 const escWheel=unit(3,'Escape Wheel',[mov.escape,pinion],[-5.5,0.43,1],
   'An 8-leaf pinion coupled to a 15-tooth club-tooth wheel that releases 12° across the ruby pallets on every beat.')
 const cannon=unit(4,'Canon Pinion',minute,[16,0.26,0.95],
   'Friction-coupled to the center arbor to carry the minute hand. Its 12 leaves drive the 36-tooth minute wheel.')
 const step=unit(4,'Minute Wheel',transfer,[20,0.23,0.96],
   'Rotates with its coaxial 10-leaf pinion, stepping motion down to drive the hour wheel.')
 const hourPipe=unit(4,'Hour Wheel',hour,[25,0.196,0.94],
   '40 teeth turning once every 12 hours. Its hollow pipe rides concentrically over the canon pinion to carry the hour hand.')
 const fork=unit(5,'Pallet Fork',mov.fork,[-0.3,0.4,0.97],
   'Two synthetic ruby pallet stones alternately lock and receive impulse, transferring energy through the fork slot.')
 const impulse=unit(5,'Roller & Staff',roller,[4,0.37,0.96],
   'The ruby impulse pin projects from the roller table to unlock the fork and accept impulse at each pass through center.')
 const balance=unit(5,'Balance Wheel',rim,[9.5,0.32,0.95],
   'Oscillates back and forth around the balance staff; mass distributed around the rim sets its rotational inertia.')
 const hair=unit(5,'Hairspring',spring,[15,0.28,0.94],
   'Pinned at the collet inside and stud outside, storing and returning elastic energy to govern the beat period.')
 const regulator=unit(5,'Regulator Index',mov.index,[19.2,0.24,0.92],
   'Curb pins at the tip bound the outer coil of the hairspring, fine-tuning active length and daily rate.')

 const HERO=.62,outer=[shell,crown,glass,face,hands]
 const {hr,min,sec,cap}=casework
 const ramp=(v,lo,hi)=>smooth((v-lo)/(hi-lo))
 const mix=(a,b,v)=>a+(b-a)*v
 let section=0,single=null,spread=0,wasPaused=false,valid=false
 const named=items.filter(i=>!screws.includes(i)||i===screws[0])
 const rest=new Map()
 for(const item of items)for(const g of item.nodes)rest.set(g,g.position.clone())
 const screwSeats=[arch,arch,arch,arch,side,side,lower,top,cock]
 for(const o of screws)o.screw=true
 const previousLift=new Map([[bridge,3.03],[upper,6.38],[motion,3.28],[mov.bolts,11.2]])
 for(const item of items){
   let g=item.nodes[0],lift=0
   while(g&&g!==base){lift+=previousLift.get(g)||0;g=g.parent}
   item.start=lift*HERO
 }
 const rails=F.group(obj)

 function rail(x,y,color,minor=false){
   const geometry=new T.BufferGeometry()
   geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(6),3))
   geometry.setAttribute('lineDistance',new T.BufferAttribute(new Float32Array(2),1))
   const ink=new T.LineDashedMaterial({color,transparent:true,depthTest:true,depthWrite:false,dashSize:minor?.38:.87,gapSize:minor?.53:.59})
   const line=new T.Line(geometry,ink);line.frustumCulled=false;rails.add(line)
   const points=geometry.attributes.position
   const segment=(z0,z1,opacity)=>{
    points.setXYZ(0,x,y,z0);points.setXYZ(1,x,y,z1);points.needsUpdate=true
    geometry.attributes.lineDistance.setX(1,Math.abs(z1-z0));geometry.attributes.lineDistance.needsUpdate=true
    ink.opacity=opacity
   }
   return segment
 }
 const gold=0xe5b574
 const mainLine=rail(0,0,gold),secLine=rail(...H.second,gold)
 const refs=[[box,H.barrel,rat],[next,H.third,side],[balance,H.balance,cock],[escWheel,H.escape,fork]]
 const guides=refs.map(([a,p,b])=>rail(...p,gold,true))
 const screwLines=screws.map(o=>{const p=rest.get(o.nodes[0]);return rail(p.x,p.y,0x9aa9bc,true)})
 rails.visible=false
 function liftStack(s){
   bridge.position.z=motion.position.z=mov.bolts.position.z=0
   for(const item of items){
     if(item===shaft||item.screw)continue
     const [z,from,to]=item.travel
     const dz=item.dz=mix(item.start,z,ramp(s,from,to))
     for(const node of item.nodes)node.position.z=rest.get(node).z+dz
   }
   screws.forEach((item,i)=>{
     const seat=screwSeats[i],node=item.nodes[0]
     const clearance=mix(item.start-seat.start,item.travel[0]+(i%3)*.7,ramp(s,0,.37))
     item.dz=seat.dz+clearance
     const inherited=node.parent===seat.nodes[0]?seat.dz:0
     node.position.z=rest.get(node).z+item.dz-inherited
   })
   const draw=ramp(s,0,.245),stemOut=13.8*draw
   stem.position.x=rest.get(stem).x+stemOut
   crown.position.x=stemOut+3.15*ramp(s,.04,.38)
   stem.position.z=rest.get(stem).z+shell.position.z*ramp(s,.235,.425)
   rails.visible=overlay&&s>.09
   if(rails.visible){
    const a=ramp(s,.09,.7)
    mainLine(plate.dz-1.3,hands.position.z+cap.position.z+5.42,.42*a)
    secLine(plate.dz-1.3,hands.position.z+sec.position.z+4.22,.273*a)
    refs.forEach(([part,p,end],i)=>guides[i](plate.dz-1.2,end.dz+1.8,.26*a))
    screwLines.forEach((line,i)=>{
     const z=rest.get(screws[i].nodes[0]).z
     line(z+screwSeats[i].dz,z+screws[i].dz-.38,.49*a)
    })
   }
 }
 function restore(){
   for(const [node,pos] of rest)node.position.copy(pos)
   for(const g of [bridge,motion,mov.bolts])g.position.z=0
   hr.position.z=min.position.z=sec.position.z=cap.position.z=0
   crown.position.x=0;rails.visible=false
 }
 function layout(){
   if(single)update('opposite',Math.cos(wantYaw)>=0?'Back view':'Front view')
   const u=amount,s=spread
   if(!s){
    const head=ramp(u,0,.31),body=ramp(u,.085,HERO),lift=ramp(u,.032,.34)
    const meet=ramp(u,.31,HERO)
    face.position.z=37.15*HERO*body
    hands.position.z=face.position.z+4.7*lift*(1-meet)
    glass.position.z=u===HERO?53.7*HERO:11.5*head+(53.7*HERO-11.5)*body
    shell.position.z=crown.position.z=-24.5*HERO*ramp(u,.105,HERO)
    const early=HERO*ramp(u,.18,HERO)
    upper.position.z=6.38*early;motion.position.z=3.28*early
    bridge.position.z=3.03*early;mov.bolts.position.z=11.2*early
    return
   }
   const dial=mix(37.15*HERO,44,ramp(s,.025,.93))
   face.position.z=hands.position.z=dial
   sec.position.z=6.8*ramp(s,.07,.89)
   hr.position.z=10.2*ramp(s,.045,.86)
   min.position.z=14.5*ramp(s,.02,.82)
   cap.position.z=16.9*ramp(s,0,.8)
   glass.position.z=mix(53.7*HERO,70,ramp(s,0,.91))
   shell.position.z=crown.position.z=mix(-24.5*HERO,-55,ramp(s,0,.98))
   liftStack(s)
 }
 function aim(immediate=false){
   const [x,y,z]=presets.parts
   const t=ramp(spread,0,1)
   goal={ax:mix(x,-.445,t),ay:mix(y,-1.094,t),az:mix(z,-.13,t),
         h:49.8+19.68*HERO*ramp(amount,0,HERO),center:[0,0,0],amount}
   if(immediate){camState=structuredClone(goal);zoom=targetZoom;yaw=wantYaw;tilt=wantTilt}
 }
 const basis=new T.Matrix4()
 function view(a,n,r,cx,cy,height){
   if(!spread)return [cx,cy,height]
   const m=basis.makeRotationFromQuaternion(obj.quaternion).elements
   const dx=Math.hypot(m[0],m[4]),dy=Math.hypot(m[1],m[5])
   let l=Infinity,b=Infinity,rr=-Infinity,t=-Infinity
   function bounds(x,y,z,rx=0,ry=0){
     const u=m[0]*x+m[4]*y+m[8]*z,v=m[1]*x+m[5]*y+m[9]*z
     l=Math.min(l,u-rx);rr=Math.max(rr,u+rx);b=Math.min(b,v-ry);t=Math.max(t,v+ry)
   }
   const disc=(rad,z)=>bounds(0,0,z,dx*rad,dy*rad)
   disc(18.35,glass.position.z+5.8)
   disc(17.75,face.position.z+3.88)
   disc(20.5,shell.position.z-4.65);disc(20.5,shell.position.z+4.6)
   disc(17.7,plate.dz-2);disc(16.3,arch.dz+2.3)
   for(const p of screws){
    const v=rest.get(p.nodes[0]);bounds(v.x,v.y,v.z+p.dz,1.2,1.2)
   }
   for(let i of [-1,1]){
     for(let j of [-1,1]){
      bounds(i*12,j*25,shell.position.z-3.9,1,1)
      bounds(i*9.5,j*29,shell.position.z-4.75,1,1)
     }
   }
   bounds(crown.position.x+22,0,shell.position.z,3.5,3.5)
   const f=ramp(spread,0,.49)
   const h0=Math.max((rr-l)/(r*(n?.94:.632)),(t-b)/(n?.455:.835))
   const fit=Math.max(h0,height*zoom)
   const h=mix(height,fit/zoom,f)
   const centerX=(l+rr)/2,centerY=(b+t)/2
   const px=mix(cx,n?.5:.664,f)-centerX*f/(h*r)
   const py=mix(cy,n?.325:.494,f)+centerY*f/h
   return [px,py,h]
 }

 function drawUI(){
   const panel=$('details')
   panel.style.setProperty('--opened',section||single?'1':'0')
   panel.toggleAttribute('data-opened',!!section||!!single)
   update('strip',amount===1?'Inspect parts':'Strip calibre')
   const tagAlpha=spread<.5?ramp(amount,.29,.48)*(1-ramp(spread,0,.23)):ramp(spread,.52,.84)
   $('tags').style.opacity=$('lines').style.opacity=tagAlpha
   if(spread>0){
     const s='Reassemble watch & resume ticking'
     $('pause').title=s;$('pause').setAttribute('aria-label',s)
   }
 }
 function renderUI(){
   const title=single?single.name:section?sections[section]:'Full Watch'
   const heading=single?sections[single.section].toUpperCase()+' · PART DETAIL':section?'AXIAL ASSEMBLY GROUP':'MANUAL WIND · 34-PART EXPLOSION'
   el('inventoryCopy','<div class="eyebrow">'+heading+'</div><div class="inventoryName">'+title+'</div><p>'+(single?single.about:notes[section])+'</p>')
   const sets=sections.slice(1).map((s,i)=>btn('family'+(i+1),s,section===i+1)).join('')
   const actions=single?btn('previousPart','← Prev')+btn('opposite','Back view')+btn('nextPart','Next →')+btn('upOne',section?'Back to group':'Overview')+btn('family0','Full watch')+btn('rejoin','Assemble'):
      sets+btn('rejoin','Assemble')
   el('inventoryButtons',actions)
   el('readOptions',single?'':btn('family0','Overview',!section)+btn('readPart','Step parts →'))
   if(single){
    click('previousPart',()=>walk(-1));click('nextPart',()=>walk(1))
    click('upOne',()=>chooseSet(section))
    click('opposite',()=>{const on=Math.cos(wantYaw)>=0
     wantYaw=on?Math.PI:0;wantTilt=on?.89:0;update('opposite',on?'Front view':'Back view')})
   }else{
    for(let i=1;i<=5;i++)click('family'+i,()=>chooseSet(i))
    click('readPart',()=>walk(1))
   }
   click('family0',()=>chooseSet())
   click('rejoin',()=>rejoin())
 }
 function chooseSet(family=0,piece=null){
   if(!valid)return
   auto=null;target=amount=1;spread=1
   section=family;single=piece
   if(single){
    obj.updateWorldMatrix(true,true)
    const b=new T.Box3(),v=new T.Vector3(),inv=obj.matrixWorld.clone().invert()
    for(const node of single.nodes)node.traverse(o=>{
      if(o.isMesh&&owner(o)===single){
        const m=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld),a=o.geometry.attributes.position
        for(let j=0;j<a.count;j++)b.expandByPoint(v.fromBufferAttribute(a,j).applyMatrix4(m))
      }
    })
    single.anchor=b.getCenter(new T.Vector3())
   }
   emphasize();renderUI();drawUI();readPosition(1);refreshLabels()
 }
 function walk(direction){
   const list=named.filter(i=>!section||i.section===section)
   const pos=single?list.indexOf(screws.includes(single)?screws[0]:single):-1
   chooseSet(section,list[(pos+direction+list.length)%list.length])
 }
 let target=HERO
 function readPosition(p){
   const val=p*100,e=$('explode')
   if(+e.value!==val)e.value=val
   fill('explode')
   update('percent',Math.round(val)+'%')
   update('auto',auto?(auto.to===1?'Assemble':'Explode'):(p>.4?'Assemble':'Explode'))
 }
 function position(p){
   amount=p
   spread=range((p-HERO)/(1-HERO))
   if(spread&&!valid){
    wasPaused=cal.paused;paused(true);valid=true
   }
   if(!spread&&valid){
    restore();valid=false;paused(wasPaused)
   }
   drawUI();aim()
 }
 function leaveDetail(){
   if(!section&&!single)return
   chooseSet()
 }
 function seek(to){
   leaveDetail()
   target=to
   const d=Math.abs(to-amount)
   if(!d){auto=null;return}
   auto={from:amount,to,t:0,duration:Math.max(.24,Math.abs(Math.min(HERO,to)-Math.min(HERO,amount))*3.4+Math.abs(Math.max(HERO,to)-Math.max(HERO,amount))*7.5)}
 }
 function rejoin(play=false){
   if(play)wasPaused=false
   seek(0)
 }
 function open(){
   section=0;single=null;valid=false;spread=0
   const e=$('explode')
   $('controls').insertAdjacentHTML('beforeend','<div id="inventoryCopy"></div><div id="readOptions"></div><div id="inventoryButtons"></div>')
   renderUI()
   e.onpointerdown=()=>{if(auto){auto=null;target=amount;readPosition(amount)}}
   e.oninput=()=>{
     const next=+e.value/100
     leaveDetail();auto=null
     target=Math.abs(next-HERO)<.004?HERO:next
     readPosition(target)
   }
   e.onkeydown=ev=>{
     const dir={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[ev.key]
     if(dir){ev.preventDefault();e.value=range(Math.round(+e.value)+dir,0,100);e.oninput()}
   }
   click('strip',()=>{if(amount===1)chooseSet(1);else seek(1)})
   click('auto',()=>seek(auto?(auto.to===1?0:1):amount>.4?0:1))
   target=amount
   position(amount);readPosition(amount)
 }
 function tick(dt){
   if(!auto&&amount===target)return
   let next=target
   if(auto&&!reduced){
     auto.t+=Math.min(.05,dt)
     const r=range(auto.t/auto.duration)
     next=r===1?target:mix(auto.from,auto.to,smooth(r))
   }else if(!reduced){
     const d=target-amount,frame=Math.min(dt,.033)
     const v=Math.min(Math.abs(d)*(1-Math.exp(-frame*34)),frame*(amount>HERO?1.14:1.8))
     if(Math.abs(d)>.00017)next=amount+Math.sign(d)*v
   }
   position(next)
   camState=structuredClone(goal)
   if(auto){if(next===target)auto=null;readPosition(next)}
 }
 function leave(){
   if(valid)paused(wasPaused)
   restore();clearEmphasis()
   valid=false;section=0;single=null;spread=0;auto=null
   $('details').removeAttribute('data-opened')
   $('details').style.removeProperty('--opened')
   $('tags').style.opacity=$('lines').style.opacity=''
   refreshLabels()
 }
 function back(){if(single)chooseSet(section);else if(section)chooseSet();else seek(HERO)}

 function owner(node){
   while(node&&!map.has(node))node=node.parent
   return map.get(node)
 }
 const changed=new Map(),lit=new Map(),muted=new Map()
 function clearEmphasis(){
   for(const [o,original] of changed)o.material=original
   changed.clear()
 }
 function emphasize(){
   clearEmphasis()
   if(!single&&!section)return
   base.traverseVisible(o=>{
    if(!o.isMesh||!o.material.isMeshStandardMaterial)return
    const part=owner(o),on=single?part===single:part?.section===section
    const source=o.material,pool=on?lit:muted
    if(!pool.has(source)){
     const m=source.clone()
     m.onBeforeCompile=source.onBeforeCompile;m.customProgramCacheKey=source.customProgramCacheKey
     if(on)m.emissive.setHex(0x935419).multiplyScalar(.8)
     else m.color.multiplyScalar(.43)
     pool.set(source,m)
    }
    changed.set(o,source);o.material=pool.get(source)
   })
 }
 function pick(e){
   if(spread<.995||auto)return
   const ray=new T.Raycaster()
   ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam)
   const meshes=[]
   obj.traverseVisible(o=>{if(o.isMesh)meshes.push(o)})
   const hit=owner(ray.intersectObjects(meshes,false)[0]?.object)
   if(hit)chooseSet(hit.section,hit)
   else if(single||section)chooseSet()
 }
 function tags(){
   if(spread<.5)return []
   if(single){
     const p=single.anchor
     return [[single.name,obj,p.x,p.y,p.z,15,-14,()=>chooseSet()]]
   }
   if(section)return []
   const marks=[
    ['Hands',hands,.3,0,18.5,-7.7,19.5,()=>chooseSet(4)],
    ['Bridges',mov.arch,-3,13,2.3,13,-10,()=>chooseSet(1)],
    ['Going train',centre,0,0,-.42,-14,17,()=>chooseSet(3)],
    ['Balance & spring',spring,1.5,0,2.48,24,-18,()=>chooseSet(5)]
   ]
   if(narrow()&&innerWidth<520)return [marks[0],marks[2]]
   return marks
 }
 return {open,leave,aim,layout,view,tick,tags,pick,back,rejoin,seek,items,outer,rails,get spread(){return spread},get section(){return section},get selected(){return single}}
}
