'use strict'
// Oscillator bench, driven by the same state as the watch.
function closeTooth(){
 if(!cal.energy)return
 clearTime();paused(false)
 const n=Math.floor(cal.age+.5)
 macro=n%2?-1:1
 if(rim.visible)$('hideTime').click()
 update('close','Next pallet');choose('close',true)
 rateWas=1/80;cal.stepTo=n+1;stepRunning=true;cal.speed=rateWas
 for(let id of ['slow','natural','micro'])choose(id,false)
 reset()
}
function sampleTooth(dt){
 const to=cal.stepTo-1
 const width=Math.asin(Math.min(.999,H.halfArc/cal.amp))/Math.PI
 const v=Math.max(width*1.13,.035)
 // Ease through the lock, spend most of the observation on the lift.
 for(let [x,r] of [[to+.5-v,.252],[to+.5+v,2*v/11.5],[to+1,.22]]){
  if(dt<=0||cal.paused||cal.age>=x)continue
  cal.speed=r
  const t=Math.min(dt,(x-cal.age)/(5*r*cal.rate))
  cal.advance(t);dt-=t
 }
}
function openBench(){
 inspect('lever')
 bench=true;document.body.dataset.lab='open'
 const slider=(id,label,min,max)=>'<div class="physical"><label for="'+id+'">'+label+'</label><input type="range" id="'+id+'" min="'+min+'" max="'+max+'" step="1" value="'+Math.round(cal[id]*100)+'"><output id="'+id+'Out"></output></div>'
 update('over','BALANCE & HAIRSPRING · DYNAMICS LAB')
 update('title','Energy of a Beat')
 update('explain','')
 el('controls','<div class="meter"><span id="phase"></span><span class="glow" id="benchRate"></span><output id="pulse"></output></div><div class="gauges"><span>Amplitude<output id="ampl"></output></span><span>Angular vel.<output id="speedRead"></output></span><span>Mech. energy<output id="joules"></output></span></div><div id="ekline"><b></b></div><div class="legend"><span id="kin"></span><span id="pot"></span></div>'+
 slider('drag','Friction damping',90,220)+slider('inertia','Balance inertia',90,112)+slider('stiffness','Spring stiffness',90,110)+
 '<div class="options sub">'+btn('restore','Reset nominal')+btn('benchSpeed','Normal speed')+btn('returnEsc','Back to escapement')+'</div><div class="fine">Multipliers relative to nominal spec · Use 1× speed to observe amplitude decay</div>')
 for(const key of ['drag','inertia','stiffness']){
  const set=()=>{cal[key]=+$(key).value/100;fill(key);update(key+'Out',cal[key].toFixed(2)+' ×')}
  set();$(key).oninput=set
 }
 const setBenchSpeed=slow=>{
  cal.speed=slow?1/16:1
  update('benchRate',slow?'1/16×':'1×')
  update('benchSpeed',slow?'Normal speed':'Slow motion')
  paused(false)
 }
 setBenchSpeed(true)
 click('restore',()=>{
  cal.tune=1
  for(const key of ['drag','inertia','stiffness']){$(key).value=100;$(key).oninput()}
 })
 click('returnEsc',()=>inspect('lever'))
 click('benchSpeed',()=>setBenchSpeed(cal.speed===1))
}
function readBench(p){
 update('ampl',Math.round(p.amplitude/deg)+'°')
 update('speedRead',p.velocity.toFixed(1)+' rad/s')
 update('joules',((p.Ek+p.Ep)*1e6).toFixed(3)+' μJ')
 update('kin','Kinetic '+(p.Ek*1e6).toFixed(2)+' μJ')
 update('pot','Elastic '+(p.Ep*1e6).toFixed(2)+' μJ')
 $('ekline').firstChild.style.width=100*p.Ek/(p.Ek+p.Ep)+'%'
}
// Closest point on the real locking or impulse faces in the escapement frame.
function transferPoint(p){
 const {sum,sub,rot,turn,angle,len,times,stones,tooth,pinAxis,escDir,escR,escape}=H
 const sign=p.phase==='free'||p.phase==='stop'||p.phase==='start'?(p.locked?-1:1):p.sign
 const stone=stones[sign>0?0:1].map(q=>turn(q,pinAxis,p.lever))
 const a=-sign*Math.PI/6
 const az=p.esc-escDir
 const tip=tooth.map(q=>rot(q,az+Math.round((a-az)/(24*deg))*24*deg))
 let min=Infinity,hit=stone[0]
 function compare(point,x,y){
  const v=sub(y,x),d=sub(point,x),k=range((d[0]*v[0]+d[1]*v[1])/(v[0]*v[0]+v[1]*v[1]))
  const h=sum(x,times(v,k)),dist=len(sub(point,h))
  if(dist<min){min=dist;hit=h}
 }
 for(let [x,y] of [[stone[3],stone[0]],[stone[0],stone[1]]]){
  for(let i=0;i<tip.length;i++){
   compare(tip[i],x,y);compare(x,tip[i],tip[(i+1)%tip.length]);compare(y,tip[i],tip[(i+1)%tip.length])
  }
 }
 return {point:sum(escape,rot(times(hit,escR),escDir)),gap:min*escR}
}

