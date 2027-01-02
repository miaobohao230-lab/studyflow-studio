'use strict';
const $=id=>document.getElementById(id);
const icon=name=>'<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'+symbols[name]+'</svg>';
document.querySelectorAll('[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon));
function microFactory(step,ui){
 const plate=$('machine'),line=$('line'),model=$('model'),lens=$('lens'),surface=$('objects');
 const g=line.getContext('2d'),floor=$('lowlight').getContext('2d');
 const gpu=surface.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'high-performance'});
 const rig=gpu?articulatedLine(surface):localFrames(surface);
 let visible=false,scale=1,finalTime=0,time=0,alert=0,focus=-1;
 const {PI,sin,cos,abs}=Math;
 const shots=[[.165,.51,2.12],[.409,.426,1.34],[.62,.47,1.80],[.887,.33,2.35]];
 const buttons=[...document.querySelectorAll('#cameras button[data-view]')];
 function frameShot(i){
  focus=i;
  let [x,y,f]=shots[i]||[.5,.5,1];
  const offset=v=>Math.min(0,Math.max(1-f,.5-v*f))*100;
  lens.style.transform='translate('+offset(x)+'%,'+offset(y)+'%) scale('+f+')';
  for(const b of buttons)b.setAttribute('aria-pressed',Number(b.dataset.view)===focus);
  resize()
 }
 for(const b of buttons)b.onclick=()=>frameShot(Number(b.dataset.view));
 let start;
 model.onpointerdown=e=>{start=e.clientX};
 model.onpointerup=e=>{
  if(start==null)return;
  let delta=e.clientX-start;start=null;
  if(abs(delta)<8){
   const r=lens.getBoundingClientRect(),x=(e.clientX-r.left)*1672/r.width,y=(e.clientY-r.top)*941/r.height;
   const job=ui.line.live.find(j=>Math.abs(j.x-x)<41&&Math.abs(ProductionLine.bed(j.x)-j.lift*.958-38-y)<52);
   if(job){ui.track(job.id);return}
  }
  if(abs(delta)>38)frameShot(Math.max(-1,Math.min(3,focus+(delta>0?-1:1))));
  else if(abs(delta)<8)frameShot(focus===-1?Math.min(3,Math.floor((e.clientX-model.getBoundingClientRect().x)*4/model.clientWidth)):-1)
 };
 model.onpointercancel=()=>start=null;
 $('freeze').onclick=()=>{
  ui.pause(!ui.paused);
 };
 function resize(){
  scale=Math.max(.5,Math.min(1.33,Math.round(model.clientWidth/1672*(focus>=0?2.15:Math.max(1.42,devicePixelRatio))*8)/8));
  for(const c of [g,floor]){
    c.canvas.width=Math.round(1672*scale);c.canvas.height=Math.round(941*scale);
    c.setTransform(scale,0,0,scale,0,0);
  }
 }
 new ResizeObserver(resize).observe(model);
 new IntersectionObserver(([entry])=>visible=entry.isIntersecting).observe($('factory'));
 const ramp=(x,a,b)=>{let t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
 function streak(x,y,u,v,c,w){
  g.beginPath();g.strokeStyle=c;g.lineWidth=w;g.moveTo(x,y);g.lineTo(u,v);g.stroke()
 }
 function halo(ctx,x,y,w,h,rgb,p){
  let grad=ctx.createRadialGradient(0,0,0,0,0,1);
  grad.addColorStop(0,'rgba('+rgb+','+p+')');grad.addColorStop(1,'rgba('+rgb+',0)');
  ctx.save();ctx.translate(x,y);ctx.scale(w,h);ctx.fillStyle=grad;ctx.fillRect(-1,-1,2,2);ctx.restore()
 }
 function trace(x,y,u,v,c){
   for(const [w,a] of [[23,.12],[10,.29],[5,.78],[1.5,.96]])streak(x,y,u,v,'rgba('+c+','+a+')',w)
 }
 const deck=ProductionLine.bed;
 const amber='255,68,7',cyan='17,248,255';
 function detail(a){
  const live=a.live,down=ramp(a.spindle,.19,.34)*(1-ramp(a.spindle,.77,.95));
  // Only driven rollers under moving work reflect motion.
  for(const j of live){
   if(j.x<=359||j.lift>0||j.motion<.01)continue;
   for(let i=-3;i<=3;i++){
    const x=Math.round(j.x/19+i)*19;
    if(x<420||x>1638)continue;
    const k=sin(x*.11-j.x*.16),y=deck(x)+k*2;
    floor.beginPath();floor.strokeStyle='rgba(255,244,213,'+(.22+.19*k)+')';floor.lineWidth=2.2;
    floor.moveTo(x-19,y-10);floor.lineTo(x+19,y+10);floor.stroke()
   }
  }
  g.globalCompositeOperation='lighter';
  g.globalAlpha=alert*(.79+.21*sin(time*.4));
  trace(760,546,1109,474,'255,16,2');
  for(let j=0;j<7;j++){let x=768+54*j;halo(g,x,546-(x-760)*.21,39,14,amber,.6)}
  g.fillStyle='#ff1202';g.fillRect(958,505,24,23);halo(g,971,515,53,60,'255,13,0',1);
  halo(g,968,652,92,27,'255,32,3',.74);halo(g,959,776,114,60,'255,25,3',.45);
  g.globalAlpha=1;
  g.globalCompositeOperation='source-over';
  if(down>0){
    const extension=down*28;
    g.drawImage(plate,271,478,27,4,271,478,27,4+extension);
    g.drawImage(plate,270,482,30,35,270,482+extension,30,35)
  }
  g.globalCompositeOperation='lighter';
  if(a.cutter?.state==='Cutting'){
    const rate=.75+.24*cos(time*6.05);
    halo(g,286,542,69,53,'255,106,12',rate);halo(g,286,542,21,18,'255,250,189',1);
    for(let j=0;j<88;j++){
      let t=(time*.05*(1.1+j%12*.18)+j*1.792)%1,u=(j%5===0?-1:1)*(16+75*abs(cos(j*28))),v=18+90*abs(sin(j*22));
      let x=286+u*t,y=543-t*v+64*t*t;
      if(y>551||x>383)continue;
      streak(x,y,x+.063*u,y+.063*(128*t-v),'rgba(255,187,71,'+(1-t)+')',.74+(j%4)*.28)
    }
  }
  g.globalCompositeOperation='source-over';
  // Door posts are in front of the work. Keep the rollers behind the carrier.
  for(const [x,y,w,h] of [[1135,306,20,199],[1296,304,35,147],[1014,285,13,139],[957,499,26,39],[425,397,20,184],[118,490,24,130],[381,512,17,59]])g.drawImage(plate,x,y,w,h,x,y,w,h);
  g.beginPath();g.moveTo(1014,252);g.lineTo(1144,294);g.lineTo(1321,269);g.lineTo(1321,460);g.lineTo(1140,510);g.lineTo(1016,421);g.closePath();
  g.fillStyle='rgba(36,135,159,.115)';g.fill();
  g.globalCompositeOperation='lighter';
  if(a.qc?.state==='Scanning'&&!a.holdQC){
   const progress=ramp(a.inspectPhase,.18,.82);
   const sx=a.qc.x-23+46*progress,sy=deck(sx)-55;
   g.beginPath();g.moveTo(1184,351);g.lineTo(sx-17,sy-7);g.lineTo(sx+17,sy+7);g.closePath();g.fillStyle='#10b1b677';g.fill();
   trace(sx-17,sy-7,sx+17,sy+7,cyan);
   halo(g,sx,sy,70,42,cyan,.68);halo(g,1170,584,128,32,cyan,.23)
  }
  if(a.qc?.state==='Passed')halo(g,1184,361,16,12,'75,255,152',.91);
  g.globalCompositeOperation='source-over';
  // The tape shoe comes down only after the lid closes and retracts before dispatch.
  const t=a.packPhase,press=ramp(t,18.4,19.35)*(1-ramp(t,22,23.85));
  if(t>0){
    const foot=298+press*(deck(1454)-61-298);
    const chrome=g.createLinearGradient(1447,0,1461,0);
    ['#39291f','#f3e7d5','#948475','#46382f'].forEach((c,i)=>chrome.addColorStop(i/3,c));
    g.fillStyle=chrome;g.fillRect(1448,281,12,foot-285);
    g.fillStyle='#27201c';g.fillRect(1438,foot-6,32,6);
    streak(1439,foot-5,1470,foot-5,'#ffe6ca',1.1);
    if(press>.97)halo(g,1454,foot,22,5,'255,201,110',.41)
  }
  for(let i=0;i<5;i++)halo(g,1459+26*cos(a.tape+i*1.256),142+47*sin(a.tape+i*1.256),2,4,'255,225,165',.85);
  for(const j of live){
   if(!ui.tags&&j.id!==ui.id)continue;
   const tracked=ui.id===j.id,x=Math.min(1617,Math.max(56,j.x)),y=deck(j.x)-j.lift*.958-78;
   const size=(model.clientWidth<600?32:21)/(focus>=0?1.45:1);
   const label='#'+j.id;
   g.font='600 '+size+'px Consolas, monospace';g.textAlign='center';g.textBaseline='middle';
   const width=g.measureText(label).width+13;
   const py=deck(j.x)+(focus===1?41:61)+(ui.tags&&model.clientWidth<600&&j.id%2&&focus<0?45:0);
   streak(x,py,x,y+84,tracked?'#ffbf87':'#b2cad7',2);
   g.fillStyle=tracked?'#ffbe80':'rgba(5,11,18,.88)';g.fillRect(x-width*.5,py-size*.67,width,size*1.34);
   g.fillStyle=tracked?'#201207':'#fbf6ee';g.fillText(label,x,py+1);
   if(tracked)halo(floor,j.x,deck(j.x),78,24,'255,128,44',.78)
  }
 }
 function clock(now){
   if(!model.isConnected)return;
   requestAnimationFrame(clock);
   const dt=finalTime?Math.max(0,(now-finalTime)/1000):0;finalTime=now;
   if(!visible||!plate.naturalWidth||document.hidden)return;
   const a=step(dt);
   time=a.time;
   alert=Number(a.full||a.holdQC);
   g.clearRect(0,0,1672,941);floor.clearRect(0,0,1672,941);
   // A small shuttle track connects the CNC fixture to the roller bed.
   for(const [x,x2] of [[137,233],[325,463]]){
    for(const [offset,width,c] of [[8,17,'#17171a'],[1,7,'#56514e'],[-1,1.7,'#efe2cd']]){
     floor.lineWidth=width;floor.strokeStyle=c;
     for(const side of [-1,1]){
      floor.beginPath();floor.moveTo(x+18*side,deck(x)+side*10+offset);
      floor.lineTo(x2+18*side,deck(x2)+side*10+offset);floor.stroke()
     }
    }
   }
   for(const j of a.live)halo(floor,j.x,deck(j.x)+3,70,21,'0,0,0',.95);
   const arm=cellPose(a.arm);
   rig.draw(arm,a.live,scale,a.arm);
   detail(a)
 }
 document.addEventListener('visibilitychange',()=>{finalTime=0});
 resize();requestAnimationFrame(clock);
 return c=>rig.color(c)
}
// Reconstruct the rolling rate from the same exit events as the live meter.
// Nine minutes of history covers the six-minute plot plus its three-minute lookback.
// At most 19 departures fit in that interval, well within the model's history.
function throughputPlot(){
 const trail=$('rateTrail'),area=$('rateArea'),dot=$('rateDot'),svg=$('flowPlot');
 const windowTicks=Math.round(180/ProductionLine.step),span=windowTicks*2;
 let owner,lastTick=-1,lastRate;
 return a=>{
  if(owner!==a){owner=a;lastTick=-1;lastRate=-1}
  if(a.ticks===lastTick||lastRate===a.rate&&lastTick>=0&&a.ticks-lastTick<10)return;
  const first=a.ticks-span,x=t=>(316-(a.ticks-t)*284/span).toFixed(2),y=n=>+(83-n*37/3).toFixed(3);
  const changes=new Map();
  let count=0;
  for(let i=a.history.length-1;i>=0;i--){
   const j=a.history[i];
   if(j.state!=='Shipped')continue;
   const t=j.events[j.events.length-1].t;
   if(t+windowTicks<=first)continue;
   if(t<=first)count++;else changes.set(t,(changes.get(t)||0)+1);
   if(t+windowTicks<=a.ticks)changes.set(t+windowTicks,(changes.get(t+windowTicks)||0)-1)
  }
  const start=x(Math.max(0,first));
  let line='M'+start+' '+y(count);
  for(const t of [...changes.keys()].sort((p,q)=>p-q)){
   const change=changes.get(t);
   if(!change)continue;
   count+=change;
   line+='H'+x(t)+'V'+y(count)
  }
  line+='H316';
  trail.setAttribute('d',line);
  area.setAttribute('d',line+'V83H'+start+'Z');
  if(lastRate!==a.rate){
   dot.setAttribute('transform','translate(316 '+y(count)+')');
   svg.setAttribute('aria-label','Throughput over the last six simulated minutes. Now '+a.rate+' units per hour, based on the last three minutes.')
  }
  lastRate=a.rate;lastTick=a.ticks
 }
}

