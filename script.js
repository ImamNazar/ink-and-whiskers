/* ============================================================
   ink & whiskers — shared interactions (all pages)
============================================================ */

(() => {
  'use strict';

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const page = document.body.dataset.page || 'home';

  /* ---- Artwork captions (voiced like her Instagram) ---- */
  const ART_DATA = {
    1:  { title: 'the birds stole the spotlight',
          caption: 'the flowers are pretty but the birds stole the spotlight for me 🐥',
          meta: 'glass paint on acrylic sheet · 2026' },
    2:  { title: 'a little soul, soft strokes',
          caption: 'a little soul captured in soft strokes 🐱',
          meta: 'acrylic on canvas · 16″ × 20″' },
    3:  { title: 'one pour, endless details',
          caption: 'one pour. endless details. 🦋',
          meta: 'acrylic pour on hexagonal canvas' },
    4:  { title: 'waratah, loud and home',
          caption: 'home in a single bloom 🌺',
          meta: 'acrylic on canvas · australian native series' },
    5:  { title: 'and this time, for herself',
          caption: 'and this time, for herself. 💙',
          meta: 'acrylic pour on 24″ canvas' },
    6:  { title: 'a quiet kind of ocean',
          caption: 'a quiet kind of ocean 🌊',
          meta: 'acrylic pour on hexagonal canvas' },
    7:  { title: 'the whole palette, changing',
          caption: 'the kind of presence that changes the whole palette 🎨',
          meta: 'acrylic pour on hexagonal canvas' },
    8:  { title: 'sun on his face, daisies everywhere',
          caption: 'he found the sun before i found the sky colour ☀️',
          meta: 'acrylic on canvas · new' },
    9:  { title: 'the natives, back and louder',
          caption: 'banksia season, apparently 🌺',
          meta: 'acrylic on canvas · australian native series · new' },
    10: { title: 'a storm she poured on purpose',
          caption: 'the biggest canvas yet — and the loudest quiet 🌊',
          meta: 'acrylic pour · big square canvas · new' },
    11: { title: 'embers in a blue sea',
          caption: 'a little fire, a lot of ocean 🔥',
          meta: 'acrylic pour on hexagonal canvas · new' },
    12: { title: 'a garden, if you squint',
          caption: 'cells like a garden from above 🌼',
          meta: 'acrylic pour on hexagonal canvas · new' },
    13: { title: 'a hexagon, sunbathing',
          caption: 'drying in the good light, supervised by a succulent 🌵',
          meta: 'acrylic pour · on the windowsill · new' },
    14: { title: 'saturday mornings, in glass',
          caption: 'a childhood living room, held up to the sky 📺',
          meta: 'glass paint · new' },
    15: { title: 'somewhere with warm windows',
          caption: 'a street i haven\'t been to but somehow miss 🚗',
          meta: 'acrylic on canvas · new' },
    16: { title: 'steps to the sun',
          caption: 'painting my way to summer, one step at a time 🌞',
          meta: 'acrylic on canvas · new' },
    17: { title: 'held up to the light',
          caption: 'glass paint only really wakes up when the sun walks through it ✨',
          meta: 'glass paint · in the wild · new' },
    18: { title: 'A lil ink, a lil whisker',
          caption: 'A lil ink ,a lil whisker 🐱',
          meta: 'painting on canvas · 16 October · new' },
    19: { title: 'His habit. Her character.',
          caption: 'His habit.Her character #doublestandards',
          meta: 'painting on canvas · 30 October · new' }
  };

  /* ---- Responsive primary navigation ---- */
  const nav = document.querySelector('.nav');
  const navToggle = nav?.querySelector('.nav-toggle');
  const navLinks = nav?.querySelector('.nav-links');
  if (navToggle && navLinks) {
    const closeNav = (returnFocus = false) => {
      nav.classList.remove('nav-open');
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.setAttribute('aria-label', 'Open navigation');
      if (returnFocus) navToggle.focus();
    };
    navToggle.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('nav-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
      navToggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
    });
    navLinks.addEventListener('click', (event) => {
      if (event.target.closest('a')) closeNav();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && nav.classList.contains('nav-open')) closeNav(true);
    });
    document.addEventListener('pointerdown', (event) => {
      if (nav.classList.contains('nav-open') && !nav.contains(event.target)) closeNav();
    });
    matchMedia('(min-width: 721px)').addEventListener('change', (event) => {
      if (event.matches) closeNav();
    });
  }

  /* Exhibition page transition: no delay for modified clicks or same-page links. */
  const wipe = document.getElementById('inkWipe');
  if (wipe) {
    const settle = () => { wipe.classList.remove('is-leaving'); wipe.classList.add('is-done'); };
    requestAnimationFrame(settle);
    addEventListener('pageshow', settle);
    let leaving = false;
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.download || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const next = new URL(a.href, location.href);
      if (next.origin !== location.origin || !/\/(index|gallery|artist|play)\.html$/.test(next.pathname) || next.pathname === location.pathname) return;
      e.preventDefault();
      if (leaving) return;
      leaving = true;
      wipe.classList.remove('is-done');
      wipe.classList.add('is-leaving');
      setTimeout(() => { leaving = false; location.assign(next.href); }, 460);
    });
  }

  /* ---- Reveal on scroll ---- */
  const revealEls = document.querySelectorAll('.reveal, .art, .easel-card, .door');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add('is-in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-in'));
  }

  /* Easel strip: native touch scrolling and thresholded mouse drag. */
  const track = document.getElementById('easelTrack');
  if (track) {
    let start = null, dragged = false;
    track.addEventListener('dragstart', e => e.preventDefault());
    track.addEventListener('pointerdown', e => {
      if (e.pointerType === 'touch' || e.button !== 0) return;
      start = {x:e.clientX, scroll:track.scrollLeft, id:e.pointerId};
      dragged = false;
    });
    addEventListener('pointermove', e => {
      if (!start || e.pointerId !== start.id) return;
      const dx = e.clientX - start.x;
      if (Math.abs(dx) > 7) { dragged = true; track.classList.add('is-dragging'); }
      if (dragged) track.scrollLeft = start.scroll - dx;
    });
    const release = () => { start = null; track.classList.remove('is-dragging'); };
    addEventListener('pointerup', release);
    addEventListener('pointercancel', release);
    track.addEventListener('click', e => {
      if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; }
    }, true);
    document.querySelectorAll('[data-easel-step]').forEach(btn => btn.addEventListener('click', () => {
      track.scrollBy({left:Number(btn.dataset.easelStep)*track.clientWidth*.8, behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    }));
  }

  /* ---- Gallery filters ---- */
  const filters = document.querySelectorAll('.filter');
  const arts = Array.from(document.querySelectorAll('.art'));
  if (filters.length && arts.length) {
    // show counts
    filters.forEach((btn) => {
      const f = btn.dataset.filter;
      const count = f === 'all'
        ? arts.length
        : arts.filter((a) => (a.dataset.cat || '').split(' ').includes(f)).length;
      const c = document.createElement('span');
      c.className = 'filter-count';
      c.textContent = count;
      btn.appendChild(c);
    });

    filters.forEach((btn) => {
      btn.addEventListener('click', () => {
        filters.forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        filters.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        const f = btn.dataset.filter;
        arts.forEach((a) => {
          const show = f === 'all' || (a.dataset.cat || '').split(' ').includes(f);
          a.classList.toggle('is-hidden', !show);
        });
      });
    });
  }

  /* ---- Lightbox (gallery page) ---- */
  const lightbox = document.getElementById('lightbox');
  if (lightbox && arts.length) {
    const lbImg = document.getElementById('lbImg');
    const lbNum = document.getElementById('lbNum');
    const lbTitle = document.getElementById('lbTitle');
    const lbWords = document.getElementById('lbWords');
    const lbMeta = document.getElementById('lbMeta');
    const btnClose = document.getElementById('lbClose');
    const btnPrev = document.getElementById('lbPrev');
    const btnNext = document.getElementById('lbNext');

    let currentIdx = -1;
    let previousFocus = null;

    const visibleArts = () => arts.filter((a) => !a.classList.contains('is-hidden'));

    const openAt = (art) => {
      const list = visibleArts();
      currentIdx = list.indexOf(art);
      if (currentIdx === -1) return;
      previousFocus = document.activeElement;
      render(list[currentIdx]);
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      btnClose.focus();
    };

    const render = (art) => {
      const id = art.dataset.id;
      const data = ART_DATA[id] || {};
      const img = art.querySelector('img');
      lbImg.src = img.src;
      lbImg.alt = img.alt;
      lbNum.textContent = `— ${String(id).padStart(2, '0')}`;
      lbTitle.textContent = data.title || '';
      lbWords.textContent = data.caption || '';
      lbMeta.textContent = data.meta || '';
    };

    const step = (dir) => {
      const list = visibleArts();
      if (!list.length) return;
      currentIdx = (currentIdx + dir + list.length) % list.length;
      render(list[currentIdx]);
    };

    const close = () => {
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (previousFocus && previousFocus.isConnected && typeof previousFocus.focus === 'function') previousFocus.focus();
      previousFocus = null;
    };

    arts.forEach((art) => {
      art.addEventListener('click', () => openAt(art));
      art.setAttribute('tabindex', '0');
      art.setAttribute('role', 'button');
      art.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openAt(art); }
      });
    });

    btnClose.addEventListener('click', close);
    if (btnPrev) btnPrev.addEventListener('click', (e) => { e.stopPropagation(); step(-1); });
    if (btnNext) btnNext.addEventListener('click', (e) => { e.stopPropagation(); step(1); });
    lightbox.addEventListener('click', (e) => { if (e.target === lightbox) close(); });

    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('is-open')) return;
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      if (e.key === 'Tab') {
        const focusable = Array.from(lightbox.querySelectorAll('button, a[href], [tabindex]:not([tabindex="-1"])')).filter(el => !el.disabled && el.getClientRects().length);
        if (!focusable.length) { e.preventDefault(); return; }
        const first = focusable[0], last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'ArrowRight') step(1);
    });

    // deep link: gallery.html#p12 opens that piece
    const openFromHash = () => {
      const m = location.hash.match(/^#p(\d+)$/);
      if (!m) return;
      const target = document.getElementById(`p${m[1]}`);
      if (target) {
        target.scrollIntoView({ block: 'center' });
        setTimeout(() => openAt(target), reduceMotion ? 0 : 500);
      }
    };
    window.addEventListener('load', openFromHash);
    window.addEventListener('hashchange', openFromHash);
  }

  /* ---- Peek cat easter egg ---- */
  const cat = document.getElementById('peekCat');
  if (cat && !reduceMotion) {
    let shown = false;
    const maybePeek = () => {
      const h = document.documentElement;
      const p = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight);
      if (p > 0.55 && !shown) {
        shown = true;
        cat.classList.add('peeking');
        setTimeout(() => cat.classList.remove('peeking'), 4200);
      }
    };
    document.addEventListener('scroll', maybePeek, { passive: true });
  }
})();

