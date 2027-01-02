'use strict';
(()=>{
 const menu=document.querySelector('.menu'),nav=$('navigation');
 function toggle(expanded){menu.setAttribute('aria-expanded',expanded);nav.classList.toggle('open',expanded);menu.innerHTML=icon(expanded?'x':'menu-2')}
 menu.onclick=()=>toggle(!nav.classList.contains('open'));
 document.querySelector('header').addEventListener('click',e=>{if(e.target.closest('a'))toggle(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)});
 const tabs=[...nav.children],sections=tabs.map(a=>document.querySelector(a.hash));
 const motion=matchMedia('(prefers-reduced-motion:reduce)');
 function progress(){
  const y=innerHeight*.36;
  tabs.forEach((a,i)=>{let r=sections[i].getBoundingClientRect();a.classList.toggle('current',r.top<=y&&r.bottom>=y)});
  document.documentElement.style.setProperty('--progress',scrollY/(document.documentElement.scrollHeight-innerHeight));
 }
 window.addEventListener('scroll',progress,{passive:true});progress();
 
 const watchFrame=$('watchFrame');
 const io=new IntersectionObserver(items=>items.forEach(e=>{
   if(e.isIntersecting)e.target.classList.add('revealed');
   e.target.playing=e.isIntersecting;
   if(e.target.id==='horology'&&watchFrame&&watchFrame.contentWindow){
     watchFrame.contentWindow.postMessage({watchActive:e.isIntersecting},'*');
   }
 }),{threshold:.04});
 for(const el of document.querySelectorAll('.sky,.editorial,.atlas-heading,.promise,.metrics,#horology'))io.observe(el);
 if(watchFrame)watchFrame.addEventListener('load',()=>{
   const host=$('horology');
   if(host&&watchFrame.contentWindow)watchFrame.contentWindow.postMessage({watchActive:!!host.playing},'*');
 });
 const copy=$('copy'),mail=copy.previousElementSibling;
 copy.onclick=async()=>{
   const addr=mail.textContent.trim(),output=copy.nextElementSibling;
   try{await navigator.clipboard.writeText(addr);output.textContent='Email copied';copy.innerHTML=icon('check')}
   catch{
    const r=document.createRange();r.selectNodeContents(mail);getSelection().removeAllRanges();getSelection().addRange(r);
    output.textContent=document.execCommand('copy')?'Email copied':'Select the address to copy it';
   }
   setTimeout(()=>{copy.innerHTML=icon('copy');output.textContent=''},3000)
 };
 const lens=[
 // title, dimension, desktop x/y, narrow x/y, brief, objective, evidence, scene
 ['Geometric optics',0,13,36,19,19,'A ray follows the direction of energy transport in a uniform, isotropic medium.','Distinguish the incoming ray from the surface normal.','Rotate the block and identify the line perpendicular to its flat face.',['Air','Crown glass',25]],
 ['Angle of incidence',2,30,14,30,6,'Incidence is measured from the normal, not the surface.','Read an incidence angle in a rotated diagram.','Set a ray 60° from the surface. Your journal should show 30°.',['Water','Air',30]],
 ['Snell’s law',0,38,43,46,32,'At a boundary, the refractive indices determine how far a ray turns.','Use n₁ sin θ₁ = n₂ sin θ₂ to predict refraction.','Compare your predicted angle to the measured angle for glass to air.',['Crown glass','Air',34]],
 ['Why bend?',1,11,65,18,46,'A wavefront changes direction when one side reaches the slower medium first.','Predict the direction of bending in a higher index medium.','Show that a ray entering glass from air moves closer to the normal.',['Air','Crown glass',42]],
 ['Dispersion',0,30,83,19,76,'In a dispersive medium the index varies with wavelength. Each colour bends differently.','Model the effect of increasing index at constant incidence.','Use water and glass as index proxies. Compare the two angles, not wavelengths.',['Air','Water',49]],
 ['Critical angle',0,61,32,71,19,'The limiting refracted ray skims the surface. Increase the angle further and no propagating ray escapes.','Find the threshold for a high to low index boundary.','Log two angles just either side of the threshold for crown glass.',['Crown glass','Air',41.1]],
 ['Fresnel power',2,54,65,49,58,'A transparent surface can redirect part of a beam back into the incident medium.','Read the fraction of incident light that is reflected.','Show that the two power readings sum to 100% in a lossless trial.',['Diamond','Air',20]],
 ['Total reflection',0,78,52,81,44,'Above the critical angle the entire incident power returns to the denser optical medium.','Separate partial reflection from total internal reflection.','Increase incidence until reflection reaches 100% and the exit ray vanishes.',['Water','Air',54]],
 ['Can light escape?',1,81,12,78,7,'Changing the material outside a guide can turn a trapped ray into an escaping one.','Predict whether a ray still reflects if the outer index rises.','Keep incidence at 50°. Change air to water and explain the new exit ray.',['Crown glass','Air',50,true]],
 ['Fiber optics',3,89,77,79,72,'Internal reflections carry a signal along a core surrounded by lower index cladding.','Choose an angle that keeps a beam inside the core.','Compare 70° and 78° in the core view. Explain why only one is guided.',['Crown glass','Cladding',78,true]],
 ['Wave interference',0,53,90,45,90,'Coherent waves reinforce or cancel depending on their phase difference.','Identify two rays that could later be recombined.','Locate both outputs at a glass boundary. Predict how changing a path length would affect phase.',['Crown glass','Air',36]],
 ['Design a splitter',3,68,79,78,88,'A beam splitter sends incident power along two distinct paths.','Balance a reflected ray against a transmitted ray.','Find an incidence giving close to equal power in water and air.',['Water','Air',48.2]]
 ];
 const optical=[[0,1],[0,2],[1,2],[0,3],[2,3],[2,4],[2,5],[5,7],[5,8],[8,9],[2,6],[7,9],[6,11],[6,10],[3,4]];
 const process=[
 ['Cycle time','The time between successive completions determines a station’s capacity.',[60,60]],
 ['Hourly rate','Divide 3,600 seconds by cycle time in seconds to get units per hour.',[120,60]],
 ['Capacity','A line can sustain only the rate of its slowest station.',[180,60]],
 ['WIP','Work in progress includes items waiting for a station to become free.',[180,60]],
 ['Buffer sizing','More room for waiting parts delays blocking but does not increase inspection capacity.',[240,60]],
 ['Bottleneck','Increasing throughput requires improving the constraint. Faster upstream work alone adds a queue.',[240,60]],
 ['Pacing','Release new jobs at the rate the downstream line can sustain.',[120,120]],
 ['Throughput','Steady output follows the smallest available capacity, even when all other stations are faster.',[180,60]],
 ['Why the queue?','When parts arrive faster than the scanner can check them, work accumulates.',[180,60]],
 ['Double output','Raise both cutting and inspection to at least 120 units per hour.',[120,120]],
 ['Lead time','At a fixed output rate, more average work in progress means longer average flow time.',[140,70]],
 ['Balance the line','Match release to demand so the scanner stays busy without building up waiting parts.',[120,120]]
 ].map(([s,b,scene],i)=>[s,...lens[i].slice(1,6),b,'','',scene]);
 const industrial=[[0,1],[1,2],[0,3],[3,4],[2,5],[2,6],[3,6],[5,7],[3,8],[5,8],[7,9],[3,10],[6,11],[10,11]];
 const catalog=[
  {list:process,graph:industrial,goals:[9,11,4],stuck:[7,11],checks:{2:[2,5],3:[1,5]},evidence:{2:'The learner used the fastest station to predict line output.',3:'The learner counted waiting parts as finished goods.'}},
  {list:lens,graph:optical,goals:[9,11,4],stuck:[7,11],checks:{1:[1,5],6:[2,5]},evidence:{1:'The learner measured incidence from the surface rather than the normal.',6:'The learner predicted equal power whenever two rays were visible.'}}
 ];
 let course=0,topics=process,links=industrial,route=[],backtrack=[];
 const labels=['Concept','Question','Skill','Outcome'],colors=['#ff9766','#b7a3ff','#64daca','#ffcf69'];
 const field=$('stars'),sky=field.parentElement,g=field.getContext('2d'),tau=Math.PI*2;
 const key=sky.querySelector('.key');key.innerHTML=labels.map((s,i)=>'<span style="--tint:'+colors[i]+'">'+s+'</span>').join('');
 let w,h,small,selected=-1,hover=-1,drag=null,pointer=null;
 const nodes=topics.map((v,i)=>{
   const el=document.createElement('button');el.textContent=v[0];el.style.setProperty('--tint',colors[v[1]]);el.setAttribute('aria-pressed','false');el.setAttribute('aria-controls','detail');$('nodes').append(el);
   const n={x:0,y:0,vx:0,vy:0,l:1,el,scale:i===2?1.7:v[1]===0?1.23:1};
   el.onpointerenter=()=>hover=i;el.onpointerleave=()=>hover=-1;
   el.onpointerdown=e=>{if(drag)return;el.setPointerCapture(e.pointerId);drag={n,x:e.clientX,y:e.clientY,ox:n.x,oy:n.y,delta:0,id:e.pointerId};n.moved=false};
   el.onpointermove=e=>{if(!drag||drag.id!==e.pointerId)return;
    let dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.delta=Math.max(drag.delta,Math.hypot(dx,dy));n.moved=drag.delta>4;
    if(n.moved){n.x=drag.ox+dx;n.y=drag.oy+dy;n.vx=0;n.vy=0;limit(n)}
   };
   el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{if(drag&&drag.id===e.pointerId)drag=null};
   el.onclick=e=>{if(!n.moved||!e.detail)choose(i===selected?-1:i,true)};
   return n;
 });
 sky.onpointermove=e=>{let r=sky.getBoundingClientRect();pointer=[e.clientX-r.x,e.clientY-r.y]};
 sky.onpointerleave=()=>pointer=null;
 function choose(i,scroll=false){
  const spec=catalog[course],target=i<0?+$('goal').value:i;
  selected=i;
  const trace=spec.stuck.includes(i);
  const parents=k=>links.filter(e=>e[1]===k).map(e=>e[0]);
  const plan=new Set;
  function visit(k){if(plan.has(k))return;parents(k).forEach(visit);plan.add(k)}
  visit(target);route=[...plan];
  backtrack=[];
  if(trace){
   // Prefer the closest failed prerequisite, breaking ties with the lower mastery fraction.
   const todo=[[target]],candidates=[];
   while(todo.length){
    const path=todo.shift(),k=path.at(-1),sample=spec.checks[k];
    if(sample&&sample[0]/sample[1]<.8)candidates.push({path,score:sample[0]/sample[1]});
    else for(const prev of parents(k))todo.push([...path,prev]);
   }
   candidates.sort((a,b)=>a.path.length-b.path.length||a.score-b.score);
   backtrack=candidates[0]?.path||[];
  }
  const missing=backtrack.at(-1),active=trace?backtrack:route;
  
  nodes.forEach((n,k)=>{
   n.lit=active.includes(k);n.el.setAttribute('aria-pressed',i===k);
   n.el.classList.toggle('muted',!n.lit);n.el.classList.toggle('struggle',spec.stuck.includes(k));
   n.el.classList.toggle('missing',k===missing);
   n.el.setAttribute('aria-label',topics[k][0]+(spec.stuck.includes(k)?', struggling node':''));
  });
  const aside=$('detail'),[title,type,,,,,brief,,,scene]=topics[missing??target];
  const seq=active.map(k=>topics[k][0]).join(' → ');
  aside.innerHTML='<div class="folio">'+(trace?'Missing prerequisite':i<0?'Recommended path':labels[type])+'</div><h3>'+title+'</h3><p>'+(trace?spec.checks[missing].join(' / ')+' correct. '+spec.evidence[missing]:brief)+'</p><dl><dt>'+(trace?'Trace from '+topics[i][0]:'Study sequence')+'</dt><dd id="path">'+seq+'</dd></dl><button class="outline" id="recreate">Try in '+(course?'Optics':'Factory')+' Lab '+icon('arrow-up-right')+'</button>'+(i>=0?'<button id="showAll">Back to goal</button>':'');
  if(!motion.matches)aside.animate([{opacity:.42,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:380,easing:'ease-out'});
  $('recreate').onclick=()=>{
   if(course){lab.set(...scene);$('reset').click()}else factory.tune(...scene);
   $(course?'optics':'factory').scrollIntoView()
  };
  if($('showAll'))$('showAll').onclick=()=>{choose(-1);if(small)sky.scrollIntoView()};
  if(small&&scroll){
   sky.classList.add('diagnosing');
   sky.scrollIntoView({block:'start'});
  }else sky.classList.remove('diagnosing');
 }
 function changeCourse(i){
  course=i;const spec=catalog[i];topics=spec.list;links=spec.graph;
  $('physics').setAttribute('aria-pressed',i===1);$('operations').setAttribute('aria-pressed',i===0);
  $('goal').replaceChildren(...spec.goals.map(k=>new Option(topics[k][0],k)));
  nodes.forEach((n,k)=>{n.el.textContent=topics[k][0]});
  resize();choose(-1);
 }
 $('physics').onclick=()=>changeCourse(1);$('operations').onclick=()=>changeCourse(0);
 $('goal').onchange=()=>choose(-1);
 $('trouble').onclick=()=>choose(selected===7?11:7,true);
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 function limit(n){n.x=clamp(n.x,n.half,w-n.half);n.y=clamp(n.y,26,h-34)}
 const dust=Array.from({length:780},(_,i)=>[Math.random(),Math.random(),Math.random()*1.4,Math.random()*6]);
 let back=document.createElement('canvas');
 function resize(){
  w=field.clientWidth;h=field.clientHeight;small=w<610;
  const scale=Math.min(2,devicePixelRatio);
  back.width=field.width=w*scale;back.height=field.height=h*scale;
  g.setTransform(scale,0,0,scale,0,0);
  let b=back.getContext('2d');b.scale(scale,scale);
  dust.forEach(([x,y,r,o])=>{b.fillStyle='rgba(200,218,245,'+(.05+.055*o)+')';b.fillRect(x*w,y*h,r,r)});
  nodes.forEach((n,i)=>{const v=topics[i];n.x=n.hx=w*(small?[18,37,47,17,18,75,49,82,77,79,43,77][i]:v[2])/100;n.y=n.hy=h*(small?[20,6,33,47,74,21,61,45,7,72,88,89][i]:v[3])/100;n.half=n.el.offsetWidth*.5+2;limit(n);n.hx=n.x;n.hy=n.y});
  links.forEach(l=>{const a=nodes[l[0]],b=nodes[l[1]];l[2]=Math.hypot(a.x-b.x,a.y-b.y)});
 }
 new ResizeObserver(resize).observe(field);document.fonts.ready.then(resize);
 function tick(t,dt){
  const k=dt*.06;
  nodes.forEach((n,i)=>{
    n.vx+=k*(n.hx+Math.cos(t*.42+i*4)*(small?2:6)-n.x)*.021;
    n.vy+=k*(n.hy+Math.sin(t*.61+i)*(small?3:8)-n.y)*.021;
    if(pointer&&!drag){
      let x=pointer[0]-n.x,y=pointer[1]-n.y,f=.017*k*Math.exp(-(x*x+y*y)/2600);n.vx+=x*f;n.vy+=y*f
    }
    for(let j=i+1;j<nodes.length;j++){
     let m=nodes[j],dx=n.x-m.x,dy=n.y-m.y;
     if(Math.abs(dx)<m.half+n.half&&Math.abs(dy)<57){const f=(57-Math.abs(dy))*Math.sign(dy||1)*.06*k;n.vy+=f;m.vy-=f}
    }
  });
  for(const [i,j,len] of links){
    const a=nodes[i],b=nodes[j],dx=b.x-a.x,dy=b.y-a.y,L=Math.max(1,Math.hypot(dx,dy)),f=(L-len)*.018*k/L;
    a.vx+=dx*f;b.vx-=dx*f;a.vy+=dy*f;b.vy-=dy*f
  }
  g.clearRect(0,0,w,h);g.drawImage(back,0,0,w,h);
  nodes.forEach((n,i)=>{
   if(n!==drag?.n){
    n.x+=k*(n.vx*=.82**k);n.y+=k*(n.vy*=.82**k);limit(n)
   }
   n.l+=(Number(n.lit)-n.l)*.12*k;
   n.el.style.transform='translate3d('+n.x+'px,'+n.y+'px,0) translate(-50%,-20px)';
  });
  const mid=nodes[2];
  g.lineWidth=.7;g.strokeStyle='#91b2e42b';
  for(let j=1;j<=4;j++){g.beginPath();g.ellipse(mid.x,mid.y,j*w*.171,j*w*.076,-.34+t*.012,0,tau);g.stroke()}
  for(const [i,j] of links){
   const a=nodes[i],b=nodes[j],dx=b.x-a.x,dy=b.y-a.y;
   g.globalAlpha=.19+.81*Math.min(a.l,b.l);let reverse=backtrack.includes(j)&&backtrack.indexOf(i)===backtrack.indexOf(j)+1;let tone=reverse?'#ff6344':colors[topics[i][1]];if(reverse)g.lineWidth=2;
   const curve=(x)=>[a.x+dx*x-dy*.28*x*(1-x),a.y+dy*x+dx*.28*x*(1-x)];
   g.beginPath();g.moveTo(a.x,a.y);g.quadraticCurveTo(a.x+.5*dx-.14*dy,a.y+.5*dy+.14*dx,b.x,b.y);
   g.lineWidth=reverse?2:1;g.strokeStyle=tone+(reverse?'ac':'75');g.stroke();
   const u=reverse?1-(.12+.76*((t*.6)%1)):.18+.69*((t*.28+i*.14+j*.29)%1),p=curve(u),q=curve(u+(reverse?.18:-.18)),trail=g.createLinearGradient(...q,...p);
   trail.addColorStop(0,tone+'00');trail.addColorStop(1,tone);if(reverse)trail.addColorStop(.86,'#ffc65b');g.strokeStyle=trail;
   g.beginPath();g.moveTo(...q);for(let l=1;l<=7;l++)g.lineTo(...curve(u+(reverse?1:-1)*.18*(1-l/7)));g.lineWidth=reverse?3:1.65;g.stroke();
   g.save();g.translate(...p);g.rotate((reverse?Math.PI:0)+Math.atan2(dy+.28*dx*(1-2*u),dx-.28*dy*(1-2*u)));g.fillStyle=reverse?'#ffda80':tone;
   g.beginPath();g.moveTo(4,0);g.lineTo(-4,-3);g.lineTo(-4,3);g.fill();g.restore()
  }
  nodes.forEach((n,i)=>{
   const color=i===backtrack.at(-1)?"#ffce68":catalog[course].stuck.includes(i)?"#ff5444":colors[topics[i][1]],focus=i===selected||i===hover;
   g.globalAlpha=catalog[course].stuck.includes(i)?1:.38+.62*n.l;g.save();g.translate(n.x,n.y);
   const r=(small?5:7)*n.scale*(focus?1.32:1)+.6*Math.sin(t*1.3+i);
   const glow=g.createRadialGradient(0,0,0,0,0,8*r);
   for(let [p,hex] of [[0,'ff'],[.16,'90'],[.45,'21'],[1,'00']])glow.addColorStop(p,color+hex);
   g.fillStyle=glow;g.fillRect(-8*r,-8*r,16*r,16*r);
   g.beginPath();g.arc(0,0,r*1.8,0,tau);g.strokeStyle=color+(focus?'ee':'6b');g.lineWidth=.85;g.stroke();
   g.beginPath();g.arc(0,0,r,0,tau);g.fillStyle=color;g.fill();
   g.beginPath();g.arc(-r*.1,-r*.15,r*.62,0,tau);g.fillStyle='#fff6df';g.fill();
   if(focus||i===2){g.rotate(i+t*.24);g.beginPath();g.ellipse(0,0,r*3,r*1.55,.2,0,tau);g.stroke()}
   g.restore()
  });g.globalAlpha=1;
 }
 changeCourse(0);
 let before=0;
 function loop(ms){
  if(sky.playing){tick(motion.matches?0:ms/1000,Math.min(ms-before,32));before=ms}
  requestAnimationFrame(loop)
 }
 requestAnimationFrame(loop);
})();