function Showcase(){
 const terse=['Unwinds stored torque','1 rev / hour','1 rev / 7m 30s','Drives small seconds','Releases ½ tooth per beat','Alternating lock & impulse','Restoring torque & timing']
 const names=['Mainspring Barrel','Center Wheel','Third Wheel','Fourth Wheel','Escape Wheel','Pallet Fork','Balance & Hairspring']
 const notes=[
 'Winding coils the mainspring around the arbor. As it unwinds, the barrel delivers torque to the going train.',
 '96 barrel teeth drive a 12-leaf pinion. The center wheel turns once every hour, carrying the minute hand.',
 '80 center-wheel teeth drive a 10-leaf pinion. The third wheel completes one revolution every 7 minutes 30 seconds.',
 '75 third-wheel teeth drive a 10-leaf pinion. The fourth wheel turns once per minute, driving the small seconds hand.',
 'The fourth wheel drives an 8-leaf pinion. Its coaxial 15-tooth escape wheel advances 12° on every beat.',
 'The impulse pin unlocks the fork; a tooth delivers impulse across the jewel face before the opposite stone locks.',
 'The pallet fork restores energy lost to friction, while the hairspring pulls the balance back to meter each beat.'
 ]
 const {barrel:A,origin:O,third:C,second:D,escape:E,pivot:P,balance:B}=H
 const shafts=[A,O,C,D,E,P,B],heights=[.58,.08,-.68,.05,.93,1.32,1.94]
 const lenses=[26,22,19.4,18,13.1,10.6,15.25]
 const captions=[
 [0,'MANUAL WIND · SMALL SECONDS','Precision in Miniature','Slow one second down and watch how each hand advances.'],
 [2.1,'POWER RESERVE','Coiling the Spring','Turning the crown drives the ratchet wheel, storing mechanical work in the mainspring.'],
 [4.55,'EXPLODED CALIBRE','Layer by Layer','Sapphire crystal, guilloché dial and bridges lift along the axis to expose the going train.'],
 [8.35,'','Gear Train',''],
 [15.55,'SWISS LEVER ESCAPEMENT','Between Two Teeth','Entry and exit jewels lock alternately. Energy transfers to the balance only during impulse.'],
 [20.65,'MOTION WORKS','Back to Coaxial','Small seconds mounts directly on the fourth wheel; canon and minute wheels step down to hours.'],
 [23.15,'SMALL SECONDS','Measured Time','With every release of the escapement, the small seconds hand advances exactly 1.2°.']
 ]
 const lens=(h,ax,ay,az,center=[0,0,0],amount=0)=>({h,ax,ay,az,center,amount})
 const whole=lens(54,-.21,-.31,-.115)
 const hero=lens(62,-.49,-.751,-.26,[0,0,0],.62)
 const wide=lens(40,-.22,-.27,-.08,[0,-1,0])
 const open=lens(60,-.49,-.755,-.255,[0,0,0],.90)
 const blend=(a,b,t)=>{
  const r=smooth(t),f=(x,y)=>x+(y-x)*r
  return lens(Math.exp(f(Math.log(a.h),Math.log(b.h))),f(a.ax,b.ax),f(a.ay,b.ay),f(a.az,b.az),a.center.map((v,i)=>f(v,b.center[i])),f(a.amount,b.amount))
 }
 function track(i){
   let at=[...shafts[i],heights[i]]
   if(i===6)at[0]-=1.8
   if(i===5)at[0]+=.4
   return lens(lenses[i],[-.36,-.07,.193,.1,-.24,-.061,-.23][i],[-.28,.22,.36,-.18,-.14,.06,-.21][i],[-.2,-.09,.12,-.2,.16,.316,.15][i],at)
 }
 function routeAt(y){
   const i=Math.floor(range(y,0,6)),next=Math.min(6,i+1)
   return blend(track(i),track(next),(y-i-.31)/.68)
 }
 let kind='',t=0,total=0,unit=0,stage='',focus=-1,fade=0,lift=0,lastKey=''
 let schedule=null,origin,entryState,holding=false,act=-1
 const timeline=$('timeline'),showEl=$('show')
 const fx=$('pathFX'),mask=$('shade')
 function hideGlow(){fx.style.opacity='0'}
 function cleanup(){
   kind='';stage='';focus=-1;schedule=null;lastKey=''
   S.lightPath(-1);hideGlow();mask.style.opacity=0
   surface.style.opacity=1;showEl.hidden=true
   document.body.removeAttribute('data-show')
   for(const g of [winding,sockets,cover])g.position.z=0
   cal.speed=1;paused(false)
 }
 function begin(type){
   if(mode==='parts')partsLab.leave()
   if(kind)cleanup()
   if(type==='path'&&cal.energy===0){inspect('wind');return}
   origin=structuredClone(camState)
   origin.ax+=tilt;origin.ay+=yaw;origin.h/=zoom
   origin.ay=Math.atan2(Math.sin(origin.ay),Math.cos(origin.ay))
   clearTime();spinning=false;backView=false;auto=null;windDown=false;macro=false;bench=false;inspectFork=false;selected=-1;detail=false
   delete document.body.dataset.lab
   zoom=targetZoom=1;wantTilt=wantYaw=tilt=yaw=0
   paused(false);cal.speed=1
   kind=type;mode='tour';document.body.dataset.mode='tour'
   document.body.dataset.show=kind;showEl.hidden=false
   $('tags').replaceChildren();$('lines').replaceChildren();refreshLabels()
   for(let b of document.querySelectorAll('nav button'))b.setAttribute('aria-pressed','false')
   t=0;act=-1;unit=type==='path'?2.8:7.2/7;total=type==='path'?7*unit+2.8:25
   holding=false;update('holdCue','Pause')
   entryState={fed:0,allowed:Math.min(2.42,(144000-cal.energy)/9600)}
   decide()
 }
 function setStage(key){
   if(stage===key)return
   stage=key;cabinet(key)
   if(key==='lever'){rim.visible=spring.visible=mov.rollerDisc.visible=mov.index.visible=false}
 }
 function cards(key,line,heading,body){
   if(lastKey===key)return
   lastKey=key;showEl.classList.remove('appear')
   update('sceneNo',line);update('sceneName',heading);update('caption',body)
   void showEl.offsetHeight;showEl.classList.add('appear')
 }
 function decide(){
   if(!kind)return
   const film=kind==='film'
   const q=(t-(film?8.35:0))/unit
   const route=q>=0&&q<7
   let key='parts',g=whole
   act=film?captions.findLastIndex(a=>a[0]<=t):Math.min(7,Math.floor(q))
   focus=-1;lift=0;fade=1
   api.ratio=1.14
   if(route){
    key='train'
    const i=Math.min(6,Math.floor(q))
    focus=i+smooth((q-i-.31)/.68)*(i===6?0:1)
    fade=smooth(q*2.5)*smooth((7-q)*3.6)
    g=routeAt(q);g=blend(wide,g,q*1.7)
    if(!film&&q>6.64)g=blend(g,wide,(q-6.64)/.36)
    const j=Math.round(focus)
    cards('r'+j,'POWER FLOW · 0'+(j+1)+' / 07',names[j],film?terse[j]:notes[j])
   }else if(!film){
    g=blend(hero,whole,(t-unit*7)/1.74)
    api.ratio=1.29;cards('dial','SMALL SECONDS','Back to the Hands','From barrel to balance, every release advances the small seconds hand by 1.2°.')
   }else{
    let [st,over,title,body]=captions[act]
    if(act===1&&entryState.allowed<.004){title='Fully Wound';body='Rated 40-hour power reserve reached; crown winding stops automatically.'}
    cards('a'+act,over,title,body)
    const crownLens=lens(13,-.26,-.88,.085,[19.47,.18,.62])
    const settle=lens(55,-.35,-.49,-.14)
    const cut=lens(10.6,-.09,.04,.316,[6.26,-4.43,1.2])
    const tooth=lens(3.74,-.145,.086,.316,[...H.sum(E,H.polar(2.42,H.escDir-(schedule?.sign||1)*Math.PI/6)),.93])
    if(t<2.1)g=blend(lens(60,-.29,-.61,-.23),whole,t/1.87)
    else if(t<4.55)g=blend(whole,crownLens,(t-2.1)/1.18)
    else if(t<5.54)g=blend(crownLens,settle,(t-4.55)/.99)
    else if(t<7.1){g=blend(settle,hero,(t-5.54)/1.56);api.ratio=1.29}
    else if(t<8.35){
     g=blend(hero,open,(t-7.1)/.75);api.ratio=1.29
     lift=smooth((t-7.19)/1.16)
    }else if(t<20.65){
     key='lever'
     if(t<16.32)g=blend(track(6),cut,(t-15.55)/.77)
     else if(t<17.38)g=blend(cut,tooth,(t-16.32)/1.06)
     else if(t<18.82)g=tooth
     else g=blend(tooth,cut,(t-18.82)/1.14)
     api.ratio=1.28
    }else if(t<21.35){
     key='train';g=blend(cut,wide,(t-20.65)/.7)
    }else if(t<23.15){
     lift=1-smooth((t-21.35)/.62)
     g=blend(hero,whole,(t-21.6)/1.55);api.ratio=1.29
    }else g=blend(whole,lens(36,-.025,-.088,-.035,[0,-5,3.8]),(t-23.15)/1.64)
   }
   let eclipse=film?[8.35,15.55,20.65,21.35]:[7*unit]
   const dark=Math.max(...eclipse.map(x=>1-smooth(Math.abs(t-x)/.225)))
   mask.style.opacity=(dark*.986).toFixed(3)
   surface.style.opacity=film?smooth(t/.81):1
   if(!film&&t<.85)g=blend(origin,g,t/.85)
   setStage(key)
   goal=g
   if(dark>.94)camState=structuredClone(g)
   S.lightPath(focus,fade)
   $('progress').style.width=100*t/total+'%'
   $('prevCue').disabled=t<.05
   $('nextCue').disabled=film?act===6:q>=7
 }
 function take(){
   if(!kind)return
   const key=stage==='parts'&&camState.amount<.025?'whole':stage
   const old=structuredClone(camState),frozen=holding
   if(key==='parts')amount=old.amount
   inspect(key)
   if(key==='lever'){
    inspectFork=true;rim.visible=mov.index.visible=spring.visible=mov.rollerDisc.visible=false
    update('hideTime','Show balance');update('focus','Full view');choose('focus',true);choose('hideTime',true)
   }
   goal=old;camState=structuredClone(old)
   if(frozen)paused(true)
 }
 function pause(){
   holding=!holding;paused(holding)
   update('holdCue',holding?'Resume':'Pause')
 }
 function seek(sign){
   const cues=kind==='film'?captions.map(c=>c[0]):Array.from({length:8},(_,i)=>i*unit)
   let dest=range(act+sign,0,cues.length-1)
   t=cues[dest]+(kind==='film'?.232:.38)
   schedule=null;decide()
 }
 click('prevCue',()=>seek(-1));click('nextCue',()=>seek(1))
 click('holdCue',pause);click('endCue',take)
 function advance(dt){
   if(holding)return
   t+=dt
   if(kind==='film'){
     const w=entryState.allowed*smooth((t-2.62)/1.69)
     if(w>entryState.fed){cal.wind(w-entryState.fed);entryState.fed=w}
   }
   const slow=kind==='film'&&t>=15.55&&t<20.65
   if(slow&&cal.energy){
     // Land at the upcoming working face without jumping oscillator phase.
     if(!schedule){
       const start=cal.age,n=Math.ceil(start+.1)
       schedule={n,start,sign:n%2?-1:1,width:Math.asin(Math.min(.98,H.halfArc/cal.amp))/Math.PI}
     }
     const {n,start,width}=schedule,u=t-15.55
     const knots=[[0,start],[1.54,n+.5-1.05*width],[3.49,n+.5+1.05*width],[4.25,n+1.5-1.05*width],[5.1,n+1.5+1.05*width]]
     const j=knots.findIndex(a=>a[0]>u)
     if(j>0){
      const [a,x]=knots[j-1],[b,y]=knots[j]
      const target=x+(y-x)*(u-a)/(b-a)
      cal.speed=1;cal.advance(Math.max(0,target-cal.age)/(5*cal.rate))
     }
   }else{
    schedule=null
    const q=(t-(kind==='film'?8.35:0))/unit
    cal.speed=q>=4&&q<7?(q>=5?.125:.38):1
    cal.advance(dt)
   }
   if(t>=total){inspect('whole');return}
   decide()
 }
 function draw(p){
  const close=macro||kind==='film'&&stage==='lever'
  if(!overlay||(!close&&focus<0)||pointer.size){hideGlow();return}
  let dots=[],opacity=1,active=p.phase==='impulse'
  if(close){
    const hit=transferPoint(p)
    const chosen=macro||schedule?.sign
    if(hit.gap>.002||p.phase==='drop'||(macro&&((p.locked?-1:1)!==chosen)&&p.phase==='free')){hideGlow();return}
    dots.push(point(base,...hit.point,.98))
    opacity=active?1:.48
  }else{
    const edge=Math.floor(focus),v=focus-edge
    opacity=fade
    if(edge<4){
     const pair=H.pairs[edge]
     const [x,y]=H.sum(pair.a.at,H.polar(pair.a.r,H.angle(H.sub(pair.b.at,pair.a.at))))
     const path=[[...pair.a.at,heights[edge]],[x,y,pair.a.z],[...pair.b.at,heights[edge+1]]]
     const f=pair.a.r/(pair.a.r+pair.b.r)
     const q=v<f?v/f:1+(v-f)/(1-f)
     const i=q<1?0:1
     dots=path.slice(0,i+1).map(v=>point(base,...v))
     dots.push(point(base,...path[i].map((a,j)=>a+(path[i+1][j]-a)*(q-i))))
    }else if(active){
     dots=[point(base,...E,.94),point(base,...transferPoint(p).point,.96),point(base,...P,1.36),point(base,...H.sum(B,H.polar(-H.pin,H.escDir+p.swing)),1.59)]
    }else if(edge===4&&p.phase!=='drop')dots=[point(base,...transferPoint(p).point,.93)]
    else {hideGlow();return}
  }
  const [x,y]=dots.at(-1),d=dots.length>1?'M'+dots.map(q=>q.join(',')).join('L'):''
  fx.style.opacity=opacity
  for(let id of ['tail','thread'])$(id).setAttribute('d',d)
  for(let id of ['spot','ember']){$(id).setAttribute('cx',x);$(id).setAttribute('cy',y)}
 }
 function pick(e){
  if(!['parts','wind','train'].includes(mode)||selected>=0)return
  const r=new T.Raycaster()
  r.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam)
  const arr=[]
  obj.traverseVisible(o=>{if(o.isMesh)arr.push(o)})
  let at=r.intersectObjects(arr,false)[0]?.object
  while(at){
    if([mov.wind[0].node,mov.train[0].node,mov.reservoir].includes(at)){begin('path');break}
    if(at===base&&mode==='parts'&&amount>.1){partsLab.seek(1);break}
    at=at.parent
  }
 }
 function stacks(a){
  winding.position.z=lift*38
  sockets.position.z=lift*16
  upper.position.z+=lift*38
  bridge.position.z+=lift*34
  mov.bolts.position.z+=lift*38
  motion.position.z+=lift*32
  cover.position.z=lift*35
 }
 const api={get active(){return !!kind},get time(){return t},get phase(){return stage},get where(){return focus},ratio:1.1,start:begin,pause,take,cleanup,advance,draw,pick,stacks}
 return api
}
