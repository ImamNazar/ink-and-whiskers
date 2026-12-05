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