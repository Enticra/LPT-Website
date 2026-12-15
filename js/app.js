{
const D = window.LPT;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE = matchMedia('(pointer: fine)').matches;
const HAS_G = !!window.gsap;
const G = HAS_G && !RM;
const ARROW = '<svg><use href="#i-arrow"/></svg>';
const PAGES = ['home','celebrations','services','our-work','meet-maddie','resource-nook','lets-talk'];
// Inquiries are emailed to the studio by the Node mailer (server/server.js) at this route.
const FORM_ENDPOINT = '/api/inquiry';
// Inside the Claude preview frame (or opened as a file) there is no mail server, so the form shows a preview state instead.
const PREVIEW = window.self !== window.top || location.protocol === 'file:';
const formStarted = Date.now();

if (HAS_G) { gsap.registerPlugin(ScrollTrigger); if (window.SplitText) gsap.registerPlugin(SplitText); }

// Torn paper edges are CSS masks, which also clip box-shadows. Wrap each torn section so a
// separate blurred strip with the same torn outline can sit underneath it as a drop shadow.
$$('.tear-b, .tear-b2, .tear-t').forEach(el => {
  const top = el.classList.contains('tear-t');
  const w = document.createElement('div');
  w.className = 'tear-wrap ' + (top ? 'tw-t' : 'tw-b');
  w.style.zIndex = getComputedStyle(el).zIndex;
  const sh = document.createElement('i');
  sh.className = 'tear-sh' + (top ? ' t' : el.classList.contains('tear-b2') ? ' b2' : '');
  sh.setAttribute('aria-hidden', 'true');
  el.before(w); w.append(sh, el);
});

/* ---------------- render ---------------- */
const img = (n, alt, w = 1400, h = 933, lazy = true) => `<img src="img/${n}.webp" alt="${esc(alt)}" width="${w}" height="${h}"${lazy ? ' loading="lazy"' : ''}>`;
const CHECK = '<svg class="ck" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.5" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M6 10.2l2.6 2.6L14 7.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const STICKERS = ['bow', 'seal-gold', 'pin-pearl', 'tulips', 'seal-heart', 'bouquet'];

$('.cards6').innerHTML = D.celebrations.map(c => `
  <a class="ccard" href="#celebrations" data-goto="plate-${c.id}"><div class="ph">${img(c.img, c.alt)}</div><h3>${esc(c.name)}</h3></a>`).join('');

const wcard = (w, full) => `
  <${full ? 'button type="button"' : `a href="#our-work"`} class="wcard${full ? ' wfull' : ''}" data-story="${w.id}" data-cat="${w.cat}">
    <div class="ph">${img(w.img, '')}${full ? `<span class="lbl">${esc(w.label)}</span>` : ''}</div>
    <h3>${esc(w.title)}</h3>
    ${full ? `<div class="wbody"><p>${esc(w.short)}</p><span class="rd">Inspect design story</span></div>` : ''}
    <span class="go" aria-hidden="true"><svg><use href="#i-chev"/></svg></span>
  </${full ? 'button' : 'a'}>`;
$('.work-cards').innerHTML = D.work.slice(0, 3).map(w => wcard(w, false)).join('');

const rcard = (a, page) => `
  <button type="button" class="rcard" data-article="${a.id}" data-cat="${esc(a.cat)}">
    <div class="ph">${img(page ? a.img : a.rail, '')}</div>
    ${page ? `<p class="cat"><span>${esc(a.cat)}</span><span>${a.mins} min read</span></p>` : ''}
    <h3>${esc(a.title)}</h3><p>${esc(a.short)}</p>
    <div class="meta">${page ? '<span class="open">Open article →</span>' : `<b aria-hidden="true">&rdquo;</b><span>${a.mins} Min</span>`}</div>
  </button>`;
$('[data-rail]').innerHTML = D.articles.map(a => rcard(a, false)).join('');

$('[data-plates]').innerHTML = D.celebrations.map((c, i) => `
  <article class="plate" id="plate-${c.id}">
    <div class="plate-pic">
      <img class="sticker pst" data-float src="img/${STICKERS[i % STICKERS.length]}.webp" alt="" width="110" height="110" loading="lazy">
      <span class="num">${String(i + 1).padStart(2, '0')}</span>
      <div class="ph" data-clip>${img(c.img, c.alt)}</div>
    </div>
    <div>
      <h2 data-split>${esc(c.name)}</h2>
      <p data-reveal>${esc(c.body)}</p>
      <ul class="ticks" data-reveal>${c.ticks.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
      <a class="btn btn-story" href="#lets-talk" data-prefill="${c.id}" data-reveal>Inquire about ${esc(c.name)} ${ARROW}</a>
    </div>
  </article>`).join('');

$('[data-approach]').innerHTML = D.approach.map(([n, h, p]) => `<div class="acard"><span class="anum">${n}</span><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join('');

$('[data-svcs]').innerHTML = D.services.map(s => `
  <article class="svc" id="svc-${s.id}">
    <div class="svc-pic"><img class="sticker" data-float src="img/${s.sticker}.webp" alt="" width="120" height="120" loading="lazy"><div class="ph" data-clip>${img(s.img, '')}</div></div>
    <div>
      <p class="tag" data-reveal>${s.n} · ${esc(s.name)}</p>
      <h2 data-split>${esc(s.h)}</h2>
      <p data-reveal>${esc(s.body)}</p>
      <ul class="incl" data-batch>${s.incl.map(t => `<li>${CHECK}<span>${esc(t)}</span></li>`).join('')}</ul>
      ${s.note ? `<p class="svc-note" data-reveal><b>Note:</b> ${esc(s.note)}</p>` : ''}
      <a class="btn btn-green magnetic" href="#lets-talk" data-service="${esc(s.name)}" data-reveal>${esc(s.cta)} ${ARROW}</a>
    </div>
  </article>`).join('');

$('[data-track]').innerHTML = D.process.map(p => `
  <div class="step"><div class="n">${p.n}</div><h3>${esc(p.h)}</h3><p>${esc(p.p)}</p></div>`).join('');

$('[data-faq]').innerHTML = D.faq.map(([q, a], i) => `<details${i ? '' : ' open'}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('');

$('[data-chips]').innerHTML = D.workCats.map(([k, l], i) => `<button type="button" class="chip" data-wf="${k}" aria-pressed="${i === 0}">${esc(l)}</button>`).join('');
$('[data-gallery]').innerHTML = D.work.map(w => wcard(w, true)).join('');

$('[data-philosophy]').innerHTML = D.philosophy.map(([h, p, s]) => `<div class="pcard"><img src="img/${s}.webp" alt="" width="70" height="70" loading="lazy"><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join('');
$('[data-fieldnotes]').innerHTML = D.fieldNotes.map(([k, q]) => `<figure class="qcard"><small>${esc(k)}</small><blockquote>“${esc(q)}”</blockquote></figure>`).join('');

const fa = D.articles[0];
$('[data-featured]').innerHTML = `
  <div class="feat-pic" data-clip>${img(fa.img, '')}</div>
  <div class="feat-copy">
    <p class="tag tag-dark">Featured guide • ${esc(fa.cat)}</p>
    <h2 data-split>${esc(fa.title)}</h2>
    <p data-reveal>${esc(fa.short)}</p>
    <div class="feat-foot" data-reveal><span>${fa.mins} min read</span><button type="button" class="btn btn-pink magnetic" data-article="${fa.id}">Read the full guide ${ARROW}</button></div>
  </div>`;
$('[data-nchips]').innerHTML = D.nookCats.map((c, i) => `<button type="button" class="chip" data-nf="${esc(c)}" aria-pressed="${i === 0}">${esc(c)}</button>`).join('');
$('[data-articles]').innerHTML = D.articles.map(a => rcard(a, true)).join('') + '<p class="empty" hidden data-empty>No guides in this topic yet. <a href="#lets-talk">Ask us directly</a>.</p>';

$('#f-type').insertAdjacentHTML('beforeend', D.celebrations.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('') + '<option value="other">Something else entirely</option>');

/* ---------------- smooth scroll ---------------- */
let lenis = null;
if (G && window.Lenis) {
  lenis = new Lenis({ lerp: 0.1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
const scrollTo = (target, immediate) => {
  const el = typeof target === 'string' ? $(target) : target;
  if (lenis) { if (immediate && !el) window.scrollTo(0, 0); lenis.scrollTo(el ?? 0, { offset: el ? -100 : 0, immediate: !!immediate, force: true, duration: 1.2 }); }
  else if (el) el.scrollIntoView({ behavior: RM || immediate ? 'auto' : 'smooth' });
  else window.scrollTo(0, 0);
};

const hdr = $('.hdr');
addEventListener('scroll', () => hdr.classList.toggle('scrolled', scrollY > 10), { passive: true });

/* ---------------- shared motion helpers ---------------- */
function splitReveal(scope, immediate) {
  if (!G || !window.SplitText) return;
  $$('[data-split]', scope).forEach(el => {
    if (el.closest('[hidden]')) return;
    SplitText.create(el, {
      type: 'lines', mask: 'lines', autoSplit: true, linesClass: 'split-line',
      onSplit(self) {
        return gsap.from(self.lines, {
          yPercent: 115, duration: 1, ease: 'expo.out', stagger: 0.09,
          scrollTrigger: immediate ? undefined : { trigger: el, start: 'top 88%', once: true }
        });
      }
    });
  });
}
function reveals(scope) {
  if (!G) return;
  const rev = $$('[data-reveal]', scope);
  if (rev.length) {
    gsap.set(rev, { autoAlpha: 0, y: 26 });
    ScrollTrigger.batch(rev, { start: 'top 92%', once: true,
      onEnter: b => gsap.to(b, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08, overwrite: true }) });
  }
  $$('[data-batch]', scope).forEach(group => {
    const kids = [...group.children].filter(k => !k.hidden);
    if (!kids.length) return;
    gsap.set(kids, { autoAlpha: 0, y: 40 });
    ScrollTrigger.batch(kids, { start: 'top 90%', once: true,
      onEnter: b => gsap.to(b, { autoAlpha: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.12, overwrite: true }) });
  });
  $$('[data-clip]', scope).forEach(el => {
    gsap.fromTo(el, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'expo.inOut', clearProps: 'clipPath',
      scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
    const im = el.querySelector('img');
    if (im) gsap.from(im, { scale: 1.25, duration: 1.8, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
  });
  $$('[data-float]', scope).forEach((el, i) => {
    gsap.to(el, { y: -14, rotation: i % 2 ? 6 : -6, duration: 2.4 + (i % 3) * 0.5, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  });
  $$('[data-sway]', scope).forEach((el, i) => {
    gsap.to(el, { rotation: i ? 26 : -8, transformOrigin: '50% 100%', duration: 3.2, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  });
  $$('[data-speed]', scope).forEach(el => {
    const s = parseFloat(el.dataset.speed);
    gsap.fromTo(el, { y: () => -s * 500 }, { y: () => s * 500, ease: 'none',
      scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: 1, invalidateOnRefresh: true } });
  });
  $$('[data-pop]', scope).forEach(el => {
    gsap.from(el, { scale: 1.6, rotation: -40, autoAlpha: 0, duration: 0.7, ease: 'back.out(2.2)',
      scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
  });
}

/* ---------------- per-page motion ---------------- */
let heroTimer = null, mms = [];
const mm = () => { const m = gsap.matchMedia(); mms.push(m); return m; };
function heroSlider(page) {
  const slides = $$('.slide', page), dotsWrap = $('.dots', page);
  if (!slides.length) return;
  let cur = 0;
  slides.forEach((s, i) => s.classList.toggle('on', i === 0));
  dotsWrap.innerHTML = slides.map((_, i) => `<button type="button" aria-label="Show photo ${i + 1}" aria-current="${i === 0}"></button>`).join('');
  const dots = $$('button', dotsWrap);
  const go = n => {
    if (n === cur) return;
    const a = slides[cur], b = slides[n];
    dots[cur].setAttribute('aria-current', 'false'); dots[n].setAttribute('aria-current', 'true');
    b.classList.add('on');
    if (G) {
      gsap.set(b, { zIndex: 2 }); gsap.set(a, { zIndex: 1 });
      gsap.fromTo(b, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.1, ease: 'power2.inOut', onComplete: () => { a.classList.remove('on'); gsap.set(a, { autoAlpha: 0 }); } });
      gsap.fromTo(b.querySelector('img'), { scale: 1.12 }, { scale: 1, duration: 6, ease: 'power1.out' });
    } else { a.classList.remove('on'); }
    cur = n;
  };
  dots.forEach((d, i) => d.addEventListener('click', () => { go(i); restart(); }));
  const restart = () => { clearInterval(heroTimer); if (!RM) heroTimer = setInterval(() => go((cur + 1) % slides.length), 5500); };
  if (G) { gsap.set(slides, { autoAlpha: 0 }); gsap.set(slides[0], { autoAlpha: 1 }); }
  restart();
}

function homeMotion(page, first) {
  heroSlider(page);
  if (!G) return;
  const ring = $('.badge .ring', page);
  const spin = gsap.to(ring, { rotation: 360, repeat: -1, ease: 'none', duration: 16, transformOrigin: '50% 50%' });
  const badge = $('.badge', page);
  badge.addEventListener('mouseenter', () => gsap.to(spin, { timeScale: 4, duration: 0.4 }));
  badge.addEventListener('mouseleave', () => gsap.to(spin, { timeScale: 1, duration: 0.8 }));

  // hero intro
  const h1 = $('.hero h1', page);
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' }, delay: first ? 1.35 : 0.35 });
  if (window.SplitText) {
    const sp = SplitText.create(h1, { type: 'lines', mask: 'lines', linesClass: 'split-line' });
    tl.from(sp.lines, { yPercent: 115, duration: 1.2, stagger: 0.1 }, 0);
  }
  tl.from($$('[data-hero-fade]', page), { y: 24, autoAlpha: 0, duration: 0.9, stagger: 0.1 }, 0.45)
    .fromTo('[data-hero-media]', { clipPath: 'inset(0% 0% 0% 100% round 44px 0px 0px 0px)' }, { clipPath: 'inset(0% 0% 0% 0% round 44px 0px 0px 0px)', duration: 1.4, ease: 'expo.inOut', clearProps: 'clipPath' }, 0.1)
    .from('[data-hero-media] .slide.on img', { scale: 1.3, duration: 2, ease: 'expo.out' }, 0.3)
    .from(badge, { scale: 0, rotation: -120, duration: 1, ease: 'back.out(1.8)' }, 0.9);

  // signature: polaroids drop onto the board as you scroll
  const pols = $$('[data-polaroid]', page);
  mm().add('(min-width: 901px)', () => {
    gsap.timeline({ scrollTrigger: { trigger: '.collage', start: 'top 70%', end: 'center 45%', scrub: 1 } })
      .from(pols, { y: 220, rotation: i => [10, -12, 8][i], autoAlpha: 0, scale: 0.85, stagger: 0.25, ease: 'power2.out' });
  });
  mm().add('(max-width: 900px)', () => {
    pols.forEach((p, i) => gsap.from(p, { y: 60, rotation: i % 2 ? -6 : 6, autoAlpha: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: p, start: 'top 88%', once: true } }));
  });

  // pointer tilt on portfolio cards
  if (FINE) $$('.wcard', page).forEach(c => {
    const rx = gsap.quickTo(c, 'rotationX', { duration: 0.5, ease: 'power3' });
    const ry = gsap.quickTo(c, 'rotationY', { duration: 0.5, ease: 'power3' });
    gsap.set(c, { transformPerspective: 800 });
    c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - 0.5) * 12); rx(-((e.clientY - r.top) / r.height - 0.5) * 12); });
    c.addEventListener('pointerleave', () => { rx(0); ry(0); });
  });

  // sticker pop when stripes arrive
  gsap.from('.celebrate .rings', { scale: 0, rotation: -60, duration: 1, ease: 'back.out(2)', scrollTrigger: { trigger: '.celebrate', start: 'top 70%', once: true } });
}

function servicesMotion(page) {
  if (!G) return;
  mm().add('(min-width: 1024px)', () => {
    const track = $('[data-track]', page);
    const dist = () => Math.max(0, track.scrollWidth - track.parentElement.clientWidth + 40);
    gsap.to(track, { x: () => -dist(), ease: 'none',
      scrollTrigger: { trigger: '[data-pin-process]', start: 'top top', end: () => '+=' + (dist() + 200), pin: true, scrub: 1, invalidateOnRefresh: true } });
  });
}

/* ---------------- router ---------------- */
let ctx = null, current = null, pendingScroll = null, firstLoad = true;
const curtain = $('.curtain');

function mountPage(name) {
  if (ctx) { ctx.revert(); ctx = null; }
  mms.forEach(m => m.revert()); mms = [];
  clearInterval(heroTimer);
  $$('.page').forEach(p => p.classList.toggle('is-active', p.dataset.page === name));
  const page = $(`.page[data-page="${name}"]`);
  document.title = page.dataset.title;
  $$('.nav a, .drawer a').forEach(a => { if (a.getAttribute('href') === '#' + name) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  scrollTo(null, true);
  const cta = $('[data-cta]');
  cta.hidden = page.hasAttribute('data-no-cta');
  $('[data-cta-title]').textContent = page.dataset.ctaH || 'So, what are we celebrating?';
  $('[data-cta-text]').textContent = page.dataset.ctaP || 'Tell us the grand plan, the little idea or the dream you\u2019ve been keeping tucked away.';
  const run = () => {
    reveals(page);
    if (G) $$('[data-hero-clip]', page).forEach(el => {
      gsap.fromTo(el, { clipPath: 'inset(0% 0% 0% 100% round 44px 0px 0px 0px)' }, { clipPath: 'inset(0% 0% 0% 0% round 44px 0px 0px 0px)', duration: 1.4, ease: 'expo.inOut', delay: firstLoad ? 1.3 : 0.3, clearProps: 'clipPath' });
      gsap.fromTo(el.querySelector('img'), { scale: 1.25 }, { scale: 1, duration: 2, ease: 'expo.out', delay: firstLoad ? 1.4 : 0.4 });
    });
    splitReveal(page, false);
    if (name === 'home') homeMotion(page, firstLoad);
    if (name === 'services') servicesMotion(page);
  };
  if (HAS_G) ctx = gsap.context(run, page); else run();
  if (HAS_G) { ScrollTrigger.refresh(); }
  if (pendingScroll) { const t = pendingScroll; pendingScroll = null; setTimeout(() => scrollTo('#' + t), G ? 500 : 50); }
  current = name;
}

function route() {
  let name = location.hash.slice(1);
  if (!PAGES.includes(name)) name = 'home';
  closeMenu();
  if (name === current) { if (pendingScroll) { const t = pendingScroll; pendingScroll = null; scrollTo('#' + t); } else scrollTo(null); return; }
  if (!G || firstLoad) { mountPage(name); return; }
  lenis?.stop();
  gsap.timeline()
    .set(curtain, { y: 0, yPercent: 100, autoAlpha: 1 })
    .to(curtain, { yPercent: 0, duration: 0.5, ease: 'power3.in' })
    .from(curtain.querySelector('img'), { scale: 0.6, rotation: -20, autoAlpha: 0, duration: 0.4, ease: 'back.out(2)' }, '-=0.15')
    .add(() => { mountPage(name); lenis?.start(); })
    .to(curtain, { yPercent: -100, duration: 0.6, ease: 'power3.out' }, '+=0.1')
    .set(curtain, { autoAlpha: 0 });
  $('#main').focus({ preventScroll: true });
}
addEventListener('hashchange', route);

/* ---------------- clicks ---------------- */
document.addEventListener('click', e => {
  const a = e.target.closest('a, button');
  if (!a) return;
  if (a.matches('[data-skip]')) { e.preventDefault(); $('#main').focus(); scrollTo('#main'); return; }
  if (a.dataset.scrollto) { e.preventDefault(); scrollTo(a.dataset.scrollto); return; }
  if (a.dataset.goto) pendingScroll = a.dataset.goto;
  if (a.dataset.gotoPlate) pendingScroll = 'plate-' + a.dataset.gotoPlate;
  if (a.dataset.svc) pendingScroll = 'svc-' + a.dataset.svc;
  if (a.dataset.prefill) prefill({ type: a.dataset.prefill });
  if (a.dataset.service) prefill({ service: a.dataset.service });
  if (a.dataset.story) { e.preventDefault(); openStory(a.dataset.story); return; }
  if (a.dataset.article) { openArticle(a.dataset.article); return; }
  if (a.matches('[data-checklist]')) { openChecklist(); return; }
  if (a.dataset.open) { openDialog(D.dialogs[a.dataset.open].title, D.dialogs[a.dataset.open].html); return; }
  const href = a.getAttribute('href');
  if (href && href.startsWith('#') && href.slice(1) === location.hash.slice(1)) { e.preventDefault(); route(); }
});

/* ---------------- mobile menu ---------------- */
const burger = $('.burger');
function closeMenu() { document.body.classList.remove('menu-open'); burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Open menu'); lenis?.start(); }
burger.addEventListener('click', () => {
  const open = !document.body.classList.contains('menu-open');
  document.body.classList.toggle('menu-open', open);
  burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  if (open) { lenis?.stop(); if (G) gsap.from('.drawer a', { y: 30, autoAlpha: 0, stagger: 0.05, duration: 0.5, ease: 'power3.out' }); }
  else lenis?.start();
});
addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { closeMenu(); burger.focus(); } });

/* ---------------- dialog ---------------- */
const dlg = $('#dlg'), dlgBody = $('[data-dlg-body]');
function openDialog(title, html) {
  dlgBody.innerHTML = `<h2 id="dlg-title">${esc(title)}</h2>${html}`;
  dlg.showModal(); lenis?.stop();
  if (G) gsap.fromTo(dlg, { y: 40, autoAlpha: 0, scale: 0.97 }, { y: 0, autoAlpha: 1, scale: 1, duration: 0.5, ease: 'expo.out' });
}
dlg.addEventListener('close', () => lenis?.start());
dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-close]')) dlg.close(); });
function openStory(id) {
  const w = D.work.find(x => x.id === id); if (!w) return;
  openDialog(w.title, `<p class="cat">${esc(w.label)} • Celebration story</p><div class="ph">${img(w.img, '', 1400, 933, false)}</div>
    <p>${esc(w.story)}</p>
    <div class="insp"><h3>Design Inspiration</h3><p>${esc(w.insp)}</p></div>
    <h3>Thoughtful Details</h3><ul class="ticks">${w.details.map(d => `<li>${esc(d)}</li>`).join('')}</ul>
    <div class="dlg-foot"><button type="button" class="btn btn-line" data-close>\u2190 Back to portfolio</button><a class="btn btn-pink" href="#lets-talk" data-prefill="${w.cat === 'social' ? 'showers' : w.cat === 'milestones' ? 'birthdays' : w.cat}">Dream up something similar ${ARROW}</a></div>`);
}
function openArticle(id) {
  const a = D.articles.find(x => x.id === id); if (!a) return;
  openDialog(a.title, `<p class="cat">Resource Nook • ${esc(a.cat)}</p><p class="loc">${esc(a.kicker)} • ${a.mins} min read</p><p class="deck">${esc(a.short)}</p>
    <div class="ph">${img(a.img, '', 1400, 933, false)}</div>
    ${a.sections.map(([h, p]) => `<h3>${esc(h)}</h3><p>${esc(p)}</p>`).join('')}
    <div class="dlg-foot"><button type="button" class="btn btn-line" data-close>\u2190 Back to Resource Nook</button><a class="btn btn-pink" href="#lets-talk">Ask Maddie a planning question ${ARROW}</a></div>`);
}
function openChecklist() {
  let done = {}; try { done = JSON.parse(localStorage.getItem('lpt-checklist-v1') || '{}'); } catch { }
  openDialog('Celebration Kickoff Checklist', `<p class="cat">LPT keepsake guide</p><p>Tick off your early steps right here, or copy the checklist into your planning notebook.</p>
    ${D.checklist.map(([h, items], ci) => `<h3>${esc(h)}</h3><div class="cl">${items.map((t, i) => `<label class="cl-item"><input type="checkbox" data-ck="${ci}-${i}"${done[ci + '-' + i] ? ' checked' : ''}><span>${esc(t)}</span></label>`).join('')}</div>`).join('')}
    <div class="dlg-foot"><button type="button" class="btn btn-pink" data-copy-cl>Copy checklist</button><button type="button" class="btn btn-line" data-print>Print page</button><span class="saved" data-cl-msg aria-live="polite"></span></div>`);
}
dlgBody.addEventListener('change', e => {
  const c = e.target.closest('[data-ck]'); if (!c) return;
  const m = {}; $$('[data-ck]', dlgBody).forEach(x => { if (x.checked) m[x.dataset.ck] = 1; });
  try { localStorage.setItem('lpt-checklist-v1', JSON.stringify(m)); } catch { }
});
dlgBody.addEventListener('click', async e => {
  if (e.target.closest('[data-copy-cl]')) {
    const txt = 'LPT · Celebration Kickoff Checklist\n\n' + D.checklist.map(([h, items], ci) => h + '\n' + items.map((t, i) => `[${$(`[data-ck="${ci}-${i}"]`, dlgBody)?.checked ? 'x' : ' '}] ${t}`).join('\n')).join('\n\n');
    const msg = $('[data-cl-msg]', dlgBody);
    try { await navigator.clipboard.writeText(txt); msg.textContent = 'Copied to your clipboard.'; } catch { msg.textContent = 'Copy was blocked here; select the list instead.'; }
  }
  if (e.target.closest('[data-print]')) { try { window.print(); } catch { } }
});
dlgBody.addEventListener('click', e => { if (e.target.closest('a[href^="#"]')) dlg.close(); });

/* ---------------- resource rail ---------------- */
const rail = $('[data-rail]'), prog = $('.prog i');
const railUpdate = () => {
  const max = rail.scrollWidth - rail.clientWidth, vis = rail.clientWidth / rail.scrollWidth;
  prog.style.width = Math.max(12, vis * 100) + '%';
  prog.style.left = (max > 0 ? rail.scrollLeft / max : 0) * (100 - Math.max(12, vis * 100)) + '%';
};
rail.addEventListener('scroll', railUpdate, { passive: true }); addEventListener('resize', railUpdate); railUpdate();
const step = dir => { const c = rail.querySelector('.rcard'); rail.scrollBy({ left: dir * (c.offsetWidth + 20), behavior: RM ? 'auto' : 'smooth' }); };
$('[data-rail-prev]').addEventListener('click', () => step(-1));
$('[data-rail-next]').addEventListener('click', () => step(1));
rail.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); step(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); } });

/* ---------------- filters ---------------- */
function animateIn(els) { if (G) gsap.fromTo(els, { autoAlpha: 0, y: 24, scale: 0.97 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.5, stagger: 0.05, ease: 'power3.out', overwrite: true }); }
$('[data-chips]').addEventListener('click', e => {
  const b = e.target.closest('[data-wf]'); if (!b) return;
  $$('[data-wf]').forEach(x => x.setAttribute('aria-pressed', x === b));
  const vis = [];
  $$('[data-gallery] .wcard').forEach(c => { const show = b.dataset.wf === 'all' || c.dataset.cat === b.dataset.wf; c.hidden = !show; if (show) vis.push(c); });
  animateIn(vis); if (HAS_G) ScrollTrigger.refresh();
});
let nCat = 'All';
const nFilter = () => {
  const vis = [];
  $$('[data-articles] .rcard').forEach(c => {
    const show = nCat === 'All' || c.dataset.cat === nCat;
    c.hidden = !show; if (show) vis.push(c);
  });
  $('[data-empty]').hidden = vis.length > 0;
  animateIn(vis); if (HAS_G) ScrollTrigger.refresh();
};
$('[data-nchips]').addEventListener('click', e => { const b = e.target.closest('[data-nf]'); if (!b) return; nCat = b.dataset.nf; $$('[data-nf]').forEach(x => x.setAttribute('aria-pressed', x === b)); nFilter(); });

/* ---------------- inquiry form ---------------- */
const form = $('[data-form]'), saved = $('[data-saved]');
const DKEY = 'lpt-inquiry-draft-v1';
const t = new Date(); $('#f-date').min = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
const rules = {
  name: v => v.trim().length >= 2 || 'Please share your name so we know who to greet.',
  email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || (v.trim() ? 'That email looks incomplete. Could you check it?' : 'We need an email address to reply to you.'),
  phone: v => !v.trim() || /^[+()\-.\s\d]{7,20}$/.test(v.trim()) || 'Please use digits, spaces or dashes only.',
  type: v => !!v || 'Choose the occasion closest to yours, or “Something else”.',
  message: v => v.trim().length >= 10 || 'A sentence or two about your celebration helps us prepare.'
};
function check(field) {
  const rule = rules[field.name]; if (!rule) return true;
  const res = rule(field.value), wrap = field.closest('.f'), msg = wrap.querySelector('.msg');
  const ok = res === true;
  wrap.classList.toggle('err', !ok); field.setAttribute('aria-invalid', !ok);
  if (msg) { msg.textContent = ok ? '' : res; if (!msg.id) msg.id = field.id + '-msg'; field.setAttribute('aria-describedby', msg.id); }
  return ok;
}
form.addEventListener('focusout', e => { if (e.target.name in rules) check(e.target); });
form.addEventListener('input', e => { if (e.target.closest('.f.err')) check(e.target); saveDraft(); });
form.addEventListener('change', saveDraft);

let saveT;
function readForm() {
  const fd = new FormData(form), o = {};
  for (const [k, v] of fd) { if (k === 'company') continue; if (k === 'services') (o.services ??= []).push(v); else o[k] = v; }
  return o;
}
function saveDraft() {
  clearTimeout(saveT);
  saveT = setTimeout(() => { try { localStorage.setItem(DKEY, JSON.stringify(readForm())); saved.textContent = 'Draft saved in this browser.'; } catch { } }, 500);
}
function loadDraft() {
  let d; try { d = JSON.parse(localStorage.getItem(DKEY) || 'null'); } catch { d = null; }
  if (!d) return;
  for (const [k, v] of Object.entries(d)) {
    if (k === 'services') $$('[name=services]', form).forEach(c => c.checked = v.includes(c.value));
    else if (k === 'tentative') form.tentative.checked = true;
    else if (form.elements[k]) form.elements[k].value = v;
  }
  saved.textContent = 'We kept your unsent draft.';
}
function prefill({ type, service }) {
  if (type && form.type) form.type.value = type;
  if (service) $$('[name=services]', form).forEach(c => { if (c.value === service) c.checked = true; });
  saveDraft();
}
loadDraft();

form.addEventListener('submit', async e => {
  e.preventDefault();
  const fields = $$('input, select, textarea', form).filter(f => f.name in rules);
  const bad = fields.filter(f => !check(f));
  if (bad.length) { bad[0].focus(); if (G) gsap.fromTo(bad[0].closest('.f'), { x: -8 }, { x: 0, duration: 0.5, ease: 'elastic.out(1, 0.3)' }); return; }
  const data = readForm();
  const btn = form.querySelector('[type=submit]');
  let delivered = false;
  if (!PREVIEW) {
    btn.disabled = true; btn.firstChild.textContent = 'Sending… ';
    let r = null, body = {};
    try {
      r = await fetch(FORM_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...data, company: form.company.value, startedAt: formStarted }) });
      body = await r.json().catch(() => ({}));
      delivered = r.ok && body.ok;
    } catch { delivered = false; }
    btn.disabled = false; btn.firstChild.textContent = 'Send your celebration note ';
    if (!delivered) {
      if (body.errors) {
        let first = null;
        for (const [k, msg] of Object.entries(body.errors)) {
          const f = form.elements[k]; if (!f || !f.closest) continue;
          const wrap = f.closest('.f'); wrap.classList.add('err'); f.setAttribute('aria-invalid', 'true');
          const m = wrap.querySelector('.msg'); if (m) m.textContent = msg; first ??= f;
        }
        first?.focus();
      }
      saved.textContent = body.error || (body.errors ? 'Please check the highlighted fields.' : 'We could not send that just now. Your draft is safe; please try again or email letspartytogether1@gmail.com.');
      return;
    }
  }
  try { localStorage.removeItem(DKEY); } catch { }
  showSuccess(data, delivered);
});

function showSuccess(d, delivered) {
  const typeName = (D.celebrations.find(c => c.id === d.type) || { name: 'Something else entirely' }).name;
  const rows = [['Name', d.name], ['Email', d.email], ['Phone', d.phone], ['Occasion', typeName], ['Date', d.date ? d.date + (d.tentative ? ' (tentative)' : '') : (d.tentative ? 'Still exploring' : '')], ['Location', d.location], ['Guests', d.guests], ['Budget', d.budget], ['Services', (d.services || []).join(', ')]].filter(r => r[1]);
  const text = rows.map(r => r[0] + ': ' + r[1]).join('\n') + '\n\n' + d.message;
  const card = $('[data-formcard]');
  card.querySelector('.success')?.remove();
  form.hidden = true;
  card.insertAdjacentHTML('beforeend', `<div class="success">
    <img src="img/seal-heart.webp" alt="" width="110" height="110">
    <h2>${delivered ? 'Thank you, ' + esc(d.name.split(' ')[0]) + '. Your story is on its way.' : 'Thank you, ' + esc(d.name.split(' ')[0]) + '. Your inquiry is ready.'}</h2>
    <p>${delivered ? 'Maddie reads every inquiry personally and will reach out to schedule a relaxed discovery chat.' : 'This preview isn’t connected to the studio inbox yet, so nothing has been sent. Copy your details below and email them to letspartytogether1@gmail.com.'}</p>
    <dl class="summary">${rows.map(r => `<div><dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd></div>`).join('')}</dl>
    <div class="btns">${delivered ? '' : '<button type="button" class="btn btn-green" data-copy>Copy my inquiry</button>'}<button type="button" class="btn btn-green" data-again>Send another inquiry</button><a class="btn btn-line" href="#home">Back to home</a></div>
    <p class="saved" aria-live="polite" data-copied></p></div>`);
  card.querySelector('[data-again]').addEventListener('click', () => {
    card.querySelector('.success').remove();
    form.reset();
    $$('.f.err', form).forEach(f => f.classList.remove('err'));
    $$('[aria-invalid]', form).forEach(f => f.removeAttribute('aria-invalid'));
    $$('.msg', form).forEach(m => m.textContent = '');
    saved.textContent = '';
    form.hidden = false;
    scrollTo(card);
    form.querySelector('#f-name').focus({ preventScroll: true });
    if (G) gsap.from(form, { autoAlpha: 0, y: 20, duration: 0.5, ease: 'power3.out' });
  });
  const cp = card.querySelector('[data-copy]');
  if (cp) cp.addEventListener('click', async () => { try { await navigator.clipboard.writeText(text); card.querySelector('[data-copied]').textContent = 'Copied. Paste it into an email to the studio.'; } catch { card.querySelector('[data-copied]').textContent = 'Copy was blocked here; please select the details above instead.'; } });
  scrollTo(card);
  if (G) gsap.timeline().from(card.querySelector('.success img'), { scale: 0, rotation: -90, duration: 0.9, ease: 'back.out(2)' }).from(card.querySelectorAll('.success > :not(img)'), { y: 20, autoAlpha: 0, stagger: 0.08, duration: 0.6, ease: 'power3.out' }, '-=0.4');
}

/* ---------------- magnetic buttons ---------------- */
if (G && FINE) $$('.magnetic').forEach(b => {
  const x = gsap.quickTo(b, 'x', { duration: 0.4, ease: 'power3' }), y = gsap.quickTo(b, 'y', { duration: 0.4, ease: 'power3' });
  b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * 0.25); y((e.clientY - r.top - r.height / 2) * 0.35); });
  b.addEventListener('pointerleave', () => { x(0); y(0); });
});

/* ---------------- shared CTA + footer motion (persistent) ---------------- */
if (G) { reveals($('[data-cta]')); splitReveal($('[data-cta]'), false);
  gsap.from('.ftr-photo', { scale: 1.15, ease: 'none', scrollTrigger: { trigger: '.ftr', start: 'top bottom', end: 'bottom bottom', scrub: true } }); }

/* ---------------- boot ---------------- */
const loader = $('.loader');
let booted = false;
const boot = () => {
  if (booted) return; booted = true;
  route(); firstLoad = false;
  if (G) {
    gsap.timeline()
      .fromTo(loader.querySelector('img'), { scale: 0.7, rotation: -12, autoAlpha: 0 }, { scale: 1, rotation: 0, autoAlpha: 1, duration: 0.6, ease: 'back.out(2)' })
      .to(loader.querySelector('img'), { rotation: 8, yoyo: true, repeat: 1, duration: 0.15, ease: 'power1.inOut' })
      .to(loader, { yPercent: -100, duration: 0.8, ease: 'expo.inOut' }, '+=0.1')
      .set(loader, { display: 'none' });
  } else loader.style.display = 'none';
};
Promise.all([document.fonts?.load('400 1em "EB Garamond"'), document.fonts?.load('400 1em Raleway')].map(x => x || Promise.resolve())).then(() => document.fonts?.ready).catch(() => {}).then(boot);
setTimeout(boot, 2500);
addEventListener('load', () => HAS_G && ScrollTrigger.refresh());
}
