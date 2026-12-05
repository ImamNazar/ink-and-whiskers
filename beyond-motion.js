(() => {
'use strict';
const media=matchMedia('(prefers-reduced-motion: reduce)');
const mobile=matchMedia('(max-width: 720px)');
const layers=new Map(), visible=new Set(), offsets=new WeakMap();
let frame=0;
function reset(){for(const el of layers.keys()){el.style.removeProperty('--exhibition-y');offsets.delete(el);}}
function render(){
 frame=0;
 if(media.matches){reset();return;}
 const h=innerHeight, scale=mobile.matches?.38:1;
 for(const el of visible){
  const rect=el.getBoundingClientRect();
  const prior=offsets.get(el)||0;
  const depth=layers.get(el);
  const offset=Math.max(-70,Math.min(70,(h/2-rect.top+prior-rect.height/2)*depth*scale));
  offsets.set(el,offset);el.style.setProperty('--exhibition-y',offset.toFixed(2)+'px');
 }
}
function schedule(){if(!frame)frame=requestAnimationFrame(render);}
function init(){
 const observer=new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting)visible.add(e.target);else visible.delete(e.target);}schedule();},{rootMargin:'100px'});
 const selectors=[['.hero-art',.12],['.hero-text',-.055],['.art-wrap',.028],['.process-img img',.08],['.portrait-stack',.09],['.pol-photo img',.05],['.page-title',-.035],['.door-hex',.035],['.play-head',-.025],['.manifesto-text',.025]];
 for(const [selector,depth] of selectors)for(const el of document.querySelectorAll(selector)){layers.set(el,depth);el.classList.add('exhibition-layer');observer.observe(el);}
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});
 media.addEventListener('change',()=>{reset();schedule();});mobile.addEventListener('change',schedule);
 schedule();
}
 if(!('IntersectionObserver' in window))return;
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
(() => {
 const scene=document.querySelector('.exhibition-scene');
 if(!scene)return;
 const track=scene.querySelector('.exhibition-track');
 const stage=scene.querySelector('.exhibition-stage');
 const mode=matchMedia('(min-width: 900px) and (prefers-reduced-motion: no-preference)');
 let raf=0;
 const clamp=x=>Math.min(1,Math.max(0,x));
 function draw(){
  raf=0;
  const pinned=mode.matches;
  scene.classList.toggle('is-pinned',pinned);
  const distance=Math.max(0,track.scrollWidth-track.clientWidth);
  const p=pinned?clamp(-scene.getBoundingClientRect().top/Math.max(1,scene.offsetHeight-stage.offsetHeight)):clamp(track.scrollLeft/Math.max(1,distance));
  scene.style.setProperty('--scene-progress',p);
  const active=Math.round(p*(track.children.length-1));
  scene.querySelector('.exhibition-label span:last-child').textContent=String(active+1).padStart(2,'0')+' / '+String(track.children.length).padStart(2,'0');
  for(const btn of scene.querySelectorAll('[data-scene-step]'))btn.disabled=Number(btn.dataset.sceneStep)<0?p<.01:p>.99;
  scene.style.setProperty('--scene-x',pinned?(-distance*p)+'px':'0px');
 }
 function schedule(){if(!raf)raf=requestAnimationFrame(draw);}
 addEventListener('scroll',schedule,{passive:true});
 addEventListener('resize',schedule,{passive:true});
 track.addEventListener('scroll',schedule,{passive:true});
 mode.addEventListener('change',schedule);
 function moveTo(panel){
  const p=clamp((panel.offsetLeft-panels[0].offsetLeft)/Math.max(1,track.scrollWidth-track.clientWidth));
  if(mode.matches) scrollTo({top:scrollY+scene.getBoundingClientRect().top+p*(scene.offsetHeight-stage.offsetHeight),behavior:'instant'});
  else track.scrollTo({left:panel.offsetLeft-panels[0].offsetLeft,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 }
 const panels=[...track.children];
 for(const btn of scene.querySelectorAll('[data-scene-step]'))btn.addEventListener('click',()=>{
  const p=Number(scene.style.getPropertyValue('--scene-progress'))||0;
  const i=Math.max(0,Math.min(panels.length-1,Math.round(p*(panels.length-1))+Number(btn.dataset.sceneStep)));
  moveTo(panels[i]);
 });
 track.addEventListener('focusin',e=>{
  if(!mode.matches)return;
  const panel=e.target.closest('.exhibition-panel');
  if(!panel)return;
  moveTo(panel);
 });
 schedule();
})();

(() => {
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const fine=matchMedia('(hover: hover) and (pointer: fine)');
 if(!('IntersectionObserver' in window))return;
 const targets=document.querySelectorAll('.exhibition-panel h2,.page-title,.manifesto-text,.play-head .display,.process-text .display,.moments-head .display,.art-wrap');
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){
   entry.target.classList.add('ex-entered');observer.unobserve(entry.target);
  }
 },{threshold:.12});
 for(const el of targets){el.classList.add('ex-reveal');observer.observe(el);}
 for(const art of document.querySelectorAll('.art-wrap')){
  art.addEventListener('pointermove',e=>{
   if(reduced.matches||!fine.matches)return;
   const r=art.getBoundingClientRect();
   art.style.setProperty('--art-x',((e.clientX-r.left)/r.width-.5)*8+'px');
   art.style.setProperty('--art-y',((e.clientY-r.top)/r.height-.5)*8+'px');
  },{passive:true});
  art.addEventListener('pointerleave',()=>{art.style.removeProperty('--art-x');art.style.removeProperty('--art-y');});
 }
})();

