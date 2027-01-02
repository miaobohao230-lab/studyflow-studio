'use strict';
const $=id=>document.getElementById(id)
const S=WatchStudio($('watch')),F=WatchForms(S),casework=Casework(S,F),mov=MakeMovement(S,F)
const H=Horology,T=THREE,cal=new H.Calibre(),{cam,obj}=S,{deg,range,TAU,smooth}=H
const {shell,crown,glass,face,hands}=casework
const {base,going,bridge,upper,cover,sockets,winding,motion,esc,casePlate,spring,rim,roller}=mov
const narrow=()=>innerWidth/innerHeight<1.07
const small=()=>innerWidth<740||narrow()
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const standard=$('controls').innerHTML
const gears=[
 ['Barrel','Center pinion',96,12,'8 h','1 h'],
 ['Center wheel','Third pinion',80,10,'1 h','7m 30s'],
 ['Third wheel','Fourth pinion',75,10,'7m 30s','60 s'],
 ['Fourth wheel','Escape pinion',80,8,'60 s','6 s'],
 ['Canon pinion','Minute wheel',12,36,'1 h','3 h'],
 ['Minute pinion','Hour wheel',10,40,'3 h','12 h']]
const presets={
 parts:[-.495,-.751,-.26,62,[0,0,0]],
 whole:[-.23,-.34,-.18,54,[0,0,0]],
 wind:[-.195,-.226,-.085,49,[1.6,1.8,0]],
 train:[-.136,-.157,.055,39,[.05,-1.05,0]],
 lever:[-.168,-.085,.172,15.2,[7.8,-5,1.35]],
 reg:[-.4,-.21,-.012,14.8,[9.03,-5.3,1.65]]
}
let backView=false,detail=false,mode='parts',amount=.62,auto=null,overlay=true,selected=-1,inspectFork=false,mute=true,audio,spinning=false,lap=null,slip=0
let camState,goal,trans,zoom=1,targetZoom=1,yaw=0,tilt=0,wantYaw=0,wantTilt=0,tweak=null
let annotation=[],annotationKey=null,highlighting=false,stepRunning=false,rateWas=1,windDown=false,windDist=0
const el=(id,html)=>{if($(id))$(id).innerHTML=html}
const update=(id,t)=>{if($(id)&&$(id).textContent!==String(t))$(id).textContent=t}
function btn(id,text,selected=false){return '<button id="'+id+'" '+(selected?'aria-pressed="true"':'')+'>'+text+'</button>'}
function click(id,f){$(id).onclick=f}
function choose(id,on){if($(id))$(id).setAttribute('aria-pressed',on?'true':'false')}
function fill(id){let e=$(id);if(e)e.style.setProperty('--p',(e.value-e.min)/(e.max-e.min)*100+'%')}
function reset(){
 wantYaw=wantTilt=0;targetZoom=1
 if(backView){backView=false;if(mode==='train'&&selected<0)casePlate.visible=true;update('reverse','View caseback ↻')}
 aim()
}
function aim(immediate=false){
 let [ax,ay,az,h,center]=presets[mode]
 if(mode==='parts')return partsLab.aim(immediate)
 if(mode==='lever'&&macro){
   const side=macro>0?1:-1
   center=[...H.sum(H.escape,H.polar(2.49,H.escDir-side*Math.PI/6)),.935];ax=-.048;ay=.05;az=.315;h=3.12
 }
 else if(mode==='lever'&&inspectFork){h=10.9;center=[6.19,-4.5,1.2];ax=-.071;ay=.042;az=.315}
 if(mode==='train'&&selected!==-1){
  const w=H.pairs[[0,1,2,3,6,7][selected]]
  const dir=H.polar(1,H.angle(H.sub(w.b.at,w.a.at)))
  center=[...H.sum(w.a.at,H.times(dir,detail?w.a.r:w.b.r)),w.a.z];h=detail?5.6:(w.a.r+w.b.r)*2.87+.4
  if(detail){ax=ay=az=0}
 }
 goal={ax,ay,az,h,center,amount:mode==='parts'?amount:0}
 if(immediate){camState=structuredClone(goal);zoom=targetZoom;yaw=wantYaw;tilt=wantTilt}
}
function cabinet(key){
 const complete=key==='parts'||key==='whole'
 shell.visible=crown.visible=complete||key==='wind'
 glass.visible=face.visible=hands.visible=complete
 casePlate.visible=key!=='lever'&&key!=='reg'&&!(key==='train'&&selected>=0)
 bridge.visible=key!=='train'&&key!=='lever'&&key!=='reg'
 for(let {part,i} of mov.levels)part.visible=key!=='train'||selected<0||i===selected
 mov.rollerDisc.visible=true
 mov.reservoir.visible=complete||key==='wind'||key==='train'&&selected<1
 mov.bolts.visible=bridge.visible;upper.visible=cover.visible=complete
 motion.visible=complete||key==='train'&&selected>3
 winding.visible=complete||key==='wind'
 sockets.visible=complete||key==='wind'
 going.visible=key!=='lever'&&key!=='reg'&&(key!=='train'||selected<4)
 esc.visible=key!=='train'||selected<=3
 for(const [i,k] of mov.train.entries())k.node.visible=key!=='train'||selected<0||i===selected||i===selected+1
 for(const [i,k] of mov.motionW.entries())k.node.visible=key!=='train'||(i===selected-4||i===selected-3)
 if(key==='train'&&selected!==-1){
   esc.visible=false
   mov.fork.visible=mov.rim.visible=mov.spring.visible=mov.roller.visible=mov.index.visible=false
 }else mov.fork.visible=mov.rim.visible=mov.spring.visible=mov.roller.visible=mov.index.visible=true
 if(mov.support)mov.support.visible=mov.fork.visible
}
function camera(dt){
 let a=camState,b=goal,k=reduced?1:1-Math.exp(-dt*8)
 for(let x of ['ax','ay','az','h','amount'])a[x]+=(b[x]-a[x])*k
 for(let i=0;i<3;i++)a.center[i]+=(b.center[i]-a.center[i])*k
 let f=1-Math.exp(-dt*16)
 zoom+=(targetZoom-zoom)*f;tilt+=(wantTilt-tilt)*f;yaw+=(wantYaw-yaw)*f
 const n=narrow(),r=innerWidth/innerHeight
 obj.rotation.set(a.ax+tilt,a.ay+yaw,a.az,'YXZ')
 shell.position.z=crown.position.z=-24.5*a.amount
 face.position.z=hands.position.z=37.15*a.amount
 glass.position.z=53.7*a.amount
 upper.position.z=6.38*a.amount;motion.position.z=3.28*a.amount
 bridge.position.z=3.03*a.amount
 if(mov.bolts)mov.bolts.position.z=11.2*a.amount
 if(mode==='parts')partsLab.layout(a,k)
 if(show.active)show.stacks(a)
 let cx=n?(mode==='parts'?.534:.5):(mode==='parts'?.665:mode==='reg'?.695:.675),cy=n?(innerHeight>720?.32:.31):mode==='parts'?.52:.49
 document.body.classList.toggle('closeup',!!macro||a.h<8||detail||zoom>1.12||Math.abs(yaw)>.52||Math.abs(tilt)>.48)
 let height=a.h
 if(n){height=Math.max(height/(innerHeight>720?.515:.455),(mode==='parts'?61+29*a.amount:mode==='lever'?(inspectFork&&!macro?13.4:a.h*1.15):mode==='reg'?a.h*1.09:a.h)/r*1.065)}
 else height*=Math.max(1,(mode==='parts'?1.765:1.47)/r)
 height/=zoom
 if(mode==='parts'){
   ;[cx,cy,height]=partsLab.view(a,n,r,cx,cy,height)
 }
 if(show.active){
  if(n){cx=.51;cy=.315;height=Math.max(a.h/.478,a.h*show.ratio/r)}
  else {cx=.672;cy=.502;height=a.h*Math.max(1,1.68/r)}
 }
 const width=height*r
 cam.left=-width/2;cam.right=width/2;cam.top=height/2;cam.bottom=-height/2
 obj.position.set((cx-.5)*width,(.5-cy)*height,0)
 obj.position.sub(new T.Vector3(...a.center).applyQuaternion(obj.quaternion))
}
function point(g,x,y,z){
 const v=g.localToWorld(new T.Vector3(x,y,z)).project(cam)
 return [(1+v.x)*innerWidth/2,(1-v.y)*innerHeight/2]
}
const icoPause='M8 5v14M16 5v14',icoPlay='M7 4L20 12 7 20Z'
function paused(flag){
 cal.paused=flag;cal.stepTo=null;stepRunning=false
 $('pause').title=flag?'Resume':'Pause';$('pause').setAttribute('aria-label',$('pause').title)
 $('pause').querySelector('path').setAttribute('d',flag?icoPlay:icoPause)
}
function clearTime(){
 if(lap){cal.speed=1;lap=null}
 if(stepRunning)cal.speed=rateWas
 stepRunning=false;cal.stepTo=null
}
let bench=false,macro=false
function inspect(key,hot=false){
 if(mode==='parts')partsLab.leave()
 if(show.active)show.cleanup()
 bench=false;macro=false;delete document.body.dataset.lab
 clearTime();auto=null;windDown=false;selected=-1;detail=false;inspectFork=false
 mode=key;tweak=null
 document.body.dataset.mode=key
 for(let b of document.querySelectorAll('nav button'))b.setAttribute('aria-pressed',b.dataset.key===(key==='train'?'parts':key))
 let copy,html
 cal.speed=1
 switch(key){
 case 'parts':
  copy=['SWISS MECHANICAL WATCH','Precision in <br>Miniature','What makes a mechanical hand sweep so steadily?']
  html=standard;break
 case 'whole':
  copy=['MANUAL WIND · SMALL SECONDS','The Heart <br>of Time','The small seconds hand sits coaxially on the fourth wheel, advancing 1.2° with every beat.']
  html='<div class="meter"><span>Dial time</span><output id="clock"></output></div><div class="options">'+btn('straight','Face on')+btn('around','Orbit')+btn('seeInside','Exploded view →')+'</div><div class="options extras">'+btn('cinema','▷ Guided Tour · 25s')+btn('flow','Trace Power →')+'</div>';break
 case 'train':
  copy=['GOING TRAIN · MOTION WORKS','How Gears <br>Divide Time','Select any meshing pair below to inspect tooth ratio, direction and period per revolution.']
  html='<div id="pairs">'+gears.map((v,i)=>btn('pair'+i,['Barrel','Center','Third','Fourth','Canon','Minute'][i])).join('')+'</div><div class="options">'+btn('all','Full train')+btn('fast','Fast 60×')+btn('back','Back')+'</div><div class="options" id="contact">'+btn('reverse','View caseback ↻')+btn('route','Trace Power →')+'</div>'
  break
 case 'wind':
  copy=['POWER SOURCE · MANUAL WIND','Coiling the <br>Mainspring','Drag the crown upward or hold the button below. The ratchet coils the spring to store energy.']
  html='<div class="meter"><span>Rated power reserve</span><output id="charge"></output></div><div class="track"><b id="power"></b></div><div class="options">'+btn('windBtn','Hold to wind')+btn('drain','Run down to stop')+'</div><div class="fine" id="hint"></div>';break
 case 'lever':
  cal.speed=1/8
  copy=['SWISS LEVER ESCAPEMENT','Between <br>Two Teeth','Each swing unlocks the pallet fork. The escape wheel steps half a tooth while the opposite stone locks.']
  html='<div class="meter"><span id="phase"></span><output id="pulse"></output></div><div class="phases">'+['Lock','Unlock','Impulse','Drop'].map((s,i)=>'<span id="ph'+i+'">'+s+'</span>').join('')+'</div><div class="options">'+btn('natural','1×')+btn('slow','1/8×',true)+btn('micro','1/80×')+btn('step','Single beat')+'</div><div class="options sub">'+btn('focus','Focus fork')+btn('close','Tooth macro')+btn('hideTime','Hide balance')+btn('bench','Dynamics Lab')+'</div>';break
 case 'reg':
  copy=['REGULATOR · INDEX PINS','Seconds <br>Per Day','Shift the regulator to change the hairspring’s active length. Shorter springs oscillate faster.']
  html='<div class="meter"><label for="length">Active length</label><output id="lengthValue"></output></div><input id="length" type="range" min="99.7" max="100.3" step="0.01" value="'+(cal.tune*100).toFixed(2)+'"><div class="tune"><div>Frequency <output id="hz"></output></div><div>Daily rate <output id="daily"></output></div></div><div class="options">'+btn('nominal','Reset nominal')+btn('bench','Dynamics Lab')+btn('verySlow','Slow motion')+'</div><div class="fine">Theoretical daily rate computed from current inertia and stiffness</div>'
 }
 update('over',copy[0]);el('title',copy[1]);update('explain',copy[2]);el('controls',html)
 spinning=false;cabinet(key);reset();if(hot)aim(true)
 if(key==='parts'){
   click('cinema',()=>show.start('film'));click('flow',()=>show.start('path'))
   partsLab.open()
   if(hot)aim(true)
   click('train',()=>inspect('train'))
 }
 if(key==='whole'){
   click('cinema',()=>show.start('film'));click('flow',()=>show.start('path'))
   click('straight',()=>{reset();goal.ax=goal.ay=goal.az=0;spinning=false;choose('around',false);update('around','Orbit')})
   click('around',()=>{spinning=!spinning;choose('around',spinning);update('around',spinning?'Stop orbit':'Orbit')})
   click('seeInside',()=>{amount=.62;inspect('parts')})
 }
 if(key==='train'){
  click('route',()=>show.start('path'))
  click('reverse',()=>{
   if(backView){reset();return}
   backView=true;casePlate.visible=false
   wantYaw=Math.PI;wantTilt=0;targetZoom=1.108
   update('reverse','Front view ↺')
  })
  for(let i=0;i<6;i++)click('pair'+i,()=>{
   selected=i;detail=false;cabinet(key);reset()
   if(!$('meshClose')){
    const div=$('contact')
    div.innerHTML=btn('meshClose','Zoom mesh ↗')
    click('meshClose',()=>{detail=!detail;reset();update('meshClose',detail?'Full pair ↙':'Zoom mesh ↗')})
   }
   update('meshClose','Zoom mesh ↗')
   for(let j=0;j<6;j++)choose('pair'+j,j===i)
   const [u,v,n,m,t1,t2]=gears[i]
   update('over',i<4?'GOING TRAIN · STAGE '+(i+1):'MOTION WORKS · STAGE '+(i-3))
   el('title',u+'<br><span class="ratio">'+n+' teeth / '+m+' leaves</span>')
   update('explain',u+' completes one turn every '+t1+', driving the '+v.toLowerCase()+' in reverse at '+t2+' per turn.')
  })
  click('all',()=>inspect('train'));click('fast',()=>{cal.speed=cal.speed===1?60:1;choose('fast',cal.speed===60);update('fast',cal.speed===60?'1× speed':'Fast 60×');paused(false)})
  click('back',()=>inspect('parts'))
 }
 if(key==='wind'){
  const w=$('windBtn')
  w.onpointerdown=e=>{w.setPointerCapture(e.pointerId);startWind()}
  w.onlostpointercapture=()=>windDown=false
  w.onpointerup=w.onpointercancel=()=>windDown=false
  w.onkeydown=e=>{if([' ','Enter'].includes(e.key))startWind()}
  w.onkeyup=w.onblur=()=>windDown=false
  click('drain',()=>{if(lap){lap=null;cal.speed=1}else if(cal.energy>0){windDown=false;paused(false);lap={start:cal.energy,t:0};cal.speed=1}})
 }
 if(key==='lever'||key==='reg')click('bench',openBench)
 if(key==='lever'){
   click('close',closeTooth)
   const speed=r=>{
     clearTime();cal.speed=r;paused(false);choose('natural',r===1);choose('slow',r===.125);choose('micro',r===.0125)
   }
   click('natural',()=>speed(1));click('slow',()=>speed(1/8));click('micro',()=>speed(1/80))
   click('focus',()=>{if(macro){clearTime();cal.speed=.125;paused(false);choose('slow',true)}macro=false;update('close','Tooth macro');choose('close',false);inspectFork=!inspectFork;if(rim.visible===inspectFork)$('hideTime').click();reset();choose('focus',inspectFork);update('focus',inspectFork?'Full view':'Focus fork')})
   click('hideTime',()=>{
    const v=!rim.visible;rim.visible=spring.visible=mov.index.visible=mov.rollerDisc.visible=v
    update('hideTime',v?'Hide balance':'Show balance');choose('hideTime',!v)
   })
   click('step',()=>{
    if(!cal.energy||stepRunning)return
    if(macro){closeTooth();return}
    cal.restart=0;paused(false);rateWas=cal.speed;cal.speed=.12;cal.stepTo=Math.floor(cal.age+.50)+1
    stepRunning=true
   })
 }
 if(key==='reg'){
   $('length').oninput=()=>{cal.tune= +$('length').value/100;fill('length')}
   fill('length')
   click('nominal',()=>{cal.tune=cal.stiffness=cal.inertia=cal.drag=1;$('length').value=100;fill('length')})
   click('verySlow',()=>{cal.speed=cal.speed===1?.1:1;choose('verySlow',cal.speed<1);update('verySlow',cal.speed<1?'1× speed':'Slow motion')})
 }
 refreshLabels()
}
function startWind(){clearTime();windDown=true;paused(false)}
function clock(t){
 const sec=(Math.floor(t)+10*3600+9*60+33)%43200
 return [Math.floor(sec/3600)||12,Math.floor(sec/60)%60,sec%60].map(x=>('0'+x).slice(-2)).join(' : ')
}
function readout(p){
 if(mode==='wind'){
  update('charge',(cal.energy/3600).toFixed(2)+' / 40 h')
  $('power').style.width=cal.energy/1440+'%'
  update('drain',lap?'Stop fast-forward':'Run down to stop')
  update('hint',!cal.energy?'Power depleted — turn the crown to restart.':lap?'Time-lapse discharge · unwinding to stop':cal.energy>143960?'Fully wound · crown stops':'Every 3 crown turns rotate the barrel arbor once.')
  $('drain').disabled=cal.energy===0
 }
 if(mode==='whole')update('clock',clock(p.secs))
 if(mode==='reg'){
  update('lengthValue',(cal.tune*100).toFixed(2)+'%')
  update('hz',(cal.rate*2.5).toFixed(4)+' Hz')
  const d=cal.deviation;update('daily',(d>0?'+':'')+d.toFixed(1)+' s/d')
 }
 if(bench)readBench(p)
 if(mode==='lever'){
  const index={free:0,unlock:1,impulse:2,drop:3,start:0,stop:0}[p.phase]
  if(!bench)for(let j=0;j<4;j++)$('ph'+j).classList.toggle('on',j===index)
  update('phase',p.phase==='stop'?'Stopped':p.phase==='start'?'Starting':index===0?(p.locked?'Exit lock':'Entry lock'):['','Pin unlock','Pallet impulse','Tooth drop'][index])
  update('pulse',Math.round(18000*cal.rate).toLocaleString('en-US')+' vph')
 }
 if(!cal.energy&&mode!=='wind'&&!partsLab.spread&&!show.active){
  $('notice').hidden=false;update('notice','Power depleted · Wind crown →');$('notice').onclick=()=>inspect('wind')
 }else $('notice').hidden=true
}