// Follow the operator's actual choices. Keep short handoffs from flashing new lessons.
function lineCoach(){
 const plot=throughputPlot(),panel=document.querySelector('.line-lesson');
 let owner,settings,changedAt,backed=false,prior='',priorStatus='',atTarget;
 function tell(stage,lead,focus,tail,tip,status,tone=''){
  if(prior!==stage){
   $('lineLead').textContent=lead;
   $('lineFocus').textContent=focus;
   $('lineTail').textContent=tail;
   $('tip').textContent=tip;
   panel.dataset.lesson=stage;
   prior=stage
  }
  if(priorStatus!==status){
   $('lineStatus').textContent=status;priorStatus=status
  }
  if(panel.dataset.tone!==tone)panel.dataset.tone=tone
 }
 return (a,paused)=>{
  plot(a);
  const key=[a.cut,a.inspect,+a.holdFeed,+a.holdQC].join('/');
  if(owner!==a){
   owner=a;backed=false;prior='';settings=null
  }
  if(settings!==key){
   settings=key;changedAt=a.ticks;atTarget=null
  }
  if(a.full||a.stopped)backed=true;
  else if(a.buffer.length<=2)backed=false;
  const wip=a.loaded-a.shipped,downstream=a.packer||a.outlet.length;
  if(a.rate!==120||a.cut!==120||a.inspect!==120||a.holdFeed||a.holdQC||backed)atTarget=null;
  else if(atTarget===null)atTarget=a.ticks;
  const stable=atTarget!==null&&(a.ticks-changedAt)*ProductionLine.step>=180&&(a.ticks-atTarget)*ProductionLine.step>=60;
  const say=(stage,lead,focus,tip,status='Running',tone='',tail='')=>
   tell(stage,lead,focus,tail,tip,paused?'Paused':status,tone);
  if(a.holdQC){
   if(!wip&&a.holdFeed)return say('both-off','The line is ','empty.','Resume feed and restart inspection to send a new part all the way through.','Feed and inspection off','alarm');
   if(downstream)return say('last-box','Inspection is ','on hold.','Parts that already passed inspection can still ship. Watch the last cartons leave.','Inspection stopped','alarm');
   if(a.rate)return say('lag','Why is the rate ','still above zero?','Each carton counts for three simulated minutes after it ships. Watch the rate fall as those shipments age out.','Inspection stopped','alarm');
   if(a.stopped)return say('stopped','The whole line ','has stopped.','No cartons have shipped in three minutes. Restart inspection to free a buffer slot.','Line blocked','alarm');
   return say('brake','Inspection is ','on hold.',a.holdFeed?'Restart inspection to let the remaining parts move through.':'Watch the five buffer slots. Once they fill, the arm must wait, then the cutter.','Inspection stopped','alarm')
  }
  if(a.holdFeed){
   if(!wip)return say('empty','The line is ','clear.',a.cut===a.inspect?'Resume feed. Watch how long the next part takes to reach the exit.':'Match both stations at 120 units/hr, then resume feed.','Line empty');
   if(!a.qc&&!a.buffer.length&&!a.cutter&&!a.inlet.length&&!a.robot)return say('finishing','Watch the ','last cartons.','The buffer is clear. A carton counts as shipped only when it crosses the exit.','Feed on hold');
   return say('drain','Let inspection ','catch up.','No new blanks enter. Parts already cut still join the queue before the buffer drains.','Feed on hold')
  }
  if(a.cut===240&&a.inspect===120)return say('maxed','Both at full speed. ','Still a queue?','Cutting can make 240 units/hr. Inspection can pass only 120. Hold feed briefly, then match both at 120.',backed?'Backed up':'Running',backed?'alarm':'');
  if(a.cut<a.inspect)return say('slower','Can inspection ','catch up?',backed?'Inspection can clear old work faster than the cutter replaces it. Watch the buffer shrink.':'The cutter now sets the pace. Raise cutting speed to match inspection.',backed?'Draining':'Running');
  if(a.cut>a.inspect){
   if(backed)return say('backlog','A full buffer ','blocks cutting.','The arm needs a free slot. Once the transfer belt fills, the cutter has to wait too. Try holding feed.','Backed up','alarm');
   return say('faster','Faster cutting. ','More shipments?','Cutting outpaces inspection. Watch the queue grow and compare it with the shipping rate.')
  }
  if(backed)return say('residual','Equal speeds. ','Old queue.','Matching rates stops the queue growing. Hold feed briefly so inspection can work through the backlog.','Backed up','alarm');
  if(a.cut===120){
   if(stable)return say('target','Throughput has ','doubled.','The line now ships 120 units/hr, twice the starting rate. More cutting speed would only add work in process.','Balanced','success');
   return say('matched','Two stations. ','One pace.','Both are set to 120 units/hr. Follow the cartons to the exit as the three-minute reading catches up.','Rates matched')
  }
  if(!a.shipped)return say('start','How soon will ','one part ship?','Track the next part. Only a sealed carton crossing the exit changes the shipping rate.','Starting up');
  if(a.cut!==60)return say('even','The speeds ','match.','Compare the two settings with the actual shipping rate. How would you reach 120 units/hr?','Rates matched');
  return say('intro','Can you ','double production','Speed up cutting and watch the queue before inspection. Do more boxes leave the line?','Running','',' without buying another machine?')
 }
}

