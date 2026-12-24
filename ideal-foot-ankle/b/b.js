/* Ideal Foot & Ankle Group — Direction B. Plain JS, no build step, one file for every B page.
   Content (SERVICES, CATS, ZONES, DOCTORS, LOCATIONS, INSURANCE, INS_ALIASES, REVIEWS, svc) comes from ../data.js;
   B_* tables come from b-data.js. Order (spec 8): helpers, state, split/reveal/bg, header, menu, text size, dock,
   search engine, palette, router, same-page links, legacy redirect, resync, page modules, arrival.
   Core never touches an element only some pages have: each page module finds its root and returns null without it. */
(() => {
'use strict';
/* 1. Helpers ---------------------------------------------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fineHover = matchMedia('(hover: hover) and (pointer: fine)').matches;
const saveData = !!(navigator.connection && navigator.connection.saveData);
const phone = () => matchMedia('(max-width: 720px)').matches;
const ARR = '<svg class="arr" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 12 12 4M5 4h7v7"/></svg>';
const PHONE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>';
const BOOK_URL = 'https://bookedin.com/book/ideal-foot-and-ankle-group';
const addr = l => `${l.street}, ${l.city}`;
const tel = p => 'tel:+1' + p.replace(/\D/g, '');
const fire = name => document.dispatchEvent(new Event(name));
const nextFrame = fn => requestAnimationFrame(() => fn());
// Storage never throws (private modes, blocked storage). Only the four keys of spec 9.1 are ever written.
const store = {
  get: k => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
  remove: k => { try { localStorage.removeItem(k); } catch {} },
  sget: k => { try { return sessionStorage.getItem(k); } catch { return null; } },
  sset: (k, v) => { try { sessionStorage.setItem(k, v); } catch {} },
};
const navType = () => { try { const n = performance.getEntriesByType('navigation')[0]; return (n && n.type) || 'navigate'; } catch { return 'navigate'; } };
// Moves made by arrival are instant; others are smooth unless the visitor asked for less motion
const how = instant => instant ? 'instant' : reduceMotion ? 'auto' : 'smooth';
const scrollToEl = (el, instant) => el && el.scrollIntoView({ behavior: how(instant), block: 'start' });
/* The smallest scroll that shows el (from its top to the bottom of tail) between the header and the dock, 12px clear of each.
   When it is taller than that room, `prefer` says which end wins. scrollIntoView({block:'nearest'}) does nothing once the box
   and its scroll margins outgrow the screen, which is exactly the short-screen case (RES-06, RES-08). */
const bringIntoView = (el, { tail = el, prefer = 'end', instant = false } = {}) => {
  if (!el) return 0;
  const top = document.querySelector('.top'), dk = document.querySelector('.dock');
  const hb = top ? Math.max(0, top.getBoundingClientRect().bottom) : 0;
  const end = dk && dk.getClientRects().length && getComputedStyle(dk).position === 'fixed' ? dk.getBoundingClientRect().top : innerHeight;
  const lo = tail.getBoundingClientRect().bottom - (end - 12), hi = el.getBoundingClientRect().top - (hb + 12);
  const dy = Math.round(lo > hi ? (prefer === 'end' ? lo : hi) : Math.min(Math.max(0, lo), hi));
  if (Math.abs(dy) > 1) scrollBy({ top: dy, behavior: how(instant) });
  return dy;
};
const focusEl = el => {
  if (!el) return;
  if (!el.matches('a[href], button, input, select, textarea, [tabindex]')) el.setAttribute('tabindex', '-1');
  el.focus({ preventScroll: true });
};
/* Pages and links (spec 2.2): every page link built here goes through href() or txHref(), every image through asset() */
const PAGE = document.body.dataset.page || '';
const BASE = new URL(document.body.dataset.base || './', location.href);
const href = (key, query, hash) => {
  const u = new URL(B_PAGES[key], BASE);
  if (query) u.search = new URLSearchParams(query).toString();
  if (hash) u.hash = hash;
  return u.href;
};
const txHref = id => new URL('treatments/' + B_TX[id].slug + '/', BASE).href;
const asset = p => new URL('../assets/' + p, BASE).href;
const PHOTOS = new Set((document.body.dataset.photos || '').split(' ').filter(Boolean));
const hasPhoto = id => PHOTOS.has(id) && !!B_TX[id];
// The square treatment picture (CONTRACT 10): 56px, sq160 and sq files, lazy except in the guide and the finder answer
const thumb = (id, lazy = true) => {
  if (!hasPhoto(id)) return '';
  const b = asset(B_TX[id].img), pos = B_TX[id].pos ? ` style="--pos:${B_TX[id].pos}"` : '';
  return `<picture class="th"><source type="image/webp" srcset="${b}-sq160.webp 160w, ${b}-sq.webp 320w" sizes="56px"><img src="${b}-sq160.jpg" srcset="${b}-sq160.jpg 160w, ${b}-sq.jpg 320w" sizes="56px" width="56" height="56" alt=""${lazy ? ' loading="lazy"' : ''} decoding="async"${pos}></picture>`;
};
const officeName = l => B_OFF_NAME[l.id] || l.name;
const offOf = id => LOCATIONS.find(l => l.id === id) || null;
const valid = {
  office: id => !!id && LOCATIONS.some(l => l.id === id),
  zone: id => !!id && ZONES.some(z => z.id === id),
  cat: c => !!c && Object.prototype.hasOwnProperty.call(CATS, c),
  doc: slug => slug ? DOCTORS.findIndex(d => B_DOC_SLUG(d) === slug) : -1,
};
// Treatment rows (TRU-07, TRU-08): tests (dx) never stand as a treatment; surgery goes last, the rest keep their order
const txOf = ids => { const s = ids.map(id => svc(id)).filter(x => x && x.cat !== 'dx'); return [...s.filter(x => x.cat !== 'surgery'), ...s.filter(x => x.cat === 'surgery')]; };
const dxOf = ids => ids.map(id => svc(id)).filter(x => x && x.cat === 'dx');
const txRow = (s, lazy) => `<a class="tx-link${hasPhoto(s.id) ? '' : ' no-photo'}" data-svc="${s.id}" href="${txHref(s.id)}">${thumb(s.id, lazy)}<span>${esc(s.name)}</span> ${ARR}</a>`;
// "It could be" without circular items (TRU-13): not the area itself, the area plus " pain", or "foot pain"
const conds = z => z.conditions.filter(c => { const k = c.trim().toLowerCase(), l = z.label.trim().toLowerCase(); return k !== l && k !== l + ' pain' && k !== 'foot pain'; });
const pills = list => `<div class="pills">${list.map(c => `<span class="pill">${esc(c)}</span>`).join('')}</div>`;

/* Readiness for the checks (CONTRACT 1 and 6) */
const __b = window.__b = { page: PAGE, modules: [], errors: [], ready: false, arrived: false, href, txHref, asset, resync: () => {} };
const mod = (name, fn) => { try { const r = fn(); if (r !== null) __b.modules.push(name); return r; } catch (e) { console.error('b.js ' + name, e); __b.errors.push(name); return null; } };
window.__glyph = B_GLYPH;

/* Legacy single-page hashes (spec 8.6): home only, before anything else runs */
const LEGACY = { finder: 'find-care/', truths: 'find-care/#truths', allTx: 'treatments/', team: 'doctors/', insurance: 'insurance/', offices: 'offices/',
  fn4: 'find-care/#fn4', fn5: 'find-care/#fn5', fn6: 'find-care/#fn6', fn7: 'find-care/#fn7', fn8: 'find-care/#fn8' };
if (PAGE === 'home') {
  const k = decodeURIComponent(location.hash.slice(1));
  if (k && Object.prototype.hasOwnProperty.call(LEGACY, k) && !document.getElementById(k)) { location.replace(new URL(LEGACY[k], BASE).href); return; }
}

/* 2. State ------------------------------------------------ */
// picked: the office the visitor chose (stored); office: the office shown now (picked, or Astoria until a choice)
const readOffice = () => { const v = store.get('ifa-b-office'); if (v != null && !valid.office(v)) { store.remove('ifa-b-office'); return null; } return v; };
const state = { picked: readOffice(), office: null, dist: null };
state.office = state.picked || LOCATIONS[0].id;
window.__state = { get office() { return state.office; }, get picked() { return state.picked; } };
// Dead ends offer the main line until the visitor has chosen an office, then that office by name: [name + ' ' or '', phone]
const callLine = () => { const l = offOf(state.picked); return l ? [officeName(l) + ' ', l.phone] : ['', LOCATIONS[0].phone]; };
// Modules declared here so that core can reach them optionally (guide?.refresh()) before and after they exist
let dock = null, size = null, pal = null, ask = null, hero = null, guide = null, finder = null, txFilter = null, treatment = null, docs = null, insure = null, offices = null;
let closeMenu = () => {}, menuOpen = () => false;
// Every office choice comes through here: offices list, guide office buttons, ?office= arrival, nearest office
function choose(id) {
  if (!valid.office(id)) return;
  state.picked = state.office = id;
  store.set('ifa-b-office', id);
  syncOffice();
}
const safe = (name, fn) => { try { fn(); } catch (e) { console.error('b.js sync ' + name, e); } };
function syncOffice() {
  const l = offOf(state.picked);
  safe('dock', () => { if (dock) l ? dock.call(l) : dock.reset(); });
  safe('guide', () => guide?.refresh());
  safe('insure', () => insure?.office());
  safe('ask', () => ask?.office());
  safe('pal', () => pal?.office());
  safe('offices', () => offices?.mark());
  safe('treatment', () => treatment?.call());
}

/* 3. Split headings, reveal, lazy section backgrounds (first, so a later failure cannot leave content hidden) */
mod('reveal', function reveal() {
  if (!reduceMotion) {
    $$('[data-split]').forEach(h => {
      let n = 0;
      const wrap = () => { const w = document.createElement('span'); w.className = 'w'; const inner = document.createElement('span'); inner.style.setProperty('--i', n++); w.append(inner); return [w, inner]; };
      [...h.childNodes].forEach(node => {
        if (node.nodeType === 3) {
          const frag = document.createDocumentFragment();
          node.textContent.split(/(\s+)/).forEach(p => { if (!p) return; if (/^\s+$/.test(p)) { frag.append(' '); return; } const [w, inner] = wrap(); inner.textContent = p; frag.append(w); });
          node.replaceWith(frag);
        } else if (node.nodeType === 1 && node.tagName !== 'BR') { const [w, inner] = wrap(); if (node.tagName === 'EM') w.classList.add('it'); node.replaceWith(w); inner.append(node); }
      });
    });
  }
  if (!window.IntersectionObserver) { $$('.reveal, [data-split], .truth-bars').forEach(el => el.classList.add('in')); $$('.bg-photo').forEach(el => el.classList.add('bg-on')); return {}; }
  const rv = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); rv.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.reveal, [data-split]').forEach(el => rv.observe(el));
  // The research bars grow when they themselves come into view, not with their card (MOT-06)
  const bars = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); bars.unobserve(en.target); } }), { threshold: .4 });
  $$('.truth-bars').forEach(el => bars.observe(el));
  // Photo sections ask for their background only within a screen of the viewport
  const bgObs = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('bg-on'); bgObs.unobserve(en.target); } }), { rootMargin: '100% 0px' });
  $$('.bg-photo').forEach(el => bgObs.observe(el));
  return {};
});
/* A treatment picture that fails to load leaves its row as text (CONTRACT 10) */
mod('photoFallback', function photoFallback() {
  const fallback = img => {
    const row = img.closest('[data-svc], .tx-hero'); if (!row) return;
    if (row.matches('.opt')) { const k = img.closest('.k'); if (k) { k.classList.remove('ph'); k.innerHTML = `<svg viewBox="0 0 24 24">${ICON[row.dataset.type] || ICON.Treatment}</svg>`; } return; }
    const pic = row.matches('.tx-hero') ? img.closest('.tx-hero-photo') : img.closest('picture') || img;
    if (pic) pic.remove();
    row.classList.add('no-photo');
  };
  document.addEventListener('error', e => { if (e.target instanceof HTMLImageElement) fallback(e.target); }, true);
  $$('[data-svc] img, .tx-hero img').forEach(im => { if (im.complete && im.getAttribute('src') && !im.naturalWidth) fallback(im); });
  return {};
});