function refreshLabels(){annotationKey=null}
function labelSet(){
 if(mode==='parts'&&partsLab.spread>.5)return partsLab.tags()
 if(show.active||macro)return []
 const E=H.escape,B=H.balance,A=H.barrel,C=H.third,P=H.pivot
 if(mode==='parts'){
  if(amount<.13)return []
  return [['Dial',face,13,9.7,4,1,-1,'whole'],['Going train',base,-1,-4.7,1,1,-1,'train'],['Balance & spring',base,11.65,-6.4,2.55,1,.2,'reg']]
 }
 if(mode==='whole')return [['Crown',crown,23.65,0,H.faceDrive.z,1,-.6,'wind'],['Small seconds',face,0,-8.6,4.2,-1,.8,'train']]
 if(mode==='wind')return [['Barrel',base,...A,.88,-1,-.6,'train'],['Ratchet',base,A[0]+3.55,A[1]+3.55,1.34,1,-1],['Crown',crown,22,0,H.faceDrive.z,1,-1]]
 if(mode==='reg')return [['Regulator',base,...H.sum(B,H.polar(3.3,mov.index.rotation.z)),2.76,1,-1],['Hairspring',base,B[0]+1.4,B[1]-1.5,2.54,1,.9],['Balance',base,B[0]-3.95,B[1]-1.6,2,-1,1,'lever']]
 if(mode==='train'&&selected>=0){
  if(detail)return []
  const w=H.pairs[[0,1,2,3,6,7][selected]]
  const {a,b}=w,x=b.at[0]<a.at[0]?1:-1,y=b.at[1]>a.at[1]?1:-1
  return [[gears[selected][0],base,...a.at,a.z,x,y],[gears[selected][1],base,...b.at,b.z,-x,-y]]
 }
 if(mode==='train')return [['Barrel',base,A[0]-1,A[1]+3,.54,-1,-1],['Center',base,-1.8,1,-.15,1,-1],['Third',base,...C,-.01,-1,.3],['Fourth',base,...H.second,.51,-1,1],['Escape wheel',base,...E,1.04,1,1,'lever']]
 const s=H.stones.map((_,j)=>H.sum(P,H.rot(H.times(H.sub(H.stones[j][0],H.pinAxis),H.escR),H.escDir+mov.fork.rotation.z)))
 return inspectFork?[['Entry stone',base,...s[0],1,-1,1],['Exit stone',base,...s[1],1,-1,-1],['Pallet fork',base,...P,1.5,1,1],['Impulse pin',base,...H.sum(B,H.polar(-H.pin,H.escDir+mov.roller.rotation.z)),1.58,1,-1]]:[['Escape wheel',base,...E,.93,-1,.84,'train'],['Pallet fork',base,...P,1.47,.55,-1],['Balance & spring',base,B[0]+1.3,B[1]+2.1,2.35,1,-.8,'reg']]
}
function labels(){
 const data=labelSet(),names=data.map(z=>z[0]).join()
 if(names!==annotationKey){
  annotationKey=names;annotation=[]
  $('tags').replaceChildren();$('lines').replaceChildren()
  for(let [name,g,x,y,z,u,v,k] of data){
   const t=document.createElement(k?'button':'span');t.textContent=name
   if(k)t.onclick=typeof k==='function'?k:()=>inspect(k)
   $('tags').append(t)
   const path=document.createElementNS('http://www.w3.org/2000/svg','path')
   const dot=document.createElementNS(path.namespaceURI,'circle')
   dot.setAttribute('r',small()?2.15:3.15)
   $('lines').append(path,dot)
   annotation.push({t,path,dot,w:t.offsetWidth,h:t.offsetHeight})
  }
 }
 let visible=overlay&&Math.abs(yaw)<.89&&Math.abs(wantYaw)<.77&&Math.abs(wantTilt)<.84&&targetZoom<1.68&&!pointer.size
 let n=narrow(),W=innerWidth,V=innerHeight,bounds=[]
 for(let i=0;i<data.length;i++){
   const [name,g,x,y,z,u,v]=data[i],{t,path,dot,w,h}=annotation[i]
   const [px,py]=point(g,x,y,z)
   let len=Math.min(W*.077,V*.15),xx=px+u*len,yy=py+v*len*.86
   if(mode==='parts'&&partsLab.spread<=.5&&!n){
    if(i===0){xx=px+W*.067;yy=py-V*.09}
    if(i===1){xx=px+W*.178;yy=py-V*.293}
    if(i===2){xx=px+W*.268;yy=py-V*.061}
   }
   if(mode==='parts'&&partsLab.spread<=.5&&n){
    xx=[W*.63,W*.799,W*.81][i];yy=py+[-.055,-.075,.036][i]*V
   }
   if(mode==='train'&&selected>=0){xx+=u*len*.29;yy+=v*len*.53}
   if(mode==='parts'&&partsLab.spread>.5){const pxUnit=V/(cam.top-cam.bottom);xx=px+u*pxUnit;yy=py+v*pxUnit}
   const left=n?12:W*.362,top=n?58:Math.max(51,V*.124)
   xx=range(xx+(u<0?-w:0),left,W-w-19);yy=range(yy-h,top,V*(n?.538:.876)-h)
   for(const [x0,y0,w0] of bounds){
    if(xx<x0+w0+8&&xx+w+8>x0&&Math.abs(y0-yy)<h+13)yy=y0+(v<0?-h-20:h+20)
   }
   bounds.push([xx,yy,w])
   const on=visible&&(!n||py<V*.56)&&px>left&&px<W-10&&py>top-36&&py<V-15&&(!n||data.length<4||i<3||inspectFork||partsLab.spread>.5)&&yy>=top-5
   t.style.visibility=on?'visible':'hidden'
   path.style.visibility=dot.style.visibility=t.style.visibility
   if(!on)continue
   t.style.transform='translate('+Math.round(xx)+'px,'+Math.round(yy)+'px)'
   const k=yy+h,side=px>xx+w*.5?-1:1
   path.setAttribute('d','M'+px+' '+py+'L'+(side>0?xx:xx+w)+' '+k+'h'+side*w)
   dot.setAttribute('cx',px);dot.setAttribute('cy',py)
 }
}
const embedded=document.documentElement.classList.contains('embedded')
let hostActive=true
addEventListener('message',e=>{
 if(e.data&&typeof e.data.watchActive==='boolean'){hostActive=e.data.watchActive;last=null}
})
const pointer=new Map();let pinch=0,drag
function limitZoom(v){targetZoom=range(v,.64,2.96)}
function distance(){const [a,b]=pointer.values();return Math.hypot(a.x-b.x,a.y-b.y)}
let tap=null
document.addEventListener('touchstart',e=>{
 const b=e.target.closest('button,#notice')
 tap=e.touches.length===1&&b&&b.id!=='windBtn'?{b,x:e.touches[0].clientX,y:e.touches[0].clientY}:null
},{passive:true})
document.addEventListener('touchend',e=>{
 if(!tap||!e.cancelable)return
 const {b,x,y}=tap,pt=e.changedTouches[0];tap=null
 if(!e.touches.length&&Math.hypot(pt.clientX-x,pt.clientY-y)<14){
  e.preventDefault()
  if(b.isConnected)b.click()
 }
},{passive:false})
document.addEventListener('touchcancel',()=>tap=null)
const surface=$('watch')
surface.onpointerdown=e=>{
 if(show.active)show.take()
 surface.setPointerCapture(e.pointerId);pointer.set(e.pointerId,{x:e.clientX,y:e.clientY})
 const [x,y]=point(crown,22,0,H.faceDrive.z)
 drag={x:e.clientX,y:e.clientY,wind:mode==='wind'&&Math.hypot(x-e.clientX,y-e.clientY)<Math.max(36,innerHeight*.094)}
 if(pointer.size===2)pinch=distance()
 spinning=false;choose('around',false);update('around','Orbit')
}
surface.onpointermove=e=>{
 if(!pointer.has(e.pointerId))return
 const prior=pointer.get(e.pointerId),dx=e.clientX-prior.x,dy=e.clientY-prior.y
 pointer.set(e.pointerId,{x:e.clientX,y:e.clientY})
 if(pointer.size===2){const d=distance();if(pinch>1)limitZoom(targetZoom*d/pinch);pinch=d;return}
 if(drag?.wind){
  clearTime();paused(false);cal.wind(Math.max(0,-dy+dx*.22)/79)
 }else{wantYaw+=dx*.007;wantTilt=range(wantTilt+dy*.006,-1.09,1.28)}
}
surface.onlostpointercapture=surface.onpointercancel=surface.onpointerup=e=>{
 if(e.type==='pointerup'&&pointer.size===1&&drag&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5&&!drag.wind){if(mode==='parts'&&partsLab.spread)partsLab.pick(e);else show.pick(e)}
 pointer.delete(e.pointerId);drag=null
 if(!pointer.size){const n=Math.round(wantYaw/TAU);wantYaw-=n*TAU;yaw-=n*TAU}
}
surface.onwheel=e=>{if(embedded&&!e.ctrlKey)return;e.preventDefault();if(show.active)show.take();limitZoom(targetZoom*Math.exp(-Math.sign(e.deltaY)*.127))}
surface.ondblclick=reset
function zoomBy(f){if(show.active)show.take();limitZoom(targetZoom*f)}
click('tagsBtn',()=>{overlay=!overlay;choose('tagsBtn',overlay);$('tagsBtn').title=overlay?'Hide labels':'Show labels';$('tagsBtn').setAttribute('aria-label',$('tagsBtn').title)})
click('home',()=>{if(show.active)show.take();spinning=false;choose('around',false);update('around','Orbit');reset()})
click('minus',()=>zoomBy(.81));click('plus',()=>zoomBy(1.22))
click('pause',()=>{if(mode==='parts'&&partsLab.spread>0){partsLab.rejoin(true);return}if(show.active){show.pause();return}if(!cal.energy){inspect('wind');return}clearTime();paused(!cal.paused)})
click('full',async()=>{if(document.fullscreenElement)await document.exitFullscreen();else if(document.fullscreenEnabled)await document.documentElement.requestFullscreen()})
if(!document.fullscreenEnabled)$('full').hidden=true
click('sound',async()=>{
 if(!audio){audio=new AudioContext()}
 if(audio.state==='suspended')await audio.resume()
 mute=!mute;choose('sound',!mute)
 $('sound').title=mute?'Enable ticking sound':'Mute ticking sound';$('sound').setAttribute('aria-label',$('sound').title)
 $('sound').querySelector('path').setAttribute('d','M3 9h4l5-5v16l-5-5H3Z '+(mute?'M17 9l5 6M17 15l5-6':'M16 8q4 4 0 8M19 5q7 7 0 14'))
})
function tickSound(side){
 if(!audio||mute||cal.speed>2||lap||audio.state!=='running')return
 const n=Math.round(audio.sampleRate*.033),a=audio.createBuffer(1,n,audio.sampleRate),d=a.getChannelData(0)
 for(let i=0;i<n;i++){
  const t=i/audio.sampleRate
  d[i]=((Math.random()-.5)*.68*Math.exp(-t*850)+.22*Math.sin(6.283*(side?3650:3250)*t)*Math.exp(-t*280)+.17*Math.sin(6.283*5600*t)*Math.exp(-t*490))*.42
 }
 const src=audio.createBufferSource();src.buffer=a;src.connect(audio.destination);src.start()
}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>inspect(b.dataset.key))
addEventListener('keydown',e=>{
 if(mode==='parts'&&partsLab.spread&&e.key==='Escape'){partsLab.back();return}
 if(show.active&&e.key==='Escape'){show.take();return}
 if(e.target.tagName==='INPUT'||e.target.tagName==='BUTTON')return
 if(e.code==='Space'){e.preventDefault();$('pause').click()}
 if(show.active&&e.key.startsWith('Arrow'))show.take()
 if(e.key==='ArrowLeft')wantYaw-=.2
 if(e.key==='ArrowRight')wantYaw+=.2
 if(e.key==='ArrowUp')wantTilt-=.16
 if(e.key==='ArrowDown')wantTilt+=.16
 if(e.key==='Home')reset()
 if(e.key>='1'&&e.key<='5'&&e.key.length===1)document.querySelectorAll('nav button')[+e.key-1].click()
})
addEventListener('resize',()=>{S.resize();refreshLabels()})
let last=null,prevTick=0
document.addEventListener('visibilitychange',()=>{last=null;windDown=false})
function frame(t){
 requestAnimationFrame(frame)
 if(!hostActive)return
 let dt=last===null?0:Math.max(0,(t-last)*.001)
 last=t
 if(mode==='parts')partsLab.tick(dt)
 if(windDown)cal.wind(dt*2.32)
 if(spinning){wantYaw+=dt*.45;if(wantYaw>TAU){yaw-=TAU;wantYaw-=TAU}}
 if(show.active)show.advance(dt)
 else if(macro&&stepRunning)sampleTooth(dt)
 else if(lap&&!cal.paused){
  lap.t+=dt
  let use=Math.max(0,cal.energy-lap.start*(1-smooth(lap.t/6)))
  cal.advance(use/cal.rate)
  if(lap.t>=6){if(cal.energy>0)cal.advance(cal.energy/cal.rate+.01);lap=null}
 }else cal.advance(dt)
 if(!cal.energy&&stepRunning)clearTime()
 if(stepRunning&&cal.paused){cal.speed=rateWas;stepRunning=false;paused(true)}
 const p=cal.pose()
 if(Math.floor(p.beat+.015)!==prevTick){prevTick=Math.floor(p.beat+.015);tickSound(prevTick%2)}
 camera(dt);casework.tick(cal,p);mov.tick(cal,p);readout(p);S.render();labels();show.draw(p)
 window.ready=true
}
const partsLab=Disassembly()
const show=Showcase()
if(embedded)update('guide','Drag to orbit · Use + / − to zoom')
document.fonts.ready.then(refreshLabels)
inspect('parts',true);requestAnimationFrame(frame)
