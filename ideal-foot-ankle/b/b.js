/* Ideal Foot & Ankle Group — Direction B. Plain JS, no build step.
   Content (SERVICES, CATS, ZONES, FOOT, DOCTORS, LOCATIONS, INSURANCE, INS_ALIASES, REVIEWS, svc)
   comes from ../data.js, shared with the main page. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const saveData = !!(navigator.connection && navigator.connection.saveData);
const ARR = '<svg class="arr" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 12 12 4M5 4h7v7"/></svg>';
const addr = l => `${l.street}, ${l.city}`;

/* Header ------------------------------------------------- */
const top = $('.top');
addEventListener('scroll', () => top.classList.toggle('scrolled', scrollY > 10), { passive: true });
const menuBtn = $('#menuBtn'), mnav = $('#mnav');
menuBtn.addEventListener('click', () => { const open = mnav.hidden; mnav.hidden = !open; menuBtn.setAttribute('aria-expanded', String(open)); });
mnav.addEventListener('click', e => { if (e.target.closest('a')) { mnav.hidden = true; menuBtn.setAttribute('aria-expanded', 'false'); } });
const navLinks = $$('.top-nav a');
const secObs = new IntersectionObserver(es => es.forEach(en => {
  if (!en.isIntersecting) return;
  navLinks.forEach(a => a.getAttribute('href') === '#' + en.target.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
}), { rootMargin: '-45% 0px -50% 0px' });
['services', 'finder', 'team', 'reviews', 'offices'].forEach(id => secObs.observe(document.getElementById(id)));

/* Hero: four living scenes -------------------------------- */
(function hero() {
  const LINES = [
    ['Move better.', 'Live fully.'],
    ['Every walk,', 'without the ache.'],
    ['Back in the game,', 'not on the bench.'],
    ['Care close to', 'where you live.'],
  ];
  const DUR = 8000;
  const scenes = $$('.scene'), dots = $('#heroDots'), title = $('#heroLines');
  const pauseBtn = $('#heroPause'), pauseLbl = $('#heroPauseLbl');
  const useVideo = !reduceMotion && !saveData;
  let i = 0, elapsed = 0, last = 0, userPaused = reduceMotion, hover = false, onScreen = true;

  scenes.forEach((s, n) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'hero-dot';
    b.setAttribute('aria-label', `Scene ${n + 1} of ${scenes.length}: ${s.dataset.label}`);
    b.innerHTML = `<span class="bar"><i></i></span><span aria-hidden="true"><span class="num">0${n + 1}</span><span class="lbl">${esc(s.dataset.label)}</span></span>`;
    b.addEventListener('click', () => go(n));
    dots.append(b);
    const v = s.querySelector('video');
    if (!useVideo) { v.remove(); return; }
    v.addEventListener('playing', () => s.classList.add('is-live'));
    v.addEventListener('error', () => s.classList.remove('is-live'));
  });
  const dotEls = $$('.hero-dot', dots);

  const running = () => !userPaused && !hover && onScreen && !document.hidden;
  function syncVideo() {
    scenes.forEach((s, n) => {
      const v = s.querySelector('video'); if (!v) return;
      if (n === i && onScreen && !document.hidden && !userPaused) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); }
      else if (v.src) v.pause();
    });
  }
  function go(n, fromUser = true) {
    i = (n + scenes.length) % scenes.length; elapsed = 0;
    scenes.forEach((s, k) => s.classList.toggle('is-on', k === i));
    dotEls.forEach((d, k) => { d.toggleAttribute('aria-current', k === i); d.classList.toggle('done', k < i); d.querySelector('i').style.width = k < i ? '100%' : '0%'; });
    const [a, b] = LINES[i];
    title.innerHTML = `<h1 class="hero-title"><span class="ln">${esc(a)}</span> <em class="ln">${esc(b)}</em></h1>`;
    const v = scenes[i].querySelector('video'); if (v && v.src) v.currentTime = 0; // each scene starts fresh
    syncVideo();
  }
  function frame(t) {
    const dt = last ? Math.min(t - last, 100) : 0; last = t;
    if (running()) {
      elapsed += dt;
      dotEls[i].querySelector('i').style.width = Math.min(100, elapsed / DUR * 100) + '%';
      if (elapsed >= DUR) go(i + 1, false);
    }
    requestAnimationFrame(frame);
  }
  function setPaused(p) {
    userPaused = p; pauseBtn.setAttribute('aria-pressed', String(p));
    pauseLbl.textContent = p ? 'Play scenes' : 'Pause scenes'; syncVideo();
  }
  pauseBtn.addEventListener('click', () => setPaused(!userPaused));
  $('#heroPrev').addEventListener('click', () => go(i - 1));
  $('#heroNext').addEventListener('click', () => go(i + 1));
  const heroEl = $('.hero');
  heroEl.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hover = true; });
  heroEl.addEventListener('pointerleave', () => { hover = false; });
  heroEl.addEventListener('focusin', () => { hover = true; });
  heroEl.addEventListener('focusout', e => { if (!heroEl.contains(e.relatedTarget)) hover = false; });
  heroEl.addEventListener('keydown', e => {
    if (e.target.closest('.hero-dots, .hero-ctrl') && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); go(i + (e.key === 'ArrowRight' ? 1 : -1)); }
  });
  new IntersectionObserver(([en]) => { onScreen = en.isIntersecting; syncVideo(); }).observe(heroEl);
  document.addEventListener('visibilitychange', syncVideo);
  setPaused(userPaused); go(0, false);
  requestAnimationFrame(frame);
  window.__hero = { go, get i() { return i; }, get paused() { return userPaused; } };
})();