/* 4. Header: shadow and scroll progress -------------------- */
const topBar = $('.top');
mod('header', function header() {
  const prog = $('#progress'); if (!topBar) return null;
  const onScroll = () => {
    topBar.classList.toggle('scrolled', scrollY > 10);
    if (prog) { const max = document.documentElement.scrollHeight - innerHeight; prog.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`; }
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  return {};
});

/* 5. Menu (phones): closes on Escape, on focus or a press outside, on a scroll of more than 40px, and on a link (FUN-09, A11-06) */
mod('menu', function menu() {
  const btn = $('#menuBtn'), nav = $('#mnav'); if (!btn || !nav) return null;
  let y0 = 0;
  menuOpen = () => !nav.hidden;
  closeMenu = focusBtn => { if (nav.hidden) return; nav.hidden = true; btn.setAttribute('aria-expanded', 'false'); if (focusBtn) btn.focus(); };
  btn.addEventListener('click', () => { if (!nav.hidden) return closeMenu(false); nav.hidden = false; btn.setAttribute('aria-expanded', 'true'); y0 = scrollY; });
  nav.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && menuOpen()) closeMenu(true); });
  nav.addEventListener('focusout', e => { const to = e.relatedTarget; if (to && !nav.contains(to) && !btn.contains(to)) closeMenu(false); });
  btn.addEventListener('focusout', e => { const to = e.relatedTarget; if (to && !nav.contains(to) && !btn.contains(to)) closeMenu(false); });
  document.addEventListener('pointerdown', e => { if (menuOpen() && !nav.contains(e.target) && !btn.contains(e.target)) closeMenu(false); }, true);
  addEventListener('scroll', () => { if (menuOpen() && Math.abs(scrollY - y0) > 40) closeMenu(false); }, { passive: true });
  return {};
});

/* 6. Text size: standard, large, largest ------------------- */
size = mod('size', function textSize() {
  const btn = $('#sizeBtn'), lbl = $('#sizeLbl'), root = document.documentElement; if (!btn) return null;
  const SIZES = [['', 'standard'], ['lg', 'large'], ['xl', 'largest']];
  const show = () => { const cur = SIZES.find(s => s[0] === (root.dataset.size || '')) || SIZES[0]; if (lbl) lbl.textContent = `Text size: ${cur[1]}. Change text size`; btn.title = `Text size: ${cur[1]}`; };
  const apply = v => { if (v) root.dataset.size = v; else delete root.dataset.size; show(); };
  btn.addEventListener('click', () => {
    const i = SIZES.findIndex(s => s[0] === (root.dataset.size || ''));
    const next = SIZES[(i + 1) % SIZES.length][0];
    apply(next); store.set('ifa-b-size', next);
  });
  show();
  return { sync() { const v = store.get('ifa-b-size'); apply(v === 'lg' || v === 'xl' ? v : ''); } };
});

/* 7. Phone dock: Call follows the chosen office; the page's bottom padding follows the dock's real height */
dock = mod('dock', function dockBar() {
  const el = $('.dock'), call = $('#dockCall'), name = $('#dockOffice'), num = $('#dockNum'); if (!el || !call) return null;
  if (window.ResizeObserver) new ResizeObserver(() => document.documentElement.style.setProperty('--dock-h', el.offsetHeight + 'px')).observe(el);
  return {
    call(l) { call.href = tel(l.phone); call.classList.add('on'); if (name) { name.textContent = officeName(l); name.hidden = false; } if (num) num.textContent = ', ' + l.phone; },
    reset() { call.href = tel(LOCATIONS[0].phone); call.classList.remove('on'); if (name) { name.textContent = ''; name.hidden = true; } if (num) num.textContent = ''; },
  };
});
/* iOS shows :active only when a touch listener exists */
document.addEventListener('touchstart', () => {}, { passive: true });

/* 8. Search engine (spec 8.2, ported from mp/proto/search-delta.js NEW) */
const ICON = {
  Concern: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  Treatment: '<path d="M12 3l1.8 4.6L18.5 9l-4.7 1.4L12 15l-1.8-4.6L5.5 9l4.7-1.4z"/>',
  Test: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5.5 5.5"/>',
  Doctor: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  Office: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  Insurance: '<path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
  'Go to': '<path d="M5 12h14m-6-6 6 6-6 6"/>',
};
const words = s => s.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
const aliasTokens = p => new Set([...Object.entries(INS_ALIASES), ...Object.entries(B_INS_ALIASES)]
  .filter(([, v]) => (Array.isArray(v) ? v : [v]).includes(p)).flatMap(([k]) => words(k)));
const INDEX = (() => {
  const out = [], seen = new Set();
  const add = o => { const k = o.type + o.label; if (!seen.has(k)) { seen.add(k); out.push(o); } };
  ZONES.forEach(z => add({ type: 'Concern', label: z.label, sub: z.conditions.join(', '), terms: [z.label, ...z.conditions, z.desc], g: z.id, zone: z.id, area: 1, href: href('findCare', { zone: z.id }) }));
  ZONES.forEach(z => z.conditions.forEach(c => add({ type: 'Concern', label: c, sub: z.label, terms: [c, z.label], g: z.id, zone: z.id, href: href('findCare', { zone: z.id }) })));
  SERVICES.forEach(s => add({ type: s.cat === 'dx' ? 'Test' : 'Treatment', label: s.name, sub: CATS[s.cat], terms: [s.name, ...(s.treats || []), s.short], svc: s.id, href: B_TX[s.id] ? txHref(s.id) : href('treatments') }));
  DOCTORS.forEach((d, n) => add({ type: 'Doctor', label: 'Dr. ' + d.name, sub: (d.tags || []).join(' · '), terms: [d.name, ...(d.tags || []), 'dr', 'doctor', 'podiatrist', 'surgeon'], doc: n, href: href('doctors', { doctor: B_DOC_SLUG(d) }) }));
  LOCATIONS.forEach(l => add({ type: 'Office', label: officeName(l) + ' · ' + l.tag, sub: l.street, terms: [officeName(l), l.name, l.tag, l.area, l.street, l.city, 'office', 'location', 'directions'], off: l.id, href: href('offices', { office: l.id }) }));
  INSURANCE.forEach(p => add({ type: 'Insurance', label: p, sub: 'Accepted plan', terms: [p], alias: new Set([...aliasTokens(p), 'insurance']), plan: p, href: href('insurance', { plan: p }) }));
  return out;
})();
function search(q) {
  const toks = q.toLowerCase().split(/[^a-z0-9']+/).filter(t => t.length > 1);
  if (!toks.length) return [];
  return INDEX.map(o => {
    const label = o.label.toLowerCase(), terms = o.terms.join(' ').toLowerCase(), ws = terms.split(/[^a-z0-9']+/);
    let score = 0;
    for (const t of toks) {
      const stem = t.length > 5 ? t.slice(0, t.length - 2) : t;
      if (o.type === 'Insurance') { // no stems, no description text: "medicaid" never reaches Medicare
        if (label.startsWith(t)) score += 6;
        else if (label.includes(t)) score += 4;
        else if (o.alias.has(t)) score += 2;
        else return { o, score: 0 };
        continue;
      }
      if (label.startsWith(t)) score += 6;
      else if (label.includes(t)) score += 4;
      else if (label.split(/[^a-z0-9']+/).some(w => w.startsWith(stem))) score += 3;
      else if (terms.includes(t)) score += 2;
      else if (ws.some(w => w.startsWith(stem))) score += 1;
      else return { o, score: 0 };
    }
    if (o.type === 'Concern') score += .5; // symptoms first: that is what most visitors type
    return { o, score };
  }).filter(r => r.score > 0).sort((a, b) => b.score - a.score).slice(0, 8).map(r => r.o);
}
/* Sentences ("my heel hurts"): tried only when the strict search above finds nothing. The word lists live here, not in data.js. */
const FILLER = new Set("i my me we us you your our he she her his him they them their the an and or of in on at to for from with is are am was be been it its this that there do does did can could would will should have has had having got get need want like take takes accept accepts see help please think feel feels feeling really very so too bad much what where when why how which who if about im i'm i've dont don't cant can't hurt hurts hurting pain pains painful ache aches aching sore foot feet both left right top new long same day time walk walking treat treats treated treatment problem".split(' '));
const SAY = { heal: 'heel', bunyon: 'bunion', xray: 'x-ray', xrays: 'x-ray', nail: 'toenail', nails: 'toenail', broken: 'fracture', broke: 'fracture', insole: 'orthotics', insoles: 'orthotics', address: 'location', jackie: 'babayev', accident: 'no-fault' };
const SYMPTOM = /\b(numb|numbness|tingl(e|es|y|ing)|burning|pins\W+and\W+needles)\b/; // a feeling, not a condition: it leads to an area of the foot, never to a diagnosis
const WOUND = /\b(ulcers?|wounds?|foot sores?|sores? that (won['’]?t|will not|do not|don['’]?t) heal)\b/i;
const GO = [
  ['book', 'Book a visit', 'Online or by phone', 'appointment appointments book booking schedule visit', href('book', null, 'book-online')],
  ['near', 'Find the office nearest me', 'Four New York offices', 'near nearest nearby closest', href('offices', { near: 1 })],
  ['call', 'Call an office', 'All four phone numbers', 'call phone telephone number contact hours open cost costs price prices fee fees copay pay payment bill', href('offices', null, 'offList')], // the site states no hours or prices, so this row does not either
  ['insurance', 'Check my insurance', 'See the plans we accept', 'insurance insured coverage covered plan plans medicaid ppo hmo epo', href('insurance', null, 'insInput')],
].map(([go, label, sub, w, url]) => ({ type: 'Go to', go, label, sub, words: w.split(' '), href: url }));
const SKIN = INDEX.find(o => o.g === 'skin');
const split = s => s.toLowerCase().split(/[^a-z0-9']+/).filter(t => t.length > 1);
const PAIN = /\b(hurts?|hurting|pains?|painful|aches?|aching|sore)\b/i;
// Concern rows whose label is named, as whole words, in the query (not the skin area itself)
const named = q => { const s = ' ' + q.toLowerCase().replace(/[^a-z0-9']+/g, ' ') + ' ';
  return INDEX.filter(o => o.type === 'Concern' && o.g !== 'skin' && s.includes(' ' + o.label.toLowerCase().replace(/[^a-z0-9']+/g, ' ') + ' ')); };
function find(q) {
  const qw = split(q);
  // 1. "heal" on its own, or beside pain words only, is "heel" (before the strict search; "heal first" is untouched)
  let key = qw.length === 1 && qw[0] === 'heal' ? 'heel'
    : PAIN.test(q) && qw.length && qw.every(t => t === 'heal' || FILLER.has(t)) ? q.replace(/\bheal\b/gi, 'heel') : q;
  let r = search(key);
  const strict = r.length, sym = SYMPTOM.test(q.toLowerCase());
  // 2. a query that is one GO word (after filler and SAY) puts that GO row first
  const core = qw.map(t => SAY[t] || t).filter(t => !FILLER.has(t));
  const one = core.length === 1 ? GO.find(a => a.words.includes(core[0])) : null;
  if (!strict) {
    const w = split(split(q.replace(WOUND, ' ')).map(t => SAY[t] || t).join(' ')); // the wound phrase is handled below, not searched again
    const acts = GO.filter(a => w.some(t => a.words.includes(t)));
    const keep = w.filter(t => !FILLER.has(t) && !acts.some(a => a.words.includes(t)));
    const rank = new Map(); // best partial match: rows found by more of the words, and nearer the top, come first
    keep.forEach(t => search(t).forEach((o, n) => {
      // the word must begin a word of the row itself; for a treatment or test that is its name and "helps with" list, not its description
      const stem = t.length > 5 ? t.slice(0, -2) : t;
      if (split((o.type === 'Treatment' || o.type === 'Test' ? o.terms.slice(0, -1) : o.terms).join(' ')).some(x => x.startsWith(stem))) rank.set(o, (rank.get(o) || 0) + 8 - n);
    }));
    r = [...rank.keys()].sort((a, b) => rank.get(b) - rank.get(a)).filter(o => !sym || o.area); // with a symptom word, only areas of the foot
    r = [...acts.filter(a => a !== GO[3] || !r.some(o => o.type === 'Insurance')), ...r];
    key = keep[0] || '';
  }
  if (one) r = [one, ...r.filter(o => o !== one)];
  if (sym) r = [...new Set([...named(q), SKIN, ...r])]; // a named area or condition beats the generic symptom row
  if (WOUND.test(q)) r = [...new Set([SKIN, GO[2], ...r])]; // ulcer, wound, sore: the skin area, then "Call an office"
  return [strict ? r : r.slice(0, 8), key];
}
window.__find = q => find(String(q))[0].map(o => ({ type: o.type, label: o.label, sub: o.sub || '', href: o.href || null, zone: o.zone || null, svc: o.svc || null }));

/* Insurance matcher (spec 8.7): shared by the insurance box and the checks */
const insMatch = (() => {
  const norm = s => String(s).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const FILL = new Set('health healthcare care plan plans insurance insurances ppo hmo epo the my i a an of do does you take accept accepted have is it with and inc'.split(' '));
  const tokens = s => norm(s).split(' ').filter(Boolean);
  const core = s => tokens(s).filter(t => !FILL.has(t));
  const KEYS = new Map(), put = (k, v) => { if (k && !KEYS.has(k)) KEYS.set(k, v); }; // never an empty key
  INSURANCE.forEach(p => put(tokens(p).join(''), p)); INSURANCE.forEach(p => put(core(p).join(''), p));
  Object.entries(INS_ALIASES).forEach(([k, v]) => put(tokens(k).join(''), v)); Object.entries(INS_ALIASES).forEach(([k, v]) => put(core(k).join(''), v));
  Object.entries(B_INS_ALIASES).forEach(([k, v]) => put(tokens(k).join(''), v)); Object.entries(B_INS_ALIASES).forEach(([k, v]) => put(core(k).join(''), v));
  const COMPACT = INSURANCE.map(p => [p, tokens(p).join('')]);
  const ALIAS = new Map(INSURANCE.map(p => [p, [...Object.entries(INS_ALIASES), ...Object.entries(B_INS_ALIASES)].filter(([, v]) => (Array.isArray(v) ? v : [v]).includes(p)).flatMap(([k]) => tokens(k))]));
  return raw => {
    if (norm(raw).length < 2) return { is: '', plans: [] };
    const cr = core(raw);
    if (!cr.length) return { is: '', plans: [] }; // filler only: checked before the exact lookup
    for (const k of [tokens(raw).join(''), cr.join('')]) if (KEYS.has(k)) { const v = KEYS.get(k); return Array.isArray(v) ? { is: 'pick', plans: [...v] } : { is: 'yes', plans: [v] }; }
    const hit = new Set();
    for (const t of cr) INSURANCE.forEach(p => { const ws = [...tokens(p), ...ALIAS.get(p)]; if (t.length >= 3 ? ws.some(w => w.startsWith(t)) : ws.includes(t)) hit.add(p); });
    if (hit.size) return { is: 'pick', plans: INSURANCE.filter(p => hit.has(p)) };
    const tj = tokens(raw).join('');
    if (tj.length >= 4) { const m = COMPACT.filter(([, cp]) => cp.startsWith(tj)).map(([p]) => p); if (m.length) return { is: 'pick', plans: m }; }
    return { is: 'none', plans: [] };
  };
})();
window.__insMatch = raw => insMatch(raw == null ? '' : raw);

const hl = (s, q) => {
  const t = q.trim().split(/\s+/)[0]; if (!t || t.length < 2) return esc(s);
  const i = s.toLowerCase().indexOf(t.toLowerCase()); if (i < 0) return esc(s);
  return esc(s.slice(0, i)) + '<mark>' + esc(s.slice(i, i + t.length)) + '</mark>' + esc(s.slice(i + t.length));
};
const NO_MATCH = () => { const [n, ph] = callLine(); return `<span>No match yet. Try a body part like “heel” or “toe”.</span><a href="${tel(ph)}">${PHONE}Or call ${esc(n + ph)}</a><span class="nm-go"><span class="sr">Or go to </span><a href="${href('findCare')}">Where it hurts</a><a href="${href('insurance')}">Insurance</a><a href="${href('offices')}">Offices</a></span>`; };
// The empty palette offers five real rows (A11-07)
const SUGGEST = ['heel pain', 'bunion', 'ingrown toenail', 'Medicare', 'Floral Park'];
function combobox(input, list, { onPick, alwaysOpen = false, suggest = false, place, uniq, onShow }) {
  let results = [], active = -1, noMatch = false;
  const idp = list.id + '-o', none = list.nextElementSibling, box = input.closest('form');
  const row = (o, n, key) => {
    const ph = (o.type === 'Treatment' || o.type === 'Test') && o.svc && hasPhoto(o.svc);
    return `
      <li class="opt" role="option" id="${idp}${n}" aria-selected="${n === active}" data-n="${n}" data-type="${o.type}"${o.svc ? ` data-svc="${o.svc}"` : ''}>
        <span class="k${ph ? ' ph' : ''}" aria-hidden="true">${ph ? thumb(o.svc) : `<svg viewBox="0 0 24 24">${ICON[o.type]}</svg>`}</span>
        <span class="t">${hl(o.label, key)}</span><span class="ty">${o.type}</span>
        <span class="s">${esc(o.sub || '')}</span></li>`;
  };
  const draw = () => {
    const q = input.value;
    if (!q.trim()) {
      results = suggest ? SUGGEST.map(s => find(s)[0][0]).filter(Boolean) : []; active = -1;
      list.setAttribute('aria-label', 'Suggestions');
      list.innerHTML = results.map((o, n) => row(o, n, '')).join('');
      set(alwaysOpen && results.length > 0); mark(); return;
    }
    list.setAttribute('aria-label', 'Results');
    let key; [results, key] = find(q);
    if (uniq) results = results.filter((o, n) => !o.g || results.findIndex(x => x.g === o.g) === n); // one row per guide: the best match stands for the others
    active = results.length ? 0 : -1;
    list.innerHTML = results.map((o, n) => row(o, n, key)).join('');
    set(!!results.length, !results.length); mark();
  };
  // miss: the listbox closes and the status line after it offers the phone number
  const set = (open, miss = false) => {
    if (miss !== noMatch) { noMatch = miss; none.innerHTML = miss ? NO_MATCH() : ''; }
    if (place && (open || miss)) place();
    list.hidden = miss || (!open && !alwaysOpen); input.setAttribute('aria-expanded', String(!miss && (open || alwaysOpen)));
    if (list.hidden) input.removeAttribute('aria-activedescendant');
    if (onShow) onShow(open || miss);
  };
  const mark = () => {
    $$('.opt', list).forEach(li => li.setAttribute('aria-selected', String(+li.dataset.n === active)));
    if (active >= 0 && !list.hidden) { input.setAttribute('aria-activedescendant', idp + active); const li = document.getElementById(idp + active); if (li) { const lr = list.getBoundingClientRect(), r = li.getBoundingClientRect(), t = lr.top + list.clientTop, b = t + list.clientHeight; if (r.top < t) list.scrollTop -= Math.ceil(t - r.top); else if (r.bottom > b) list.scrollTop += Math.ceil(r.bottom - b); } } // only the list scrolls: scrollIntoView would move the page too, whose phone scroll padding counts the dock
    else input.removeAttribute('aria-activedescendant');
  };
  const pick = n => { const o = results[n]; if (!o) return; if (!alwaysOpen) set(false); onPick(o); };
  input.addEventListener('input', draw);
  input.addEventListener('focus', () => { if (input.value.trim()) draw(); });
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { if (!results.length) return; e.preventDefault(); const d = e.key === 'ArrowDown' ? 1 : -1; active = active < 0 ? (d > 0 ? 0 : results.length - 1) : (active + d + results.length) % results.length; mark(); }
    else if (e.key === 'Enter') { e.preventDefault(); if (active >= 0) pick(active); else if (input.value.trim()) pick(0); } // an empty box with nothing chosen does nothing
    else if (e.key === 'Escape' && !alwaysOpen && (!list.hidden || noMatch)) { e.preventDefault(); e.stopPropagation(); set(false); }
  });
  list.addEventListener('mousedown', e => e.preventDefault());
  none.addEventListener('mousedown', e => e.preventDefault()); // focus stays in the field while the phone link is tapped
  if (!alwaysOpen) none.addEventListener('click', e => { if (e.target.closest('.nm-go a')) input.blur(); }); // a starter link: close up, then the link goes to its page
  list.addEventListener('click', e => { const li = e.target.closest('.opt'); if (li) pick(+li.dataset.n); });
  // Closes 120ms after focus leaves, unless by then it is back in the box (the field or a miss's phone link): a timer from an
  // earlier blur must not close a list opened since (Enter opened the guide, Escape brought focus back, the next word was typed)
  if (!alwaysOpen && box) box.addEventListener('focusout', () => setTimeout(() => { if (!box.contains(document.activeElement)) set(false); }, 120));
  return { draw, first: () => results[0], office: () => { if (noMatch) none.innerHTML = NO_MATCH(); } };
}

/* 9. Palette (search on every page) ----------------------- */
pal = mod('palette', function palette() {
  const dlg = $('#palette'), input = $('#palInput'), list = $('#palList'); if (!dlg || !input || !list) return null;
  const box = combobox(input, list, { onPick: o => route(o), alwaysOpen: true, suggest: true, uniq: true });
  if (phone()) input.placeholder = 'Search this site…'; // the long one is cut off beside the close button
  let openY = null;
  // The page under the dialog stays where it was (FUN-03): restored as soon as it closes
  const restore = () => { if (openY == null) return; const y = openY; openY = null; if (Math.abs(scrollY - y) > 1) scrollTo({ top: y, behavior: 'instant' }); };
  const open = () => {
    const s = $('#sheet'); if ((s && s.open) || dlg.open) return;
    closeMenu(false);
    openY = scrollY; input.value = ''; box.draw();
    dlg.showModal(); input.focus(); fire('b:dialog');
  };
  const close = () => { if (dlg.open) dlg.close(); restore(); };
  const btn = $('#searchBtn'); if (btn) btn.addEventListener('click', open);
  dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('#palClose')) close(); });
  dlg.addEventListener('close', () => { input.removeAttribute('aria-activedescendant'); restore(); fire('b:dialog'); });
  const form = $('#palForm'); if (form) form.addEventListener('submit', e => e.preventDefault());
  document.addEventListener('keydown', e => {
    const k = (e.key || '').toLowerCase(), a = document.activeElement, typing = !!a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable);
    if ((k === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) || (k === 'k' && (e.metaKey || e.ctrlKey))) { e.preventDefault(); open(); }
  });
  addEventListener('pagehide', () => { if (dlg.open) close(); }); // never left open in the back-forward cache
  return { open, close, get isOpen() { return dlg.open; }, office: box.office };
});

/* 10. Router: what a picked row does (spec 8.2) ----------- */
// Close whatever is open (palette, sheet, menu), then act once the page has settled under it
function then(fn) {
  const was = !!(pal && pal.isOpen) || !!(docs && docs.isOpen) || menuOpen();
  if (pal) pal.close(); if (docs) docs.close(); closeMenu(false);
  if (was) nextFrame(fn); else fn();
}
const pageH1 = () => (PAGE === 'home' && $('#heroTitle')) || $('main h1') || $('h1');
const toTop = () => { scrollTo({ top: 0, behavior: 'instant' }); focusEl(pageH1()); };
const samePage = url => { const u = new URL(url, location.href); return u.origin === location.origin && u.pathname === location.pathname && u.search === location.search; };
// A link to this very page goes to its top (or its fragment) without a reload (D16)
function goHref(url) {
  const u = new URL(url, location.href);
  if (!samePage(u)) return location.assign(u.href);
  const t = u.hash && document.getElementById(decodeURIComponent(u.hash.slice(1)));
  if (u.hash && !t) return location.assign(u.href);
  then(() => { if (!t || t.id === 'top') toTop(); else { t.scrollIntoView({ behavior: 'instant', block: 'start' }); focusEl(t); } });
}
// In this page when its section is here: scroll to the section and focus the control
const jump = (sec, target) => then(() => { scrollToEl($(sec)); focusEl($(target)); });
function route(o) {
  switch (o.type) {
    case 'Concern':
      if (guide) { const from = pal && pal.isOpen ? null : document.activeElement; return then(() => guide.open(o.zone, true, from)); } // a palette row is gone once it closes
      if (finder) return then(() => { finder.show(o.zone); history.replaceState(history.state, '', href('findCare', { zone: o.zone })); });
      return location.assign(o.href);
    case 'Doctor':
      if (docs) return then(() => docs.open(o.doc));
      return location.assign(o.href);
    case 'Office':
      if (offices) return then(() => { offices.pick(o.off); const b = $(`#offList [data-off="${o.off}"]`); if (b) { b.scrollIntoView({ behavior: how(), block: 'nearest' }); b.focus({ preventScroll: true }); } });
      return location.assign(o.href);
    case 'Insurance':
      if (insure) return then(() => { insure.fill(o.plan); scrollToEl($('#insurance')); focusEl($('#insResult')); });
      return location.assign(o.href);
    case 'Go to':
      if (o.go === 'book' && PAGE === 'book' && $('#book-online')) return jump('#book', '#book-online');
      if (o.go === 'near' && offices && $('#nearBtn')) return then(() => { scrollToEl($('#offices')); const b = $('#nearBtn'); b.focus({ preventScroll: true }); b.click(); });
      if (o.go === 'call' && offices) return jump('#offices', '#offList a[href^="tel:"]');
      if (o.go === 'insurance' && insure) return jump('#insurance', '#insInput');
      return location.assign(o.href);
    default: // Treatment, Test
      return goHref(o.href);
  }
}

/* 11. Same-page links (D16, spec 8.1): no reload, no history entry; dialogs and the menu close first */
document.addEventListener('click', e => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.target.closest && e.target.closest('a[href]'); if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
  const u = new URL(a.getAttribute('href'), location.href); if (!samePage(u)) return;
  if (u.hash && !document.getElementById(decodeURIComponent(u.hash.slice(1)))) return;
  e.preventDefault(); goHref(u.href);
});

/* 13. Resync: another tab, or a page restored from the back-forward cache (D10, D28) */
function resync() {
  safe('size', () => size?.sync());
  state.picked = readOffice(); state.office = state.picked || LOCATIONS[0].id; syncOffice();
  safe('hero', () => hero?.resync());
}
__b.resync = resync;
addEventListener('pageshow', e => { if (e.persisted) resync(); });
addEventListener('storage', e => { if (e.key == null || e.key === 'ifa-b-office' || e.key === 'ifa-b-size' || e.key === 'ifa-b-hero') resync(); });

/* 14. Page modules ------------------------------------------ */
/* Hero (home): four living scenes */
hero = mod('hero', function heroScenes() {
  const heroEl = $('.hero'), title = $('#heroTitle'), dots = $('#heroDots'); if (!heroEl || !title || !dots) return null;
  const LINES = [
    ['Move better.', 'Live fully.'],
    ['Every walk,', 'without the ache.'],
    ['Back in the game,', 'not on the bench.'],
    ['Care close to', 'where you live.'],
  ];
  const DUR = 8000;
  const scenes = $$('.scene');
  // The h1 stays; the other three headlines join it in the same grid cell, hidden, and go() only switches which one is on (MOT-01)
  if (!$('.hl', title)) title.innerHTML = `<span class="hl is-on"><span class="ln">${esc(LINES[0][0])}</span> <em class="ln">${esc(LINES[0][1])}</em></span>`;
  LINES.slice(1).forEach(([a, b]) => title.insertAdjacentHTML('beforeend', `<span class="hl" aria-hidden="true"><span class="ln">${esc(a)}</span> <em class="ln">${esc(b)}</em></span>`));
  const hls = $$('.hl', title);
  // Scene pictures 2 to 4 load when their scene is on or next (MOT-08)
  const load = n => { const s = scenes[(n + scenes.length) % scenes.length]; const im = s && s.querySelector('img[data-src]'); if (im) { im.src = im.dataset.src; im.removeAttribute('data-src'); } };
  const pauseBtn = $('#heroPause'), pauseLbl = $('#heroPauseLbl');
  const conn = navigator.connection; // phones: video only on 4g or an unknown connection
  const useVideo = !reduceMotion && !saveData && !(phone() && conn && conn.effectiveType && conn.effectiveType !== '4g');
  let i = 0, elapsed = 0, last = 0, userPaused = store.get('ifa-b-hero') === 'paused' || reduceMotion, hover = false, focusIn = false, onScreen = true, raf = 0, frames = 0, touched = false;
  const vid = n => scenes[n] && scenes[n].querySelector('video');
  scenes.forEach((s, n) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'hero-dot';
    b.setAttribute('aria-label', `0${n + 1} ${s.dataset.label}, scene ${n + 1} of ${scenes.length}`);
    b.innerHTML = `<span class="bar"><i></i></span><span aria-hidden="true"><span class="num">0${n + 1}</span><span class="lbl">${esc(s.dataset.label)}</span></span>`;
    b.addEventListener('click', () => go(n));
    dots.append(b);
    const v = vid(n); if (!v) return;
    if (!useVideo) { v.remove(); return; }
    v.loop = false; v.removeAttribute('loop'); // a scene ends with its clip (MOT-03)
    v.addEventListener('playing', () => s.classList.add('is-live'));
    v.addEventListener('error', () => s.classList.remove('is-live'));
    v.addEventListener('ended', () => { if (n === i && running()) go(i + 1); });
  });
  const dotEls = $$('.hero-dot', dots);
  const bar = (n, f) => { const d = dotEls[n]; if (d) d.querySelector('i').style.transform = `scaleX(${f})`; };
  const guideOpen = () => { const g = $('#guide'); return !!g && !g.hidden; };
  const running = () => !userPaused && !hover && !focusIn && !guideOpen() && onScreen && !document.hidden && !document.querySelector('dialog[open]');
  // The clip of the scene on plays only while the scenes run (MOT-04); held, it waits on its frame
  function syncVideo() {
    const run = running();
    scenes.forEach((s, n) => {
      const v = vid(n); if (!v) return;
      if (n === i && run) {
        if (v.ended && s.classList.contains('is-live')) { go(i + 1); return; } // it ended while held: the next scene, not a replay
        if (!v.src) v.src = v.dataset.src;
        const p = v.play(); if (p) p.catch(() => {});
      } else if (v.src && !v.paused) v.pause();
    });
  }
  function go(n) {
    i = (n + scenes.length) % scenes.length; elapsed = 0; last = 0;
    scenes.forEach((s, k) => s.classList.toggle('is-on', k === i));
    dotEls.forEach((d, k) => { d.toggleAttribute('aria-current', k === i); bar(k, k < i ? 1 : 0); });
    hls.forEach((h, k) => { h.classList.toggle('is-on', k === i); if (k === i) h.removeAttribute('aria-hidden'); else h.setAttribute('aria-hidden', 'true'); });
    load(i); if (!reduceMotion && !saveData) load(i + 1);
    const v = vid(i); if (v && v.src) { try { v.currentTime = 0; } catch {} }
    syncVideo();
  }
  // Runs only while the scenes advance; wake() restarts it from every place that can resume them.
  function frame(t) {
    raf = 0; frames++;
    if (!running()) return;
    const v = vid(i);
    if (v && v.src && scenes[i].classList.contains('is-live') && v.duration > 0 && isFinite(v.duration)) { bar(i, Math.min(1, v.currentTime / v.duration)); last = t; } // the clip sets the pace; "ended" moves on
    else {
      elapsed += last ? Math.min(t - last, 100) : 0; last = t;
      bar(i, Math.min(1, elapsed / DUR));
      if (elapsed >= DUR) go(i + 1);
    }
    raf = requestAnimationFrame(frame);
  }
  function wake() { syncVideo(); if (!raf && running()) { last = 0; raf = requestAnimationFrame(frame); } }
  function setPaused(p) {
    userPaused = p;
    if (pauseBtn) pauseBtn.setAttribute('aria-pressed', String(p));
    if (pauseLbl) pauseLbl.textContent = p ? 'Play scenes' : 'Pause scenes';
    wake();
  }
  // Only this button remembers the choice (D22); every other pause is for this page view only
  if (pauseBtn) pauseBtn.addEventListener('click', () => {
    if (userPaused) { free = true; hover = holds(over); focusIn = focusIn && holds(document.activeElement); }
    setPaused(!userPaused);
    if (userPaused) store.set('ifa-b-hero', 'paused'); else store.remove('ifa-b-hero');
  });
  const prev = $('#heroPrev'), next = $('#heroNext');
  if (prev) prev.addEventListener('click', () => go(i - 1));
  if (next) next.addEventListener('click', () => go(i + 1));
  // Hold over the text, the guide or the scene controls, not over the whole photo.
  const HOLD = '.hero-copy, .guide, .hero-dots, .hero-ctrl', CTRL = '.hero-dots, .hero-ctrl';
  let free = false, over = null;
  const holds = el => !!el && !!el.closest && !!el.closest(HOLD) && !(free && el.closest(CTRL));
  heroEl.addEventListener('pointerover', e => { if (e.pointerType === 'mouse') { over = e.target; if (!over.closest(CTRL)) free = false; hover = holds(over); wake(); } });
  heroEl.addEventListener('pointerleave', () => { over = null; free = hover = false; wake(); });
  // Focus holds while it is visible (keyboard, text field); a clicked or tapped button does not.
  const kbd = el => { try { return el.matches(':focus-visible'); } catch { return true; } };
  heroEl.addEventListener('focusin', e => { if (!e.target.closest(CTRL)) free = false; focusIn = holds(e.target) && kbd(e.target); wake(); });
  heroEl.addEventListener('focusout', e => { if (!heroEl.contains(e.relatedTarget)) { focusIn = false; wake(); } });
  // No hover on touch: the first touch on the text or the guide pauses for this page view, as the Pause button does.
  heroEl.addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && !touched && e.target.closest('.hero-copy, .guide')) { touched = true; if (!userPaused) setPaused(true); } });
  // Phones: a sideways swipe on the picture or the words changes the scene, as Next does. Controls, the guide and the lists keep their own touches.
  let sx = null, sy = 0;
  heroEl.addEventListener('pointerdown', e => { sx = e.pointerType === 'touch' && phone() && !e.target.closest('input, button, a, .guide, .ask-list, .intents') ? e.clientX : null; sy = e.clientY; });
  heroEl.addEventListener('pointerup', e => { if (sx == null) return; const dx = e.clientX - sx, dy = e.clientY - sy; sx = null; if (!guideOpen() && Math.abs(dx) > 56 && Math.abs(dx) > 2 * Math.abs(dy)) go(i + (dx < 0 ? 1 : -1)); });
  heroEl.addEventListener('pointercancel', () => { sx = null; });
  heroEl.addEventListener('keydown', e => {
    if (e.target.closest(CTRL) && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); go(i + (e.key === 'ArrowRight' ? 1 : -1)); }
  });
  if (window.IntersectionObserver) new IntersectionObserver(([en]) => { onScreen = en.isIntersecting; wake(); }).observe(heroEl);
  document.addEventListener('visibilitychange', wake);
  document.addEventListener('b:dialog', wake); // an open dialog holds the scenes (FUN-11, MOT-05)
  const g = $('#guide'); if (g) new MutationObserver(wake).observe(g, { attributes: true, attributeFilter: ['hidden'] }); // guide closed
  /* Phones: when all six reasons do not fit above the dock, show one row and "More" (FUN-05, RES-07). Measured as on the first
     screen (scroll 0), whatever the scroll position, and with the room the hero keeps under the reasons, so that the hero
     itself ends at or above the dock. If even the one row leaves the hero below the dock (320x568, 375x548), .tight sets the
     headline a little smaller, so that each of its lines fits on one line (b.css). */
  const copy = $('.hero-copy'), intents = $('#intents'), heroMain = $('.hero-main');
  const fit = () => {
    if (!copy || !intents) return;
    copy.classList.remove('short', 'tight');
    if (!phone()) return;
    const btns = $$('button', intents), lastB = btns[btns.length - 1]; if (!lastB) return;
    const dk = $('.dock'), end = dk && getComputedStyle(dk).position === 'fixed' ? dk.getBoundingClientRect().top : innerHeight;
    const under = heroMain && heroMain.contains(lastB) ? parseFloat(getComputedStyle(heroMain).paddingBottom) || 0 : 0;
    if (lastB.getBoundingClientRect().bottom + scrollY + under <= end + .5) return;
    copy.classList.add('short');
    if (heroMain && heroMain.getBoundingClientRect().bottom + scrollY > end + .5) copy.classList.add('tight');
  };
  let fitW = innerWidth;
  fit();
  if (document.fonts) document.fonts.ready.then(fit);
  addEventListener('resize', () => { if (innerWidth !== fitW) { fitW = innerWidth; fit(); } });
  new MutationObserver(fit).observe(document.documentElement, { attributes: true, attributeFilter: ['data-size'] });
  setPaused(userPaused); go(0);
  return {
    go, resync() { const p = store.get('ifa-b-hero') === 'paused' || reduceMotion; if (p !== userPaused) setPaused(p); },
    get i() { return i; }, get paused() { return userPaused; }, get ticking() { return !!raf; }, get frames() { return frames; },
  };
});
if (hero) window.__hero = hero;

