'use strict';
function WatchStudio(canvas){
 const T=THREE,H=Horology,{TAU,Pi,deg,polar,range}=H;
 const ren=new T.WebGLRenderer({canvas,alpha:false,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:true});
 ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=.43;
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-40,40,24,-24,.5,330);
 cam.position.z=154;scene.add(cam);
 const obj=new T.Group();scene.add(obj);
 // Rectangular soft boxes, overhead luminous textile and flags in a floating point reflection studio.
 const width=768,height=384,hdr=new Float32Array(width*height*4);
 for(let j=0;j<height;j++)for(let i=0;i<width;i++){
   const u=(i+.5)/width*TAU-Pi,b=(j+.5)/height*Pi-Pi/2;
   const x=Math.cos(u)*Math.cos(b),y=Math.sin(b),z=Math.sin(u)*Math.cos(b)
   const band=(a,w,p=10)=>Math.exp(-Math.pow(Math.abs(a/w),p));
   let soft=.024+.133*Math.max(0,y)+.024*Math.max(0,z);
   let warm=band(y-.63,.16)*band(x+.46,.39)*3.2+
     band(x+.92,.068)*band(y-.1,.66)*5.8+band(y+.49,.054)*band(x-.38,.55)*2.6;
   let cool=band(x-.83,.15)*band(y-.3,.51)*3.8+band(y-.95,.06)*3.2+
     band(z+.91,.09)*band(y,.27)*2.9+band(x+.54,.022)*band(y-.12,.54)*2.1;
   let white=band(.86*y+.51*x+.01,.035)*band(x,.87)*2.5+
     band(.84*x-.39*y-.17,.095)*band(y-.22,.49)*1.5+
     (z>0?band(x-.07,.4)*band(y-.14,.24)*.85:0);
   hdr.set([soft+warm*1.09+cool*.68+white,soft*1.1+warm*.9+cool*.84+white,soft*1.31+warm*.7+cool*1.07+white,1],(j*width+i)*4)
 }
 const map=new T.DataTexture(hdr,width,height,T.RGBAFormat,T.FloatType)
 map.mapping=T.EquirectangularReflectionMapping;map.needsUpdate=true;
 const pm=new T.PMREMGenerator(ren);scene.environment=pm.fromEquirectangular(map).texture;pm.dispose();map.dispose()
 const light=(col,p,x,y,z)=>{
  let s=new T.DirectionalLight(col,p);s.position.set(x,y,z);scene.add(s);return s
 }
 const key=light(0xffecd4,1.42,-32,58,52)
 light(0xc5dcff,1.2,53,28,31);light(0xffd19c,1.75,18,-24,-40);
 scene.add(new T.HemisphereLight(0xe9f4ff,0xad6551,.45))
 let seed=481350;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const tex=(w,h,fn,color=false)=>{
  const a=document.createElement('canvas');a.width=w;a.height=h;
  const ctx=a.getContext('2d');fn(ctx,w,h)
  const t=new T.CanvasTexture(a);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=Math.min(8,ren.capabilities.getMaxAnisotropy());
  if(color)t.colorSpace=T.SRGBColorSpace;return t
 }
 // Near-field reflection strips move across the work as the viewing angle changes.
 const gains=Array.from({length:8},()=>({value:new T.Vector2(1,0)}))
 const dress=(group,k)=>{
   const copies=new Map()
   group.traverse(o=>{
    if(!o.isMesh||!o.material.isMeshStandardMaterial)return
    const src=o.material
    if(!copies.has(src)){
     const m=src.clone();m.onBeforeCompile=src.onBeforeCompile;m.customProgramCacheKey=src.customProgramCacheKey
     m.userData.track=k;copies.set(src,m)
    }
    o.material=copies.get(src)
   })
 }
 const lightPath=(route=-1,strength=1)=>{
  gains.forEach(({value},k)=>{
   const v=route<0||k===7?0:Math.exp(-((k-route)**2)*2.88)
   value.set(route<0?1:1+strength*(-.84+v*.88),v*strength)
  })
 }
 const metal=(color,roughness=.22,metalness=.97,extra={})=>{
  const mat=new T.MeshStandardMaterial({color,roughness,metalness,...extra})
  mat.onBeforeCompile=function(shader){
   shader.uniforms.watchTint=gains[this.userData.track??7]
   shader.fragmentShader='uniform vec2 watchTint;\n'+shader.fragmentShader
   if(this.userData.finish)shader.fragmentShader='#define '+this.userData.finish+'\n'+shader.fragmentShader
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec2 Q=-vViewPosition.xy;
    vec3 mirrorN=reflect(normalize(vec3(Q/132.,-1.)),normal);
    vec2 ray=mirrorN.xy+Q*.024;
    float sheen=dot(ray,vec2(.661,-.75))+.25*mirrorN.z;
    float band=dot(ray,vec2(.80,.60));
    float edgeT=max(.018,roughnessFactor*.47);
    float lightBand=1.-smoothstep(.0,.065+edgeT,abs(sheen+.24));
    float edgeLight=1.-smoothstep(.008,.027+edgeT*.5,abs(band-.24));
    float broad=1.-smoothstep(.02,.54,abs(band+.08));
    float patina=.8+.2*sin(2.4*ray.x+.5*ray.y);
    float variation=.155+.59*broad+.19*(.5+.5*sin(11.*sheen))+.13*patina;
    vec3 energy=outgoingLight;
    outgoingLight*=mix(1.,variation,metalnessFactor);
    outgoingLight+=diffuseColor.rgb*metalnessFactor*(.7*lightBand+1.3*edgeLight+.51*broad)*(.2+.8*abs(normal.z));
    outgoingLight+=diffuseColor.rgb*metalnessFactor*pow(1.-abs(normal.z),4.)*.68;
    #ifdef COTES
      float scallop=fract(vMapUv.x*10.);
      float tangent=sin((scallop-.5)*2.96);
      float gleam=pow(max(0.,1.-abs(tangent*.58+ray.x*.55-ray.y*.4)),5.);
      outgoingLight*=.83+.23*scallop+.68*gleam;
      outgoingLight+=vec3(.45,.43,.40)*smoothstep(.971,1.,scallop)*(.15+gleam);
    #endif
    #ifdef PERLAGE
      vec2 pt=vMapUv*vec2(8.,12.);
      float row=floor(pt.y+.084);
      vec2 delta=vec2(fract(pt.x+.5*mod(row,2.)+.5)-.5,(pt.y-row)*.66667);
      if(length(delta)>.608)delta=vec2(fract(delta.x+1.)-.5,delta.y-.66667);
      vec2 fiber=normalize(delta+vec2(.0001));
      float glint=pow(abs(dot(fiber,normalize(mirrorN.xy+vec2(.11,.12)))),6.);
      outgoingLight*=.76+.53*glint;
    #endif
    #ifdef TEMPER
      float steel=pow(clamp(1.-abs(sheen+.27)*2.,0.,1.),6.);
      outgoingLight+=vec3(.01,.065,.25)*(.2+steel)+vec3(.39,.50,.70)*edgeLight*edgeLight;
    #endif
    #ifdef CORUNDUM
      vec3 rj=refract(vec3(0.,0.,-1.),normal,.568);
      float line=1.-smoothstep(.01,.081,abs(dot(rj.xy,vec2(.7,-.71))+Q.x*.03+.07));
      outgoingLight*=.60+pow(1.-abs(normal.z),.6);
      outgoingLight+=vec3(.38,.006,.05)*(.22+line+.46*broad)+vec3(1.,.64,.69)*pow(lightBand,5.)*.83;
    #endif
    outgoingLight=outgoingLight*watchTint.x+watchTint.y*(vec3(.79,.412,.096)*(.33+.88*pow(1.-abs(normal.z),2.))+vec3(.29,.16,.056)*lightBand);
    #include <opaque_fragment>`)
  }
  mat.customProgramCacheKey=function(){return 'watch:'+ (this.userData.finish||'plain')}
  return mat
 }
 const grain=tex(1024,1024,(c,w,h)=>{
  c.fillStyle='#888';c.fillRect(0,0,w,h);
  for(let i=0;i<12000;i++){
   const v=65+random()*130,x=random()*w,y=random()*h,s=random()*170+32
   c.fillStyle='rgba('+v+','+v+','+v+',.47)';c.fillRect(x,y,s,.25+random()*.81);c.fillRect(x-w,y,s,.76)
  }
 });
 const waves=tex(2048,2048,(c,w,h)=>{
  const p=c.createImageData(w,h)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   let u=x/(w/10)%1,v=151+43*Math.cos(6.28*(u*.65+.02))+random()*11+4*Math.sin(1.54*x+Math.sin(.3*y));
   const i=(y*w+x)*4
   p.data.set([v*.99,v,v*1.025,255],i)
  }
  c.putImageData(p,0,0)
 },true)
 const pearls=tex(1024,1024,(c,w,h)=>{
  c.fillStyle='#888';c.fillRect(0,0,w,h)
  for(let j=-2;j<15;j++)for(let i=-2;i<10;i++){
   const x=128*i+(j%2)*64,y=j*85.333
   const g=c.createConicGradient(1.6+.02*random(),x,y)
   for(let k=0;k<=8;k++)g.addColorStop(k/8,['#7c858a','#d1d1cf','#919290','#676b6b'][k%4])
   c.fillStyle=g;c.beginPath();c.arc(x,y,78,0,TAU);c.fill()
   for(let n=1;n<77;n+=1+random()){
    c.strokeStyle='rgba(15,17,18,'+random()*.21+')';c.lineWidth=.6;c.beginPath();c.arc(x,y,n,0,TAU);c.stroke()
   }
  }
 },true)
 const M={
   gold:metal(0xffbf62,.215),light:metal(0xffd696,.17),yellow:metal(0xf4bc5b,.26),bronze:metal(0x9a582b,.29),
   rose:metal(0xed9364,.18),edge:metal(0xffbc88,.12),steel:metal(0xbdc5ce,.225),mirror:metal(0xf2f5fd,.115),
   shadow:metal(0x322724,.34),black:metal(0x151922,.41,.59),hole:metal(0x0b0e14,.51,.3),
   gun:metal(0x536171,.33),blued:metal(0x143d7e,.185,.78),cobalt:metal(0x2a598b,.215,.8),
   dial:metal(0x062445,.37,.6),bars:metal(0xe6e3dd,.345,.88,{map:waves,bumpMap:grain,bumpScale:.018}),
   engine:metal(0xc5c7ce,.36,.9,{map:pearls,bumpMap:grain,bumpScale:.012}),
   damask:metal(0xc8cdd3,.33,.86,{bumpMap:grain,bumpScale:.012}),
   satin:metal(0xe19b72,.3,.89,{bumpMap:grain,bumpScale:.018}),
   brass:metal(0xe7a651,.33,.93,{bumpMap:grain,bumpScale:.013}),
   ruby:metal(0x800332,.135,.47,{emissive:0x360415}),
   jewel:metal(0xd91046,.19,.43,{emissive:0x44051a}),
   white:metal(0xfff2df,.34,.2)
 };
 for(const [m,k] of [[M.engine,'PERLAGE'],[M.bars,'COTES'],[M.blued,'TEMPER'],[M.cobalt,'TEMPER'],[M.ruby,'CORUNDUM'],[M.jewel,'CORUNDUM']])m.userData.finish=k
 // Screen-space obscurance over the true depth of the moving assembly.
 const post=ren.extensions.has('EXT_color_buffer_float');
 const target=post?new T.WebGLRenderTarget(16,16,{type:T.HalfFloatType,depthTexture:new T.DepthTexture(16,16,T.UnsignedIntType),samples:Math.min(4,ren.capabilities.maxSamples)}):null
 const quad=new T.Scene(),flatCam=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const mat=new T.ShaderMaterial({uniforms:{image:{value:target?.texture},zbuf:{value:target?.depthTexture},view:{value:new T.Vector2(70,48)},dp:{value:329.5},uvSize:{value:new T.Vector2()},mobile:{value:0}},
 vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`
 varying vec2 vUv;
 uniform sampler2D image,zbuf;

 uniform vec2 view,uvSize;uniform float dp,mobile;
 float depthAt(vec2 uv){return texture2D(zbuf,uv).r*dp;}
 void main(){
 vec2 uv=vUv;
 float z=depthAt(uv);vec3 c=texture2D(image,uv).rgb;
 float rnd=fract(52.982*(fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))));
 if(z<dp-.2){
  float ao=0.;vec2 v=vec2(cos(6.283*rnd),sin(6.283*rnd));
  for(int i=0;i<20;i++){
   float k=(float(i)+rnd)/20.;
   float r=.085+2.75*k*k;
   vec2 d=v*r/view;
   float a=z-depthAt(uv+d),b=z-depthAt(uv-d);
   float A=atan(a,r),B=atan(b,r);
   float atten=1.-smoothstep(.2,6.,min(abs(a),abs(b)));
   ao+=max(0.,A+B-.14)*atten;
   v=mat2(-.73737,.67549,-.67549,-.73737)*v;
  }
  c*=max(.12,exp(-ao*.09));
 }
 vec3 bg=vec3(.029,.032,.042)+vec3(.053,.06,.078)*exp(-pow(length((uv-vec2(.66,.47))*vec2(2.2,1.95)),2.));
 bg+=vec3(.005,.003,.0018)*exp(-12.*dot(uv-vec2(.52,.8),uv-vec2(.52,.8)));
 float coverage=texture2D(image,uv).a;
 c+=bg*(1.-coverage);
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 gl_FragColor.rgb+=(rnd-.5)*.006;
 }`})
 mat.depthTest=false;mat.depthWrite=false;mat.transparent=true
 quad.add(new T.Mesh(new T.PlaneGeometry(2,2),mat))
 ren.setClearColor(0x000000,0)
 const resize=()=>{
  let w=innerWidth,h=innerHeight,dpr=Math.min(devicePixelRatio*1.3,2.5,Math.sqrt(4800000/w/h),Math.max(1,3400/w))
  const quality=Math.min(Math.max(dpr,Math.min(1.55,2350/w)),Math.sqrt(5100000/w/h))
  ren.setPixelRatio(quality);ren.setSize(w,h,false);
  if(target)target.setSize(canvas.width,canvas.height)
 }
 // Composite a polished transparent cap over the resolved opaque image.
 const pane=new T.Scene()
 let surface,proxy
 function sapphire(o){
   if(!post)return
   surface=o;surface.userData.live=true;surface.visible=false
   const lens=new T.ShaderMaterial({
    uniforms:{view:mat.uniforms.view,behind:{value:target.texture},depthTex:{value:target.depthTexture},size:{value:new T.Vector2()}},
    transparent:true,depthWrite:false,depthTest:false,side:T.DoubleSide,
    vertexShader:o.material.vertexShader,fragmentShader:`
     varying vec3 N;varying vec3 p;
     uniform vec2 view,size;uniform sampler2D behind,depthTex;
     void main(){
      vec2 uv=gl_FragCoord.xy/size;
      if(gl_FragCoord.z>texture2D(depthTex,uv).r+.000008)discard;
      vec3 n=normalize(N);if(n.z<0.)n=-n;
      vec3 incident=vec3(0.,0.,-1.);
      vec3 ray=refract(incident,n,1./1.76);
      vec2 projected=uv+ray.xy*(.64/max(.27,-dot(ray,n)))/view;
      if(texture2D(depthTex,projected).r<gl_FragCoord.z)projected=uv;
      vec4 src=texture2D(behind,projected);
      float t=length(p.xy)/17.53;
      vec3 r=reflect(incident,n);
      vec2 R=r.xy+p.xy*.023;
      float b=dot(R,vec2(.74,.673));
      float strip=exp(-pow(abs(b+.44)*9.,2.))*.58+exp(-pow(abs(b+.31)*36.,2.))*.11;
      float soft=exp(-pow(abs(b-.51)*3.45,2.))*.28;
      float fres=.076+.924*pow(1.-n.z,5.);
      float gl=(.035+strip+soft+pow(t,36.)*.88)*(.36+fres);
      vec3 color=src.rgb*(1.-.51*fres)+vec3(.388,.47,.56)*gl;
      gl_FragColor=vec4(color,clamp(.068+src.a*.69+gl*.81,.04,.855));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
     }`
   })
   lens.forceSinglePass=true;proxy=new T.Mesh(o.geometry,lens);proxy.matrixAutoUpdate=false;pane.add(proxy)
 }
 const render=()=>{
   cam.updateProjectionMatrix()
   if(post){
    mat.uniforms.view.value.set(cam.right-cam.left,cam.top-cam.bottom);
    ren.setRenderTarget(target);ren.render(scene,cam);ren.setRenderTarget(null);ren.render(quad,flatCam)
    if(proxy&&surface.parent.visible){
      proxy.matrix.copy(surface.matrixWorld);proxy.matrixWorldNeedsUpdate=true
      proxy.material.uniforms.size.value.set(canvas.width,canvas.height)
      ren.autoClear=false;ren.render(pane,cam);ren.autoClear=true
    }
   }else{ren.setClearColor(0x0a0d12,1);ren.render(scene,cam)}
 }
 resize()
 return {ren,scene,cam,obj,sapphire,dress,lightPath,render,resize,M,metal,tex,random,post}
}