/* Scroll choreography. The page is complete without this file: if a library is
   blocked, WebGL is missing or the visitor prefers less motion, nothing is hidden. */
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $$ = s => [...document.querySelectorAll(s)];

if (!calm) {
  import('./field.js')
    .then(m => m.startField(document.querySelector('#field')))
    .catch(err => console.warn('3D hero unavailable:', err.message));
}

/* Reels: one picture holds 30 rendered frames of a 3D scene; scrolling plays them */
const FRAMES = 30, COLS = 6;
const reels = $$('.reel').map(canvas => {
  const pen = canvas.getContext('2d'), size = canvas.width, film = new Image();
  const reel = { canvas, at: calm ? FRAMES - 1 : 0, drawn: -1, draw() {
    const n = Math.round(reel.at);
    if (n === reel.drawn || !film.complete || !film.naturalWidth) return;
    reel.drawn = n;
    pen.clearRect(0, 0, size, size);
    pen.drawImage(film, (n % COLS) * size, Math.floor(n / COLS) * size, size, size, 0, 0, size, size);
  } };
  film.onload = reel.draw;
  // fetched only when the visitor is getting close
  const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near.disconnect(); film.src = canvas.dataset.src; } }, { rootMargin: '900px' });
  near.observe(canvas);
  if (!calm && !window.ScrollTrigger) reel.at = FRAMES - 1;
  return reel;
});