/* Personal guide (home) ------------------------------------ */
guide = mod('guide', function personalGuide() {
  const el = $('#guide'), intents = $('#intents'); if (!el || !intents) return null;
  let zoneId = null, opener = null, byKey = false, key = false;
  addEventListener('keydown', () => { key = true; }, true); addEventListener('pointerdown', () => { key = false; }, true); // was the last thing a key or a pointer?
  const setParam = id => { const u = new URL(location.href); if (id) u.searchParams.set('guide', id); else u.searchParams.delete('guide'); if (u.href !== location.href) history.replaceState(history.state, '', u); };
  function render(focus) {
    const z = ZONES.find(x => x.id === zoneId); if (!z) return;
    const picked = offOf(state.picked), l = picked || LOCATIONS[0];
    el.innerHTML = `
      <button class="round round-ink" type="button" data-gclose><span class="sr">Close guide</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
      <a class="guide-loc" data-goto-zone="${z.id}" href="${href('findCare', { zone: z.id })}">${B_GLYPH(z.id)}<span>Show on foot<span class="sr">: ${esc(z.label)}</span></span></a>
      <p class="eyebrow">Your guide</p>
      <h2 id="guideTitle" tabindex="-1">${esc(z.label)}</h2>
      <p class="desc">${esc(z.desc)}</p>
      <div class="guide-body">
        <h3>It could be</h3>${pills(conds(z))}
        <h3>How we treat it</h3>${txOf(z.tx).slice(0, 3).map(s => txRow(s, false)).join('')}
        <div class="guide-act">
          <h3>Choose an office</h3><div class="office-pick" role="group" aria-label="Choose an office">${LOCATIONS.map(o => `<button type="button" data-goff="${o.id}" aria-pressed="${o.id === state.picked}">${esc(officeName(o))}</button>`).join('')}</div>
          <div class="guide-ctas">
            <a class="btn btn-ink" href="${BOOK_URL}" target="_blank" rel="noopener" aria-describedby="guideNote">${picked ? `Book in ${esc(officeName(picked))}` : 'Book online'}<span class="sr"> (opens in a new tab)</span> ${ARR}</a>
            <a class="btn btn-line" href="${tel(l.phone)}">Call ${esc(officeName(l))} <span class="nw">${esc(l.phone)}</span></a>
          </div>
          <p class="guide-note" id="guideNote">One booking page serves all four offices.</p>
        </div>
      </div>`;
    el.hidden = false;
    tray();
    if (focus) $('#guideTitle').focus({ preventScroll: true });
  }
  // Phones: the pinned tray must not cover "It could be"; when it would, it sits in the flow instead (FUN-06, RES-08)
  function tray() {
    el.classList.remove('guide-act-static');
    if (!phone()) return;
    const act = $('.guide-act', el), h = $('.guide-body h3', el); if (!act || !h) return;
    if (act.getBoundingClientRect().top < h.getBoundingClientRect().bottom) el.classList.add('guide-act-static');
  }
  /* Phones: with the guide's top just under the header, would the pinned tray stay clear of "It could be" (see tray)? Sticky or
     not, the tray keeps its place in the flow, so this is read from the layout as it is now. */
  function pinsAtTop() {
    if (!phone()) return false;
    const act = $('.guide-act', el), h = $('.guide-body h3', el); if (!act || !h) return false;
    const top = document.querySelector('.top'), hb = top ? Math.max(0, top.getBoundingClientRect().bottom) : 0, dy = el.getBoundingClientRect().top - (hb + 12);
    const stat = el.classList.contains('guide-act-static'); el.classList.add('guide-act-static');
    const flow = act.getBoundingClientRect().top; if (!stat) el.classList.remove('guide-act-static');
    const stuck = innerHeight - (parseFloat(getComputedStyle(act).bottom) || 0) - act.offsetHeight; // where the pinned tray rests on screen
    const dk = $('.dock'), end = dk && getComputedStyle(dk).position === 'fixed' ? dk.getBoundingClientRect().top : innerHeight;
    const cta = $$('.guide-ctas a', el).pop(); // a short screen lets the tray sink below the dock (b.css): pinned, it would not keep Book and Call in view
    if (cta && stuck + cta.getBoundingClientRect().bottom - act.getBoundingClientRect().top > end + .5) return false;
    return Math.min(flow - dy, stuck) >= h.getBoundingClientRect().bottom - dy;
  }
  // from: the control that opened the guide; focus goes back to it on close
  let glide = 0; // when the guide's own smooth scroll started (0: none in flight)
  addEventListener('scrollend', () => { glide = 0; });
  function open(id, focus = true, from = document.activeElement, instant = false) {
    if (!valid.zone(id)) return;
    zoneId = id; opener = from; byKey = key;
    $$('button', intents).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.intent === id)));
    render(false);
    setParam(id);
    /* RES-06: bring the guide into view when its end is below the screen (or the dock) or its top is under the header: the
       smallest scroll that shows all of it. When it is taller than the room between them, it shows its end (Book, Call and the
       note), except on a phone whose pinned tray will keep Book and Call in view: there it shows its top (title and Close). */
    if (Math.abs(bringIntoView(el, { prefer: pinsAtTop() ? 'start' : 'end', instant })) > 1 && how(instant) === 'smooth') { glide = performance.now(); addEventListener('scrollend', tray, { once: true }); setTimeout(tray, 800); } // measured where the guide comes to rest
    tray();
    if (focus) $('#guideTitle').focus({ preventScroll: true });
  }
  /* Focus returns to the opener. A text field only when it was left with the keyboard on a mouse-driven screen (a phone would
     raise its keyboard); otherwise, or when the opener is gone (a closed list or search), the first reason for a visit. */
  function close() {
    // closed while the page is still gliding to it: stop there, so the page does not go on towards a guide that is gone
    if (glide && performance.now() - glide < 1500) scrollTo({ top: scrollY, left: scrollX, behavior: 'instant' });
    glide = 0;
    el.hidden = true; zoneId = null; el.classList.remove('guide-act-static');
    $$('button', intents).forEach(b => b.setAttribute('aria-pressed', 'false'));
    setParam(null);
    let to = opener && opener.matches && opener.matches('input') && !(byKey && matchMedia('(pointer: fine)').matches) ? null : opener;
    if (!to || to === document.body || !document.contains(to) || !to.getClientRects().length) to = $('button', intents);
    if (to) to.focus();
  }
  intents.addEventListener('click', e => { const b = e.target.closest('[data-intent]'); if (b) open(b.dataset.intent, true, b); });
  // The reasons are written in phone order. On wide screens the sprain button sits after the nails button, so it moves there in the document too and Tab follows what is seen.
  const wide = matchMedia('(min-width: 721px)'), sortIntents = () => { const a = $('[data-intent="ankle"]', intents), b = $(`[data-intent="${wide.matches ? 'ball' : 'bunion'}"]`, intents); if (a && b) intents.insertBefore(a, b); };
  sortIntents(); wide.addEventListener('change', sortIntents);
  // Short phone screens show the reasons as one row; "More" opens all six and hands focus to the first.
  const more = $('#intentsMore');
  if (more) more.addEventListener('click', e => { intents.classList.add('all'); e.currentTarget.setAttribute('aria-expanded', 'true'); intents.firstElementChild.focus({ preventScroll: true }); intents.scrollIntoView({ behavior: how(), block: 'nearest' }); });
  el.addEventListener('click', e => {
    if (e.target.closest('[data-gclose]')) return close();
    const o = e.target.closest('[data-goff]');
    if (o) { const id = o.dataset.goff; choose(id); const b = el.querySelector(`[data-goff="${id}"]`); if (b) b.focus({ preventScroll: true }); }
  });
  el.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  // Phones: keyboard focus must not land on something hidden, whether a row behind the tray that rides above the dock or, on a short screen, a button under the dock.
  el.addEventListener('focusin', e => {
    const t = e.target, act = $('.guide-act', el), dk = $('.dock'), d = dk ? dk.getBoundingClientRect() : { height: 0 };
    if (!act || !d.height || !t.matches(':focus-visible') || t.id === 'guideTitle') return; // the title takes focus as the guide opens, while open() is still bringing it into view
    const b = t.getBoundingClientRect().bottom, by = act.contains(t) ? (b > d.top ? el.getBoundingClientRect().bottom - d.top + 8 : 0) : b - (el.classList.contains('guide-act-static') ? d.top : act.getBoundingClientRect().top) + 12; // a tray in the flow hides nothing, but the dock does
    if (by > 0) return scrollBy({ top: by, behavior: 'instant' });
    // Short screens: a row above the top edge (the guide lands with its buttons in view) comes down at once, not by the smooth focus scroll
    const top = t.getBoundingClientRect().top, lim = Math.max(topBar ? Math.max(0, topBar.getBoundingClientRect().bottom) + 8 : 0, parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0);
    if (top < lim) scrollBy({ top: top - lim, behavior: 'instant' });
  });
  return { open, refresh: () => { if (zoneId && !el.hidden) render(false); } };
});
if (guide) window.__guide = guide;