(() => {
 const dialog=document.getElementById('lightbox'), image=document.getElementById('lbImg');
 if(!dialog||!image)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let start=null, animation=null;
 image.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')start={x:e.clientX,y:e.clientY,id:e.pointerId};});
 image.addEventListener('pointercancel',()=>{start=null;});
 image.addEventListener('pointerup',e=>{
  if(!start||start.id!==e.pointerId)return;
  const dx=e.clientX-start.x,dy=e.clientY-start.y;start=null;
  if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.6)document.getElementById(dx<0?'lbNext':'lbPrev')?.click();
 });
 image.style.touchAction='pan-y pinch-zoom';
 image.addEventListener('load',()=>{
  if(reduced.matches||!dialog.classList.contains('is-open')||!image.animate)return;
  animation?.cancel();
  animation=image.animate([{opacity:.4,transform:'scale(.985)'},{opacity:1,transform:'scale(1)'}],{duration:420,easing:'cubic-bezier(.2,.7,.2,1)'});
 });
 reduced.addEventListener('change',()=>{if(reduced.matches)animation?.cancel();});
})();


// Pigment field: thousands of short, curved strokes advected by a continuous
// vortex field. Render on interaction only; never run an idle animation loop.
(() => {
 const canvas=document.getElementById('inkFlow'), reset=document.getElementById('inkReset');
 if(!canvas||!reset)return;
 const ctx=canvas.getContext('2d');
 if(!ctx)return;
 const parent=canvas.parentElement, reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const swatches=[...document.querySelectorAll('[data-ink]')];
 let palette=[swatches[0].dataset.ink,swatches[0].dataset.inkTwo], seed=7742, anchor=null, queued=0;
 function rng(n){let a=n>>>0;return()=>{a=(1664525*a+1013904223)>>>0;return a/4294967296;};}
 function render(){
  queued=0;
  const size=Math.min(760,Math.max(280,Math.round(parent.clientWidth*Math.min(1.5,devicePixelRatio||1))));
  if(!size)return;
  canvas.width=canvas.height=size;
  const random=rng(seed);
  const colors=[palette[0],palette[1],'#e8d6b7','#f0e7d7','#242c27'];
  const gradient=ctx.createLinearGradient(0,0,size,size);
  gradient.addColorStop(0,palette[0]);gradient.addColorStop(.48,palette[1]);gradient.addColorStop(1,'#e8d6b7');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,size,size);
  const vortices=[{x:.30,y:.30,s:1.7},{x:.72,y:.68,s:-2.1},{x:.65,y:.18,s:.9}];
  if(anchor)vortices.push({x:anchor.x,y:anchor.y,s:2.7});
  const flow=(x,y)=>{
    let dx=.35+Math.sin(y*9+x*4)*.45,dy=.18+Math.cos(x*8-y*3)*.35;
    for(const v of vortices){const a=x-v.x,b=y-v.y,f=v.s/(.065+a*a+b*b);dx-=b*f;dy+=a*f;}
    const len=Math.hypot(dx,dy)||1;return [dx/len,dy/len];
  };
  ctx.lineCap='round';ctx.lineJoin='round';
  for(let i=0;i<2500;i++){
    let x=random(),y=random(),band=Math.sin(x*15+y*10+Math.sin(y*8)*2.6);
    const color=band>.48?colors[0]:band<-.45?colors[1]:colors[2+(i%3)];
    ctx.globalAlpha=.065+random()*.23;ctx.strokeStyle=color;
    ctx.lineWidth=(.25+random()*2.1)*size/520;
    ctx.beginPath();ctx.moveTo(x*size,y*size);
    const length=16+Math.floor(random()*75);
    for(let j=0;j<length;j++){const [dx,dy]=flow(x,y);x+=dx*.007;y+=dy*.007;ctx.lineTo(x*size,y*size);if(x<-.1||x>1.1||y<-.1||y>1.1)break;}
    ctx.stroke();
  }
  ctx.globalAlpha=1;
 }
 function schedule(){if(!queued)queued=requestAnimationFrame(render);}
 parent.addEventListener('inkpalette',e=>{palette=[e.detail.one,e.detail.two];seed+=193;anchor=null;schedule();});
 reset.addEventListener('click',()=>{seed+=1769;anchor=null;schedule();});
 let last=0;
 canvas.addEventListener('pointermove',e=>{
   if(reduced.matches||e.pointerType!=='mouse'||performance.now()-last<95)return;
   last=performance.now();const r=canvas.getBoundingClientRect();
   anchor={x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height};schedule();
 },{passive:true});
 canvas.addEventListener('click',e=>{if(reduced.matches)return;const r=canvas.getBoundingClientRect();anchor={x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height};schedule();});
 if('ResizeObserver' in window)new ResizeObserver(schedule).observe(parent);else addEventListener('resize',schedule,{passive:true});
 schedule();
})();
