(() => {
'use strict';
const media=matchMedia('(prefers-reduced-motion: reduce)');
const mobile=matchMedia('(max-width: 720px)');
const layers=new Map(), visible=new Set();
let frame=0;
function reset(){for(const el of layers.keys())el.style.removeProperty('--exhibition-y');}
function render(){
 frame=0;
 if(media.matches){reset();return;}
 const h=innerHeight, scale=mobile.matches?.38:1;
 for(const el of visible){
  const rect=el.getBoundingClientRect();
  const depth=layers.get(el);
  const offset=Math.max(-70,Math.min(70,(h/2-rect.top-rect.height/2)*depth*scale));
  el.style.setProperty('--exhibition-y',offset.toFixed(2)+'px');
 }
}
function schedule(){if(!frame)frame=requestAnimationFrame(render);}
function init(){
 const observer=new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting)visible.add(e.target);else visible.delete(e.target);}schedule();},{rootMargin:'100px'});
 const selectors=[['.hero-art',.12],['.hero-text',-.055],['.art-wrap img',.045],['.process-img img',.08],['.portrait-stack',.09],['.pol-photo img',.05],['.page-title',-.035],['.easel-card img',.035],['.play-head',-.025],['.manifesto-text',.025]];
 for(const [selector,depth] of selectors)for(const el of document.querySelectorAll(selector)){layers.set(el,depth);el.classList.add('exhibition-layer');observer.observe(el);}
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});
 media.addEventListener('change',()=>{reset();schedule();});mobile.addEventListener('change',schedule);
 schedule();
}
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
  scene.style.setProperty('--scene-x',pinned?(-distance*p)+'px':'0px');
 }
 function schedule(){if(!raf)raf=requestAnimationFrame(draw);}
 addEventListener('scroll',schedule,{passive:true});
 addEventListener('resize',schedule,{passive:true});
 track.addEventListener('scroll',schedule,{passive:true});
 mode.addEventListener('change',schedule);
 track.addEventListener('focusin',e=>{
  if(!mode.matches)return;
  const panel=e.target.closest('.exhibition-panel');
  if(!panel)return;
  const p=clamp(panel.offsetLeft/Math.max(1,track.scrollWidth-track.clientWidth));
  scrollTo({top:scrollY+scene.getBoundingClientRect().top+p*(scene.offsetHeight-stage.offsetHeight),behavior:'instant'});
 });
 schedule();
})();