/* Ask box (home): same engine and routing as the palette */
// Phones: the list opens above the field when there is more room there, clear of the header, the dock and the keyboard.
// Wider screens: below the field, or above it when less than 220px is left below (VIS-12, RES-04).
function askPlace() {
  const list = $('#askList'), form = $('#askForm'), field = $('.ask-field'), heroEl = $('.hero'); if (!list || !form || !field) return;
  const f = field.getBoundingClientRect(), hb = topBar ? Math.max(0, topBar.getBoundingClientRect().bottom) : 0;
  if (!phone()) {
    const below = innerHeight - f.bottom - 26, up = below < 220;
    form.classList.toggle('up', up);
    list.style.maxHeight = Math.max(120, Math.min(360, up ? f.top - hb - 26 : below)) + 'px';
    return;
  }
  const vv = window.visualViewport, upRoom = f.top - Math.max(hb, vv ? vv.offsetTop : 0);
  const dk = $('.dock'), down = Math.min(vv ? vv.offsetTop + vv.height : innerHeight, dk ? dk.getBoundingClientRect().top : innerHeight, heroEl ? heroEl.getBoundingClientRect().bottom : innerHeight) - f.bottom;
  form.classList.toggle('up', upRoom >= down);
  let h = Math.max(120, Math.min(360, Math.max(upRoom, down) - 20));
  if (upRoom >= down) { // a full-height list would stop half-way over the scene name: end it just below the name instead
    const lbl = $('.hero-dot[aria-current] .lbl');
    if (lbl) { const c = lbl.getBoundingClientRect(), t = f.top - 10 - h; if (t > c.top - 44 && t < c.bottom + 6) h = f.top - 16 - c.bottom; }
  }
  list.style.maxHeight = h + 'px';
}
ask = mod('ask', function askBox() {
  const form = $('#askForm'), input = $('#askInput'), list = $('#askList'); if (!form || !input || !list) return null;
  const heroEl = $('.hero');
  const box = combobox(input, list, { onPick: o => route(o), place: askPlace, onShow: on => { if (heroEl) heroEl.classList.toggle('ask-up', on && form.classList.contains('up')); } });
  if (phone()) input.placeholder = 'Heel pain, bunion…'; // the long example does not fit
  form.addEventListener('submit', e => { e.preventDefault(); const o = box.first(); if (o) route(o); });
  return box;
});

