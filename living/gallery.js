/* A lightweight scroll choreography, shared by all four pages.
   Motion is measured against stable layout positions, with separate
   background and foreground depth on desktop and touch screens. */
(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const sceneNodes = [...document.querySelectorAll('.living-scene')];
  // Each room has its own paper layer, in addition to its foreground.
  for (const scene of sceneNodes) {
    const wrap = document.createElement('div');
    wrap.className = 'room-paper';
    wrap.setAttribute('aria-hidden','true');
    const leaf = document.createElement('div');
    leaf.className = 'room-paper-leaves';
    leaf.dataset.depth = '-.13';
    wrap.append(leaf);
    scene.prepend(wrap);
  }
  const layers = [...document.querySelectorAll('[data-depth]')];
  const visible = new Set(layers);
  const actual = new WeakMap();
  let ticking = false;
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const ambient = layers.filter(el => el.closest('.living-atmosphere'));
  const progress = document.querySelector('.living-progress');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      schedule();
    }, {rootMargin:'150px'});
    layers.filter(el=>!ambient.includes(el)).forEach(el=>io.observe(el));
  }
  function paint(){
    ticking=false;
    if (reduce.matches) {
      for (const el of layers) { el.style.removeProperty('--lg-y'); actual.delete(el); }
      return;
    }
    const height=innerHeight, phone=innerWidth<721;
    const max=phone?65:150;
    for(const el of visible) {
      const d=Number(el.dataset.depth)||0;
      const previous=actual.get(el)||0;
      let y;
      if(ambient.includes(el)) {
        y=clamp(Math.sin(scrollY/(height*1.3))*height*d,-height*.24,height*.24);
      } else if(el.closest(".living-hero,.living-cover,.painter--page")) {
        // Keep the carefully composed opening frame intact, then let the layers drift.
        y=clamp(Math.max(0,scrollY)*d*(phone?.86:1),-max,max);
      } else {
        const rect=el.getBoundingClientRect();
        y=clamp((height*.48-(rect.top-previous+rect.height*.5))*d*(phone?.86:1),-max,max);
      }
      actual.set(el,y);
      el.style.setProperty('--lg-y',y.toFixed(2)+'px');
    }
    const total=Math.max(1,document.documentElement.scrollHeight-height);
    if(progress)progress.style.setProperty('--lg-progress',clamp(scrollY/total,0,1));
    let active=null;
    for(const scene of sceneNodes) {
      const rect=scene.getBoundingClientRect();
      if(rect.top<=height*.55&&rect.bottom>=height*.55){active=scene;break;}
    }
    if(active)document.body.dataset.livingScene=active.dataset.scene||'cream';
  }
  function schedule(){if(!ticking){ticking=true;requestAnimationFrame(paint);}}
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule,{passive:true});
  addEventListener('pageshow',schedule);
  reduce.addEventListener('change',schedule);
  schedule();
})();