if (!calm && window.gsap && window.ScrollTrigger) {
  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);
  // These are animated here instead of by the simple CSS reveal.
  $$('.product, .card, .steps li').forEach(el => el.classList.remove('reveal'));

  /* Hero: the headline fills in word by word */
  const h1 = document.querySelector('.hero h1');
  const words = h1.textContent.trim().split(/\s+/);
  h1.setAttribute('aria-label', h1.textContent.trim());
  h1.replaceChildren(...words.flatMap(w => {
    const mask = document.createElement('span'), inner = document.createElement('span');
    mask.className = 'word'; mask.setAttribute('aria-hidden', 'true');
    inner.textContent = w; mask.append(inner);
    return [mask, ' '];
  }));
  gsap.timeline({ defaults: { ease: 'power4.out' } })
    .from('.hero h1 .word > span', { yPercent: 115, duration: 1.1, stagger: 0.055 })
    .from('.hero .lead, .hero .actions, .hero .now', { y: 26, opacity: 0, duration: 0.9, stagger: 0.09 }, 0.45)
    .from('.portrait', { clipPath: 'inset(0% 100% 100% 0%)', duration: 1.2, ease: 'power3.inOut', clearProps: 'clipPath' }, 0.2);

  /* Portrait leans toward the pointer */
  if (matchMedia('(hover: hover)').matches) {
    const card = document.querySelector('.portrait');
    gsap.set(card, { transformPerspective: 900 });
    const rx = gsap.quickTo(card, 'rotationX', { duration: 0.7, ease: 'power3' });
    const ry = gsap.quickTo(card, 'rotationY', { duration: 0.7, ease: 'power3' });
    document.querySelector('.hero').addEventListener('pointermove', e => {
      ry((e.clientX / innerWidth - 0.5) * 14);
      rx((0.5 - e.clientY / innerHeight) * 10);
    }, { passive: true });
  }

  const el = (tag, cls, parent, html = '') => { const n = document.createElement(tag); n.className = cls; n.innerHTML = html; n.setAttribute('aria-hidden', 'true'); parent.append(n); return n; };
  const once = (node, amount, run) => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); run(); } }, { threshold: amount });
    io.observe(node);
  };

  /* Headings are typed as a formula, then the frame drags out and leaves the result */
  const formulas = { products: '=PRODUCTS()', dashboards: '=DASHBOARDS()', skills: '=SKILLS()', journey: '=JOURNEY()', contact: '=CONTACT()' };
  Object.entries(formulas).forEach(([id, formula]) => {
    const h = document.querySelector(`#${id} h2`);
    gsap.set(h, { clipPath: 'inset(-10% 100% -20% 0)' });
    once(h.parentElement.closest('.split') ? h.parentElement : h, 0, () => {
      const range = document.createRange();
      range.selectNodeContents(h);
      const box = el('div', 'evaluate', h.parentElement, '<span></span>'), text = box.firstChild, typed = { n: 0 };
      const full = range.getBoundingClientRect().width + 24, height = h.offsetHeight + 12;
      Object.assign(box.style, { left: `${h.offsetLeft - 12}px`, top: `${h.offsetTop - 6}px`, height: `${height}px`, width: '60px' });
      gsap.timeline({ onComplete: () => { box.remove(); gsap.set(h, { clearProps: 'clipPath' }); } })
        .to(typed, { n: formula.length, duration: 0.5, ease: 'none', onUpdate: () => {
          text.textContent = formula.slice(0, Math.ceil(typed.n));
          box.style.width = `${Math.max(60, text.offsetWidth + 16)}px`;
        } }, 0.1)
        .to(text, { opacity: 0, duration: 0.12 }, '+=0.18')
        .addLabel('drag')
        .set(box, { width: 20 }, 'drag')
        .to(box, { width: full, duration: 0.75, ease: 'power3.inOut' }, 'drag')
        .fromTo(h, { clipPath: `inset(-10% ${h.offsetWidth}px -20% 0)` }, { clipPath: `inset(-10% ${h.offsetWidth - full}px -20% 0)`, duration: 0.75, ease: 'power3.inOut' }, 'drag')
        .to(box, { opacity: 0, duration: 0.35 }, '+=0.25');
    });
  });

  /* One selection frame follows the pointer from item to item; a click copies, with marching ants */
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const items = '.btn, .card, .zoom, .film, .toolset li, .sheet > div, .links a, .formula, form input, form textarea';
    const frame = el('div', 'selection', document.body), move = { duration: 0.38, ease: 'power3.out', overwrite: true };
    let target = null, ants = 0;
    const hide = () => { target = null; frame.classList.remove('on', 'copied'); };
    document.addEventListener('pointerover', e => {
      const next = e.target.closest?.(items);
      if (next === target) return;
      if (!next) return hide();
      const r = next.getBoundingClientRect(), to = { x: r.left - 4, y: r.top - 4, width: r.width + 8, height: r.height + 8 };
      if (target) gsap.to(frame, { ...to, ...move }); else gsap.set(frame, to);
      target = next;
      frame.classList.remove('copied');
      frame.classList.add('on');
    }, { passive: true });
    document.addEventListener('pointerdown', e => {
      if (!target?.contains(e.target)) return;
      frame.classList.add('copied');
      clearTimeout(ants);
      ants = setTimeout(() => frame.classList.remove('copied'), 900);
    }, { passive: true });
    addEventListener('scroll', () => { if (target) hide(); }, { passive: true });
    document.documentElement.addEventListener('pointerleave', hide);

    /* The name box in the hero reads out the cell under the pointer */
    const hero = document.querySelector('.hero'), ref = document.querySelector('.formula .ref');
    hero.addEventListener('pointermove', e => {
      const name = String.fromCharCode(65 + Math.min(25, Math.floor(e.clientX / innerWidth * 26))) + (1 + Math.floor((e.clientY - hero.getBoundingClientRect().top) / 32));
      if (ref.textContent !== name) ref.textContent = name;
    }, { passive: true });
  }
  /* Products: screens tilt up from flat as they arrive */
  $$('.product').forEach(p => {
    const shots = p.querySelector('.shots');
    gsap.fromTo(shots, { transformPerspective: 1300, rotationX: 38, scale: 0.86, y: 70 },
      { rotationX: 0, scale: 1, y: 0, ease: 'none', scrollTrigger: { trigger: p, start: 'top bottom', end: 'top 28%', scrub: 0.7 } });
    gsap.from(p.querySelectorAll('.product-text > *'), {
      y: 34, opacity: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: p.querySelector('.product-text'), start: 'top 82%' }
    });
  });
  /* XLBooster: the scene opens to full width, the rocket climbs with the scroll, and the name lands letter by letter */
  {
    const launch = document.querySelector('.launch'), name = launch.querySelector('h3');
    gsap.fromTo(launch, { clipPath: 'inset(14% 11% 0% 11% round 14px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: launch, start: 'top 95%', end: 'top 20%', scrub: 0.5 } });
    const climb = (layer, from, to) => gsap.fromTo(layer, { yPercent: from }, { yPercent: to, ease: 'none', scrollTrigger: { trigger: launch, start: 'top bottom', end: 'bottom top', scrub: 0.8 } });
    climb('.lift', 26, -26);
    climb('.debris', 12, -12);
    climb('.scene img:first-child', -4, 4);
    gsap.set('.scene img:first-child', { scale: 1.09 });
    name.setAttribute('aria-label', name.textContent);
    name.replaceChildren(...[...name.textContent].map(c => {
      const mask = document.createElement('span'), inner = document.createElement('span');
      mask.className = 'word'; mask.setAttribute('aria-hidden', 'true');
      inner.textContent = c; mask.append(inner);
      return mask;
    }));
    const show = { trigger: launch, start: 'top 55%' };
    gsap.from(name.querySelectorAll('.word > span'), { yPercent: 118, duration: 1.1, stagger: 0.05, ease: 'power4.out', scrollTrigger: show });
    gsap.from('.launch-text > p, .launch-text .actions > *', { y: 30, opacity: 0, duration: 0.9, stagger: 0.09, delay: 0.35, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: show });
  }
  /* PDF pages turn over from their left edge */
  gsap.from('.pair .zoom img', { rotationY: -88, transformPerspective: 1400, transformOrigin: 'left center', duration: 1.2, stagger: 0.22, ease: 'power3.out', clearProps: 'transform', scrollTrigger: { trigger: '.pair', start: 'top 72%' } });
  gsap.from('.ribbon', { clipPath: 'inset(0 100% 0 0)', duration: 1.3, ease: 'power3.inOut', clearProps: 'clipPath', scrollTrigger: { trigger: '.ribbon', start: 'top 88%' } });
  gsap.from('.features dt, .features dd', { y: 18, opacity: 0, duration: 0.7, stagger: 0.05, ease: 'power3.out', scrollTrigger: { trigger: '.features', start: 'top 90%' } });
  gsap.fromTo('.pair .zoom + .zoom', { yPercent: 38, xPercent: 12 },
    { yPercent: 0, xPercent: 0, ease: 'none', scrollTrigger: { trigger: '.pair', start: 'top 90%', end: 'top 15%', scrub: 0.9 } });

  /* Skills: the fill handle is dragged down the table, a row at a time */
  {
    const sheet = document.querySelector('.sheet'), rows = [...sheet.children];
    const cells = rows.map(r => [...r.children]);
    gsap.set(cells.slice(1).flat(), { opacity: 0 });
    once(rows[0], 1, () => {
      const drag = el('div', 'drag', sheet), tl = gsap.timeline({ delay: 0.25, onComplete: () => drag.remove() });
      drag.style.height = `${rows[0].offsetHeight + 4}px`;
      rows.slice(1).forEach((r, i) => tl
        .to(drag, { height: () => r.offsetTop + r.offsetHeight + 4, duration: 0.2, ease: 'power2.out' }, i * 0.17)
        .fromTo(cells[i + 1], { opacity: 0, y: -14 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out', clearProps: 'all' }, i * 0.17 + 0.05));
      tl.to(drag, { opacity: 0, duration: 0.4 }, '+=0.3');
    });
  }

  /* Journey: the active cell travels down the line as the page scrolls */
  el('li', 'runner', document.querySelector('.steps'));
  gsap.fromTo('.steps', { '--drawn': 0 }, { '--drawn': 1, ease: 'none', scrollTrigger: { trigger: '.steps', start: 'top 75%', end: 'bottom 60%', scrub: 0.5 } });
  $$('.steps li').forEach(li => gsap.from(li.children, { y: 28, opacity: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: li, start: 'top 86%' } }));

  /* Dashboards: a sticky sideways gallery where there is room, a grid everywhere else */
  const mm = gsap.matchMedia();
  mm.add('(min-width: 981px) and (min-height: 700px)', () => {
    const runway = document.querySelector('#dashboards'), section = runway.firstElementChild, track = document.querySelector('#cards');
    section.classList.add('sideways');
    const distance = () => Math.max(0, track.scrollWidth - track.clientWidth);
    // CSS sticky holds the section, not a ScrollTrigger pin: a pin could stay fixed over the top of the page.
    const measure = () => runway.style.setProperty('--run', distance() + 'px');
    measure();
    ScrollTrigger.addEventListener('refreshInit', measure);
    const slide = gsap.to(track, {
      x: () => -distance(), ease: 'none',
      scrollTrigger: { trigger: runway, start: 'top 66px', end: () => '+=' + distance(), scrub: 0.6, invalidateOnRefresh: true }
    });
    // Keyboard users: bring the focused card into view.
    const onFocus = e => {
      const card = e.target.closest('.card'), st = slide.scrollTrigger;
      if (!card || !e.target.matches(':focus-visible')) return;
      const p = Math.min(1, Math.max(0, card.offsetLeft - track.offsetLeft) / (distance() || 1));
      section.scrollLeft = 0;
      scrollTo({ top: st.start + p * (st.end - st.start), behavior: 'instant' });
    };
    track.addEventListener('focusin', onFocus);
    return () => { ScrollTrigger.removeEventListener('refreshInit', measure); runway.style.removeProperty('--run'); track.removeEventListener('focusin', onFocus); section.classList.remove('sideways'); gsap.set(track, { clearProps: 'transform' }); };
  });
  /* Each dashboard rises as a column chart, fills, and clears to show the report */
  $$('.card').forEach((card, i) => {
    const pic = card.querySelector('.pic'), img = pic.querySelector('img');
    const bars = [...el('span', 'bars', pic, '<i></i>'.repeat(9)).children];
    gsap.set(img, { opacity: 0 });
    once(pic, 0.3, () => gsap.timeline({ delay: (i % 2) * 0.12, onComplete: () => bars[0].parentElement.remove() })
      .to(bars, { scaleY: n => 0.25 + 0.6 * Math.abs(Math.sin(n * 1.3 + i * 2.1)), duration: 0.5, stagger: 0.03, ease: 'back.out(1.6)' })
      .to(bars, { scaleY: 1, duration: 0.32, stagger: 0.02, ease: 'power3.in' }, '+=0.12')
      .set(img, { clearProps: 'opacity' })
      .set(bars, { transformOrigin: 'top' })
      .to(bars, { scaleY: 0, duration: 0.6, stagger: 0.035, ease: 'power3.inOut' }));
  });

  reels.forEach(reel => gsap.to(reel, { at: FRAMES - 1, ease: 'none', onUpdate: reel.draw,
    scrollTrigger: { trigger: reel.canvas, start: 'top 88%', end: 'clamp(center 42%)', scrub: 0.5 } }));
  const plane = document.querySelector('#reel-plane');
  document.addEventListener('sent', () => plane.classList.add('sent'));
  plane.addEventListener('animationend', () => setTimeout(() => plane.classList.remove('sent'), 1500));

  /* The form is ruled in, field by field */
  gsap.from('form label, form .send', { clipPath: 'inset(0 100% 0 0)', duration: 0.8, stagger: 0.08, ease: 'power3.inOut', clearProps: 'clipPath', scrollTrigger: { trigger: 'form', start: 'top 82%' } });
  /* Reading progress along the header */
  gsap.fromTo('.progress', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });

  document.addEventListener('langchange', () => {
    h1.removeAttribute('aria-label');
    ScrollTrigger.refresh();
  });
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}