/* Proof numbers count up (home) */
mod('proof', function proof() {
  const nums = $$('[data-count]'); if (!nums.length) return null;
  if (reduceMotion || !window.IntersectionObserver) return {};
  const io = new IntersectionObserver(es => es.forEach(en => {
    if (!en.isIntersecting) return; io.unobserve(en.target);
    const el = en.target, to = +el.dataset.count, suf = el.dataset.suffix || '', t0 = performance.now();
    const step = t => { const p = Math.min(1, (t - t0) / 1400), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(to * e) + suf; if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: .6 });
  nums.forEach(n => io.observe(n));
  return {};
});

/* "Where it hurts" teaser (home): the little foot pings twice when it comes into view */
mod('where', function whereTeaser() {
  const sec = $('#where'), mini = $('.mini-foot'); if (!sec || !mini) return null;
  if (reduceMotion || !window.IntersectionObserver) return {};
  const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { mini.dataset.pulse = ''; io.disconnect(); } }, { threshold: .3 });
  io.observe(sec);
  return {};
});

/* Cards: light follows the pointer, slight tilt */
mod('tilt', function tilt() {
  const cards = $$('.card-btn, .tx-card'); if (!cards.length) return null;
  if (!fineHover || reduceMotion) return {};
  cards.forEach(c => {
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.setProperty('--mx', x * 100 + '%'); c.style.setProperty('--my', y * 100 + '%');
      c.style.transform = `rotateX(${(.5 - y) * 5}deg) rotateY(${(x - .5) * 6}deg)`;
    });
    c.addEventListener('pointerleave', () => { c.style.transform = ''; });
  });
  return {};
});

/* Reviews stepper (home): the stage keeps the height of its longest review (RES-13) */
mod('reviews', function reviews() {
  const box = $('#quote'), text = $('#quoteText'), name = $('#quoteName'), count = $('#quoteCount'); if (!box || !text || !name) return null;
  let q = 0;
  const pad = n => String(n).padStart(2, '0');
  const len = s => s.length > 200 ? 'l' : s.length > 130 ? 'm' : 's';
  const show = n => {
    q = (n + REVIEWS.length) % REVIEWS.length;
    text.textContent = REVIEWS[q].q; name.textContent = REVIEWS[q].n;
    box.dataset.len = len(REVIEWS[q].q); // longer reviews are set smaller on wide screens
    if (count) count.textContent = `${pad(q + 1)} / ${pad(REVIEWS.length)}`;
    box.classList.remove('fade-in'); void box.offsetWidth; box.classList.add('fade-in');
  };
  // An unseen copy at the same width tries every review; the tallest sets the stage
  const measure = () => {
    const c = box.cloneNode(true); c.removeAttribute('id'); $$('[id]', c).forEach(x => x.removeAttribute('id'));
    c.classList.remove('fade-in'); c.setAttribute('aria-hidden', 'true');
    Object.assign(c.style, { position: 'absolute', visibility: 'hidden', left: '-10000px', top: '0', width: getComputedStyle(box).width, minHeight: '0', animation: 'none' });
    box.parentNode.append(c);
    const p = c.querySelector('p'), f = c.querySelector('footer');
    let m = 0;
    REVIEWS.forEach(r => { c.dataset.len = len(r.q); if (p) p.textContent = r.q; if (f) f.textContent = r.n; m = Math.max(m, c.getBoundingClientRect().height); });
    c.remove();
    if (m) box.style.minHeight = Math.ceil(m) + 'px';
  };
  const prev = $('#qPrev'), next = $('#qNext');
  if (prev) prev.addEventListener('click', () => show(q - 1));
  if (next) next.addEventListener('click', () => show(q + 1));
  show(0); measure();
  let mw = innerWidth;
  if (document.fonts) document.fonts.ready.then(measure);
  addEventListener('resize', () => { if (innerWidth !== mw) { mw = innerWidth; measure(); } });
  new MutationObserver(measure).observe(document.documentElement, { attributes: true, attributeFilter: ['data-size'] });
  return { show };
});

/* Treatment index (treatments): the groups are baked; the filter shows one category (?cat=) */
txFilter = mod('txFilter', function treatmentFilter() {
  const filter = $('#txFilter'); if (!filter) return null;
  const groups = $$('.tx-group');
  const set = (cat, keep) => {
    if (cat && !valid.cat(cat)) cat = '';
    $$('button', filter).forEach(x => x.setAttribute('aria-pressed', String((x.dataset.cat || '') === cat)));
    groups.forEach(g => { g.hidden = !!cat && g.dataset.cat !== cat; });
    if (keep) { const u = new URL(location.href); if (cat) u.searchParams.set('cat', cat); else u.searchParams.delete('cat'); history.replaceState(history.state, '', u); }
  };
  filter.addEventListener('click', e => { const b = e.target.closest('[data-cat]'); if (b) set(b.dataset.cat, true); });
  return { set };
});

/* Treatment pages: the Call button names the chosen office (CONTRACT 4) */
treatment = mod('treatment', function treatmentPage() {
  const root = $('#txHero'), call = $('#txCall'); if (!root || !call) return null;
  return { call() { const l = offOf(state.picked) || LOCATIONS[0], h = `${PHONE}<span>Call ${esc(officeName(l))}</span> <span class="nw">${esc(l.phone)}</span>`; call.href = tel(l.phone); if (call.innerHTML !== h) call.innerHTML = h; } };
});

