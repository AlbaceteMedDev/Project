/* Ideal Foot & Ankle Group — Direction B. Plain JS, no build step.
   Content (SERVICES, CATS, ZONES, FOOT, DOCTORS, LOCATIONS, INSURANCE, INS_ALIASES, REVIEWS, svc)
   comes from ../data.js, shared with the main page. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fineHover = matchMedia('(hover: hover) and (pointer: fine)').matches;
const saveData = !!(navigator.connection && navigator.connection.saveData);
const ARR = '<svg class="arr" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 12 12 4M5 4h7v7"/></svg>';
const BOOK_URL = 'https://bookedin.com/book/ideal-foot-and-ankle-group';
const addr = l => `${l.street}, ${l.city}`;
const tel = p => 'tel:+1' + p.replace(/\D/g, '');
const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
const scrollToEl = el => el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });

/* Shared state: the office the visitor has chosen, and distances once known */
const state = { office: LOCATIONS[0].id, dist: null };

/* Header: shadow, scroll progress, menu, active link ------- */
const top = $('.top'), prog = $('#progress');
const onScroll = () => {
  top.classList.toggle('scrolled', scrollY > 10);
  const max = document.documentElement.scrollHeight - innerHeight;
  prog.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
};
addEventListener('scroll', onScroll, { passive: true }); onScroll();
const menuBtn = $('#menuBtn'), mnav = $('#mnav');
menuBtn.addEventListener('click', () => { const open = mnav.hidden; mnav.hidden = !open; menuBtn.setAttribute('aria-expanded', String(open)); });
mnav.addEventListener('click', e => { if (e.target.closest('a')) { mnav.hidden = true; menuBtn.setAttribute('aria-expanded', 'false'); } });
const navLinks = $$('.top-nav a');
const secObs = new IntersectionObserver(es => es.forEach(en => {
  if (!en.isIntersecting) return;
  navLinks.forEach(a => a.getAttribute('href') === '#' + en.target.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
}), { rootMargin: '-45% 0px -50% 0px' });
['services', 'finder', 'team', 'reviews', 'offices'].forEach(id => secObs.observe(document.getElementById(id)));

/* Text size: standard → large → largest ----------------- */
(function textSize() {
  const SIZES = [['', 'standard'], ['lg', 'large'], ['xl', 'largest']];
  const btn = $('#sizeBtn'), lbl = $('#sizeLbl'), root = document.documentElement;
  const show = () => { const cur = SIZES.find(s => s[0] === (root.dataset.size || '')) || SIZES[0]; lbl.textContent = `Text size: ${cur[1]}. Change text size`; btn.title = `Text size: ${cur[1]}`; };
  btn.addEventListener('click', () => {
    const i = SIZES.findIndex(s => s[0] === (root.dataset.size || ''));
    const next = SIZES[(i + 1) % SIZES.length][0];
    if (next) root.dataset.size = next; else delete root.dataset.size;
    store.set('ifa-b-size', next); show();
  });
  show();
})();

/* Hero: four living scenes -------------------------------- */
const hero = (function hero() {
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
  let i = 0, elapsed = 0, last = 0, userPaused = reduceMotion, hold = false, onScreen = true;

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
  const guideOpen = () => !$('#guide').hidden;
  const running = () => !userPaused && !hold && !guideOpen() && onScreen && !document.hidden;
  function syncVideo() {
    scenes.forEach((s, n) => {
      const v = s.querySelector('video'); if (!v) return;
      if (n === i && onScreen && !document.hidden && !userPaused) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); }
      else if (v.src) v.pause();
    });
  }
  function go(n) {
    i = (n + scenes.length) % scenes.length; elapsed = 0;
    scenes.forEach((s, k) => s.classList.toggle('is-on', k === i));
    dotEls.forEach((d, k) => { d.toggleAttribute('aria-current', k === i); d.querySelector('i').style.width = k < i ? '100%' : '0%'; });
    const [a, b] = LINES[i];
    title.innerHTML = `<h1 class="hero-title"><span class="ln">${esc(a)}</span> <em class="ln">${esc(b)}</em></h1>`;
    const v = scenes[i].querySelector('video'); if (v && v.src) v.currentTime = 0;
    syncVideo();
  }
  function frame(t) {
    const dt = last ? Math.min(t - last, 100) : 0; last = t;
    if (running()) {
      elapsed += dt;
      dotEls[i].querySelector('i').style.width = Math.min(100, elapsed / DUR * 100) + '%';
      if (elapsed >= DUR) go(i + 1);
    }
    requestAnimationFrame(frame);
  }
  function setPaused(p) { userPaused = p; pauseBtn.setAttribute('aria-pressed', String(p)); pauseLbl.textContent = p ? 'Play scenes' : 'Pause scenes'; syncVideo(); }
  pauseBtn.addEventListener('click', () => setPaused(!userPaused));
  $('#heroPrev').addEventListener('click', () => go(i - 1));
  $('#heroNext').addEventListener('click', () => go(i + 1));
  const heroEl = $('.hero');
  heroEl.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hold = true; });
  heroEl.addEventListener('pointerleave', () => { hold = false; });
  heroEl.addEventListener('focusin', () => { hold = true; });
  heroEl.addEventListener('focusout', e => { if (!heroEl.contains(e.relatedTarget)) hold = false; });
  heroEl.addEventListener('keydown', e => {
    if (e.target.closest('.hero-dots, .hero-ctrl') && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); go(i + (e.key === 'ArrowRight' ? 1 : -1)); }
  });
  new IntersectionObserver(([en]) => { onScreen = en.isIntersecting; syncVideo(); }).observe(heroEl);
  document.addEventListener('visibilitychange', syncVideo);
  setPaused(userPaused); go(0);
  requestAnimationFrame(frame);
  return { go, get i() { return i; }, get paused() { return userPaused; } };
})();
window.__hero = hero;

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
  if (palette.open) palette.close();
  sheet.showModal();
}
$('#sheetClose').addEventListener('click', () => sheet.close());
sheet.addEventListener('click', e => { if (e.target === sheet || e.target.closest('[data-close]')) sheet.close(); });
document.addEventListener('click', e => { const b = e.target.closest('[data-svc]'); if (b) openSvc(b.dataset.svc); });

