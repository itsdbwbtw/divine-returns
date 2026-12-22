const get = s => document.querySelector(s);
const dialog = get('dialog');
document.querySelectorAll('.talk').forEach(button => button.onclick = () => {
  get('#copy').textContent='Copy email';
  dialog.showModal();
});
get('#close').onclick=()=>dialog.close();
get('#copy').onclick=async function(){
  try { await navigator.clipboard.writeText(get('dialog .email').textContent); this.textContent='Copied'; }
  catch { const range=document.createRange(); range.selectNodeContents(get('dialog .email')); window.getSelection().removeAllRanges();window.getSelection().addRange(range);this.textContent='Email selected'; }
};
const intro=get('#intro'), reveal=get('#home'), stage=get('#stage'), seq=get('#sequence');
const canvas=get('canvas'),ctx=canvas.getContext('2d');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const cache=new Map();
let frame=-1,folder='',pending=false;
const clamp=x=>Math.max(0,Math.min(x,1));
function image(n) {
  if(n<0||n>20)return;
  if(cache.has(n))return cache.get(n);
  const im=new Image();
  cache.set(n,im);
  im.onload=()=>{if(Math.floor(frame/6)===n)paint()};
  im.src=folder+'/'+n+'.webp';
  return im;
}
function paint(){
  const n=Math.floor(frame/6), cell=frame%6,im=image(n);
  if(!im?.naturalWidth)return;
  const w=im.naturalWidth/2,h=im.naturalHeight/3;
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
  ctx.drawImage(im,cell%2*w,Math.floor(cell/2)*h,w,h,0,0,w,h);
  get('.picture img').style.visibility='hidden';
}
function lengthPx(){return Math.max(0,seq.offsetHeight-stage.offsetHeight)}
function update(){
  pending=false;
  const p=reduced.matches?1:clamp(scrollY/Math.max(1,lengthPx()));
  const fade=clamp((p-.79)/.2);
  intro.style.opacity=1-fade;
  intro.inert=fade>.5;reveal.inert=fade<=.5;
  get('#intro .between').style.opacity=clamp(1-p*9);
  get('#go').style.opacity=clamp(1-p*12);
  get('#go').disabled=p>.09;
  get('.picture').style.transform='translateX('+fade*23+'%) scale('+(1-.16*fade)+')';
  if(reduced.matches||p>=1)return;
  const dir=innerWidth<=760&&innerHeight>innerWidth?'small':'wide';
  if(dir!==folder){folder=dir;cache.clear();frame=-1;}
  const f=Math.round(124*clamp(p/.91));
  if(frame===f)return;
  const step=f<frame?-1:1;
  frame=f;
  paint();
  const n=Math.floor(f/6);
  image(n+step);image(n+2*step);image(n-step);
  for(const k of cache.keys())if(Math.abs(n-k)>2)cache.delete(k);
}
function queue(){if(!pending){pending=true;requestAnimationFrame(update)}}
addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);
reduced.addEventListener('change',queue);update();
get('#skip').onclick=()=>{scrollTo(0,lengthPx());update();reveal.focus({preventScroll:true})};
get('#go').onclick=()=>scrollTo({top:lengthPx()*.28,behavior:'smooth'});