/* Care finder (find-care): anatomical right foot, plantar view */
finder = mod('finder', function careFinder() {
  const root = $('#finder'); if (!root) return null;
  const svg = $('#footSvg'), foot = $('#foot'), list = $('#zoneList'), panel = $('#zonePanel');
  const cap = $('#footCap'), gait = $('#gait'), gaitWalk = $('#gaitWalk');
  const views = $('#footViews'), stage = foot.parentNode;
  const EMPTY = panel.innerHTML;
  const { VB, POS, SOLE, TOES } = B_FOOT; // shared with the build (b-data.js)
  const toeEl = cls => TOES.map(([cx, cy, rx, ry, r]) => `<ellipse class="${cls}" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${r} ${cx} ${cy})"/>`).join('');
  // Bones: [x1, y1, x2, y2, width]
  const LONG = [
    [95, 262, 76, 166, 15], [113, 266, 112, 150, 9], [132, 268, 137, 156, 8.5], [153, 298, 160, 168, 8], [172, 300, 184, 178, 8], // metatarsals 1–5
    [78, 150, 86, 108, 12], [87, 100, 90, 76, 11],                                     // big toe: 2 phalanges
    [113, 140, 118, 112, 7], [119, 106, 121, 92, 6], [122, 87, 123, 79, 5],            // 2nd toe: 3
    [138, 150, 143, 126, 6.5], [144, 120, 147, 108, 5.5], [148, 103, 150, 95, 4.5],    // 3rd
    [160, 162, 166, 142, 6], [167, 137, 170, 126, 5], [171, 121, 173, 115, 4],         // 4th
    [184, 172, 188, 158, 5.5], [189, 153, 191, 147, 4.5], [192, 142, 193, 138, 3.5],   // 5th
  ];
  const HEADS = [[76, 164, 11], [112, 148, 7.5], [137, 154, 7], [160, 166, 6.5], [184, 176, 6.5]];
  const BONES = `
    <g class="bones">
      <path class="fascia" d="M118 430 70 172Q128 146 188 184L140 430Z"/>
      <path class="bone calc" d="M128 455C108 455 98 440 98 420C98 398 104 378 112 362C120 348 132 338 146 336C160 336 168 348 168 366C168 392 162 420 154 440C148 452 140 455 128 455Z"/>
      <ellipse class="bone" cx="110" cy="332" rx="18" ry="15"/>
      <ellipse class="bone" cx="101" cy="303" rx="17" ry="10" transform="rotate(-14 101 303)"/>
      <rect class="bone" x="146" y="300" width="30" height="38" rx="8" transform="rotate(-12 161 319)"/>
      <rect class="bone" x="86" y="270" width="18" height="24" rx="5"/>
      <rect class="bone" x="106" y="273" width="15" height="20" rx="4"/>
      <rect class="bone" x="123" y="274" width="18" height="24" rx="5"/>
      ${LONG.map(([a, b, c, d, w]) => `<line class="bone-l" x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke-width="${w}"/><line class="bone-c" x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke-width="${Math.max(1, w - 3.2)}"/>`).join('')}
      ${HEADS.map(([x, y, r]) => `<circle class="bone" cx="${x}" cy="${y}" r="${r}"/>`).join('')}
      <circle class="bone" cx="179" cy="304" r="6.5"/>
      <circle class="bone sesamoid" cx="70" cy="170" r="5"/><circle class="bone sesamoid" cx="83" cy="172" r="5"/>
    </g>`;
  // Pressure areas: id, x, y, radius, standing load (0–1)
  const LOAD = [
    ['heel', 127, 418, 42, 1], ['lat', 172, 305, 24, .32], ['m1', 76, 164, 22, .7], ['m23', 122, 155, 28, .85],
    ['m45', 172, 172, 21, .5], ['hal', 88, 84, 19, .55], ['t2', 126, 84, 11, .3], ['t3', 150, 100, 9, .2],
  ];
  // Centre-of-pressure path during stance: heel → outer midfoot → across the ball → big toe
  const COP = [[129, 440], [138, 392], [156, 330], [160, 262], [144, 200], [116, 166], [92, 120], [88, 84]];
  svg.innerHTML = `
    <defs>
      <radialGradient id="glowGrad"><stop offset="0" stop-color="#E5C47F" stop-opacity=".95"/><stop offset=".55" stop-color="#E5C47F" stop-opacity=".35"/><stop offset="1" stop-color="#E5C47F" stop-opacity="0"/></radialGradient>
      <radialGradient id="heat"><stop offset="0" stop-color="#B8432E"/><stop offset=".35" stop-color="#D9822F" stop-opacity=".9"/><stop offset=".7" stop-color="#E5C47F" stop-opacity=".55"/><stop offset="1" stop-color="#9FB58C" stop-opacity="0"/></radialGradient>
      <linearGradient id="skinGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FBF1E4"/><stop offset="1" stop-color="#F0DCC4"/></linearGradient>
      <radialGradient id="padGrad"><stop offset="0" stop-color="#E9CBAA" stop-opacity=".7"/><stop offset="1" stop-color="#E9CBAA" stop-opacity="0"/></radialGradient>
      <radialGradient id="archGrad"><stop offset="0" stop-color="#C9A27A" stop-opacity=".35"/><stop offset="1" stop-color="#C9A27A" stop-opacity="0"/></radialGradient>
      <linearGradient id="fasciaGrad" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#E5C47F" stop-opacity=".55"/><stop offset="1" stop-color="#E5C47F" stop-opacity=".08"/></linearGradient>
      <clipPath id="footClip"><path d="${SOLE}"/>${TOES.map(([cx, cy, rx, ry, r]) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${r} ${cx} ${cy})"/>`).join('')}</clipPath>
      <filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter>
      <clipPath id="lensClip"><circle id="lensC" r="40"/></clipPath>
      <radialGradient id="calcGrad" cx=".47" cy=".52" r=".56"><stop offset=".3" stop-color="#CDB98E"/><stop offset=".72" stop-color="#EBDDC0"/><stop offset=".9" stop-color="#FCF8EE"/></radialGradient>
    </defs>
    <g class="skin">${toeEl('sole')}<path class="sole" d="${SOLE}"/></g>
    <g class="pads" clip-path="url(#footClip)">
      <ellipse cx="127" cy="420" rx="34" ry="30" fill="url(#padGrad)"/><ellipse cx="96" cy="286" rx="22" ry="62" fill="url(#archGrad)"/><ellipse cx="124" cy="166" rx="58" ry="20" fill="url(#padGrad)"/>
      ${TOES.map(([cx, cy, rx, ry]) => `<ellipse cx="${cx}" cy="${cy - ry * .45}" rx="${rx * .8}" ry="${ry * .4}" fill="url(#padGrad)"/>`).join('')}
      <path class="crease" d="M74 132C104 128 136 138 160 152C174 160 184 166 190 172"/>
    </g>
    ${BONES}
    ${Object.entries(POS).map(([id, [x, y]]) => `<circle class="glow" data-g="${id}" cx="${x}" cy="${y}" r="42"/>`).join('')}
    <g class="xray" clip-path="url(#lensClip)">${toeEl('film')}<path class="film" d="${SOLE}"/>${BONES.replace('class="bones"', 'class="xbones"')}</g>
    <g class="heat" clip-path="url(#footClip)"><g filter="url(#soft)">${LOAD.map(([id, x, y, r]) => `<circle data-h="${id}" cx="${x}" cy="${y}" r="${r}" fill="url(#heat)" opacity="0"/>`).join('')}</g></g>
    <g class="cop"><polyline class="cop-path" points="${COP.map(p => p.join(',')).join(' ')}"/><circle class="cop-dot" r="5.5" cx="${COP[0][0]}" cy="${COP[0][1]}"/></g>
    <g class="skin-line">${toeEl('outline')}<path class="outline" d="${SOLE}"/></g>`;

  // The area buttons are in the page; the spots on the drawing are for pointers only: hidden from assistive tech, never focused (A11-14)
  ZONES.forEach(z => {
    const p = POS[z.id]; if (!p) return;
    const h = document.createElement('button');
    h.type = 'button'; h.className = 'hot'; h.dataset.zone = z.id; h.setAttribute('aria-pressed', 'false');
    h.setAttribute('aria-hidden', 'true'); h.tabIndex = -1;
    h.style.left = ((p[0] - VB[0]) / VB[2] * 100) + '%'; h.style.top = ((p[1] - VB[1]) / VB[3] * 100) + '%';
    h.addEventListener('mousedown', e => e.preventDefault()); // a click does not move focus onto a hidden control
    foot.append(h);
  });

  /* Views: skin, bones, pressure (standing or walking) */
  const heat = Object.fromEntries(LOAD.map(([id]) => [id, svg.querySelector(`[data-h="${id}"]`)]));
  const base = Object.fromEntries(LOAD.map(([id, , , , l]) => [id, l]));
  const dot = svg.querySelector('.cop-dot'), copPath = svg.querySelector('.cop-path');
  const CAP = {
    skin: 'Sole of the right foot. <span class="cap-x">The big toe is on the inner side.</span> <span class="cap-lens">' + (fineHover ? 'Move the magnifying glass to see the bones underneath.' : 'The glass shows the bones under the area you choose.') + '</span>',
    bones: 'The foot has 26 bones: 7 tarsal bones in the heel, ankle and midfoot, 5 long metatarsals and 14 in the toes, plus two small sesamoids under the big toe. <span class="cap-x">The gold band is the plantar fascia, the ligament behind most heel pain.</span>',
    stand: 'Standing still, your weight rests on the heel and the ball of the foot. The inner arch carries almost none.',
  };
  let view = 'skin', mode = 'stand', phase = 0, playing = !reduceMotion, raf = 0, last = 0, walked = 0;
  stage.dataset.sizer = CAP.bones.replace(/<.+?>/g, ''); // the plate reserves room for its longest caption, so views do not resize it
  const LEAD = CAP.bones.split(' <')[0]; // phones show first sentences only: this is the longest of them (see hold)
  const bell = (t, c, w) => Math.exp(-((t - c) * (t - c)) / (2 * w * w));
  const PERIOD = 3600, STANCE = .62, REST_AT = .55; // stance is about 60% of a walking step; slowed down to follow. Walking rests at push-off.
  function walkLoads(t) {
    if (t > STANCE) return null; // swing: the foot is in the air
    const s = t / STANCE;
    return { heel: bell(s, .12, .13), lat: bell(s, .36, .14) * .55, m45: bell(s, .55, .14) * .65, m23: bell(s, .66, .15), m1: bell(s, .78, .12) * .9, hal: bell(s, .9, .08), t2: bell(s, .88, .08) * .5, t3: bell(s, .84, .08) * .35 };
  }
  function phaseName(t) {
    if (t > STANCE) return 'Swing: the foot is in the air, so there is no pressure.';
    const s = t / STANCE;
    return s < .15 ? 'Heel strike: the heel takes the first impact.' : s < .45 ? 'Foot flat: weight rolls along the outer edge of the foot.' : s < .75 ? 'Heel rise: the load moves across the ball of the foot.' : 'Push-off: the big toe drives you forward.';
  }
  function copAt(s) {
    const n = COP.length - 1, f = Math.min(.999, Math.max(0, s)) * n, i = Math.floor(f), k = f - i;
    return [COP[i][0] + (COP[i + 1][0] - COP[i][0]) * k, COP[i][1] + (COP[i + 1][1] - COP[i][1]) * k];
  }
  // Draws one moment of a walking step (t: 0 to 1, stance ends at STANCE): the loads and the centre-of-pressure dot
  function drawWalk(t) {
    const L = walkLoads(t);
    LOAD.forEach(([id]) => heat[id].setAttribute('opacity', L ? Math.min(1, L[id]).toFixed(3) : 0));
    if (L) { const [x, y] = copAt(t / STANCE); dot.setAttribute('cx', x); dot.setAttribute('cy', y); }
    return L;
  }
  const playBtn = $('#gaitPlay'), playLbl = $('#gaitPlayLbl'), phaseIn = $('#gaitPhase');
  function paint() {
    if (view !== 'pressure') return;
    if (mode === 'stand') { LOAD.forEach(([id]) => heat[id].setAttribute('opacity', base[id])); return; }
    const L = drawWalk(phase);
    foot.classList.toggle('swing', !L);
    phaseIn.value = Math.round(phase * 100); phaseIn.setAttribute('aria-valuetext', phaseName(phase));
    if (!playing) cap.textContent = phaseName(phase);
  }
  // Walking stops by itself after three full steps, resting at push-off (MOT-07)
  function tick(t) {
    const dt = last ? Math.min(t - last, 80) : 0; last = t;
    const np = phase + dt / PERIOD;
    if (np >= 1) walked++;
    phase = np % 1;
    if (walked >= 3 && phase >= REST_AT) { phase = REST_AT; raf = 0; setPlaying(false); return; }
    paint();
    raf = requestAnimationFrame(tick);
  }
  function setPlaying(p) {
    playing = p; cancelAnimationFrame(raf); raf = 0; last = 0;
    if (p) walked = 0;
    playBtn.setAttribute('aria-pressed', String(!p)); playLbl.textContent = p ? 'Pause walking' : 'Play walking';
    if (p && view === 'pressure' && mode === 'walk') { cap.textContent = 'Walking, slowed down. Pause or drag the slider to study one moment.'; raf = requestAnimationFrame(tick); }
    else paint();
  }
  function setView(v) {
    stepEnd(); view = v;
    $$('button', views).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === v)));
    foot.className = 'foot view-' + v + (v === 'pressure' ? ' mode-' + mode : '');
    stage.dataset.show = v; // state lives in data attributes: className is overwritten here and in setMode
    gait.hidden = v !== 'pressure';
    if (v === 'pressure') setMode(mode); else { cancelAnimationFrame(raf); raf = 0; cap.innerHTML = CAP[v]; }
  }
  function setMode(m) {
    stepEnd(); mode = m;
    $$('[data-mode]', gait).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === m)));
    foot.className = 'foot view-pressure mode-' + m;
    gaitWalk.hidden = m !== 'walk';
    copPath.style.display = dot.style.display = m === 'walk' ? '' : 'none';
    if (m === 'stand') { cancelAnimationFrame(raf); raf = 0; cap.textContent = CAP.stand; paint(); }
    else setPlaying(playing);
  }
  views.addEventListener('click', e => { const b = e.target.closest('[data-view]'); if (b) setView(b.dataset.view); });
  gait.addEventListener('click', e => { const b = e.target.closest('[data-mode]'); if (b) setMode(b.dataset.mode); });
  playBtn.addEventListener('click', () => setPlaying(!playing));
  phaseIn.addEventListener('input', () => { const v = phaseIn.value / 100; if (playing) setPlaying(false); phase = v; paint(); }); // read first: pausing repaints the slider at the old phase
  new IntersectionObserver(([en]) => { lensSeen(en.isIntersecting); cancelAnimationFrame(raf); raf = 0; if (en.isIntersecting && view === 'pressure' && mode === 'walk' && playing) { last = 0; raf = requestAnimationFrame(tick); } }).observe(foot); // cancel first: never two loops, so Pause always stops it
  if (reduceMotion) setPlaying(false);

  /* X-ray glass: a ring that shows the bones under the skin. It follows a mouse over the foot and rides to the chosen
     area; touch and pen only get the ride. It is never a control (aria-hidden, pointer-events: none), so taps and
     swipes pass through. Sizes are percentages of the foot, so nothing needs measuring or a resize handler. */
  const lens = document.createElement('div'); lens.className = 'lens'; lens.setAttribute('aria-hidden', 'true');
  lens.innerHTML = '<span class="lens-ring"></span><span class="lens-out"></span>'; foot.append(lens);
  const clipC = svg.querySelector('#lensC'), lensOut = lens.lastChild;
  const REST = [148, 234]; // over the long bones behind the ball of the foot, clear of every spot's tap target
  const LENS_AT = { nails: [90, 86], toes: [146, 118], bunion: [76, 160], ball: [126, 160], arch: [104, 294], heel: [120, 420], achilles: [128, 444], ankle: [170, 358] };
  // The label names the bone drawn nearest the centre of the glass, if one lies within 12 units: [x1, y1, x2, y2, radius, name]
  const NAMES = ['Toe bones', 'Metatarsals', 'Midfoot bones', 'Heel bone', 'Big-toe joint', ''];
  const UNDER = [[77, 155, 76, 170, 12, 4], [110, 332, 110, 332, 16, 5], [141, 366, 129, 425, 30, 3], [95, 282, 132, 286, 11, 2], [92, 305, 110, 301, 9, 2], [163, 309, 159, 329, 15, 2], [179, 304, 179, 304, 6.5, 1],
    ...HEADS.map(([x, y, r]) => [x, y, x, y, r, 1]), ...LONG.map(([a, b, c, d, w], i) => [a, b, c, d, w / 2, i < 5 ? 1 : 0])];
  const under = (x, y) => {
    let best = 12, n = 5;
    for (const [a, b, c, d, r, k] of UNDER) {
      const l = (c - a) ** 2 + (d - b) ** 2, t = l && Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / l));
      const q = Math.max(0, Math.hypot(x - a - t * (c - a), y - b - t * (d - b)) - r);
      if (q < best) { best = q; n = k; }
    }
    return NAMES[n];
  };
  let lx = REST[0], ly = REST[1], goal = REST, tau = 95, lraf = 0, llast = 0, ptr = null, seen = false, quiet = false, named = '';
  function lensPlace(x, y) {
    lx = x; ly = y;
    clipC.setAttribute('cx', x.toFixed(1)); clipC.setAttribute('cy', y.toFixed(1)); // cx and cy, not a transform: Safari
    lens.style.transform = `translate(${((x - 125) * 1.25).toFixed(2)}%,${((y - 265) * 1.25).toFixed(2)}%)`; // per cent of the ring: 80 units across
    lens.style.setProperty('--lx', ((x - 50) / 150).toFixed(3)); // the label leans inward near either side, so it stays on the foot
    const n = ptr && !quiet ? under(x, y) : ''; // a name only while a mouse is over the foot, never after a ride
    if (n && n !== named) lensOut.textContent = named = n;
    foot.toggleAttribute('data-lens', !!n); lens.toggleAttribute('data-flip', y < 112);
  }
  // One update per frame, and only while the glass still has somewhere to go
  function lensStep(t) {
    if (ptr) { const r = foot.getBoundingClientRect(); goal = [VB[0] + (ptr[0] - r.left) / r.width * VB[2], VB[1] + (ptr[1] - r.top) / r.height * VB[3]]; }
    const gx = Math.max(50, Math.min(200, goal[0])), gy = Math.max(70, Math.min(450, goal[1]));
    const k = reduceMotion ? 1 : 1 - Math.exp(-Math.min(llast ? t - llast : 16, 50) / tau); llast = t;
    let x = lx + (gx - lx) * k, y = ly + (gy - ly) * k;
    if (Math.hypot(gx - x, gy - y) < .4) { x = gx; y = gy; lraf = 0; } else lraf = requestAnimationFrame(lensStep);
    lensPlace(x, y);
  }
  const lensGo = () => { if (seen && !lraf) { llast = 0; lraf = requestAnimationFrame(lensStep); } };
  const lensHome = () => { goal = LENS_AT[foot.dataset.at] || REST; tau = 95; if (reduceMotion) lensStep(0); else lensGo(); }; // about half a second; a jump with reduced motion
  const lensFree = () => { ptr = null; lensHome(); }; // the pointer no longer holds the glass
  function lensSeen(on) { seen = on; if (on) lensGo(); else { cancelAnimationFrame(lraf); lraf = 0; if (ptr) lensFree(); } } // nothing runs while the foot is off screen
  foot.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || view === 'bones' || foot.dataset.step) return; if (!ptr) quiet = false; ptr = [e.clientX, e.clientY]; tau = 28; lensGo(); });
  foot.addEventListener('pointerleave', () => { if (ptr) lensFree(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && foot.hasAttribute('data-lens')) { quiet = true; foot.removeAttribute('data-lens'); } });
  lensPlace(lx, ly); cap.innerHTML = CAP.skin;

  /* Arrival. The first time the whole sole is in clear view after the page has arrived, the foot takes one step, heel to toe:
     the Pressure view's own layers shown through the skin for 1.6s (#foot[data-step]), each spot swelling as the load passes it
     (.hot[data-load]). Once per tab (sessionStorage ifa-b-stepped), never with reduced motion. Then the spots pulse twice
     (as on every later arrival, until an area is chosen) and the compass turns once. stepped: 0 not yet, 1 stepping, 2 done. */
  const hots = $$('.hot', foot), TREAD = { achilles: 0, heel: .1, ankle: .28, arch: .38, ball: .66, bunion: .76, toes: .84, nails: .92 }; // how far into the step the load is when each spot answers
  let chosen = false, ratio = 0, stepped = reduceMotion || store.sget('ifa-b-stepped') === '1' ? 2 : 0, step0 = 0, stepRaf = 0, stepT = 0;
  const pulse = () => { if (stepped > 1 && ratio >= .4 && !chosen) foot.dataset.pulse = ''; else delete foot.dataset.pulse; };
  function stepFrame() {
    const p = Math.min(1, (performance.now() - step0) / 1600), s = p * p * (3 - 2 * p); // lingers on the heel and on the big toe
    drawWalk(s * STANCE);
    hots.forEach(h => { const a = TREAD[h.dataset.zone]; h.toggleAttribute('data-load', s >= a && s < a + .2); });
    if (p < 1) stepRaf = requestAnimationFrame(stepFrame); else stepEnd();
  }
  // Ends a running step (CSS fades the heat out; the drawing is reset once it has gone) and rules out a later one
  function stepEnd() {
    if (stepped === 1) {
      cancelAnimationFrame(stepRaf); clearTimeout(stepT); delete foot.dataset.step;
      hots.forEach(h => h.removeAttribute('data-load'));
      setTimeout(() => { if (view !== 'pressure') { drawWalk(1); dot.setAttribute('cx', COP[0][0]); dot.setAttribute('cy', COP[0][1]); } }, 900);
    }
    if (stepped < 2) { stepped = 2; pulse(); }
  }
  const stepStop = () => { if (stepped === 1) stepEnd(); };
  // The clear part of the screen: from under the header to the dock (phones) or the end of the screen
  const clear = () => { const dk = $('.dock'); return [topBar ? Math.max(0, topBar.getBoundingClientRect().bottom) : 0, dk && getComputedStyle(dk).position === 'fixed' ? dk.getBoundingClientRect().top : innerHeight]; };
  /* The step starts once the sole, from the tip of the big toe (y 60 in the drawing) to the end of the heel (465), is all
     in the clear, so the heel strike is never under the dock or off the screen. A foot too tall for that starts at 60% in view. */
  function arrive() {
    if (stepped) return removeEventListener('scroll', arrive);
    if (!ratio || !__b.arrived) return; // never before the page has arrived (deep links settle first)
    const r = foot.getBoundingClientRect(), k = r.height / VB[3], a = r.top + (60 - VB[1]) * k, b = r.top + (465 - VB[1]) * k, [top, end] = clear();
    if (b - a > end - top ? ratio < .6 : a < top || b > end) return;
    stepped = 1; step0 = performance.now(); foot.dataset.step = 1; store.sset('ifa-b-stepped', '1'); if (ptr) lensFree(); // the glass waits at its resting place
    stepRaf = requestAnimationFrame(stepFrame); stepT = setTimeout(stepStop, 2500); // the timer ends it even if frames stop coming
  }
  if (!stepped) { addEventListener('scroll', arrive, { passive: true }); document.addEventListener('b:arrived', arrive, { once: true }); }
  new IntersectionObserver(([en]) => {
    ratio = en.intersectionRatio;
    if (ratio >= .4) root.dataset.seen = '';
    if (en.isIntersecting) arrive(); else stepStop();
    pulse();
  }, { threshold: [0, .4, .6] }).observe(foot);
  // Using the finder ends the step at once, and so does leaving the tab: nothing is ever left half-way
  ['pointerdown', 'keydown', 'focusin'].forEach(t => root.addEventListener(t, stepStop, true));
  document.addEventListener('visibilitychange', stepStop);

  let shown = null;
  function setZone(id) {
    const z = ZONES.find(x => x.id === id); if (!z) return;
    stepEnd();
    if (view === 'pressure' && mode === 'walk' && playing) setPlaying(false); // the answer needs the eye, not the loop (MOT-07)
    $$('.zone-btn, .hot', root).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.zone === id)));
    $$('.glow', svg).forEach(g => g.classList.toggle('on', g.dataset.g === id));
    chosen = true; delete foot.dataset.pulse;
    foot.dataset.at = id; // 'skin' has no single spot: CSS outlines the whole foot instead
    if (!ptr) lensHome(); // the glass rides to the chosen area, whichever way it was chosen
    if (shown === id) return; // the same answer is not written again, so it is not read out again (A11-13)
    shown = id;
    const tx = txOf(z.tx), dx = dxOf(z.tx);
    // find-care/ is the finder's own page: the answer comes straight under its h1, so the outline levels are 2 and 3 (axe
    // heading-order); the elements stay h3 and h4, which the styles and the contract name (#zonePanel h3)
    panel.innerHTML = `<div class="fade-in">
      <h3 tabindex="-1" aria-level="2">${esc(z.label)}</h3><p class="desc">${esc(z.desc)}</p>
      <h4 aria-level="3">It could be</h4>${pills(conds(z))}
      <h4 aria-level="3">How we treat it</h4>${tx.map(s => txRow(s, false)).join('')}
      ${dx.length ? `<h4 aria-level="3">Tests in the office</h4>${dx.map(s => txRow(s, false)).join('')}` : ''}
      <a class="btn btn-ink" href="${href('book')}">Book a visit ${ARR}</a></div>`;
  }
  function clearZone() {
    shown = null; chosen = false;
    $$('.zone-btn, .hot', root).forEach(b => b.setAttribute('aria-pressed', 'false'));
    $$('.glow', svg).forEach(g => g.classList.remove('on'));
    delete foot.dataset.at; if (!ptr) lensHome();
    panel.innerHTML = EMPTY; pulse();
  }
  /* Keep cause and effect on one screen. far: arriving from outside the finder, so put the view switch (phones) or the plate
     (wider) just under the header first. Then scroll only as far as the answer's title needs to clear the dock. When there
     is room, the chosen spot stays below the header; when there is not, the answer wins (FUN-02, A11-02, RES-02, RES-05).
     btn: the list button that was used; it stays at least 8px under the header unless that would leave the title under the dock. */
  function land(far, btn, instant) {
    const h = panel.querySelector('h3'); if (!h) return;
    const [top, end] = clear(), floor = end - 10;
    const hot = foot.querySelector('.hot[aria-pressed="true"]'), room = hot ? hot.getBoundingClientRect().top - top : 1e5; // how far the page may rise before the spot meets the header
    // the title's resting place, from the panel's own box (the new answer is still fading in)
    const tTop = panel.getBoundingClientRect().top + parseFloat(getComputedStyle(panel).paddingTop), tEnd = tTop + h.offsetHeight;
    let dy = far ? views.getBoundingClientRect().top - top - (innerWidth > 720 ? 62 : 10) : 0;
    if (far && innerWidth > 720) { const s = stage.getBoundingClientRect(); dy += Math.max(0, Math.min(s.top - dy - top - 8, s.bottom - dy - end + 4)); } // closer to the header, as near as 8px, if the plate would otherwise end below the screen
    const slack = room - (tEnd - end); // what would be left over with the spot at the header and the title on the dock
    if (tEnd - dy > floor) dy = slack < 0 ? Math.max(dy, tEnd - floor) : Math.max(dy, Math.min(tEnd - floor, room - Math.min(8, slack * 4 / 9)));
    else if (tTop - dy < top + 12) dy = tTop - top - 12;
    if (btn) { const capDy = btn.getBoundingClientRect().top - top - 8; if (dy > capDy) dy = Math.max(capDy, tEnd - floor); }
    if (Math.abs(dy) > 2) scrollBy({ top: dy, behavior: how(instant) });
  }
  /* Phones: an unseen copy of the longest first sentence (b.css) holds the caption's row, so Skin and Bones leave the answer
     where it is. Only where the screen can afford that row: the topmost spot and the answer's title must still fit between
     header and dock, or the held room would push the answer behind the dock. */
  const SHORT = matchMedia('(max-width: 720px) and (max-height: 760px)'); // b.css RES-12: there the Bones caption lies over the plate, so the row holds the longest of the others, Standing
  function hold() {
    stage.dataset.lead = SHORT.matches ? CAP.stand : LEAD;
    const [top, end] = clear(), title = parseFloat(getComputedStyle(panel).paddingTop) + 2.3 * parseFloat(getComputedStyle(document.documentElement).fontSize);
    if (panel.getBoundingClientRect().top - gait.offsetHeight + title - Math.min(...hots.map(h => h.getBoundingClientRect().top)) > end - top) stage.dataset.lead = '';
  }
  let heldW = 0;
  const rehold = () => { if (heldW !== innerWidth) { heldW = innerWidth; hold(); } }; // not when only the height changes: phone toolbars come and go during a scroll
  rehold(); addEventListener('resize', rehold); SHORT.addEventListener('change', hold);
  if (document.fonts) document.fonts.ready.then(hold);
  new MutationObserver(hold).observe(document.documentElement, { attributes: true, attributeFilter: ['data-size'] }); // the text size changes what fits
  /* The one way in from anywhere else (research links, search, ?zone=). The live region stays quiet: focus reads the answer. */
  function show(id, { focus = true, instant = false } = {}) {
    if (!valid.zone(id)) return;
    panel.setAttribute('aria-live', 'off');
    ptr = null; setZone(id); land(true, null, instant);
    const h = panel.querySelector('h3'); if (focus && h) h.focus({ preventScroll: true });
    setTimeout(() => panel.setAttribute('aria-live', 'polite'), 0);
  }
  const keepZone = id => { const u = new URL(location.href); u.searchParams.set('zone', id); history.replaceState(history.state, '', u); };
  // A tap on the foot that misses every spot picks the nearest one within about 40px; further away it does nothing
  function nearest(e) {
    const r = foot.getBoundingClientRect(), k = r.width / VB[2]; let best = 40, id;
    for (const z in POS) { const d = Math.hypot(r.left + (POS[z][0] - VB[0]) * k - e.clientX, r.top + (POS[z][1] - VB[1]) * k - e.clientY); if (d < best) { best = d; id = z; } }
    return id;
  }
  root.addEventListener('click', e => {
    const b = e.target.closest('.zone-btn, .hot'), id = b ? b.dataset.zone : foot.contains(e.target) && nearest(e);
    if (!id) return;
    const fromList = !!b && !foot.contains(b);
    if (fromList) ptr = null;
    setZone(id); land(false, fromList ? b : null); keepZone(id);
  });
  // Pointing at or focusing a name swells its spot, and the other way round
  const near = on => e => { const b = e.target.closest && e.target.closest('.zone-btn, .hot'); if (b) $$(`.zone-btn[data-zone="${b.dataset.zone}"], .hot[data-zone="${b.dataset.zone}"]`, root).forEach(x => x.toggleAttribute('data-near', on)); };
  ['pointerover', 'focusin'].forEach(t => root.addEventListener(t, near(true)));
  ['pointerout', 'focusout'].forEach(t => root.addEventListener(t, near(false)));
  /* "See how we treat …" in the research cards: the answer comes up here, and Back returns to the card (FUN-08) */
  const truths = $('#truths');
  if (truths) truths.addEventListener('click', e => {
    const a = e.target.closest('.truth-go[data-goto-zone]'); if (!a || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const id = a.dataset.gotoZone; if (!valid.zone(id)) return;
    e.preventDefault();
    history.pushState(null, '', href('findCare', { zone: id }));
    show(id);
  });
  addEventListener('popstate', () => { const id = new URLSearchParams(location.search).get('zone'); if (valid.zone(id)) setZone(id); else if (shown) clearZone(); });
  return { setZone, setView, setMode, show, glyph: B_GLYPH };
});
if (finder) { window.__foot = finder; window.__setZone = finder.setZone; }

/* Doctors (doctors): cards are baked; the full story opens in a sheet */
docs = mod('docs', function doctors() {
  const root = $('#docs'), sheet = $('#sheet'), sheetBody = $('#sheetBody'); if (!root || !sheet || !sheetBody) return null;
  const mono = d => esc(d.initials || d.name.split(' ').map(w => w[0]).join(''));
  const docRole = d => B_HONOURS.includes((d.tags || [])[0]) ? 'Podiatrist' : ((d.tags || [])[0] || 'Podiatrist');
  const docPills = d => { const tags = d.tags || []; return (B_HONOURS.includes(tags[0]) ? tags : tags.slice(1)).map(x => B_TAG_TEXT[x] || x); };
  let openY = null;
  const restore = () => { if (openY == null) return; const y = openY; openY = null; if (Math.abs(scrollY - y) > 1) scrollTo({ top: y, behavior: 'instant' }); };
  const setParam = slug => { const u = new URL(location.href); if (slug) u.searchParams.set('doctor', slug); else u.searchParams.delete('doctor'); if (u.href !== location.href) history.replaceState(history.state, '', u); };
  function open(n) {
    const d = DOCTORS[n]; if (!d) return;
    if (pal) pal.close();
    sheetBody.innerHTML = `
      <div class="sheet-doc"><div class="doc-portrait p${n % 4}" aria-hidden="true"><span class="doc-mono">${mono(d)}</span></div>
      <div><p class="eyebrow">${esc(docRole(d))}</p><h2 id="sheetTitle">Dr. ${esc(d.name)}, ${esc(d.cred)}</h2></div></div>
      <p class="lead">${esc(d.bio)}</p>
      <h3>Background</h3><ol>${(d.full || []).map(p => `<li><span>${esc(p)}</span></li>`).join('')}</ol>
      ${docPills(d).length ? `<h3>Highlights</h3>${pills(docPills(d))}` : ''}
      <a class="btn btn-ink btn-lg" href="${BOOK_URL}" target="_blank" rel="noopener">Book online<span class="sr"> (opens in a new tab)</span> ${ARR}</a>`;
    if (!sheet.open) { openY = scrollY; sheet.showModal(); fire('b:dialog'); }
    sheet.scrollTop = 0;
    setParam(B_DOC_SLUG(d));
  }
  const close = () => { if (sheet.open) sheet.close(); restore(); };
  const closeBtn = $('#sheetClose'); if (closeBtn) closeBtn.addEventListener('click', close);
  sheet.addEventListener('click', e => { if (e.target === sheet || e.target.closest('[data-close]')) close(); });
  sheet.addEventListener('close', () => { restore(); setParam(null); fire('b:dialog'); });
  addEventListener('pagehide', () => { if (sheet.open) close(); });
  document.addEventListener('click', e => { const b = e.target.closest('[data-doc]'); if (b) { e.preventDefault(); open(+b.dataset.doc); } });
  return { open, close, get isOpen() { return sheet.open; } };
});

/* Insurance (insurance): one answer for what is typed, tapped or asked for (spec 8.7, CONTRACT 9) */
insure = mod('insurance', function insurance() {
  const insSec = $('#insurance'), chips = $('#insChips'), input = $('#insInput'), out = $('#insResult'), next = $('#insNext'), card = $('#insCard');
  if (!insSec || !chips || !input || !out || !next || !card) return null;
  const more = $('#insMore');
  const setAll = all => {
    insSec.classList.toggle('all', all);
    if (more) { more.setAttribute('aria-expanded', String(all)); more.textContent = all ? 'Show fewer' : `See all ${INSURANCE.length} accepted plans`; }
  };
  setAll(false);
  if (more) more.addEventListener('click', () => setAll(!insSec.classList.contains('all')));
  const items = $$('li', chips), call = document.createElement('a');
  call.className = 'btn btn-ink';
  const wbr = s => esc(s).replace(/\//g, '/<wbr>'); // a long plan name may break after its slash (A11-09)
  // The Call button dials and names the office the visitor chose, or Astoria until they choose; the not-found sentence agrees with it.
  const nf = () => { const [n, ph] = callLine(); return `We could not match that to a plan on our list. Please call ${esc(n)}<a href="${tel(ph)}">${esc(ph)}</a> and we will check for you.`; };
  let shown = null, timer = 0;
  const office = () => {
    const l = offOf(state.picked) || LOCATIONS[0];
    call.href = tel(l.phone); call.innerHTML = `${PHONE}<span>Call ${esc(officeName(l))}</span> <span class="nw">${esc(l.phone)}</span>`;
    if (shown && shown.is === 'none') out.innerHTML = nf();
  };
  // A Yes needs one plan. Several matches are offered as choices, never as a Yes.
  function answer() {
    clearTimeout(timer); timer = 0;
    const raw = input.value, { is, plans } = insMatch(raw), say = raw.trim();
    const key = is + '|' + plans.join(',') + '|' + (is === 'pick' && plans.length > 1 ? say : '');
    card.dataset.q = raw;
    if (shown && shown.key === key) return;
    shown = { key, is };
    items.forEach((li, i) => {
      const on = is === 'yes' && INSURANCE[i] === plans[0];
      li.classList.toggle('hit', on); li.classList.toggle('maybe', is === 'pick' && plans.includes(INSURANCE[i]));
      const b = li.querySelector('button'); if (b) b.setAttribute('aria-pressed', String(on));
    });
    out.className = 'ins-result'; void out.offsetWidth; // a new answer: the tick may pop again
    if (is === 'yes') out.classList.add('yes');
    out.innerHTML = is === 'yes' ? wbr(`Yes, we accept ${plans[0]}.`)
      : is === 'pick' ? (plans.length === 1 ? wbr(`Did you mean ${plans[0]}?`) : `${plans.length} plans match “${esc(say)}”. Which one is yours?`)
      : is === 'none' ? nf() : '';
    if (is) card.dataset.is = is; else delete card.dataset.is;
    insSec.classList.toggle('asked', is === 'yes' || is === 'pick'); // phones fold the list away under an answer
    if (is === 'yes' || is === 'pick') setAll(false);
    office();
    // What comes with the answer sits outside the live region, so it is not read out twice.
    next.innerHTML = is === 'yes' ? `<p>Coverage varies by plan. Please call to confirm your benefits.</p><a class="btn btn-line" href="${href('book')}">Book a visit</a>`
      : is === 'pick' ? plans.map(p => `<button type="button" class="ins-pick">${wbr(p)}</button>`).join('') : '';
    if (is === 'yes') next.firstChild.after(call); else if (is === 'none') next.append(call);
  }
  input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(answer, 500); }); // typing answers after half a second of quiet
  const settle = () => { if (card.dataset.is) bringIntoView(card, { prefer: 'start' }); }; // RES-08: the answer clear of the header and the dock
  input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); answer(); settle(); } });
  input.addEventListener('change', () => { if (timer) answer(); settle(); });
  // A tapped plan answers for that plan; focus goes to the answer, so Call and Book come next and the phone keyboard stays closed.
  insSec.addEventListener('click', e => {
    const b = e.target.closest('.ins-pick'); if (!b) return;
    input.value = b.textContent; answer();
    out.focus({ preventScroll: true }); bringIntoView(card, { prefer: 'start' });
  });
  return { office, askNow: answer, ask: answer, fill(v) { input.value = v; answer(); } };
});

/* Offices (offices): choose an office, find the nearest, see it on the map */
offices = mod('offices', function officeList() {
  const list = $('#offList'), map = $('#offMap'), note = $('#nearNote'), nearBtn = $('#nearBtn'); if (!list) return null;
  // The map loads only on a wide screen once it is within a screen, and never before arrival is done (STA-04)
  const wide = matchMedia('(min-width: 721px)');
  let mapNear = false;
  const mapUrl = l => `https://www.google.com/maps?q=${encodeURIComponent('Ideal Foot & Ankle Group, ' + addr(l))}&z=15&output=embed`;
  const loadMap = () => { if (map && mapNear && wide.matches && map.dataset.src && map.getAttribute('src') !== map.dataset.src) map.src = map.dataset.src; }; // the same office again does not reload the map
  if (map && window.IntersectionObserver) document.addEventListener('b:arrived', () => new IntersectionObserver(([en]) => { mapNear = en.isIntersecting; loadMap(); }, { rootMargin: '100% 0px' }).observe(map), { once: true });
  wide.addEventListener('change', loadMap);
  const draw = () => {
    const order = state.dist ? [...LOCATIONS].sort((a, b) => state.dist[a.id] - state.dist[b.id]) : LOCATIONS;
    list.innerHTML = order.map(l => `
        <li class="off">
          <button class="off-btn" type="button" data-off="${l.id}" aria-pressed="${l.id === state.office}">
            <span class="nm">${esc(officeName(l))}</span><span class="tag">${state.dist ? `<span class="dist">${state.dist[l.id].toFixed(1)} mi</span><br>` : ''}${esc(l.tag)}</span>
            <span class="addr">${esc(l.street)}<br>${esc(l.city)}</span>
          </button>
          <div class="off-links">
            <a href="${tel(l.phone)}">${esc(l.phone)}</a>
            <a href="https://www.google.com/maps/dir/?api=1&amp;destination=${encodeURIComponent('Ideal Foot & Ankle Group, ' + addr(l))}" target="_blank" rel="noopener">Get directions<span class="sr"> (opens in a new tab)</span></a>
          </div>
        </li>`).join('');
  };
  const mark = () => {
    const l = offOf(state.office) || LOCATIONS[0];
    $$('[data-off]', list).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.off === l.id)));
    if (map) { map.title = `Map of the ${officeName(l)} office, ${l.street}`; map.dataset.src = mapUrl(l); loadMap(); }
  };
  const pick = (id, chosen = true) => { if (!valid.office(id)) return; if (chosen) choose(id); else { state.office = id; mark(); } };
  list.addEventListener('click', e => { const b = e.target.closest('[data-off]'); if (b) pick(b.dataset.off); });
  const hav = (a, b, c, d) => { const R = 3958.8, r = Math.PI / 180; const x = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); };
  if (nearBtn) nearBtn.addEventListener('click', () => {
    if (!navigator.geolocation) { if (note) note.textContent = 'Your browser cannot share your location. Choose an office from the list.'; return; }
    if (note) note.textContent = 'Finding your location…';
    navigator.geolocation.getCurrentPosition(pos => {
      const { latitude: la, longitude: lo } = pos.coords;
      state.dist = Object.fromEntries(LOCATIONS.map(l => [l.id, hav(la, lo, l.lat, l.lng)]));
      const best = LOCATIONS.reduce((a, b) => state.dist[a.id] <= state.dist[b.id] ? a : b);
      draw(); pick(best.id);
      if (note) note.textContent = `Nearest: ${officeName(best)}, about ${state.dist[best.id].toFixed(1)} miles away.`;
    }, () => { if (note) note.textContent = 'Location was not shared. Choose an office from the list.'; }, { timeout: 10000, maximumAge: 600000 });
  });
  return { pick, mark };
});
if (offices) window.__offices = { pick: offices.pick };