/* Treatment index with category filter --------------------- */
(function allTx() {
  const grid = $('#allTxGrid'), filter = $('#txFilter');
  const render = cat => {
    const list = SERVICES.filter(s => !cat || s.cat === cat);
    const per = Math.ceil(list.length / 3);
    grid.innerHTML = [0, 1, 2].map(c => `<div>${list.slice(c * per, (c + 1) * per).map(s =>
      `<button type="button" class="tx-link fade-in" data-svc="${s.id}"><span><small>${esc(CATS[s.cat])}</small>${esc(s.name)}</span> ${ARR}</button>`).join('')}</div>`).join('');
  };
  filter.innerHTML = `<button type="button" data-cat="" aria-pressed="true">All</button>` +
    Object.entries(CATS).map(([k, v]) => `<button type="button" data-cat="${k}" aria-pressed="false">${esc(v)}</button>`).join('');
  filter.addEventListener('click', e => {
    const b = e.target.closest('[data-cat]'); if (!b) return;
    $$('button', filter).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    render(b.dataset.cat);
  });
  render('');
})();

/* Care finder --------------------------------------------- */
const finder = (function finder() {
  const svg = $('#footSvg'), foot = $('#foot'), list = $('#zoneList'), panel = $('#zonePanel');
  const [vx, vy, vw, vh] = [-30, 20, 260, 440];
  svg.innerHTML = `<defs><radialGradient id="glowGrad"><stop offset="0" stop-color="#E5C47F" stop-opacity=".95"/><stop offset=".55" stop-color="#E5C47F" stop-opacity=".35"/><stop offset="1" stop-color="#E5C47F" stop-opacity="0"/></radialGradient></defs>` +
    `<path class="sole" d="${FOOT.sole}"/>` +
    FOOT.toes.map(([cx, cy, rx, ry]) => `<ellipse class="sole" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`).join('') +
    ZONES.filter(z => z.x != null).map(z => `<circle class="glow" data-g="${z.id}" cx="${z.x}" cy="${z.y}" r="46"/>`).join('');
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
    h.tabIndex = -1; // the list is the keyboard path; the dots are for pointer users
    foot.append(h);
  });
  function setZone(id) {
    const z = ZONES.find(x => x.id === id); if (!z) return;
    $$('[data-zone]', $('#finder')).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.zone === id)));
    $$('.glow', svg).forEach(g => g.classList.toggle('on', g.dataset.g === id));
    panel.innerHTML = `<div class="fade-in">
      <h3>${esc(z.label)}</h3><p class="desc">${esc(z.desc)}</p>
      <h4>It could be</h4><div class="pills">${z.conditions.map(c => `<span class="pill">${esc(c)}</span>`).join('')}</div>
      <h4>How we treat it</h4>${z.tx.map(t => svc(t)).filter(Boolean).map(s => `<button type="button" class="tx-link" data-svc="${s.id}">${esc(s.name)} ${ARR}</button>`).join('')}
      <a class="btn btn-ink" href="#book">Book a visit ${ARR}</a></div>`;
  }
  $('#finder').addEventListener('click', e => { const b = e.target.closest('[data-zone]'); if (b) setZone(b.dataset.zone); });
  return { setZone };
})();
window.__setZone = finder.setZone;

