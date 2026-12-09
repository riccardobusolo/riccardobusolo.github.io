/* Dr. Marco Baldan · interazioni del sito */
(() => {
  'use strict';

  /* ---------- configurazione ---------- */
  const CONFIG = {
    // Per ricevere le richieste via email: crea una chiave gratuita su https://web3forms.com
    // con dott.marco.baldan@gmail.com e incollala qui. Vuota = modalità di prova (apre l'app di posta).
    web3formsKey: '',
    email: 'dott.marco.baldan@gmail.com',
    studio: [45.3984187, 11.8620441]
  };

  const doc = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const isDesktop = () => innerWidth > 900;
  const hasGSAP = typeof window.gsap !== 'undefined';
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  $('#year').textContent = new Date().getFullYear();

  /* ---------- loader ---------- */
  const start = performance.now();
  const finishLoad = () => {
    const wait = isDesktop() ? Math.max(0, 750 - (performance.now() - start)) : 0;
    setTimeout(() => { doc.classList.add('is-loaded'); intro(); }, reduce ? 0 : wait);
  };
  if (document.readyState === 'complete') finishLoad(); else addEventListener('load', finishLoad, { once: true });
  setTimeout(() => { if (!doc.classList.contains('is-loaded')) finishLoad(); }, 2500);

  if (!hasGSAP) { doc.classList.add('is-loaded'); return; }
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (!reduce && typeof window.Lenis !== 'undefined') {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: .95 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const scrollTo = target => {
    const el = typeof target === 'string' ? $(target) : target;
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: el.id === 'contatti' ? -40 : -10, duration: 1.4 });
    else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  };
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const el = $(id);
    if (!el) return;
    e.preventDefault();
    closeMenu();
    scrollTo(id === '#top' ? document.body : el);
    history.replaceState(null, '', id === '#top' ? location.pathname : id);
  }));

  /* ---------- nav ---------- */
  const nav = $('.nav');
  let lastY = 0;
  const onScroll = y => {
    nav.classList.toggle('is-solid', y > 40);
    const down = y > lastY && y > 500;
    nav.classList.toggle('is-hidden', down && !doc.classList.contains('menu-open'));
    lastY = y;
    $('.fab').classList.toggle('is-on', y > innerHeight * .9);
  };
  if (lenis) lenis.on('scroll', e => onScroll(e.scroll)); else addEventListener('scroll', () => onScroll(scrollY), { passive: true });

  const navLinks = $$('.nav__links a');
  navLinks.forEach(a => {
    const sec = $(a.getAttribute('href'));
    if (!sec) return;
    ScrollTrigger.create({ trigger: sec, start: 'top 55%', end: 'bottom 55%', onToggle: s => a.classList.toggle('is-active', s.isActive) });
  });

  let darkCount = 0;
  ScrollTrigger.create({ trigger: '.dive', start: 'bottom 36px', onEnter: () => nav.classList.remove('is-dark-hero'), onLeaveBack: () => nav.classList.add('is-dark-hero') });
  ['.dive', '.contact'].forEach(sel => ScrollTrigger.create({ trigger: sel, start: 'top 36px', end: 'bottom 36px', onToggle: s => { darkCount += s.isActive ? 1 : -1; nav.classList.toggle('is-dark', darkCount > 0); } }));
  ScrollTrigger.create({ trigger: '.contact', start: 'top 85%', end: 'bottom top', onToggle: s => $('.fab').classList.toggle('is-away', s.isActive) });

  /* ---------- menu mobile ---------- */
  const burger = $('.nav__burger'), menu = $('#menu');
  function closeMenu() {
    if (!menu.classList.contains('is-open')) return;
    menu.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Apri il menu');
    doc.classList.remove('menu-open');
    lenis && lenis.start();
    setTimeout(() => { menu.hidden = true; }, 700);
  }
  burger.addEventListener('click', () => {
    if (menu.classList.contains('is-open')) return closeMenu();
    menu.hidden = false;
    requestAnimationFrame(() => menu.classList.add('is-open'));
    burger.setAttribute('aria-expanded', 'true');
    burger.setAttribute('aria-label', 'Chiudi il menu');
    doc.classList.add('menu-open');
    lenis && lenis.stop();
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

  /* ---------- bottoni magnetici ---------- */
  if (fine && !reduce) $$('.magnetic').forEach(b => {
    const qx = gsap.quickTo(b, 'x', { duration: .6, ease: 'elastic.out(1,.45)' });
    const qy = gsap.quickTo(b, 'y', { duration: .6, ease: 'elastic.out(1,.45)' });
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); qx((e.clientX - r.left - r.width / 2) * .28); qy((e.clientY - r.top - r.height / 2) * .38); });
    b.addEventListener('pointerleave', () => { qx(0); qy(0); });
  });

  /* ---------- split in righe ---------- */
  function splitLines(el) {
    const words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words.map(w => `<span class="sw" style="display:inline-block">${w}</span>`).join(' ');
    const lines = [];
    let top = null;
    $$('.sw', el).forEach(s => { if (s.offsetTop !== top) { lines.push([]); top = s.offsetTop; } lines[lines.length - 1].push(s.textContent); });
    el.innerHTML = `<span class="sr-only">${words.join(' ')}</span>` + lines.map(l => `<span class="rl" aria-hidden="true"><span>${l.join(' ')}</span></span>`).join('');
  }

  /* ---------- intro hero ---------- */
  let introDone = false;
  function intro() {
    if (introDone) return; introDone = true;
    if (reduce || !hasGSAP) return;
    if (!isDesktop()) { gsap.from('.hero__title .line > span', { yPercent: 100, stagger: .06, duration: .8, ease: 'expo.out' }); gsap.from('.chip', { scale: .7, opacity: 0, stagger: .08, duration: .7, delay: .3, ease: 'back.out(1.8)' }); return; }
    const tl = gsap.timeline({ defaults: { ease: 'expo.out', duration: 1.3 } });
    tl.from('.hero__title .line > span', { yPercent: 115, stagger: .09 })
      .from('.hero__arch', { clipPath: 'inset(100% 0 0 0 round 240px 240px 32px 32px)', duration: 1.6 }, 0)
      .from('.hero__arch img', { scale: 1.35, duration: 1.9 }, 0)
      .from('.hero__role, .hero__lead, .hero__actions', { y: 26, opacity: 0, stagger: .08, duration: 1.1 }, .25)
      .from('.chip', { scale: .6, opacity: 0, stagger: .1, duration: .9, ease: 'back.out(1.8)' }, .7)
      .from('.hero__mono', { opacity: 0, x: 60, duration: 2 }, 0);
  }

  /* ---------- onde (canvas) ---------- */
  const waveState = { level: 0, mx: .5, energy: 0 };
  function Waves(canvas, layers, opts = {}) {
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, dpr = 1, visible = true, t = Math.random() * 100;
    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 1.75);
      const nw = canvas.clientWidth, nh = canvas.clientHeight;
      const W = Math.round(nw * dpr), H = Math.round(nh * dpr);
      w = nw; h = nh;
      if (canvas.width === W && canvas.height === H) return;
      canvas.width = W; canvas.height = H;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const v = visible; visible = true; draw(0); visible = v;
    };
    new ResizeObserver(resize).observe(canvas);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { rootMargin: '100px' }).observe(canvas);
    const draw = (dt = 0) => {
      if (!visible || !w) return;
      t += dt;
      ctx.clearRect(0, 0, w, h);
      const st = opts.state();
      layers.forEach((L, i) => {
        const base = st.y(L.off) * h;
        const amp = (L.amp + st.energy * 18) * (opts.ampScale ? opts.ampScale(w) : 1);
        ctx.beginPath();
        ctx.moveTo(0, h + 2);
        const step = Math.max(6, w / 90);
        for (let x = 0; x <= w + step; x += step) {
          const k = x / w;
          const y = base
            + Math.sin(k * L.f1 * Math.PI * 2 + t * L.s1 + st.mx * 2.2 + i) * amp
            + Math.sin(k * L.f2 * Math.PI * 2 - t * L.s2 + i * 1.7) * amp * .45;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(w, h + 2); ctx.closePath();
        if (L.grad) { const g = ctx.createLinearGradient(0, 0, w, 0); L.grad.forEach(([o, c]) => g.addColorStop(o, c)); ctx.fillStyle = g; }
        else ctx.fillStyle = L.color;
        ctx.globalAlpha = L.alpha ?? 1;
        ctx.fill();
        ctx.globalAlpha = 1;
      });
    };
    resize();
    return { draw, resize };
  }

  const heroCanvas = $('.waves');
  const heroWaves = Waves(heroCanvas, [
    { off: -.055, amp: 16, f1: .8, f2: 2.1, s1: .35, s2: .22, grad: [[0, '#2d5481'], [1, '#99b1c9']] },
    { off: -.022, amp: 14, f1: 1.1, f2: 2.6, s1: .45, s2: .3, color: '#1d4a78', alpha: .9 },
    { off: 0, amp: 12, f1: .9, f2: 1.7, s1: .3, s2: .4, color: '#13233f' }
  ], {
    state: () => ({ y: off => lerp(innerWidth > 900 ? .9 : .94, -.12, waveState.level) + off * (1 - waveState.level * .6), mx: waveState.mx, energy: waveState.energy }),
    ampScale: w => clamp(w / 1200, .55, 1.1)
  });
  if (reduce) heroWaves.draw(0);
  else gsap.ticker.add((time, dt) => { waveState.energy = lerp(waveState.energy, 0, .04); heroWaves.draw(dt / 1000); });

  /* ---------- parallax hero col mouse ---------- */
  if (fine && !reduce) {
    const chips = $$('.chip').map(el => ({ el, d: +el.dataset.depth, x: gsap.quickTo(el, 'x', { duration: 1.2, ease: 'power3' }), y: gsap.quickTo(el, 'y', { duration: 1.2, ease: 'power3' }) }));
    const pr = { x: gsap.quickTo('.hero__arch', 'rotationY', { duration: 1.4, ease: 'power3' }), y: gsap.quickTo('.hero__arch', 'rotationX', { duration: 1.4, ease: 'power3' }) };
    const mono = { x: gsap.quickTo('.hero__mono', 'x', { duration: 2, ease: 'power3' }), y: gsap.quickTo('.hero__mono', 'y', { duration: 2, ease: 'power3' }) };
    gsap.set('.hero__portrait', { perspective: 900 });
    $('.hero').addEventListener('pointermove', e => {
      const nx = e.clientX / innerWidth - .5, ny = e.clientY / innerHeight - .5;
      waveState.mx = lerp(waveState.mx, nx + .5, .08);
      waveState.energy = Math.min(1, waveState.energy + Math.abs(e.movementX || 0) / 900);
      chips.forEach(c => { c.x(nx * 26 * c.d); c.y(ny * 22 * c.d); });
      pr.x(nx * 6); pr.y(-ny * 5);
      mono.x(nx * -40); mono.y(ny * -30);
    });
  }

  /* ---------- scroll: la marea sale ---------- */
  const mm = gsap.matchMedia();
  if (!reduce) {
    mm.add('(min-width: 901px)', () => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=70%', pin: true, scrub: .6, anticipatePin: 1,
        onUpdate: s => nav.classList.toggle('is-dark-hero', s.progress > .62) , onLeave: () => nav.classList.add('is-dark-hero'), onEnterBack: () => {} } });
      tl.to(waveState, { level: 1, ease: 'power1.in', duration: 1 }, 0)
        .fromTo('.hero__veil', { opacity: 0 }, { opacity: 1, ease: 'none', duration: .14 }, .86)
        .to('.hero__text', { y: -120, opacity: 0, ease: 'power1.in', duration: .65 }, .1)
        .to('.hero__portrait', { y: -70, scale: .94, ease: 'none', duration: .9 }, 0)
        .to('.hero__arch img', { yPercent: -6, ease: 'none', duration: 1 }, 0)
        .to('.hero__mono', { yPercent: -18, opacity: .3, ease: 'none', duration: 1 }, 0)
        .to('.hero__scroll', { opacity: 0, duration: .15 }, 0)
        .to('.chip--a', { y: -190, ease: 'none', duration: 1 }, 0)
        .to('.chip--b', { y: -90, ease: 'none', duration: 1 }, 0)
        .to('.chip--c', { y: -260, ease: 'none', duration: 1 }, 0)
        .to('.hero__arch', { borderRadius: '60px 60px 32px 32px', ease: 'none', duration: 1 }, 0)
        .to('.hero__role', { y: -60, ease: 'none', duration: .6 }, 0);
      return () => { waveState.level = 0; };
    });
    mm.add('(max-width: 900px)', () => {
      gsap.to(waveState, { level: .05, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('.hero__arch img', { yPercent: -8, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      return () => { waveState.level = 0; };
    });
  }

  /* ---------- immersione: parole che si accendono ---------- */
  const q = $('[data-words]');
  if (q) {
    const text = q.textContent.trim();
    q.innerHTML = `<span class="sr-only">${text}</span><span aria-hidden="true">` + text.split(/\s+/).map(w => `<span class="w">${w}</span>`).join(' ') + '</span>';
    if (!reduce) {
      const ws = $$('.w', q);
      gsap.to(ws, { opacity: 1, stagger: .5, ease: 'none', scrollTrigger: { trigger: '.dive__quote', start: 'top bottom', end: 'bottom 55%', scrub: .5 } });
      gsap.fromTo('.dive__bg', { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.dive', start: 'top bottom', end: 'bottom top', scrub: true } });
      gsap.fromTo('.dive__shore', { yPercent: 30 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.dive__shore', start: 'top bottom', end: 'bottom bottom', scrub: true } });
    }
  }

  /* bollicine */
  const bc = $('.bubbles');
  if (bc && !reduce) {
    const ctx = bc.getContext('2d');
    let w, h, on = false;
    const B = Array.from({ length: 46 }, () => ({ x: Math.random(), y: Math.random(), r: .6 + Math.random() * 2.6, v: .02 + Math.random() * .05, p: Math.random() * 6 }));
    const rs = () => { const d = Math.min(devicePixelRatio || 1, 1.5); w = bc.clientWidth; h = bc.clientHeight; bc.width = w * d; bc.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
    rs(); new ResizeObserver(rs).observe(bc);
    new IntersectionObserver(([e]) => { on = e.isIntersecting; }).observe(bc);
    gsap.ticker.add((t, dt) => {
      window.__bubbleBoost = (window.__bubbleBoost || 0) * .94;
      if (!on) return;
      ctx.clearRect(0, 0, w, h);
      B.forEach(b => {
        b.y -= b.v * (1 + (window.__bubbleBoost || 0)) * dt / 1000; if (b.y < -.05) { b.y = 1.05; b.x = Math.random(); }
        const x = (b.x + Math.sin(t * .8 + b.p) * .006) * w, y = b.y * h;
        ctx.beginPath(); ctx.arc(x, y, b.r, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(160,220,240,.45)'; ctx.lineWidth = 1; ctx.stroke();
      });
    });
  }

  /* ---------- titoli che emergono ---------- */
  const reveal = () => $$('.reveal-lines').forEach(el => {
    splitLines(el);
    if (reduce) return;
    gsap.from($$('.rl > span', el), { yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: .08, scrollTrigger: { trigger: el, start: 'top 86%' } });
  });
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { reveal(); ScrollTrigger.refresh(); });

  /* ---------- chi sono ---------- */
  if (!reduce) {
    gsap.fromTo('.about__mono', { yPercent: 18, rotate: -4 }, { yPercent: -18, rotate: 3, ease: 'none', scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'bottom top', scrub: true } });
  }
  const tl = $('.timeline');
  ScrollTrigger.create({
    trigger: tl, start: 'top 70%', end: 'bottom 55%', scrub: true,
    onUpdate: s => {
      tl.style.setProperty('--tl', (s.progress * 100).toFixed(1) + '%');
      const items = $$('li', tl);
      items.forEach((li, i) => li.classList.toggle('is-on', s.progress >= i / (items.length - 1) - .02));
    }
  });
  if (reduce) { tl.style.setProperty('--tl', '100%'); $$('li', tl).forEach(li => li.classList.add('is-on')); }

  /* ---------- aree: anteprima che segue il cursore ---------- */
  const prev = $('.areas__preview');
  if (fine && prev) {
    const pics = Object.fromEntries($$('picture', prev).map(p => [p.dataset.key, p]));
    let px = 0, py = 0, tx = 0, ty = 0, active = false, vel = 0;
    const list = $('.areas__list');
    list.addEventListener('pointerenter', () => { active = true; prev.classList.add('is-on'); });
    list.addEventListener('pointerleave', () => { active = false; prev.classList.remove('is-on'); });
    list.addEventListener('pointermove', e => { tx = e.clientX + 170; ty = e.clientY; });
    $$('li', list).forEach(li => li.addEventListener('pointerenter', () => {
      Object.values(pics).forEach(p => p.classList.toggle('is-on', p === pics[li.dataset.img]));
    }));
    gsap.ticker.add(() => {
      if (!active && !prev.classList.contains('is-on')) return;
      const pw = prev.offsetWidth, ph = prev.offsetHeight;
      const gx = (tx - 170) + 170 + pw / 2 > innerWidth - 16 ? tx - 340 : tx;
      const gy = clamp(ty, ph / 2 + 80, innerHeight - ph / 2 - 16);
      const nx = lerp(px, gx, .14), ny = lerp(py, gy, .14);
      vel = lerp(vel, (nx - px) * .35, .2);
      px = nx; py = ny;
      prev.style.transform = `translate3d(${px}px,${py}px,0) translate(-50%,-50%) rotate(${clamp(vel, -8, 8)}deg) scale(${prev.classList.contains('is-on') ? 1 : .85})`;
    });
  }
  if (!reduce) gsap.from('.areas__list li', { opacity: 0, y: 30, stagger: .05, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: '.areas__list', start: 'top 82%' } });

  /* ---------- approccio: foto in profondità ---------- */
  if (!reduce) {
    $$('.panel__media img').forEach(img => gsap.fromTo(img, { yPercent: -11 }, { yPercent: 11, ease: 'none', scrollTrigger: { trigger: img.closest('.panel__media'), start: 'top bottom', end: 'bottom top', scrub: true } }));
  }

  /* ---------- percorso ---------- */
  const draw = $('.journey__draw');
  if (draw) {
    const len = draw.getTotalLength();
    draw.style.strokeDasharray = len; draw.style.strokeDashoffset = reduce ? 0 : len;
    if (!reduce) gsap.to(draw, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.journey__body', start: 'top 65%', end: 'bottom 70%', scrub: .6 } });
    $$('.step').forEach(s => ScrollTrigger.create({ trigger: s, start: 'top 62%', onEnter: () => s.classList.add('is-on'), onLeaveBack: () => s.classList.remove('is-on') }));
    if (reduce) $$('.step').forEach(s => s.classList.add('is-on'));
  }

  /* ---------- calcolatore ---------- */
  const form = $('#calcForm');
  const PAL = [
    [1.2, 'Sedentaria: poco o nessun movimento'],
    [1.375, 'Leggera: 1–2 allenamenti a settimana'],
    [1.55, 'Moderata: 3–5 allenamenti a settimana'],
    [1.725, 'Alta: 6–7 allenamenti a settimana'],
    [1.9, 'Molto alta: doppi allenamenti o lavoro fisico']
  ];
  const fmt = n => Math.round(n).toLocaleString('it-IT');
  const out = { tdee: $('#tdee'), bmr: $('#bmr'), pal: $('#palV'), palText: $('#palText') };
  const shown = { v: 2600 };
  const gauge = { level: .5 };
  const gaugeMouse = { mx: .5 };
  const gaugeCanvas = $('.gauge__water');
  const gaugeWaves = Waves(gaugeCanvas, [
    { off: -.035, amp: 6, f1: 1.2, f2: 2.4, s1: .9, s2: .6, color: '#cfeaf6', alpha: .9 },
    { off: 0, amp: 5, f1: 1, f2: 2, s1: .7, s2: .8, grad: [[0, '#a8dcf2'], [1, '#86c3e8']] }
  ], { state: () => ({ y: off => lerp(.92, .12, gauge.level) + off, mx: gaugeMouse.mx, energy: 0 }) });
  if (reduce) gaugeWaves.draw(0); else gsap.ticker.add((t, dt) => gaugeWaves.draw(dt / 1000));

  function calc() {
    const d = new FormData(form);
    const age = +d.get('age'), wt = +d.get('weight'), ht = +d.get('height'), i = +d.get('pal');
    const range = form.pal;
    range.style.setProperty('--p', (i / 4 * 100) + '%');
    out.palText.textContent = PAL[i][1];
    out.pal.textContent = PAL[i][0].toLocaleString('it-IT');
    const valid = age >= 18 && age <= 90 && wt >= 35 && wt <= 250 && ht >= 130 && ht <= 220;
    if (!valid) { out.tdee.textContent = '—'; out.bmr.textContent = '—'; return; }
    const bmr = 10 * wt + 6.25 * ht - 5 * age + (d.get('sex') === 'm' ? 5 : -161);
    const tdee = bmr * PAL[i][0];
    out.bmr.textContent = fmt(bmr) + ' kcal';
    const lvl = clamp((tdee - 1200) / 3000, .08, .92);
    if (reduce) { out.tdee.textContent = fmt(tdee); gauge.level = lvl; gaugeWaves.draw(0); return; }
    gsap.to(shown, { v: tdee, duration: .9, ease: 'power3.out', onUpdate: () => { out.tdee.textContent = fmt(shown.v); } });
    gsap.to(gauge, { level: lvl, duration: 1.4, ease: 'elastic.out(1,.6)' });
  }
  form.addEventListener('input', calc);
  form.addEventListener('submit', e => e.preventDefault());
  calc();

  /* ---------- recensioni: binario scorrevole ---------- */
  const rail = $('.reviews__rail'), track = $('.reviews__track');
  if (rail && track) {
    track.innerHTML += track.innerHTML.replace(/<figure class="review"/g, '<figure class="review" aria-hidden="true"');
    let x = 0, paused = false, dragging = false, startX = 0, startPos = 0, half = track.scrollWidth / 2;
    new ResizeObserver(() => { half = track.scrollWidth / 2; }).observe(track);
    const set = () => { if (x <= -half) x += half; if (x > 0) x -= half; gsap.set(track, { x }); };
    rail.addEventListener('pointerenter', () => paused = true);
    rail.addEventListener('pointerleave', () => { paused = false; dragging = false; });
    rail.addEventListener('focusin', () => paused = true);
    rail.addEventListener('focusout', () => paused = false);
    rail.addEventListener('pointerdown', e => { dragging = true; startX = e.clientX; startPos = x; rail.setPointerCapture(e.pointerId); });
    rail.addEventListener('pointermove', e => { if (!dragging) return; x = startPos + (e.clientX - startX); set(); });
    rail.addEventListener('pointerup', () => { dragging = false; });
    rail.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { x -= 120; set(); } if (e.key === 'ArrowLeft') { x += 120; set(); } });
    let visible = false;
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(rail);
    if (!reduce) gsap.ticker.add((t, dt) => { if (!visible || paused || dragging) return; x -= dt * .03; set(); });
  }

  /* ---------- FAQ animate ---------- */
  $$('.faq details').forEach(d => {
    const s = $('summary', d), p = $('p', d);
    s.addEventListener('click', e => {
      if (reduce) return;
      e.preventDefault();
      if (d.open) {
        gsap.to(p, { height: 0, opacity: 0, paddingBottom: 0, duration: .45, ease: 'power3.inOut', onComplete: () => { d.open = false; gsap.set(p, { clearProps: 'all' }); } });
      } else {
        d.open = true;
        gsap.from(p, { height: 0, opacity: 0, paddingBottom: 0, duration: .55, ease: 'power3.out', clearProps: 'all' });
      }
    });
  });

  /* ---------- modulo contatti ---------- */
  const cf = $('#contactForm'), status = $('.form__status', cf);
  cf.addEventListener('submit', async e => {
    e.preventDefault();
    status.className = 'form__status'; status.textContent = '';
    if (cf.sito_web.value) return; // honeypot
    let ok = true;
    [['nome', v => v.trim().length > 1], ['email', v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)], ['motivo', v => !!v]].forEach(([n, test]) => {
      const f = cf[n], bad = !test(f.value);
      f.closest('.ff').classList.toggle('is-error', bad);
      f.setAttribute('aria-invalid', bad);
      if (bad) ok = false;
    });
    const priv = cf.privacy.checked;
    cf.privacy.closest('.check').classList.toggle('is-error', !priv);
    if (!priv) ok = false;
    if (!ok) { status.classList.add('is-error'); status.textContent = 'Controlla i campi evidenziati: nome, email valida, motivo e consenso privacy sono obbligatori.'; return; }

    const data = Object.fromEntries(new FormData(cf));
    const btn = $('button[type=submit]', cf);
    btn.disabled = true; btn.textContent = 'Invio in corso…';
    try {
      if (CONFIG.web3formsKey) {
        const r = await fetch('https://api.web3forms.com/submit', {
          method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ access_key: CONFIG.web3formsKey, subject: `Nuova richiesta dal sito: ${data.motivo}`, from_name: data.nome, name: data.nome, email: data.email, telefono: data.telefono, motivo: data.motivo, messaggio: data.messaggio })
        });
        if (!r.ok) throw new Error('send');
        status.textContent = 'Richiesta inviata. Ti ricontatto entro un giorno lavorativo.';
        cf.reset();
      } else {
        // Modalità di prova: prepara l'email nell'app di posta del visitatore
        const body = `Nome: ${data.nome}\nTelefono: ${data.telefono || '-'}\nEmail: ${data.email}\nMotivo: ${data.motivo}\n\n${data.messaggio || ''}`;
        location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent('Richiesta primo incontro: ' + data.motivo)}&body=${encodeURIComponent(body)}`;
        status.textContent = 'Si sta aprendo la tua app di posta con il messaggio pronto: premi Invia per completare.';
      }
    } catch {
      status.classList.add('is-error');
      status.textContent = 'Invio non riuscito. Riprova tra poco oppure chiama il 349 706 1923.';
    } finally {
      btn.disabled = false; btn.textContent = 'Invia la richiesta';
    }
  });
  $$('input,select', cf).forEach(f => f.addEventListener('input', () => f.closest('.ff,.check')?.classList.remove('is-error')));

  /* ---------- mappa su richiesta (OpenStreetMap + Leaflet, zoom con la rotellina) ---------- */
  const loadAsset = (tag, attrs) => new Promise((res, rej) => { const el = document.createElement(tag); Object.assign(el, attrs); el.onload = res; el.onerror = rej; document.head.appendChild(el); });
  $('.map__btn').addEventListener('click', async () => {
    const m = $('#map'), btn = $('.map__btn');
    btn.disabled = true; btn.textContent = 'Carico la mappa…';
    try {
      if (!window.L) {
        await loadAsset('link', { rel: 'stylesheet', href: 'assets/vendor/leaflet/leaflet.css' });
        await loadAsset('script', { src: 'assets/vendor/leaflet/leaflet.js' });
      }
      m.innerHTML = '<div class="map__canvas" data-lenis-prevent></div>';
      m.classList.add('is-live');
      const pos = CONFIG.studio;
      const map = L.map($('.map__canvas', m), { center: pos, zoom: 16, scrollWheelZoom: true, zoomControl: true, attributionControl: true });
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' }).addTo(map);
      const icon = L.divIcon({ className: 'mb-pin', html: '<span></span>', iconSize: [34, 34], iconAnchor: [17, 34], popupAnchor: [0, -30] });
      L.marker(pos, { icon, title: 'Studio Dr. Marco Baldan' }).addTo(map)
        .bindPopup('<strong>Dr. Marco Baldan</strong><br>Via Torino, 1B, 35142 Padova<br><a href="https://www.google.com/maps/dir/?api=1&destination=Via%20Torino%201B%2C%2035142%20Padova" target="_blank" rel="noopener">Indicazioni stradali</a>').openPopup();
      setTimeout(() => map.invalidateSize(), 200);
    } catch {
      btn.disabled = false; btn.textContent = 'Riprova a caricare la mappa';
    }
  });

  /* ---------- contatti: onda che sale ---------- */
  if (!reduce) gsap.from('.contact__head > *', { y: 40, opacity: 0, stagger: .1, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.contact', start: 'top 75%' } });


  /* ================= PARALLAX E MOVIMENTO AGGIUNTIVI ================= */
  if (!reduce) {

    // banda: la finestra si apre, l'immagine scorre più lenta, il testo più veloce
    const band = $('.band');
    if (band) {
      gsap.fromTo('.band__frame', { '--bi': isDesktop() ? '7%' : '4%', '--br': '28px' }, { '--bi': '0%', '--br': '0px', ease: 'none', scrollTrigger: { trigger: band, start: 'top 85%', end: 'center 45%', scrub: true } });
      gsap.fromTo('.band__frame img', { yPercent: -9, scale: 1.12 }, { yPercent: 9, scale: 1, ease: 'none', scrollTrigger: { trigger: band, start: 'top bottom', end: 'bottom top', scrub: true } });
      $$('.band__text span').forEach((s, i) => gsap.fromTo(s, { yPercent: 70 + i * 40, opacity: 0 }, { yPercent: -20 - i * 25, opacity: 1, ease: 'none', scrollTrigger: { trigger: band, start: 'top 75%', end: 'bottom 30%', scrub: true } }));
    }

    // entrate coordinate: prima il titolo, poi il resto della sezione
    const entr = '.section__sub, .about__text, .about__albo, .timeline li, .calc__form > *, .calc__details, .calc__note, .calc__result .btn, .faq details, .info li, .map, .form > *, .step > div';
    gsap.set(entr, { opacity: 0, y: 36 });
    let queue = [], qt = null;
    const flush = () => { gsap.to(queue, { opacity: 1, y: 0, duration: 1, ease: 'expo.out', stagger: .07, overwrite: true }); queue = []; qt = null; };
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); queue.push(e.target); if (!qt) qt = requestAnimationFrame(flush); } }), { rootMargin: '0px 0px -6% 0px' });
    $$(entr).forEach(el => io.observe(el));

    // goccia che percorre la linea del percorso
    const drop = $('.journey__drop'), path = $('.journey__draw'), svg = $('.journey__line');
    if (drop && path) {
      const L = path.getTotalLength();
      ScrollTrigger.create({
        trigger: '.journey__body', start: 'top 65%', end: 'bottom 70%', scrub: .6,
        onUpdate: s => {
          const pt = path.getPointAtLength(L * s.progress), r = svg.getBoundingClientRect(), b = $('.journey__body').getBoundingClientRect();
          drop.style.transform = `translate3d(${r.left - b.left + pt.x / 120 * r.width}px,${r.top - b.top + pt.y / 1000 * r.height}px,0)`;
        }
      });
    }

    // recensioni: il binario si inclina con la velocità dello scroll
    const tr = $('.reviews__track');
    if (tr && lenis) {
      const skew = gsap.quickTo(tr, 'skewX', { duration: .5, ease: 'power3' });
      lenis.on('scroll', e => skew(clamp(-e.velocity * .25, -6, 6)));
    }

    // bollicine più veloci quando si scorre
    if (lenis) lenis.on('scroll', e => { window.__bubbleBoost = Math.min(6, Math.abs(e.velocity) * .15); });
  }

  /* ================= PARALLAX LEGATI AL MOUSE ================= */
  if (fine && !reduce) {
    const P = { x: 0, y: 0, tx: 0, ty: 0 };
    addEventListener('pointermove', e => { P.tx = e.clientX / innerWidth - .5; P.ty = e.clientY / innerHeight - .5; }, { passive: true });
    // [selettore, profondità x, profondità y]: valori negativi = il livello va nel verso opposto (sembra più lontano)
    const layers = [
      ['.dive__quote', 22, 14], ['.dive__layer--a', -60, -18], ['.dive__layer--b', 90, 26], ['.dive__bg', -36, -24],
      ['.about__mono', -70, -46], ['.timeline', 16, 10], ['.about__intro', -8, -5],
      ['.band__frame picture', -34, -22], ['.band__text', 26, 16],
      ['.section__head .h2', 10, 6],
      ['.step__n', 24, 14], ['.journey__line', -10, 0],
      ['.map__art', -26, -18], ['.map__pin', 12, 8],
      ['.areas__list h3', 10, 0]
    ].flatMap(([sel, dx, dy]) => $$(sel).map(el => {
      const L = { el, dx, dy, on: false, x: gsap.quickTo(el, 'x', { duration: 1.1, ease: 'power3' }), y: gsap.quickTo(el, 'y', { duration: 1.1, ease: 'power3' }) };
      new IntersectionObserver(([e]) => { L.on = e.isIntersecting; }, { rootMargin: '80px' }).observe(el);
      return L;
    }));
    gsap.ticker.add(() => {
      P.x = lerp(P.x, P.tx, .08); P.y = lerp(P.y, P.ty, .08);
      for (const L of layers) if (L.on) { L.x(P.x * L.dx); L.y(P.y * L.dy); }
    });

    // foto dell'approccio: la scheda si inclina verso il mouse e la foto scivola al contrario, come se fosse più in profondità
    $$('.panel__media').forEach(m => {
      const img = $('img', m);
      gsap.set(m, { transformPerspective: 900 });
      const rx = gsap.quickTo(m, 'rotationX', { duration: .8, ease: 'power3' }), ry = gsap.quickTo(m, 'rotationY', { duration: .8, ease: 'power3' });
      const ix = gsap.quickTo(img, 'x', { duration: .9, ease: 'power3' }), iy = gsap.quickTo(img, 'y', { duration: .9, ease: 'power3' });
      m.addEventListener('pointermove', e => { const r = m.getBoundingClientRect(), nx = (e.clientX - r.left) / r.width - .5, ny = (e.clientY - r.top) / r.height - .5; ry(nx * 9); rx(-ny * 7); ix(-nx * 34); iy(-ny * 28); });
      m.addEventListener('pointerleave', () => { rx(0); ry(0); ix(0); iy(0); });
    });

    // cerchio del calcolatore: si inclina e l'acqua oscilla verso il mouse
    const g = $('.gauge');
    if (g) {
      gsap.set(g, { transformPerspective: 800 });
      const rx = gsap.quickTo(g, 'rotationX', { duration: .9, ease: 'power3' }), ry = gsap.quickTo(g, 'rotationY', { duration: .9, ease: 'power3' });
      $('.calc').addEventListener('pointermove', e => { const r = g.getBoundingClientRect(), nx = clamp((e.clientX - (r.left + r.width / 2)) / innerWidth, -.5, .5), ny = clamp((e.clientY - (r.top + r.height / 2)) / innerHeight, -.5, .5); ry(nx * 16); rx(-ny * 14); gaugeMouse.mx = nx + .5; });
      $('.calc').addEventListener('pointerleave', () => { rx(0); ry(0); gaugeMouse.mx = .5; });
    }

    // recensioni: ogni scheda si inclina sotto il mouse
    $$('.review').forEach(c => {
      gsap.set(c, { transformPerspective: 700 });
      const rx = gsap.quickTo(c, 'rotationX', { duration: .6, ease: 'power3' }), ry = gsap.quickTo(c, 'rotationY', { duration: .6, ease: 'power3' });
      c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - .5) * 10); rx(-((e.clientY - r.top) / r.height - .5) * 8); });
      c.addEventListener('pointerleave', () => { rx(0); ry(0); });
    });
  }

  addEventListener('load', () => ScrollTrigger.refresh());
})();