/* Everything is in place: show the stored office everywhere (nothing is written) */
syncOffice();
__b.ready = true;
fire('b:ready');

/* 15. Arrival (spec 9.2): what the address asks for, after the fonts and two frames. Every arrival scroll is instant. */
(async function arrival() {
  try {
    const fresh = navType() === 'navigate';
    const q = new URLSearchParams(location.search);
    const drop = k => { const u = new URL(location.href); if (u.searchParams.has(k)) { u.searchParams.delete(k); history.replaceState(history.state, '', u); } };
    await Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise(r => setTimeout(r, 3000))]);
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    const zone = q.get('zone'), cat = q.get('cat'), doc = q.get('doctor'), plan = q.get('plan'), off = q.get('office'), gz = q.get('guide');
    if (zone != null) { if (finder && valid.zone(zone)) { if (fresh) finder.show(zone, { instant: true }); else finder.setZone(zone); } else drop('zone'); }
    if (cat != null) { if (txFilter && valid.cat(cat)) txFilter.set(cat, false); else drop('cat'); }
    if (doc != null) { const n = valid.doc(doc); if (docs && n >= 0 && fresh) docs.open(n); else drop('doctor'); }
    if (plan != null) { const v = plan.trim().slice(0, 60); if (insure && v) { insure.fill(v); if (fresh) { scrollToEl($('#insurance'), true); const nx = $('#insNext'); bringIntoView($('#insResult'), { tail: nx && nx.getClientRects().length ? nx : $('#insResult'), prefer: 'start', instant: true }); focusEl($('#insResult')); } } else drop('plan'); }
    if (off != null) { if (offices && valid.office(off)) { offices.pick(off); const b = $(`#offList [data-off="${off}"]`); if (fresh && b) { b.scrollIntoView({ behavior: 'instant', block: 'nearest' }); b.focus({ preventScroll: true }); } } else drop('office'); }
    if (q.get('near') != null) { drop('near'); if (offices && fresh && $('#nearBtn')) $('#nearBtn').click(); }
    if (gz != null) { if (guide && valid.zone(gz)) guide.open(gz, fresh, document.activeElement, true); else drop('guide'); }
    const FOCUS = { '#book-online': ['#book-online', '#book-online'], '#insInput': ['#insInput', '#insInput'], '#offList': ['#offList', '#offList a[href^="tel:"]'] };
    const f = fresh && FOCUS[location.hash];
    if (f && $(f[0]) && $(f[1])) { $(f[0]).scrollIntoView({ behavior: 'instant', block: 'start' }); focusEl($(f[1])); }
  } catch (e) { console.error('b.js arrival', e); __b.errors.push('arrival'); }
  requestAnimationFrame(() => { __b.arrived = true; fire('b:arrived'); });
})();
})();
