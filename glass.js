'use strict';
function glassScene(box){
 const canvas=box.querySelector('#solid'), guides=box.querySelector('#guides');
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false}),pen=guides.getContext('2d');
 const frag=`#version 300 es
 precision highp float;
 out vec4 color;
 uniform mat3 basis;
 uniform vec2 viewport;
 uniform float px;
 uniform float clk;
 uniform float fiber;
 uniform float index;
 uniform float offsetY;
 const float PI=3.14159265;
 float sat(float a){return clamp(a,0.,1.);}
 float hash(vec2 p){
   vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
 }
 float band(float x,float w){return 1.-smoothstep(0.,w,abs(x));}
 float comb(float x,float w){return band(fract(x+.5)-.5,w);}
 vec3 base=vec3(.035,.051,.075);
 vec3 room(vec3 p,vec3 d){
   float h=(p.y+1.15-.53*fiber)/max(.001,-d.y);
   vec2 q=(p+h*d).xz;
   float r=length(q*vec2(1.-.35*fiber,1.));
   float a=atan(q.y,q.x);
   vec2 grid=q*3.;
   float w=px*max(1.,1./max(.05,abs(d.y)));
   float map=.12*comb(r-.51,w*1.4)+.19*band(r-1.51,w*.85)+.088*band(r-1.66,w);
   map+=band(r-1.448,.038)*comb(a*90./PI,w*14.)*.38+band(r-1.43,.065)*comb(a*18./PI,w*4.)*.24;
   map+=.048*(comb(grid.x,w*2.5)+comb(grid.y,w*2.5));
   float halo=exp(-.85*r*r);
   float light=map*exp(-.11*r*r)+halo*.23;
   light+=.15*exp(-5.*abs(r-.65))*max(0.,sin(a*5.+.7));
   light+=.43*exp(-9.*abs(q.y)-.87*abs(q.x))+.13*exp(-22.*abs(q.y+.15)-1.7*abs(q.x));
   return vec3(.37,.61,.91)*light*smoothstep(.01,.16,-d.y);
 }
 // Intersect a finite half-cylinder or the cylindrical core with its two end planes.
 vec2 section(vec3 o,vec3 d,float radius,float width,float halfCut){
   float A=max(1.e-8,d.x*d.x+d.y*d.y),B=dot(o.xy,d.xy);
   float D=B*B-A*(dot(o.xy,o.xy)-radius*radius);
   if(D<0.)return vec2(2.,-2.);
   float dz=abs(d.z)<.00001?.00001:d.z;
   vec2 z=(vec2(-width,width)-o.z)/dz;
   vec2 t=(-B+vec2(-1.,1.)*sqrt(D))/A;
   t=vec2(max(t.x,min(z.x,z.y)),min(t.y,max(z.x,z.y)));
   float plane=(halfCut-o.y)/(abs(d.y)<.00001?.00001:d.y);
   if(d.y>0.)t.y=min(t.y,plane);else t.x=max(t.x,plane);
   return t;
 }
 vec3 surface(vec3 p,float r,float w,float k){
   if(abs(p.y-k)<.00015)return vec3(0,1,0);
   if(abs(abs(p.z)-w)<.00015)return vec3(0,0,sign(p.z));
   return normalize(vec3(p.xy,0.));
 }
 vec3 strips(vec3 dir,vec3 pos){
   float a=dir.x*.72+dir.y*.4+dir.z*.5+.26*pos.x+.12*pos.z+.09*pos.y;
   float l=band(a-.38,.18)*.26+band(a+.53,.32)*.45+band(a+.22,.027)*.35+band(a+.29,.011)*.38;
   l+=band(a-.12,.05)*.79+band(a-.05,.008)*.36+band(a+.65,.045)*.28;
   return vec3(.57,.79,1.)*l+vec3(.65,.85,1.)*.19*band(dir.y+.26,.16);
 }
 void main(){
   vec2 uv=(gl_FragCoord.xy-.5*viewport)*px;uv.y-=offsetY;
   vec3 o=basis*vec3(uv,5.),d=-basis[2];
   vec3 bg=base+room(o,d)+vec3(.028,.06,.12)*exp(-1.05*dot(uv,uv));
   if(fiber>.5){o=o.zyx;d=d.zyx;}
   float r=mix(1.12,.226,fiber),w=mix(.32,1.42,fiber),k=2.*fiber;
   vec2 t=section(o,d,r,w,k);
   if(t.x<t.y){
    vec3 p=o+d*t.x,b=o+d*t.y,n=surface(p,r,w,k),bn=surface(b,r,w,k);
    vec3 v=refract(d,n,1./index);
    vec2 u=section(p+v*.001,v,r,w,k);
    vec3 q=p+v*u.y,m=surface(q,r,w,k);
    vec3 internal=reflect(v,-m);
    vec3 light=strips(reflect(d,n),p);
    float fres=.042+.96*pow(1.-sat(-dot(d,n)),4.);
    vec3 body=vec3(.045,.133,.23)*sat(t.y-t.x);
    body+=strips(internal,q)*.51+strips(reflect(d,bn),b)*.24;
    body+=light*(.52+fres)+fres*vec3(.24,.36,.55);
    body+=vec3(.08,.15,.22)*(.5+.5*cos(p.x*3.+p.y*4.+1.));
    vec3 rd=refract(v,-m,index);
    if(fiber<.5)body+=room(q,rd)*.55;
    float side=length(p.xy),backs=length(b.xy);
    vec3 ep=vec3(abs(side-r),abs(p.y-k),abs(abs(p.z)-w));
    vec3 eb=vec3(abs(backs-r),abs(b.y-k),abs(abs(b.z)-w));
    float edge=ep.x+ep.y+ep.z-max(max(ep.x,ep.y),ep.z);
    float rear=eb.x+eb.y+eb.z-max(max(eb.x,eb.y),eb.z);
    float su=.62+.28*sin(p.x*8.+p.y*4.+p.z*3.)+.2*sin(p.x*3.-p.y*6.);
    body+=vec3(.42,.68,.94)*(exp(-37.*edge)*.8+exp(-42.*rear)*.64);
    body+=vec3(.93,1.,1.)*(band(edge,px*2.6)*1.4+band(edge-.014,px*1.7)*.72+band(edge-.025,px*1.2)*.42)*su;
    body+=vec3(.72,.88,1.)*(band(rear,px*3.)*.72+band(rear-.016,px*1.9)*.34);
    body+=vec3(.12,.39,.75)*band(1.-side/r,.17)*.32;
    if(fiber<.5){
      if(abs(n.z)>.9){
        float a=atan(p.x,-p.y)/PI*180.;
        float tick=comb(a,px*46.)*band(side-1.033,.019)+comb(a*.2,px*9.)*band(side-1.02,.033);
        tick+=comb(a*.1,px*4.6)*band(side-1.,.055)+band(side-1.065,px*1.4);
        body+=vec3(.7,.9,1.)*tick*.83;
        body+=vec3(.24,.43,.78)*exp(-12.*abs(p.y));
      }
      float caustic=abs(p.y+.95-.4*p.x*p.x-.05*sin(p.x*6.+clk*.35));
      body+=vec3(.11,.33,.54)*exp(-35.*caustic)*sat(-p.x+.7);
    }else{
      // The outer sleeve surrounds a smaller cylindrical core.
      vec2 bore=section(o,d,.096,w,2.);
      if(bore.x<bore.y){
       vec3 core=o+bore.x*d;
       float rim=1.-abs(dot(d,surface(core,.096,w,2.)));
       body+=vec3(.16,.38,.58)*(.26+.68*rim)+vec3(.63,.82,1.)*pow(rim,3.);
      }
      body+=vec3(.26,.56,.89)*band(abs(p.y)-.205,.021);
      body+=vec3(.35,.54,.71)*band(abs(p.y)-.15,.012)*.42;
    }
    bg=mix(bg,bg*.50+body*vec3(.71,.71,.82),smoothstep(0.,px*3.,t.y-t.x));
   }
   bg+=vec3(hash(gl_FragCoord.xy)-.5)*.012;
   color=vec4(mix(base,bg,1.-smoothstep(.83,1.,abs(gl_FragCoord.y/viewport.y-.5)*2.)),1.);
 }`;
 let render=()=>{};
 if(gl){
 const program=gl.createProgram();
 function compile(type,src){
   const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
   if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
   gl.attachShader(program,sh);
 }
 compile(gl.VERTEX_SHADER,`#version 300 es
 void main(){vec2 xy=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(xy*2.-1.,0.,1.);}`);
 compile(gl.FRAGMENT_SHADER,frag);gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
 const U={}; for(let n of ['basis','viewport','px','clk','fiber','index','offsetY'])U[n]=gl.getUniformLocation(program,n);
 render=(time,basis,s,offset)=>{
 gl.viewport(0,0,canvas.width,canvas.height);
 gl.uniformMatrix3fv(U.basis,false,basis);gl.uniform2f(U.viewport,canvas.width,canvas.height);
 gl.uniform1f(U.px,1/(s*dpr));gl.uniform1f(U.clk,time);gl.uniform1f(U.fiber,state.fiber?1:0);
 gl.uniform1f(U.index,state.n1);gl.uniform1f(U.offsetY,offset);gl.drawArrays(gl.TRIANGLES,0,3);
 };
 }
 const {sin,cos,PI,abs}=Math,rad=PI/180;
 let W,H,dpr,state,visible=false,raf,turn=.335,tilt=.34,zoom=1,yaw=turn,pitch=tilt,z=zoom,last=0;
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 function resize(){
  W=box.clientWidth;H=box.clientHeight;dpr=Math.max(1.45,Math.min(devicePixelRatio,2));
  for(const c of [canvas,guides]){c.width=Math.round(W*dpr);c.height=Math.round(H*dpr)}
  pen.setTransform(dpr,0,0,dpr,0,0);request();
 }
 new ResizeObserver(resize).observe(box);
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;request()}).observe(box);
 let pointers=new Map(),dist=0;
 const clip=(v,l,h)=>Math.max(l,Math.min(h,v));
 function changeZoom(f){zoom=clip(zoom*f,.56,2.25);request()}
 function reset(){turn=.335;tilt=.34;zoom=1;request()}
 document.getElementById('reset').onclick=reset;
 document.getElementById('in').onclick=()=>changeZoom(1.18);
 document.getElementById('out').onclick=()=>changeZoom(1/1.18);
 box.onkeydown=e=>{
  if(['+','=','-'].includes(e.key))changeZoom(e.key==='-'?.9:1.1);
  else if(e.key.startsWith('Arrow')){turn+=({ArrowLeft:-.15,ArrowRight:.15}[e.key]||0);tilt+=({ArrowUp:.1,ArrowDown:-.1}[e.key]||0);tilt=clip(tilt,-1.43,1.43);request()}
  else if(e.key==='Home')reset();else return;e.preventDefault();
 };
 box.addEventListener('wheel',e=>{
  if(e.ctrlKey||e.metaKey||abs(e.deltaY)>160||!box.matches(':focus'))return;
  e.preventDefault();changeZoom(Math.exp(-e.deltaY*.0016));
 },{passive:false});
 box.onpointerdown=e=>{box.focus({preventScroll:true});box.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e);dist=0};
 box.onpointerup=box.onpointercancel=box.onlostpointercapture=e=>{pointers.delete(e.pointerId);dist=0};
 box.onpointermove=e=>{
  const prior=pointers.get(e.pointerId);if(!prior)return;pointers.set(e.pointerId,e);
  if(pointers.size===1){turn-=(e.clientX-prior.clientX)*.009;tilt=clip(tilt+(e.clientY-prior.clientY)*.008,-1.43,1.43)}
  else {const [p,q]=pointers.values(),d=Math.hypot(p.clientX-q.clientX,p.clientY-q.clientY);if(dist>4)changeZoom(d/dist);dist=d}
  request();
 };
 function request(){if(!raf&&state&&visible&&W)raf=requestAnimationFrame(paint)}
 function paint(now){
  raf=0;if(!visible)return;
  const t=reduced.matches?0:now*.001,f=reduced.matches?1:1-Math.exp(-Math.min(60,now-last)/57);last=now;
  yaw+=(turn-yaw)*f;pitch+=(tilt-pitch)*f;z+=(zoom-z)*f;
  if(!reduced.matches)request();
  let a=yaw,b=pitch,C=cos(a),S=sin(a),c=cos(b),d=sin(b);
  const basis=[C,0,-S,-S*d,c,-C*d,S*c,d,C*c],fiber=state.fiber;
  const compact=W<610||H<485;
  const s=Math.min(W/(fiber?3.62:3.32),H/(compact?3.18:2.94))*z;
  const off=fiber?0:.13;
  render(t,basis,s,off);
  const g=pen;g.clearRect(0,0,W,H);
  const xy=(x,y,h=0)=>[W*.5+s*(C*x-S*h),H*.5-s*(c*y-d*(S*x+C*h)+off)];
  function path(points,stroke='#fff',width=1){
    g.beginPath();g.moveTo(...points[0]);for(let i=1;i<points.length;i++)g.lineTo(...points[i]);g.strokeStyle=stroke;g.lineWidth=width;g.stroke();
  }
  function spot(pt,size,intensity=1,hue='255,86,19'){
    const [x,y]=pt,gr=g.createRadialGradient(x,y,0,x,y,size);
    gr.addColorStop(0,'rgba(255,248,212,'+intensity+')');gr.addColorStop(.13,'rgba('+hue+','+intensity*.77+')');gr.addColorStop(1,'rgba('+hue+',0)');
    g.fillStyle=gr;g.fillRect(x-size,y-size,size*2,size*2);
  }
  function text(str,p,fill='#ffd6be',size=compact?11:14){
    g.font='500 '+size+'px Consolas,monospace';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
    g.strokeStyle='rgba(6,15,29,.7)';g.lineWidth=3;g.strokeText(str,...p);g.fillStyle=fill;g.fillText(str,...p)
  }
  g.globalCompositeOperation='lighter';
  for(let i=0;i<135;i++){
    let x=W*(sin(i*712.2)*.5+.5),y=H*(.5+.46*cos(i*712.33+t*.004));
    g.fillStyle='rgba(168,213,255,'+(.12+.09*sin(t*.7+i))+')';g.fillRect(x,y,1+(i%3)*.3,1+(i%3)*.3)
  }
  function beam(p,q,power,phase=0){
    if(power<.00001)return;
    let k=power**.34;g.save();g.globalAlpha=k;
    for(const [width,l] of [[.17,.035],[.095,.055],[.05,.10],[.026,.18],[.014,.47],[.008,.95]]){
      let tint=g.createLinearGradient(...p,...q);
      for(const x of [0,.1,.9,1])tint.addColorStop(x,'rgba(255,56,6,'+(x===0||x===1?0:l)+')');
      path([p,q],tint,Math.max(.7,width*s));
    }
    let shine=g.createLinearGradient(...p,...q);
    for(const x of [0,.08,.92,1])shine.addColorStop(x,x===0||x===1?'rgba(255,90,20,0)':'#ffb47b');
    path([p,q],shine,Math.max(.75,.005*s));
    let v=(t*.59+phase)%1;
    spot([p[0]+v*(q[0]-p[0]),p[1]+v*(q[1]-p[1])],s*.046,.65);
    g.restore();
  }
  let u=state.angle*rad,v=state.theta*rad,h=xy(0,0),orange='#ff996d';
  if(!fiber){
    if(!gl)path([h,...Array.from({length:91},(_,j)=>xy(1.12*cos(j*PI/90),-1.12*sin(j*PI/90))),h],'#90d1ff',3);
    let A=xy(-1.51*sin(u),-1.51*cos(u)),B=xy(1.43*sin(u),-1.43*cos(u));
    let r=xy(1.49*sin(v),1.49*cos(v));
    beam(A,h,1);beam(h,B,state.R,.49);
    if(!state.tir)beam(h,r,1-state.R,.51);
    spot(xy(-1.12*sin(u),-1.12*cos(u)),s*.14,.87);
    spot(xy(1.12*sin(u),-1.12*cos(u)),s*.12,state.R**.4);
    spot(h,s*.21,.89+.08*sin(t*3));spot(h,s*.058);
    g.globalCompositeOperation='source-over';
    g.setLineDash([5,6]);path([xy(0,-1.19),xy(0,1.03)],'#d5e6f690');g.setLineDash([]);
    if(abs(C*c)>.32){
     function arc(ang,side,radius,col){
      let pts=[];
      for(let i=0;i<=32;i++)pts.push(xy(side*radius*sin(ang*i/32),side*radius*cos(ang*i/32)));
      path(pts,col,1.25);
      let label=xy(side*(radius+.17)*sin(ang/2),side*(radius+.17)*cos(ang/2));
      if(abs(ang)<.55)label[0]+=side*(C>0?1:-1)*20;
      text((ang/rad).toFixed(1)+'°',label,col);
     }
     arc(u,-1,.44,'#ffbf91');if(!state.tir)arc(v,1,.42,'#ffe0c0');
     if(!compact)text('NORMAL',xy(0,1.12),'#acbccb',11);
    }
  }else{
    const dy=.096,dx=Math.max(.00001,Math.tan(u))*dy;
    let x=-1.42,y=0,dir=1,power=1;
    if(!gl)for(let sign of [1,-1])path([xy(-1.42,sign*dy),xy(1.42,sign*dy)],'#90d1ff',2);
    let count=0;
    for(let i=0;i<80&&x<1.42&&power>.0001;i++){
      let step=(i?2:1)*dx,fac=Math.min(1,(1.42-x)/step);
      let X=x+step*fac,Y=y+dir*dy*(i?2:1)*fac;
      beam(xy(x,y),xy(X,Y),power,0);
      if(fac===1){count++;
       spot(xy(X,Y),s*.106,Math.sqrt(power));
       if(!state.tir)beam(xy(X,Y),xy(X+.62*sin(v),Y+dir*.62*cos(v)),power*(1-state.R),.5);
      }
      dir=-dir;x=X;y=Y;power*=state.R;
    }
    g.globalCompositeOperation='source-over';
    if(box.dataset.wallHits!=count)box.dataset.wallHits=count;
    if(abs(C*c)>.46&&s>60){
      path([xy(-1.42,.096),xy(1.42,.096)],'#b2e2ff70',1);
      path([xy(-1.42,-.096),xy(1.42,-.096)],'#b2e2ff70',1);
    }
    text(state.tir?'Guided by total internal reflection':'Transmission through the wall',[W/2,H*.74],'#f6d5bc',compact?11:15);
  }
  g.globalCompositeOperation='source-over';
 }
 resize();return next=>{state=next;request()};
}