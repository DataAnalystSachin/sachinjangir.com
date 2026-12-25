/* Scroll choreography. The page is complete without this file: if a library is
   blocked, WebGL is missing or the visitor prefers less motion, nothing is hidden. */
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $$ = s => [...document.querySelectorAll(s)];

if (!calm) {
  import('./field.js')
    .then(m => m.startField(document.querySelector('#field')))
    .catch(err => console.warn('3D hero unavailable:', err.message));
}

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

  /* Section headings wipe in */
  $$('section:not(.hero) h2').forEach(h => gsap.from(h, {
    clipPath: 'inset(0 100% -20% 0)', x: -24, duration: 1, ease: 'power3.out', clearProps: 'clipPath,transform',
    scrollTrigger: { trigger: h, start: 'top 86%' }
  }));

  /* Products: screens tilt up from flat as they arrive */
  $$('.product').forEach(p => {
    const shots = p.querySelector('.shots');
    gsap.fromTo(shots, { transformPerspective: 1300, rotationX: 38, scale: 0.86, y: 70 },
      { rotationX: 0, scale: 1, y: 0, ease: 'none', scrollTrigger: { trigger: p, start: 'top bottom', end: 'top 28%', scrub: 0.7 } });
    gsap.from(p.querySelectorAll('.product-text > *'), {
      y: 34, opacity: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: p.querySelector('.product-text'), start: 'top 82%' }
    });
  });
  gsap.from('.ribbon', { clipPath: 'inset(0 100% 0 0)', duration: 1.3, ease: 'power3.inOut', clearProps: 'clipPath', scrollTrigger: { trigger: '.ribbon', start: 'top 88%' } });
  gsap.from('.features dt, .features dd', { y: 18, opacity: 0, duration: 0.7, stagger: 0.05, ease: 'power3.out', scrollTrigger: { trigger: '.features', start: 'top 90%' } });
  gsap.fromTo('.pair .zoom + .zoom', { yPercent: 38, xPercent: 12 },
    { yPercent: 0, xPercent: 0, ease: 'none', scrollTrigger: { trigger: '.pair', start: 'top 90%', end: 'top 15%', scrub: 0.9 } });

  /* Skills fill row by row; the journey line draws itself */
  gsap.from('.sheet > div', { clipPath: 'inset(0 100% 0 0)', duration: 0.9, stagger: 0.09, ease: 'power3.inOut', clearProps: 'clipPath', scrollTrigger: { trigger: '.sheet', start: 'top 82%' } });
  gsap.fromTo('.steps', { '--drawn': 0 }, { '--drawn': 1, ease: 'none', scrollTrigger: { trigger: '.steps', start: 'top 75%', end: 'bottom 60%', scrub: 0.5 } });
  $$('.steps li').forEach(li => gsap.from(li.children, { y: 28, opacity: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: li, start: 'top 86%' } }));

  /* Dashboards: a pinned sideways gallery where there is room, a grid everywhere else */
  const mm = gsap.matchMedia();
  mm.add('(min-width: 981px) and (min-height: 700px)', () => {
    const section = document.querySelector('#dashboards'), track = document.querySelector('#cards');
    section.classList.add('sideways');
    const distance = () => Math.max(0, track.scrollWidth - track.clientWidth);
    const slide = gsap.to(track, {
      x: () => -distance(), ease: 'none',
      scrollTrigger: { trigger: section, start: 'top 66px', end: () => '+=' + distance(), pin: true, scrub: 0.6, invalidateOnRefresh: true }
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
    return () => { track.removeEventListener('focusin', onFocus); section.classList.remove('sideways'); gsap.set(track, { clearProps: 'transform' }); };
  });
  mm.add('(max-width: 980px), (max-height: 699px)', () => {
    ScrollTrigger.batch('.card', { start: 'top 92%', once: true, onEnter: els => gsap.from(els, { y: 60, opacity: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out' }) });
  });

  /* Reading progress along the header */
  gsap.fromTo('.progress', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });

  document.addEventListener('langchange', () => {
    h1.removeAttribute('aria-label');
    ScrollTrigger.refresh();
  });
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}
