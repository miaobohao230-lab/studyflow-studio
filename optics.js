const lab=(()=>{
 const draw=glassScene($('scene')),media={'Crown glass':1.52,'Air':1,'Water':1.33,'Diamond':2.42,'Cladding':1.46};
 let current,trial=[],guess=null,fiber=false,timer;
 const angle=$('angle'),from=$('source'),to=$('target'),journal=null;
 if(matchMedia('(pointer:coarse)').matches)$('zoomHint').textContent='Pinch to zoom';
 else $('zoomHint').textContent='Click, then scroll to zoom';
 for(const input of [from,to]){
   for(const k of Object.keys(media))input.add(new Option(k+'  ('+media[k].toFixed(2)+')',k));
   input.onchange=render;
 }
 function solve(angle,n1,n2){
  const rad=Math.PI/180,i=angle*rad,s=n1/n2*Math.sin(i);
  const crit=n1>n2?Math.asin(n2/n1)/rad:null,tir=s>1;
  const theta=tir?null:Math.asin(s)/rad,a=Math.cos(i),b=Math.sqrt(Math.max(0,1-s*s));
  const rs=(n1*a-n2*b)/(n1*a+n2*b),rp=(n2*a-n1*b)/(n2*a+n1*b);
  return {angle,n1,n2,theta,crit,tir,R:tir?1:(rs*rs+rp*rp)/2};
 }
 const deg=x=>x.toFixed(1)+'°',pct=x=>(x*100).toFixed(1)+'%';
 function render(){
  const v=Number(angle.value),s=solve(v,media[from.value],media[to.value]);
  current={...s,from:from.value,to:to.value,fiber};
  $('degrees').value=deg(v);angle.style.setProperty('--p',v/89*100+'%');angle.setAttribute('aria-valuetext',v+' degrees');
  $('theta').innerHTML=s.tir?'<i>No ray</i>':deg(s.theta);
  $('critical').innerHTML=s.crit===null?'<i>None</i>':deg(s.crit);
  $('reflection').textContent=pct(s.R);$('transmission').textContent=pct(1-s.R);
  $('rayState').textContent=s.tir?'Total internal reflection':s.n1===s.n2?'Matched indices':'';
  $('from').textContent=fiber?'Core material':'Incident medium';$('to').textContent=fiber?'Cladding material':'Exit medium';
  $('block').setAttribute('aria-pressed',!fiber);$('fiber').setAttribute('aria-pressed',fiber);
  draw(current);
 }
 function set(a,b,v,core=false){
   from.value=a;to.value=b;angle.value=v;fiber=core;render()
 }
 set('Crown glass','Air',34);
 angle.oninput=render;
 $('fiber').onclick=()=>{if(!fiber)set('Crown glass','Cladding',78,true)};
 $('block').onclick=()=>{if(fiber)set('Crown glass','Air',34)};
 return {set,solve,get state(){return current}}
})();