const factory=(()=>{
 const coach=lineCoach();
 let entries=[],timer,prevKey='',prevRecord='',slow=false,initial=true;
 const journal=$('journal');
 const fmt=n=>String(n).padStart(2,'0');
 const stamp=t=>fmt(Math.floor(t/60))+':'+fmt(Math.floor(t%60));
 const ui={paused:false,track(id){ui.id=id;prevRecord='';update(0)},id:0,tags:false,
 pause(flag){ui.paused=flag;$('freeze').textContent=flag?'Resume':'Pause';$('freeze').setAttribute('aria-pressed',flag);if(ui.line)coach(ui.line,flag)}};
 function tune(cut,inspect,warm=true){
   const a=ui.line=new ProductionLine(cut,inspect);
   if(warm)a.advance(386);
   ui.id=0;prevKey=prevRecord='';ui.pause(false);
   $('cut').value=cut;$('inspect').value=inspect;
   speeds();
   if(!initial){entries=[];$('trials').textContent='0';$('message').textContent=''}
   initial=false
 }
 function speeds(){
   for(const id of ['cut','inspect']){
    const ctrl=$(id);ui.line[id]=Number(ctrl.value);
    $(id+'Speed').value=ctrl.value;ctrl.style.setProperty('--p',(ctrl.value-ctrl.min)/(ctrl.max-ctrl.min)*100+'%')
   }
   prevKey='';update(0)
 }
 const set=(id,value)=>{if($(id).textContent!==value)$(id).textContent=value};
 function button(id,label,state){set(id,label);$(id).setAttribute('aria-pressed',state)}
 function update(dt){
  const a=ui.line;
  if(!ui.paused&&!journal.open&&!document.querySelector('#custom[open]')&&dt>0){
   const prior=a.live.map(j=>[j,j.x]);
   a.advance(Math.min(.2,dt)*(slow?5:20));
   for(const [j,x] of prior)j.motion=Math.abs(j.x-x)
  }
  coach(a,ui.paused);
  const level=a.buffer.length,gate=a.qc?Math.min(1088,a.qc.x-ProductionLine.spacing):1088;
  const waiting=level>0&&a.buffer[0].x>=gate-.01&&(gate===1088||a.holdQC);
  const key=[a.loaded,a.shipped,a.rate,a.holdFeed,a.holdQC,a.stopped,level,waiting,a.arm>0,slow].join('/');
  set('elapsed',stamp(a.time)+' · '+(slow?'5':'20')+'×');
  if(ui.id){
   const j=a.history.find(item=>item.id===ui.id);
   const msg=j?.state||(ui.id>a.loaded?'Awaiting feed':'Archived');
   if(prevRecord!==msg){
    set('trackInfo','#'+ui.id+'   /   '+msg+'   ·   View history');prevRecord=msg
   }
  }
  $('tracking').hidden=!ui.id;
  if(key===prevKey)return a;
  prevKey=key;
  set('loaded',String(a.loaded));set('inLine',String(a.loaded-a.shipped));
  set('shipped',String(a.shipped));set('rate',String(a.rate));$('rate').classList.toggle('doubled',a.rate>=120);
  set('backlog',level+' / '+ProductionLine.capacity);
  set('condition',a.full?'Full':waiting?'Waiting':level?'Moving':'Clear');
  $('factory').classList.toggle('alarm',a.full||a.holdQC);
  Array.from($('heat').children).forEach((e,i)=>e.classList.toggle('on',i<level));
  button('feed',a.holdFeed?'Resume feed':'Hold feed',a.holdFeed);
  button('halt',a.holdQC?'Start inspection':'Stop inspection',a.holdQC);
  button('pace',slow?'Normal speed':'Slow motion',slow);
  return a
 }
 $('heat').innerHTML='<i></i>'.repeat(ProductionLine.capacity);
 for(const id of ['cut','inspect'])$(id).oninput=speeds;
 $('feed').onclick=()=>{ui.line.holdFeed=!ui.line.holdFeed;update(0)};
 $('halt').onclick=()=>{ui.line.holdQC=!ui.line.holdQC;update(0)};
 $('pace').onclick=()=>{slow=!slow;update(0)};
 $('ids').onclick=()=>{ui.tags=!ui.tags;button('ids',ui.tags?'Hide IDs':'Show IDs',ui.tags)};
 $('balance').onclick=()=>{$('cut').value=$('inspect').value=120;speeds()};
 $('restart').onclick=()=>{slow=false;tune(60,60,false)};
 $('follow').onclick=()=>ui.track(ui.line.loaded+1);
 $('untrack').onclick=()=>ui.track(0);
 tune(60,60);
 const repaint=microFactory(update,ui);
 function route(){
   const j=ui.line.history.find(job=>job.id===+$('serial').value);
   $('route').innerHTML=j?j.events.map(e=>'<div><span>'+e.state+'</span><span>'+stamp(e.t*ProductionLine.step)+'</span></div>').join(''):'No blanks loaded yet.';
   $('watch').hidden=!j||j.state==='Shipped'
 }
 function records(id){
  const a=ui.line;
  $('records').innerHTML=entries.length?'<table><thead><tr><th>Time</th><th>Cut</th><th>QC</th><th>Buf.</th><th>WIP</th><th>Sent</th><th>/hr</th></tr></thead><tbody>'+entries.map(v=>'<tr>'+v.map(t=>'<td>'+t+'</td>').join('')+'</tr>').join('')+'</tbody></table>':'<p>Use Log Trial to record settings, buffer occupancy and actual shipments.</p>';
  $('clear').hidden=!entries.length;
  $('serial').replaceChildren(...[...a.history].reverse().map(j=>new Option('#'+j.id+' · '+j.state,j.id)));
  if(a.history.some(j=>j.id===id))$('serial').value=id;
  route();
  set('balanceSheet',a.loaded+' loaded = '+a.live.length+' on the line + '+a.shipped+' shipped. Times are in simulated minutes and seconds. The journal shows up to 220 recent parts.')
 }
 $('serial').onchange=route;
 $('watch').onclick=()=>{ui.track(+$('serial').value);journal.close()};
 $('save').onclick=()=>{
   const a=ui.line;
   entries.push([stamp(a.time),a.holdFeed?'Held':a.cut,a.holdQC?'Off':a.inspect,a.buffer.length,a.loaded-a.shipped,a.shipped,a.rate]);set('trials',String(entries.length));
   set('message','Trial '+entries.length+' · '+a.shipped+' shipped · '+a.rate+' units/hr');clearTimeout(timer);timer=setTimeout(()=>set('message',''),2250)
 };
 $('book').onclick=()=>{records(ui.id);journal.showModal();journal.scrollTop=0};
 // The embedded page can paint before Three.js has initialized the controls.
 $('book').disabled=false;
 $('trackInfo').onclick=()=>{records(ui.id);journal.showModal();journal.scrollTop=Math.max(0,$('serial').offsetTop-152)};
 $('close').onclick=()=>journal.close();
 journal.onclick=e=>{if(e.clientX<journal.getBoundingClientRect().left)journal.close()};
 $('clear').onclick=()=>{entries=[];set('trials','0');records(+$('serial').value)};
 function locate(win){
  for(let n=0;win&&n<20;n++){try{if(win.API&&typeof win.API.LMSInitialize==='function')return win.API;if(win===win.parent)break;win=win.parent}catch{return null}}
  return null;
 }
 let api=locate(window)||locate(window.opener),live=false,passed=false;
 const display=$('signal');
 function call(method,...args){try{return String(api[method](...args))==='true'}catch{return false}}
 function start(){
  if(live)return;
  live=api&&call('LMSInitialize','');
  if(live){
   try{
    const old=api.LMSGetValue('cmi.core.lesson_status');
    if(old==='passed')passed=true;
    if(old==='not attempted'||old==='')call('LMSSetValue','cmi.core.lesson_status','incomplete');
   }catch{}
  }
  display.textContent=live?(passed?'LMS connected · Previously passed':'LMSInitialize · Connected'):api?'LMS unavailable · Progress is not saved':'Local preview · No LMS connected';
 }
 start();
 addEventListener('pagehide',()=>{if(live){call('LMSFinish','');live=false}});
 addEventListener('pageshow',e=>{if(e.persisted)start()});
 function report(){
  if(!passed){
   if(live){
    passed=call('LMSSetValue','cmi.core.score.raw','100')&&call('LMSSetValue','cmi.core.lesson_status','passed')&&call('LMSCommit','');
    display.textContent=passed?'LMSInitialize · LMSSetValue\n100 / 100 · passed · LMSCommit confirmed':'LMS write failed · Select the correct answer to retry';
   }else display.textContent='Local preview · 100 / 100 · passed\nNo score sent to an LMS';
  }
  const pulse=$('telemetry');pulse.classList.remove('pulse');void pulse.offsetWidth;pulse.classList.add('pulse');
 }
 const answers=document.querySelectorAll('[data-answer]');
 answers.forEach(el=>el.onclick=()=>{
  answers.forEach(b=>b.classList.toggle('chosen',b===el));
  const key=el.dataset.answer;
  $('feedback').textContent=key==='b'?'Correct. Inspection was the constraint. Now inspection and packaging can both sustain 120 units per hour.':key==='a'?'Cutting already outruns inspection. The extra parts would wait in line.':'A bigger buffer stores more work, but inspection still releases only 60 units per hour.';
  if(key==='b')report();
 });
 return {tune,repaint,get state(){return ui.line}};
})();