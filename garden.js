'use strict';
// Four course dimensions and the original cross-dimension graph. Named paths are
// teaching routes through directed course edges, not claims about a real learner.
(()=>{
 const {nodes:N,edges:E}=greenhouse,canvas=$('canopy'),g=canvas.getContext('2d'),all=$('fieldwork');
 const dims=['Concepts','Questions','Skills','Objectives','Relations'];
 const colours=['#fdaf72','#8eccc5','#a6cfff','#b49dfc','#d9e389','#e8a5bb'];
 const lessons=[0,0,0,1,1,2,2,3,3,4,4,5],labels=['Light','Heat','Humidity','Gases','Soil','Controls'];
 const routes=[[14,8,6,7],[39,34,43,44],[53,51,54,55,52],[75,74,72,68],[91,92,87,86],[113,106,108,109,107]];
 const notes=[
 ['Compare greenhouse covers','Two houses share the same film. Does 18 klx inside one house mean it transmits more light than one at 16 klx?','The learner divided readings taken at different times. Pair each indoor measurement with the outdoor level at that instant.'],
 ['Reduce heat loss','Why can the greenhouse be colder than the outdoor air on a clear night?','The learner counted only daytime solar gain. Include the heat radiated to a clear night sky before choosing a thermal screen.'],
 ['Predict condensation','Can water collect on a leaf while the greenhouse hygrometer still reads less than 100%?','The learner assumed saturation pressure stays fixed as a surface cools. Check the local temperature before calculating dew point.'],
 ['Explain a CO₂ drop','A monitor records a sharp drop in carbon dioxide. Did the crop absorb more carbon?','The learner compared sensors at different heights. Match canopy positions before interpreting a concentration gradient.'],
 ['Map root zone salt','Can a single sample next to a drip emitter rule out salt accumulation across the root zone?','The learner tested only the wet centre. Locate the wetting front and take paired samples before comparing conductivity.'],
 ['Verify ventilation','An opening signal appears in the log. Did the vent actually move?','The learner switched the vent at the wrong boundary. Check whether equality triggers the controller before interpreting the position signal.']
 ];
 const positions=[[.175,.32],[.44,.24],[.79,.32],[.25,.74],[.556,.67],[.849,.765]],mobile=[[.25,.15],[.73,.165],[.28,.49],[.76,.48],[.24,.82],[.72,.82]];
 let w,h,dpr,compact,active=false,onScreen=false,dim=4,target=2,focus=-1,choice=-1,over=-1,trace=false,drag,mouse,last=0,raf,clock=0;
 const {sin,cos,PI}=Math,shrink=matchMedia('(prefers-reduced-motion:reduce)');
 const P=N.map(([name,type,k,unit],i)=>({name,type,k,unit,cluster:lessons[unit-1],x:0,y:0,vx:0,vy:0,level:0,links:[]}));
 const theme=$('theme'),facet=$('facet'),card=$('specimen'),index=$('catalogue');
 const links=E.map(([a,b])=>{P[a].links.push(b);P[b].links.push(a);return {a,b}});
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 const glow=colours.map(c=>{
  let img=document.createElement('canvas');img.width=img.height=144;
  let gc=img.getContext('2d'),r=gc.createRadialGradient(72,72,0,72,72,72);
  for(const [f,a] of [[0,'d0'],[.08,'63'],[.3,'29'],[.6,'0c'],[1,'00']])r.addColorStop(f,c+a);
  gc.fillStyle=r;gc.fillRect(0,0,144,144);return img
 });
 const pathFor=k=>routes[k],indexName=i=>P[i].name;
 const chart=()=>focus>=0?focus:target;
 function layout(){
   const counts=Array(6).fill(0),seen=Array(6).fill(0);
   P.forEach((p,i)=>{
    p.draw=(focus<0||focus===p.cluster)&&(p.k===dim||dim===4||i===p.cluster);
    if(p.draw)counts[p.cluster]++
   });
   P.forEach((p,i)=>{
    let k=p.cluster,[cx,cy]=(compact?mobile:positions)[k],n=seen[k]++,total=counts[k];
    let a=n*2.39996+2*k,r=Math.sqrt(n/Math.max(1,total)),hub=i<6;
    if(focus>=0&&focus===k){cx=.5;cy=.49}
    let spread=focus>=0?.46:compact?.216:.168;
    const rx=spread*w,ry=(focus>=0?.451:compact?.144:.22)*h;
    p.hx=w*cx+(hub?0:rx*r*cos(a));p.hy=h*cy+(hub?0:ry*r*sin(a));
    if(focus===k&&dim===4){
     const chain=routes[focus],idx=chain.indexOf(i);
     if(idx>=0){
      let segment=idx/(chain.length-1);
      p.hx=w*(compact?(idx%2?.61:.39):.17+.66*segment);
      p.hy=h*(compact?.17+segment*.74:.52+(idx%2?-.18:.18));
     }
    }
    p.hx=clamp(p.hx,9,w-9);p.hy=clamp(p.hy,10,h-10);
    if(!p.x||!p.draw){p.x=p.hx;p.y=p.hy}
    p.r=hub?(compact?7:10):Math.min(6,1.3+Math.sqrt(p.links.length)*.91)*(compact?.68:1)*(focus>=0?1.33:1);
    if(!p.draw)seen[k]--;
   });
   for(const e of links){
    let a=P[e.a],b=P[e.b];e.len=Math.hypot(b.hx-a.hx,b.hy-a.hy);e.visible=a.draw&&b.draw
   }
   index.replaceChildren(new Option('Browse '+P.filter(p=>p.draw).length+' nodes',''),...P.map((p,i)=>[p,i]).filter(([p])=>p.draw).sort(([a],[b])=>a.name.localeCompare(b.name,'en')).map(([p,i])=>new Option(p.name+' / '+p.type+' · 3.'+p.unit,i)));
   index.value=choice>=0?String(choice):'';
   $('resetMap').hidden=focus<0&&choice===-1&&!trace&&dim===4;
   $('traceMap').textContent=trace?'Show learning path':'Trace missing skill';
   $('traceMap').setAttribute('aria-pressed',trace);
   $('fieldwork').classList.toggle('closeup',focus>=0);
 }
 function describe(){
  let id=chart(),[name,q,reason]=notes[id],seq=[...pathFor(id)];
  const p=P[choice],custom=p&&choice>5&&!trace;
  if(trace)seq.reverse();
  card.innerHTML='<div class="folio">'+(trace?'Sample diagnosis':custom?p.type+' / 3.'+p.unit:'Greenhouse horticulture')+'</div><h3>'+(trace?indexName(seq.at(-1)):custom?p.name:name)+'</h3><p>'+(trace?reason:custom?'Lesson 3.'+p.unit+' · '+dims[p.k]+' · '+p.links.length+' direct connections':q)+'</p><strong>'+(trace?'Follow the gap back':custom?'Connected topics':'Learning path')+'</strong><p class="sequence">'+(custom?[...new Set(p.links.map(indexName))].slice(0,5).join(' · '):seq.map(indexName).join(' → '))+'</p>';
  if(custom&&p.links.length){
   const sub=document.createElement('select');sub.setAttribute('aria-label','Follow a course connection');
   sub.add(new Option('Follow a connection',''));
   for(const adj of p.links)sub.add(new Option(P[adj].name+' / '+P[adj].type,adj));
   sub.onchange=()=>{if(sub.value!=='')select(+sub.value)};card.append(sub)
  }else{
   const action=document.createElement('button');action.className='outline';action.textContent=focus===id?'All six themes':'Explore '+labels[id].toLowerCase();action.onclick=()=>{if(focus===id)reset();else select(id)};card.append(action)
  }
  if(!shrink.matches)card.animate([{opacity:.4,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:300});
 }
 function select(i){
  choice=i;focus=target=P[i].cluster;theme.value=target;trace=false;
  if(P[i].k!==dim&&i>5)facet.value=dim=4;
  layout();describe()
 }
 function reset(){focus=choice=-1;trace=false;facet.value=dim=4;layout();describe()}
 notes.forEach(([name],i)=>theme.add(new Option(name,i)));theme.value=target;
 dims.forEach((d,i)=>facet.add(new Option(d,i)));facet.value=4;
 theme.onchange=()=>{target=+theme.value;choice=-1;trace=false;focus=target;facet.value=dim=4;layout();describe()};
 index.onchange=()=>{if(index.value!=='')select(+index.value)};
 facet.onchange=()=>{dim=+facet.value;trace=false;choice=-1;layout();describe()};
 $('traceMap').onclick=()=>{trace=!trace;choice=-1;focus=target;dim=4;facet.value=4;layout();describe();if(compact)canvas.scrollIntoView({block:'start'})};
 $('resetMap').onclick=reset;
 function point(e){let b=canvas.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]}
 function hit([x,y]){
  let d=compact?19:14,idx=-1;
  P.forEach((p,i)=>{if(!p.draw)return;let l=Math.hypot(p.x-x,p.y-y)-(i<6?8:0);if(l<d){d=l;idx=i}});
  return idx
 }
 canvas.onpointerdown=e=>{
  let at=point(e),i=hit(at);if(i<0)return;
  canvas.setPointerCapture(e.pointerId);drag={i,at,moved:false};over=i
 };
 canvas.onpointermove=e=>{
  mouse=point(e);
  if(drag){
   const p=P[drag.i],dx=mouse[0]-drag.at[0],dy=mouse[1]-drag.at[1];if(Math.hypot(dx,dy)>5)drag.moved=true;
   if(drag.moved){p.x=clamp(mouse[0],10,w-10);p.y=clamp(mouse[1],10,h-10);p.vx=p.vy=0}
  }else over=hit(mouse);
  canvas.style.cursor=drag?'grabbing':over>=0?'grab':'default'
 };
 canvas.onpointerup=e=>{if(drag&&!drag.moved)select(drag.i);drag=null};
 canvas.onpointercancel=()=>drag=null;
 canvas.onpointerleave=()=>{mouse=null;over=-1};
 let dust=document.createElement('canvas');
 function fit(){
  if(!canvas.clientWidth)return;
  w=canvas.clientWidth;h=canvas.clientHeight;dpr=Math.min(devicePixelRatio,2);
  compact=w<590;dust.width=canvas.width=w*dpr;dust.height=canvas.height=h*dpr;
  g.setTransform(dpr,0,0,dpr,0,0);
  let t=dust.getContext('2d');t.scale(dpr,dpr);
  for(let i=0;i<1900;i++){t.fillStyle='rgba(213,236,255,'+(.032+(i%19)*.011)+')';t.fillRect(w*(.5+sin(i*3456.1)*.5),h*(.5+.5*cos(i*676.2)),i%7*.25,i%7*.25)}
  layout()
 }
 function render(ms){
  raf=null;if(!active||!onScreen)return;
  const dt=Math.min(2,(ms-last)*.06);last=ms;clock+=shrink.matches?0:dt/60;
  const route=routes[target];
  g.clearRect(0,0,w,h);g.drawImage(dust,0,0,w,h);
  for(const e of links){
    if(!e.visible)continue;
    const a=P[e.a],b=P[e.b],dx=b.x-a.x,dy=b.y-a.y,l=Math.max(2,Math.hypot(dx,dy));
    let k=(l-e.len)*.0023*dt/l;
    a.vx+=dx*k;a.vy+=dy*k;b.vx-=dx*k;b.vy-=dy*k
  }
  for(let i=0;i<P.length;i++){
   const p=P[i];if(!p.draw||drag?.i===i)continue;
   let attract=0,dx=0,dy=0,hub=P[p.cluster];
   if(mouse&&!drag){dx=mouse[0]-p.x;dy=mouse[1]-p.y;attract=.009*Math.exp(-(dx*dx+dy*dy)/730)}
   let armX=i>=6?(hub.x-hub.hx)*.65:0,armY=i>=6?(hub.y-hub.hy)*.65:0;
   p.vx+=dt*((p.hx+armX-p.x+sin(.42*clock+i)*2.7)*.012+dx*attract);
   p.vy+=dt*((p.hy+armY-p.y+cos(.6*clock+i)*2.7)*.012+dy*attract);
   p.x=clamp(p.x+(p.vx*=.88**dt)*dt,7,w-7);p.y=clamp(p.y+(p.vy*=.88**dt)*dt,8,h-8)
  }
  for(let i=0;i<6;i++){
   let p=P[i];if(!p.draw)continue;
   let R=focus>=0?h*.6:h*.33;
   g.globalAlpha=.31;g.drawImage(glow[i],p.x-R,p.y-R,2*R,2*R)
  }
  const selected=choice>5?choice:over,highlight=selected>=0?new Set([...P[selected].links,selected]):null;
  g.lineWidth=.7;
  for(let k=0;k<6;k++){
   g.beginPath();g.strokeStyle=colours[k];g.globalAlpha=highlight||trace?.065:.18;
   for(const e of links){
    if(!e.visible)continue;
    const a=P[e.a],b=P[e.b];if(a.cluster!==k)continue;
    g.moveTo(a.x,a.y);g.quadraticCurveTo((a.x+b.x)/2+.11*(b.y-a.y),(a.y+b.y)/2-.11*(b.x-a.x),b.x,b.y)
   }
   g.stroke()
  }
  g.globalAlpha=1;
  function flow(a,b,col,j){
   if(!a.draw||!b.draw)return;
   let dx=b.x-a.x,dy=b.y-a.y,u=(clock*.55+j*.36)%1,x=a.x+u*dx,y=a.y+u*dy;
   g.strokeStyle=col;g.lineWidth=1.4;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();
   g.drawImage(glow[0],x-16,y-16,32,32);
   g.fillStyle='#fff3c4';g.beginPath();g.arc(x,y,2.7,0,6.29);g.fill()
  }
  if(highlight)P[selected].links.forEach((idx,j)=>flow(P[selected],P[idx],colours[P[selected].cluster]+'99',j));
  else for(let j=1;j<route.length;j++){
   let a=P[route[j-1]],b=P[route[j]];
   trace?flow(b,a,'#ff5931',j):flow(a,b,'#ffc87e',j)
  }
  for(let i=0;i<P.length;i++){
   const p=P[i];if(!p.draw)continue;
   const emph=highlight?highlight.has(i):route.includes(i),r=p.r*(i===over?1.48:emph?1.3:1),color=colours[p.cluster];
   g.globalAlpha=(highlight||trace)&&!emph?.3:1;
   if(r>3)g.drawImage(glow[p.cluster],p.x-5*r,p.y-5*r,r*10,r*10);
   g.strokeStyle=emph?'#fff2bf':color;g.fillStyle=emph?'#fff2bf':color;
   g.lineWidth=.9;g.beginPath();g.arc(p.x,p.y,r,0,6.3);
   if(r>2.6||emph)g.fill();else g.stroke();
   if(emph||i<6){g.beginPath();g.arc(p.x,p.y,r+3,0,6.3);g.stroke()}
  }
  g.globalAlpha=1;
  function label(i,txt,color,size){
   const p=P[i];g.font='600 '+size+'px Manrope,Arial';g.textAlign='center';g.lineJoin='round';
   while(g.measureText(txt).width>w-40)txt=txt.slice(0,-3)+'…';
   let pad=g.measureText(txt).width/2+6,x=clamp(p.x,pad,w-pad),y=clamp(p.y-13-p.r,17,h-8);
   g.lineWidth=5;g.strokeStyle='#0d141d';g.strokeText(txt,x,y);g.fillStyle=color;g.fillText(txt,x,y)
  }
  for(let i=0;i<6;i++)if(P[i].draw&&focus<0)label(i,N[i][0],'#fff8ec',compact?12:15);
  if(focus>=0&&over<0&&!highlight&&dim===4&&clock>=0)route.forEach(i=>{if(Math.abs(P[i].x-P[i].hx)<20&&Math.abs(P[i].y-P[i].hy)<20)label(i,N[i][0],'#ffdfaf',compact?11:13)});
  if(focus>=0&&dim!==4&&!highlight)label(focus,N[focus][0],'#ffffff',13);
  if(choice>5)label(choice,P[choice].name,'white',13);
  if(over>=0)label(over,P[over].name,'#fff9dc',13);
  if(raf==null)raf=requestAnimationFrame(render)
 }
 function run(){if(active&&onScreen&&!raf)raf=requestAnimationFrame(render)}
 new IntersectionObserver(([e])=>{onScreen=e.isIntersecting;run()}).observe(canvas);
 new ResizeObserver(fit).observe(canvas);
 function open(flag){
  active=flag;all.hidden=!flag;$('garden').setAttribute('aria-pressed',flag);
  document.querySelectorAll('.atlasTools>label,#trouble,.cosmos').forEach(el=>el.hidden=flag);
  $('atlasLead').textContent=flag?'Explore 457 nodes and 829 connections from a greenhouse horticulture course. Drag a star or choose a theme.':'Drag a node. Choose a red star to trace a sample learner’s missing prerequisite.';
  if(active){$('operations').setAttribute('aria-pressed',false);$('physics').setAttribute('aria-pressed',false);fit();describe();run()}
 }
 $('garden').onclick=()=>open(true);
 for(const id of ['operations','physics'])$(id).addEventListener('click',()=>open(false),true);
 open(true)
})();