/* Personal guide (hero) ------------------------------------ */
const guide = (function guide() {
  const el = $('#guide'), intents = $('#intents');
  let zoneId = null;
  const officeBtns = () => LOCATIONS.map(l => {
    const d = state.dist && state.dist[l.id];
    return `<button type="button" data-goff="${l.id}" aria-pressed="${l.id === state.office}">${esc(l.name)}${l.id === 'astoria2' ? ' 35th St' : ''}${d != null ? `<span class="mi">${d.toFixed(1)} mi</span>` : ''}</button>`;
  }).join('');
  function render(focus) {
    const z = ZONES.find(x => x.id === zoneId); if (!z) return;
    const off = LOCATIONS.find(l => l.id === state.office);
    el.innerHTML = `
      <button class="round round-ink" type="button" data-gclose><span class="sr">Close guide</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
      <p class="eyebrow">Your guide</p>
      <h2 id="guideTitle" tabindex="-1">${esc(z.label)}</h2>
      <p class="desc">${esc(z.desc)}</p>
      <h3>It could be</h3><div class="pills">${z.conditions.map(c => `<span class="pill">${esc(c)}</span>`).join('')}</div>
      <h3>Treatments that help</h3>${z.tx.slice(0, 3).map(t => svc(t)).filter(Boolean).map(s => `<button type="button" class="tx-link" data-svc="${s.id}">${esc(s.name)} ${ARR}</button>`).join('')}
      <h3>Choose an office</h3><div class="office-pick" role="group" aria-label="Choose an office">${officeBtns()}</div>
      <div class="guide-ctas">
        <a class="btn btn-ink" href="${BOOK_URL}" target="_blank" rel="noopener">Book in ${esc(off.name)}<span class="sr"> (opens in a new tab)</span> ${ARR}</a>
        <a class="btn btn-line" href="${tel(off.phone)}">Call ${esc(off.phone)}</a>
      </div>
      <a class="guide-more" href="#finder" data-gmap>See it on the foot map →</a>`;
    el.hidden = false;
    if (focus) $('#guideTitle').focus({ preventScroll: true });
  }
  function open(id, focus = true) {
    zoneId = id;
    $$('button', intents).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.intent === id)));
    render(focus);
    finder.setZone(id);
    if (innerWidth <= 1080) el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' });
  }
  function close() { el.hidden = true; zoneId = null; $$('button', intents).forEach(b => b.setAttribute('aria-pressed', 'false')); $('#askInput').focus(); }
  intents.addEventListener('click', e => { const b = e.target.closest('[data-intent]'); if (b) open(b.dataset.intent); });
  el.addEventListener('click', e => {
    if (e.target.closest('[data-gclose]')) return close();
    const o = e.target.closest('[data-goff]'); if (o) { state.office = o.dataset.goff; render(false); el.querySelector(`[data-goff="${state.office}"]`).focus(); return; }
    if (e.target.closest('[data-gmap]')) { e.preventDefault(); scrollToEl($('#finder')); }
  });
  el.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  return { open, refresh: () => { if (zoneId) render(false); } };
})();
window.__guide = guide;