/* Proof numbers count up ---------------------------------- */
if (!reduceMotion) {
  const nums = $$('[data-count]');
  const io = new IntersectionObserver(es => es.forEach(en => {
    if (!en.isIntersecting) return; io.unobserve(en.target);
    const el = en.target, to = +el.dataset.count, suf = el.dataset.suffix || '', t0 = performance.now();
    const step = t => { const p = Math.min(1, (t - t0) / 1400), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(to * e) + suf; if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: .6 });
  nums.forEach(n => io.observe(n));
}

/* Reveal on scroll ---------------------------------------- */
const rv = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); rv.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' });
$$('.reveal').forEach(el => rv.observe(el));

/* Service sheet ------------------------------------------- */
const sheet = $('#sheet'), sheetBody = $('#sheetBody');
function openSvc(id) {
  const s = svc(id); if (!s) return;
  sheetBody.innerHTML = `
    <p class="eyebrow">${esc(CATS[s.cat] || 'Treatment')}</p>
    <h2 id="sheetTitle">${esc(s.name)}</h2>
    <p class="lead">${esc(s.lead || s.short)}</p>
    ${s.facts ? `<dl class="facts">${s.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
    ${s.treats ? `<h3>Helps with</h3><div class="pills">${s.treats.map(t => `<span class="pill">${esc(t)}</span>`).join('')}</div>` : ''}
    ${s.steps ? `<h3>What to expect</h3><ol>${s.steps.map(t => `<li><span>${esc(t)}</span></li>`).join('')}</ol>` : ''}
    ${s.note ? `<p class="note">${esc(s.note)}</p>` : ''}
    <a class="btn btn-ink btn-lg" href="#book" data-close>Book a visit ${ARR}</a>`;
  sheet.showModal();
}
$('#sheetClose').addEventListener('click', () => sheet.close());
sheet.addEventListener('click', e => { if (e.target === sheet || e.target.closest('[data-close]')) sheet.close(); });
document.addEventListener('click', e => { const b = e.target.closest('[data-svc]'); if (b) openSvc(b.dataset.svc); });

// Full treatment index, grouped by category
$('#allTxGrid').innerHTML = (() => {
  const groups = Object.keys(CATS).map(c => [c, SERVICES.filter(s => s.cat === c)]).filter(([, l]) => l.length);
  const cols = [[], [], []]; groups.forEach((g, n) => cols[n % 3].push(g));
  return cols.map(col => `<div class="alltx-col">${col.map(([c, list]) => `<h4>${esc(CATS[c])}</h4>${list.map(s => `<button type="button" class="tx-link" data-svc="${s.id}">${esc(s.name)} ${ARR}</button>`).join('')}`).join('')}</div>`).join('');
})();

/* Care finder --------------------------------------------- */
(function finder() {
  const svg = $('#footSvg'), foot = $('#foot'), list = $('#zoneList'), panel = $('#zonePanel');
  const [vx, vy, vw, vh] = [-30, 20, 260, 440];
  svg.innerHTML = `<path class="sole" d="${FOOT.sole}"/>` +
    FOOT.toes.map(([cx, cy, rx, ry]) => `<ellipse class="sole" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`).join('') +
    ZONES.filter(z => z.x != null).map(z => `<circle class="glow" data-g="${z.id}" cx="${z.x}" cy="${z.y}" r="30"/>`).join('');
  ZONES.forEach(z => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'zone-btn'; b.dataset.zone = z.id; b.setAttribute('aria-pressed', 'false');
    b.innerHTML = `${esc(z.label)} <svg class="arr" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>`;
    list.append(b);
    if (z.x == null) return;
    const h = document.createElement('button');
    h.type = 'button'; h.className = 'hot'; h.dataset.zone = z.id; h.setAttribute('aria-pressed', 'false');
    h.setAttribute('aria-label', z.label);
    h.style.left = ((z.x - vx) / vw * 100) + '%'; h.style.top = ((z.y - vy) / vh * 100) + '%';
    h.tabIndex = -1; // the list is the keyboard path; dots are for pointer users
    foot.append(h);
  });
  function setZone(id) {
    const z = ZONES.find(x => x.id === id); if (!z) return;
    $$('[data-zone]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.zone === id)));
    $$('.glow', svg).forEach(g => g.classList.toggle('on', g.dataset.g === id));
    panel.innerHTML = `<div class="fade-in">
      <h3>${esc(z.label)}</h3><p class="desc">${esc(z.desc)}</p>
      <h4>It could be</h4><div class="pills">${z.conditions.map(c => `<span class="pill">${esc(c)}</span>`).join('')}</div>
      <h4>How we treat it</h4>${z.tx.map(t => svc(t)).filter(Boolean).map(s => `<button type="button" class="tx-link" data-svc="${s.id}">${esc(s.name)} ${ARR}</button>`).join('')}
      <a class="btn btn-ink" href="#book">Book a visit ${ARR}</a></div>`;
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-zone]'); if (b) setZone(b.dataset.zone); });
  window.__setZone = setZone;
})();

/* Team ---------------------------------------------------- */
$('#docs').innerHTML = DOCTORS.map((d, n) => `
  <li class="doc">
    <button class="doc-btn" type="button" aria-expanded="false" aria-controls="doc${n}">
      <span class="nm">${esc(d.name)}</span><span class="cr">${esc(d.cred)}</span>
      <span class="pm" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M8 3v10M3 8h10"/></svg></span>
    </button>
    <div class="doc-body" id="doc${n}"><div><div class="inner">
      <div class="pills">${(d.tags || []).map(t => `<span class="pill">${esc(t)}</span>`).join('')}</div>
      <p>${esc(d.bio)}</p>${(d.full || []).map(p => `<p>${esc(p)}</p>`).join('')}
    </div></div></div>
  </li>`).join('');
$$('.doc-btn').forEach(b => {
  const body = document.getElementById(b.getAttribute('aria-controls'));
  body.inert = true;
  b.addEventListener('click', () => { const open = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', String(open)); body.inert = !open; });
});

/* Reviews ------------------------------------------------- */
(function reviews() {
  let q = 0;
  const text = $('#quoteText'), name = $('#quoteName'), count = $('#quoteCount'), box = $('#quote');
  const pad = n => String(n).padStart(2, '0');
  const show = n => {
    q = (n + REVIEWS.length) % REVIEWS.length;
    text.textContent = REVIEWS[q].q; name.textContent = REVIEWS[q].n;
    count.textContent = `${pad(q + 1)} / ${pad(REVIEWS.length)}`;
    box.classList.remove('fade-in'); void box.offsetWidth; box.classList.add('fade-in');
  };
  $('#qPrev').addEventListener('click', () => show(q - 1));
  $('#qNext').addEventListener('click', () => show(q + 1));
  show(0);
})();

/* Insurance ----------------------------------------------- */
(function insurance() {
  const chips = $('#insChips'), input = $('#insInput'), out = $('#insResult');
  chips.innerHTML = INSURANCE.map(p => `<li>${esc(p)}</li>`).join('');
  const items = $$('li', chips);
  input.addEventListener('input', () => {
    const v = input.value.trim().toLowerCase();
    items.forEach(li => li.classList.remove('hit')); out.className = 'ins-result';
    if (v.length < 2) { out.textContent = ''; return; }
    const alias = Object.keys(INS_ALIASES).find(k => v === k || (v.length >= 3 && k.startsWith(v)));
    const hits = INSURANCE.filter(p => p.toLowerCase().includes(v) || (alias && INS_ALIASES[alias] === p));
    hits.forEach(p => items[INSURANCE.indexOf(p)].classList.add('hit'));
    if (hits.length) { out.classList.add('yes'); out.textContent = `Yes, we accept ${hits.join(', ')}.`; }
    else out.textContent = 'We could not find that plan. Please call 718-626-3338 and we will check for you.';
  });
})();

/* Offices ------------------------------------------------- */
(function offices() {
  const list = $('#offList'), map = $('#offMap');
  list.innerHTML = LOCATIONS.map(l => `
    <li class="off">
      <button class="off-btn" type="button" data-off="${l.id}" aria-pressed="false">
        <span class="nm">${esc(l.name)}</span><span class="tag">${esc(l.tag)}</span>
        <span class="addr">${esc(l.street)}<br>${esc(l.city)}</span>
      </button>
      <div class="off-links">
        <a href="tel:+1${l.phone.replace(/\D/g, '')}">${esc(l.phone)}</a>
        <a href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent('Ideal Foot & Ankle Group, ' + addr(l))}" target="_blank" rel="noopener">Get directions<span class="sr"> (opens in a new tab)</span></a>
      </div>
    </li>`).join('');
  const pick = id => {
    const l = LOCATIONS.find(x => x.id === id);
    $$('[data-off]', list).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.off === id)));
    map.title = `Map of the ${l.name} office, ${l.street}`;
    map.src = `https://www.google.com/maps?q=${encodeURIComponent('Ideal Foot & Ankle Group, ' + addr(l))}&z=15&output=embed`;
  };
  list.addEventListener('click', e => { const b = e.target.closest('[data-off]'); if (b) pick(b.dataset.off); });
  pick(LOCATIONS[0].id);
  $('#footOffices').innerHTML = LOCATIONS.map(l => `<li><a href="tel:+1${l.phone.replace(/\D/g, '')}">${esc(l.name)} · ${esc(l.phone)}</a></li>`).join('');
})();
})();
