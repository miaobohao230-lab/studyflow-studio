'use strict';
(()=>{
const root=document.documentElement,agency=$('agency'),hex=$('hex'),tint=$('tint'),brand=document.querySelector('.brand'),badge=brand.querySelector('strong'),drawer=$('custom'),url=$('url');
const originalTitle=document.title,valid=c=>/^#[0-9a-f]{6}$/i.test(c),params=new URL(location.href).searchParams;
const clean=s=>s.replace(/[^\u0020-\u007e]/g,'').trim().slice(0,45);
let image=null;
function color(c){
 const [r,g,b]=c.match(/[\da-f]{2}/gi).map(n=>parseInt(n,16)/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4),lum=.2126*r+.7152*g+.0722*b;
 const ink=lum>.18?'#070b10':'#ffffff';
 root.style.setProperty('--brand',c);root.style.setProperty('--button-ink',ink);
 root.style.setProperty('--light',lum<.30?'color-mix(in srgb,'+c+',white 50%)':c);factory.repaint(c)
}
function apply(){
 const name=clean(agency.value),c=tint.value;
 let active=!!name||!!image||c!=='#ff8056';
 root.classList.toggle('branded',active);
 const label=active?name||(image?'':'Learning Lab'):'StudyFlow';
 badge.textContent=label;brand.setAttribute('aria-label',active?label||'Factory Lab':'StudyFlow Interactive Learning Design Studio');
 document.title=active?(label?label+' | ':'')+'Factory Lab':originalTitle;
 color(c);
 const u=new URL(location.href);u.hash='';u.search='';u.searchParams.set('brand',name||'Learning Lab');u.searchParams.set('color',c.slice(1));url.value=u.href;
}
if(params.has('brand')){
 agency.value=clean(params.get('brand'))||'Learning Lab';
 let c='#'+params.get('color');if(valid(c))hex.value=tint.value=c;
 root.classList.add('client');apply();document.querySelector('.end span').textContent=''
}
agency.oninput=()=>{agency.value=agency.value.replace(/[^\u0020-\u007e]/g,'');apply()};
tint.oninput=()=>{hex.value=tint.value;apply()};
hex.oninput=()=>{let c=hex.value.trim();if(!c.startsWith('#'))c='#'+c;if(valid(c)){tint.value=c;apply()}};
hex.onblur=()=>hex.value=tint.value;
$('personal').onclick=()=>{drawer.showModal();drawer.scrollTop=0};
$('leave').onclick=()=>drawer.close();
drawer.onclick=e=>{if(e.clientX<drawer.getBoundingClientRect().left)drawer.close()};
$('undo').onclick=()=>{
 if(image){URL.revokeObjectURL(image.src);image.remove();image=null}
 $('upload').value='';$('uploadStatus').textContent='';$('shareStatus').textContent='';agency.value='';hex.value=tint.value='#ff8056';apply()
};
$('share').onclick=async()=>{
 let ok=true;
 try{await navigator.clipboard.writeText(url.value)}
 catch{url.select();ok=document.execCommand('copy')}
 $('shareStatus').textContent=ok?'Share link copied.':'Select the link and copy it manually.';
};
function exit(){
 root.classList.remove('pitch');if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
}
$('exitPitch').onclick=exit;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('journal').open)exit()});
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)exit()});
$('upload').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;
 const status=$('uploadStatus');status.textContent='';
 if(!['image/png','image/svg+xml'].includes(f.type)||f.size>4*1024*1024){status.textContent='Choose a PNG or SVG up to 4 MB.';return}
 const logo=new Image();logo.alt='Company logo';logo.src=URL.createObjectURL(f);
 try{await logo.decode();if(!logo.naturalWidth)throw Error()}
 catch{URL.revokeObjectURL(logo.src);status.textContent='This file could not be displayed. Choose another logo.';return}
 if(image){URL.revokeObjectURL(image.src);image.remove()}
 image=logo;brand.prepend(image);apply();drawer.close();root.classList.add('pitch');window.scrollTo({top:0,behavior:'instant'});
 if(root.requestFullscreen)root.requestFullscreen().catch(()=>{});
};
})();