/* Search: one engine for the hero box and the palette ------ */
const ICON = {
  Concern: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  Treatment: '<path d="M12 3l1.8 4.6L18.5 9l-4.7 1.4L12 15l-1.8-4.6L5.5 9l4.7-1.4z"/>',
  Doctor: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  Office: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  Insurance: '<path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
};
const INDEX = (() => {
  const out = [], seen = new Set();
  const add = o => { const k = o.type + o.label; if (!seen.has(k)) { seen.add(k); out.push(o); } };
  ZONES.forEach(z => add({ type: 'Concern', label: z.label, sub: z.conditions.join(', '), terms: [z.label, ...z.conditions, z.desc], go: () => runGuide(z.id) }));
  ZONES.forEach(z => z.conditions.forEach(c => add({ type: 'Concern', label: c, sub: z.label, terms: [c, z.label], go: () => runGuide(z.id) })));
  SERVICES.forEach(s => add({ type: 'Treatment', label: s.name, sub: CATS[s.cat], terms: [s.name, ...(s.treats || []), s.short], go: () => openSvc(s.id) }));
  DOCTORS.forEach((d, n) => add({ type: 'Doctor', label: 'Dr. ' + d.name, sub: (d.tags || []).join(' · '), terms: [d.name, ...(d.tags || []), 'doctor', 'podiatrist', 'surgeon'], go: () => showDoctor(n) }));
  LOCATIONS.forEach(l => add({ type: 'Office', label: `${l.name} · ${l.tag}`, sub: addr(l), terms: [l.name, l.tag, l.area, l.street, l.city, 'office', 'location', 'directions'], go: () => showOffice(l.id) }));
  INSURANCE.forEach(p => add({ type: 'Insurance', label: p, sub: 'Accepted plan', terms: [p, ...Object.keys(INS_ALIASES).filter(k => INS_ALIASES[k] === p), 'insurance'], go: () => showIns(p) }));
  return out;
})();
function search(q) {
  const toks = q.toLowerCase().split(/[^a-z0-9']+/).filter(t => t.length > 1);
  if (!toks.length) return [];
  return INDEX.map(o => {
    const label = o.label.toLowerCase(), terms = o.terms.join(' ').toLowerCase(), words = terms.split(/[^a-z0-9']+/);
    let score = 0;
    for (const t of toks) {
      const stem = t.length > 5 ? t.slice(0, t.length - 2) : t;
      if (label.startsWith(t)) score += 6;
      else if (label.includes(t)) score += 4;
      else if (label.split(/[^a-z0-9']+/).some(w => w.startsWith(stem))) score += 3;
      else if (terms.includes(t)) score += 2;
      else if (words.some(w => w.startsWith(stem))) score += 1;
      else return { o, score: 0 };
    }
    if (o.type === 'Concern') score += .5; // symptoms first: that is what most visitors type
    return { o, score };
  }).filter(r => r.score > 0).sort((a, b) => b.score - a.score).slice(0, 8).map(r => r.o);
}
const hl = (s, q) => {
  const t = q.trim().split(/\s+/)[0]; if (!t || t.length < 2) return esc(s);
  const i = s.toLowerCase().indexOf(t.toLowerCase()); if (i < 0) return esc(s);
  return esc(s.slice(0, i)) + '<mark>' + esc(s.slice(i, i + t.length)) + '</mark>' + esc(s.slice(i + t.length));
};
function combobox(input, list, { onPick, alwaysOpen = false, empty = '' }) {
  let results = [], active = -1;
  const idp = list.id + '-o';
  const draw = () => {
    const q = input.value;
    results = search(q); active = results.length ? 0 : -1;
    if (!q.trim()) { list.innerHTML = empty; set(alwaysOpen && !!empty); return; }
    list.innerHTML = results.length ? results.map((o, n) => `
      <li class="opt" role="option" id="${idp}${n}" aria-selected="${n === active}" data-n="${n}">
        <span class="k" aria-hidden="true"><svg viewBox="0 0 24 24">${ICON[o.type]}</svg></span>
        <span class="t">${hl(o.label, q)}</span><span class="ty">${o.type}</span>
        <span class="s">${esc(o.sub || '')}</span></li>`).join('')
      : `<li class="no-res" role="option" aria-disabled="true">No match yet. Try a body part like “heel” or “toe”, or call 718-626-3338.</li>`;
    set(true); mark();
  };
  const set = open => { list.hidden = !open && !alwaysOpen; input.setAttribute('aria-expanded', String(open || alwaysOpen)); };
  const mark = () => {
    $$('.opt', list).forEach(li => li.setAttribute('aria-selected', String(+li.dataset.n === active)));
    if (active >= 0) { input.setAttribute('aria-activedescendant', idp + active); $('#' + idp + active).scrollIntoView({ block: 'nearest' }); }
    else input.removeAttribute('aria-activedescendant');
  };
  const pick = n => { const o = results[n]; if (!o) return; if (!alwaysOpen) { set(false); } onPick(o); };
  input.addEventListener('input', draw);
  input.addEventListener('focus', () => { if (input.value.trim()) draw(); });
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { if (!results.length) return; e.preventDefault(); active = (active + (e.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length; mark(); }
    else if (e.key === 'Enter') { e.preventDefault(); pick(active < 0 ? 0 : active); }
    else if (e.key === 'Escape' && !alwaysOpen && !list.hidden) { e.preventDefault(); e.stopPropagation(); set(false); }
  });
  list.addEventListener('mousedown', e => e.preventDefault());
  list.addEventListener('click', e => { const li = e.target.closest('.opt'); if (li) pick(+li.dataset.n); });
  if (!alwaysOpen) input.addEventListener('blur', () => setTimeout(() => set(false), 120));
  return { draw, first: () => results[0] };
}
function runGuide(zoneId) {
  if (palette.open) palette.close();
  if (scrollY > innerHeight * .6) scrollToEl($('.hero'));
  guide.open(zoneId);
}
function showDoctor(n) {
  if (palette.open) palette.close();
  const b = $$('.doc-btn')[n]; scrollToEl($('#team'));
  if (b.getAttribute('aria-expanded') !== 'true') b.click();
  setTimeout(() => b.focus({ preventScroll: true }), reduceMotion ? 0 : 500);
}
function showOffice(id) { if (palette.open) palette.close(); scrollToEl($('#offices')); offices.pick(id); }
function showIns(p) {
  if (palette.open) palette.close();
  const i = $('#insInput'); scrollToEl($('#insurance'));
  i.value = p; i.dispatchEvent(new Event('input'));
}
// Hero box
const ask = combobox($('#askInput'), $('#askList'), { onPick: o => o.go() });
$('#askForm').addEventListener('submit', e => { e.preventDefault(); const o = ask.first(); if (o) o.go(); });
// Palette
const palette = $('#palette'), palInput = $('#palInput');
const SUGGEST = `<li class="no-res" role="presentation">Popular: heel pain · bunion · ingrown toenail · Medicare · Floral Park</li>`;
const pal = combobox(palInput, $('#palList'), { onPick: o => o.go(), alwaysOpen: true, empty: SUGGEST });
const openPalette = () => { if (sheet.open) return; palInput.value = ''; pal.draw(); palette.showModal(); palInput.focus(); };
$('#searchBtn').addEventListener('click', openPalette);
palette.addEventListener('click', e => { if (e.target === palette) palette.close(); });
$('#palForm').addEventListener('submit', e => { e.preventDefault(); });
document.addEventListener('keydown', e => {
  const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
  if ((e.key === '/' && !typing) || (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey))) { e.preventDefault(); openPalette(); }
});

/* Proof numbers count up ---------------------------------- */
if (!reduceMotion) {
  const io = new IntersectionObserver(es => es.forEach(en => {
    if (!en.isIntersecting) return; io.unobserve(en.target);
    const el = en.target, to = +el.dataset.count, suf = el.dataset.suffix || '', t0 = performance.now();
    const step = t => { const p = Math.min(1, (t - t0) / 1400), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(to * e) + suf; if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: .6 });
  $$('[data-count]').forEach(n => io.observe(n));
}

/* Headings: words rise in; reveal on scroll ---------------- */
if (!reduceMotion) {
  $$('[data-split]').forEach(h => {
    let n = 0;
    const wrap = node => { const w = document.createElement('span'); w.className = 'w'; const inner = document.createElement('span'); inner.style.setProperty('--i', n++); w.append(inner); return [w, inner]; };
    [...h.childNodes].forEach(node => {
      if (node.nodeType === 3) {
        const parts = node.textContent.split(/(\s+)/), frag = document.createDocumentFragment();
        parts.forEach(p => { if (!p) return; if (/^\s+$/.test(p)) { frag.append(' '); return; } const [w, inner] = wrap(); inner.textContent = p; frag.append(w); });
        node.replaceWith(frag);
      } else if (node.nodeType === 1 && node.tagName !== 'BR') { const [w, inner] = wrap(); node.replaceWith(w); inner.append(node); }
    });
  });
}
const rv = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); rv.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' });
$$('.reveal, [data-split]').forEach(el => rv.observe(el));

/* Cards: light follows the pointer, slight tilt ------------ */
if (fineHover && !reduceMotion) {
  $$('.card-btn').forEach(c => {
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.setProperty('--mx', x * 100 + '%'); c.style.setProperty('--my', y * 100 + '%');
      c.style.transform = `rotateX(${(.5 - y) * 5}deg) rotateY(${(x - .5) * 6}deg)`;
    });
    c.addEventListener('pointerleave', () => { c.style.transform = ''; });
  });
}

/* Team ---------------------------------------------------- */
$('#docs').innerHTML = DOCTORS.map((d, n) => `
  <li class="doc">
    <button class="doc-btn" type="button" aria-expanded="false" aria-controls="doc${n}">
      <span class="mono" aria-hidden="true">${esc(d.initials || d.name.split(' ').map(w => w[0]).join(''))}</span>
      <span class="nm">${esc(d.name)}, ${esc(d.cred)}<small>${esc((d.tags || []).slice(0, 2).join(' · '))}</small></span>
      <span class="pm" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M8 3v10M3 8h10"/></svg></span>
    </button>
    <div class="doc-body" id="doc${n}"><div><div class="inner">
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

/* Offices + nearest office -------------------------------- */
const offices = (function offices() {
  const list = $('#offList'), map = $('#offMap'), note = $('#nearNote');
  const draw = () => {
    const order = state.dist ? [...LOCATIONS].sort((a, b) => state.dist[a.id] - state.dist[b.id]) : LOCATIONS;
    list.innerHTML = order.map(l => `
      <li class="off">
        <button class="off-btn" type="button" data-off="${l.id}" aria-pressed="${l.id === state.office}">
          <span class="nm">${esc(l.name)}</span><span class="tag">${state.dist ? `<span class="dist">${state.dist[l.id].toFixed(1)} mi</span><br>` : ''}${esc(l.tag)}</span>
          <span class="addr">${esc(l.street)}<br>${esc(l.city)}</span>
        </button>
        <div class="off-links">
          <a href="${tel(l.phone)}">${esc(l.phone)}</a>
          <a href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent('Ideal Foot & Ankle Group, ' + addr(l))}" target="_blank" rel="noopener">Get directions<span class="sr"> (opens in a new tab)</span></a>
        </div>
      </li>`).join('');
  };
  const pick = id => {
    const l = LOCATIONS.find(x => x.id === id); state.office = id;
    $$('[data-off]', list).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.off === id)));
    map.title = `Map of the ${l.name} office, ${l.street}`;
    map.src = `https://www.google.com/maps?q=${encodeURIComponent('Ideal Foot & Ankle Group, ' + addr(l))}&z=15&output=embed`;
    guide.refresh();
  };
  list.addEventListener('click', e => { const b = e.target.closest('[data-off]'); if (b) pick(b.dataset.off); });
  const hav = (a, b, c, d) => { const R = 3958.8, r = Math.PI / 180; const x = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); };
  $('#nearBtn').addEventListener('click', () => {
    if (!navigator.geolocation) { note.textContent = 'Your browser cannot share your location. Choose an office from the list.'; return; }
    note.textContent = 'Finding your location…';
    navigator.geolocation.getCurrentPosition(pos => {
      const { latitude: la, longitude: lo } = pos.coords;
      state.dist = Object.fromEntries(LOCATIONS.map(l => [l.id, hav(la, lo, l.lat, l.lng)]));
      const best = LOCATIONS.reduce((a, b) => state.dist[a.id] <= state.dist[b.id] ? a : b);
      draw(); pick(best.id);
      note.textContent = `Nearest: ${best.name}, about ${state.dist[best.id].toFixed(1)} miles away.`;
    }, () => { note.textContent = 'Location was not shared. Choose an office from the list.'; }, { timeout: 10000, maximumAge: 600000 });
  });
  draw(); pick(LOCATIONS[0].id);
  $('#footOffices').innerHTML = LOCATIONS.map(l => `<li><a href="${tel(l.phone)}">${esc(l.name)} · ${esc(l.phone)}</a></li>`).join('');
  return { pick };
})();
})();
