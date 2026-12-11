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

/* Shared state: office = the office shown now; picked = its id once the visitor has really chosen one (null until then); distances once known */
const state = { office: LOCATIONS[0].id, picked: null, dist: null };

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
const navLinks = $$('.top-nav a'), navSeen = new Set();
const secObs = new IntersectionObserver(es => {
  es.forEach(en => navSeen[en.isIntersecting ? 'add' : 'delete'](en.target.id));
  const cur = '#' + [...navSeen].pop(); // the last one in; none in view clears the highlight
  navLinks.forEach(a => a.getAttribute('href') === cur ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
}, { rootMargin: '-45% 0px -50% 0px' });
navLinks.forEach(a => secObs.observe($(a.getAttribute('href'))));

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
  const conn = navigator.connection; // phones: video only on 4g or an unknown connection
  const useVideo = !reduceMotion && !saveData && !(matchMedia('(max-width: 720px)').matches && conn && conn.effectiveType !== '4g');
  let i = 0, elapsed = 0, last = 0, userPaused = reduceMotion, hover = false, focusIn = false, onScreen = true, raf = 0, frames = 0, touched = false;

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
  const running = () => !userPaused && !hover && !focusIn && !guideOpen() && onScreen && !document.hidden;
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
    dotEls.forEach((d, k) => { d.toggleAttribute('aria-current', k === i); d.querySelector('i').style.transform = `scaleX(${k < i ? 1 : 0})`; });
    const [a, b] = LINES[i];
    title.innerHTML = `<h1 class="hero-title"><span class="ln">${esc(a)}</span> <em class="ln">${esc(b)}</em></h1>`;
    const v = scenes[i].querySelector('video'); if (v && v.src) v.currentTime = 0;
    syncVideo();
  }
  // Runs only while the scenes advance; wake() restarts it from every place that can resume them.
  function frame(t) {
    raf = 0; frames++;
    if (!running()) return;
    elapsed += last ? Math.min(t - last, 100) : 0; last = t;
    dotEls[i].querySelector('i').style.transform = `scaleX(${Math.min(1, elapsed / DUR)})`;
    if (elapsed >= DUR) go(i + 1);
    raf = requestAnimationFrame(frame);
  }
  function wake() { if (!raf && running()) { last = 0; raf = requestAnimationFrame(frame); } }
  function setPaused(p) { userPaused = p; pauseBtn.setAttribute('aria-pressed', String(p)); pauseLbl.textContent = p ? 'Play scenes' : 'Pause scenes'; syncVideo(); wake(); }
  pauseBtn.addEventListener('click', () => setPaused(!userPaused));
  $('#heroPrev').addEventListener('click', () => go(i - 1));
  $('#heroNext').addEventListener('click', () => go(i + 1));
  const heroEl = $('.hero');
  // Hold over the text, the guide or the scene controls, not over the whole photo.
  const HOLD = '.hero-copy, .guide, .hero-dots, .hero-ctrl';
  heroEl.addEventListener('pointerover', e => { if (e.pointerType === 'mouse') { hover = !!e.target.closest(HOLD); wake(); } });
  heroEl.addEventListener('pointerleave', () => { hover = false; wake(); });
  // Focus holds while it is visible (keyboard, text field); a clicked or tapped button does not.
  const kbd = el => { try { return el.matches(':focus-visible'); } catch { return true; } };
  heroEl.addEventListener('focusin', e => { focusIn = !!e.target.closest(HOLD) && kbd(e.target); wake(); });
  heroEl.addEventListener('focusout', e => { if (!heroEl.contains(e.relatedTarget)) { focusIn = false; wake(); } });
  // No hover on touch: the first touch on the text or the guide pauses, as the Pause button does.
  heroEl.addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && !touched && e.target.closest('.hero-copy, .guide')) { touched = true; if (!userPaused) setPaused(true); } });
  // Phones: a sideways swipe on the picture or the words changes the scene, as Next does. Controls, the guide and the lists keep their own touches.
  let sx = null, sy = 0;
  heroEl.addEventListener('pointerdown', e => { sx = e.pointerType === 'touch' && matchMedia('(max-width: 720px)').matches && !e.target.closest('input, button, a, .guide, .ask-list, .intents') ? e.clientX : null; sy = e.clientY; });
  heroEl.addEventListener('pointerup', e => { if (sx == null) return; const dx = e.clientX - sx, dy = e.clientY - sy; sx = null; if (!guideOpen() && Math.abs(dx) > 56 && Math.abs(dx) > 2 * Math.abs(dy)) go(i + (dx < 0 ? 1 : -1)); });
  heroEl.addEventListener('pointercancel', () => { sx = null; });
  heroEl.addEventListener('keydown', e => {
    if (e.target.closest('.hero-dots, .hero-ctrl') && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); go(i + (e.key === 'ArrowRight' ? 1 : -1)); }
  });
  new IntersectionObserver(([en]) => { onScreen = en.isIntersecting; syncVideo(); wake(); }).observe(heroEl);
  document.addEventListener('visibilitychange', () => { syncVideo(); wake(); });
  new MutationObserver(wake).observe($('#guide'), { attributes: true, attributeFilter: ['hidden'] }); // guide closed
  setPaused(userPaused); go(0);
  wake();
  return { go, get i() { return i; }, get paused() { return userPaused; }, get ticking() { return !!raf; }, get frames() { return frames; } };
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
  sheet.showModal(); sheet.scrollTop = 0;
}
$('#sheetClose').addEventListener('click', () => sheet.close());
sheet.addEventListener('click', e => { if (e.target === sheet || e.target.closest('[data-close]')) sheet.close(); });
document.addEventListener('click', e => { const b = e.target.closest('[data-svc]'); if (b) openSvc(b.dataset.svc); });

/* "See how we treat ..." links in the research section open the care finder at that area */
document.addEventListener('click', e => {
  const a = e.target.closest('[data-goto-zone]'); if (!a) return;
  e.preventDefault();
  window.__foot.show(a.dataset.gotoZone);
  history.replaceState(null, '', '#finder');
});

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
  const tog = $('#allTxToggle'), box = $('#allTx');
  tog.addEventListener('click', () => {
    const open = !box.classList.contains('open');
    box.classList.toggle('open', open);
    tog.setAttribute('aria-expanded', String(open));
    tog.textContent = open ? 'Hide the list' : 'Show all treatments';
  });
})();

/* Care finder: anatomical right foot (plantar view) -------- */
const finder = (function finder() {
  const svg = $('#footSvg'), foot = $('#foot'), list = $('#zoneList'), panel = $('#zonePanel');
  const cap = $('#footCap'), gait = $('#gait'), gaitWalk = $('#gaitWalk');
  const root = $('#finder'), views = $('#footViews'), stage = foot.parentNode;
  const VB = [20, 40, 210, 450];
  // Positions of each area on this drawing (svg units)
  const POS = { nails: [88, 70], toes: [150, 104], bunion: [64, 160], ball: [126, 162], arch: [97, 292], heel: [127, 410], achilles: [127, 472], ankle: [196, 372] };

  // Outline of the sole (right foot, plantar view: medial side and big toe on the left)
  const SOLE = 'M126 465C104 465 86 452 82 428C79 408 82 388 86 366C90 340 95 312 93 288C91 262 80 222 70 196C64 182 61 166 63 150C65 138 70 130 78 127C104 124 134 134 158 148C172 156 184 162 191 170C197 182 196 205 192 228C189 252 190 278 192 296C194 310 190 326 184 344C176 372 172 396 170 418C167 446 150 465 126 465Z';
  // Toes: [cx, cy, rx, ry, rotate]
  const TOES = [[88, 94, 22, 34, -6], [124, 100, 12, 30, 3], [150, 116, 11, 30, 8], [171, 130, 10, 24, 14], [189, 148, 9, 18, 22]];
  const toeEl = (cls) => TOES.map(([cx, cy, rx, ry, r]) => `<ellipse class="${cls}" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${r} ${cx} ${cy})"/>`).join('');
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

  ZONES.forEach(z => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'zone-btn'; b.dataset.zone = z.id; b.setAttribute('aria-pressed', 'false');
    b.innerHTML = `${esc(z.label)} <svg class="arr" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>`;
    list.append(b);
    const p = POS[z.id]; if (!p) return;
    const h = document.createElement('button');
    h.type = 'button'; h.className = 'hot'; h.dataset.zone = z.id; h.setAttribute('aria-pressed', 'false');
    h.setAttribute('aria-label', z.label);
    h.style.left = ((p[0] - VB[0]) / VB[2] * 100) + '%'; h.style.top = ((p[1] - VB[1]) / VB[3] * 100) + '%';
    h.tabIndex = -1; // the list is the keyboard path; the dots are for pointer users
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
  let view = 'skin', mode = 'stand', phase = 0, playing = !reduceMotion, raf = 0, last = 0;
  stage.dataset.sizer = CAP.bones.replace(/<.+?>/g, ''); // the plate reserves room for its longest caption, so views do not resize it
  stage.dataset.lead = CAP.bones.split(' <')[0]; // phones show first sentences only: this is the longest of them
  const bell = (t, c, w) => Math.exp(-((t - c) * (t - c)) / (2 * w * w));
  const PERIOD = 3600, STANCE = .62; // stance is about 60% of a walking step; slowed down to follow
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
  function paint() {
    if (view !== 'pressure') return;
    if (mode === 'stand') { LOAD.forEach(([id]) => heat[id].setAttribute('opacity', base[id])); return; }
    const L = drawWalk(phase);
    foot.classList.toggle('swing', !L);
    const pct = Math.round(phase * 100);
    phaseIn.value = pct; phaseIn.setAttribute('aria-valuetext', phaseName(phase));
    if (!playing) cap.textContent = phaseName(phase);
  }
  function tick(t) {
    const dt = last ? Math.min(t - last, 80) : 0; last = t;
    phase = (phase + dt / PERIOD) % 1; paint();
    raf = requestAnimationFrame(tick);
  }
  const playBtn = $('#gaitPlay'), playLbl = $('#gaitPlayLbl'), phaseIn = $('#gaitPhase');
  function setPlaying(p) {
    playing = p; cancelAnimationFrame(raf); last = 0;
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
    if (v === 'pressure') setMode(mode); else { cancelAnimationFrame(raf); cap.innerHTML = CAP[v]; }
  }
  function setMode(m) {
    stepEnd(); mode = m;
    $$('[data-mode]', gait).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === m)));
    foot.className = 'foot view-pressure mode-' + m;
    gaitWalk.hidden = m !== 'walk';
    copPath.style.display = dot.style.display = m === 'walk' ? '' : 'none';
    if (m === 'stand') { cancelAnimationFrame(raf); cap.textContent = CAP.stand; paint(); }
    else setPlaying(playing);
  }
  views.addEventListener('click', e => { const b = e.target.closest('[data-view]'); if (b) setView(b.dataset.view); });
  gait.addEventListener('click', e => { const b = e.target.closest('[data-mode]'); if (b) setMode(b.dataset.mode); });
  playBtn.addEventListener('click', () => setPlaying(!playing));
  phaseIn.addEventListener('input', () => { const v = phaseIn.value / 100; if (playing) setPlaying(false); phase = v; paint(); }); // read first: pausing repaints the slider at the old phase
  new IntersectionObserver(([en]) => { lensSeen(en.isIntersecting); cancelAnimationFrame(raf); if (en.isIntersecting && view === 'pressure' && mode === 'walk' && playing) { last = 0; raf = requestAnimationFrame(tick); } }).observe(foot); // cancel first: never two loops, so Pause always stops it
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

  /* Arrival. The first time the whole sole is in clear view the foot takes one step, heel to toe: the Pressure view's own
     layers shown through the skin for 1.6s (#foot[data-step]), each spot swelling as the load passes it (.hot[data-load]).
     Never again on that visit, and not at all with reduced motion. Then the spots pulse twice (as on every later arrival,
     until an area is chosen) and the compass turns once. stepped: 0 not yet, 1 stepping, 2 done. */
  const hots = $$('.hot', foot), TREAD = { achilles: 0, heel: .1, ankle: .28, arch: .38, ball: .66, bunion: .76, toes: .84, nails: .92 }; // how far into the step the load is when each spot answers
  let chosen = false, ratio = 0, stepped = reduceMotion ? 2 : 0, step0 = 0, stepRaf = 0, stepT = 0;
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
  const clear = () => { const bar = $('.top'), dock = $('.dock'); return [bar ? bar.getBoundingClientRect().bottom : 0, dock && getComputedStyle(dock).position === 'fixed' ? dock.getBoundingClientRect().top : innerHeight]; };
  /* The step starts once the sole, from the tip of the big toe (y 60 in the drawing) to the end of the heel (465), is all
     in the clear, so the heel strike is never under the dock or off the screen. A foot too tall for that starts at 60% in view. */
  function arrive() {
    if (stepped) return removeEventListener('scroll', arrive);
    if (!ratio) return;
    const r = foot.getBoundingClientRect(), k = r.height / VB[3], a = r.top + (60 - VB[1]) * k, b = r.top + (465 - VB[1]) * k, [top, end] = clear();
    if (b - a > end - top ? ratio < .6 : a < top || b > end) return;
    stepped = 1; step0 = performance.now(); foot.dataset.step = 1; if (ptr) lensFree(); // the glass waits at its resting place
    stepRaf = requestAnimationFrame(stepFrame); stepT = setTimeout(stepStop, 2500); // the timer ends it even if frames stop coming
  }
  if (!stepped) addEventListener('scroll', arrive, { passive: true }); // only until the step has been taken or ruled out
  new IntersectionObserver(([en]) => {
    ratio = en.intersectionRatio;
    if (ratio >= .4) root.dataset.seen = '';
    if (en.isIntersecting) arrive(); else stepStop();
    pulse();
  }, { threshold: [0, .4, .6] }).observe(foot);
  // Using the finder ends the step at once, and so does leaving the tab: nothing is ever left half-way
  ['pointerdown', 'keydown', 'focusin'].forEach(t => root.addEventListener(t, stepStop, true));
  document.addEventListener('visibilitychange', stepStop);

  function setZone(id) {
    const z = ZONES.find(x => x.id === id); if (!z) return;
    stepEnd();
    $$('.zone-btn, .hot', root).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.zone === id)));
    $$('.glow', svg).forEach(g => g.classList.toggle('on', g.dataset.g === id));
    chosen = true; delete foot.dataset.pulse;
    foot.dataset.at = id; // 'skin' has no single spot: CSS outlines the whole foot instead
    if (!ptr) lensHome(); // the glass rides to the chosen area, whichever way it was chosen
    panel.innerHTML = `<div class="fade-in">
      <h3 tabindex="-1">${esc(z.label)}</h3><p class="desc">${esc(z.desc)}</p>
      <h4>It could be</h4><div class="pills">${z.conditions.map(c => `<span class="pill">${esc(c)}</span>`).join('')}</div>
      <h4>How we treat it</h4>${z.tx.map(t => svc(t)).filter(Boolean).map(s => `<button type="button" class="tx-link" data-svc="${s.id}">${esc(s.name)} ${ARR}</button>`).join('')}
      <a class="btn btn-ink" href="#book">Book a visit ${ARR}</a></div>`;
  }
  /* Keep cause and effect on one screen. far: arriving from outside the finder, so put the view switch
     (phones) or the plate (wider) just under the header first. Then scroll only as far as the answer's title
     needs to clear the dock, and never so far that the chosen spot slips under the header. */
  function land(far) {
    const h = panel.querySelector('h3'); if (!h) return;
    const [top, end] = clear(), floor = end - 10;
    const spot = (foot.querySelector('[aria-pressed="true"]') || foot).getBoundingClientRect();
    // the title's resting place, from the panel's own box (the new answer is still fading in)
    const tTop = panel.getBoundingClientRect().top + parseFloat(getComputedStyle(panel).paddingTop), tEnd = tTop + h.offsetHeight;
    let dy = far ? views.getBoundingClientRect().top - top - (innerWidth > 720 ? 62 : 10) : 0;
    if (far && innerWidth > 720) { const s = stage.getBoundingClientRect(); dy += Math.max(0, Math.min(s.top - dy - top - 8, s.bottom - dy - end + 4)); } // closer to the header, as near as 8px, if the plate would otherwise end below the screen
    if (tEnd - dy > floor) dy = Math.max(dy, Math.min(tEnd - floor, spot.top - top - 8));
    else if (tTop - dy < top + 12) dy = tTop - top - 12;
    if (Math.abs(dy) > 2) scrollBy({ top: dy, behavior: reduceMotion ? 'auto' : 'smooth' });
  }
  /* The one way in from anywhere else on the page (research links, guide, search) */
  function show(id, { focus = true } = {}) {
    ptr = null; setZone(id); land(true);
    const h = panel.querySelector('h3'); if (focus && h) h.focus({ preventScroll: true });
  }
  /* A miniature of this drawing for links elsewhere on the page: a gold dot with a halo on the area, or the whole sole
     tinted (class "all") for the area with no single spot. Returns markup with no ids; styled by .fglyph in b.css. */
  const glyph = id => { const p = POS[id]; return `<svg class="fglyph${p ? '' : ' all'}" viewBox="12 24 236 494" aria-hidden="true" focusable="false">${toeEl('g-sole')}<path class="g-sole" d="${SOLE}"/>${p ? `<circle class="g-halo" cx="${p[0]}" cy="${p[1]}" r="46"/><circle class="g-dot" cx="${p[0]}" cy="${p[1]}" r="22"/>` : ''}</svg>`; };
  // A tap on the foot that misses every spot picks the nearest one within about 40px; further away it does nothing
  function nearest(e) {
    const r = foot.getBoundingClientRect(), k = r.width / VB[2]; let best = 40, id;
    for (const z in POS) { const d = Math.hypot(r.left + (POS[z][0] - VB[0]) * k - e.clientX, r.top + (POS[z][1] - VB[1]) * k - e.clientY); if (d < best) { best = d; id = z; } }
    return id;
  }
  root.addEventListener('click', e => {
    const b = e.target.closest('.zone-btn, .hot'), id = b ? b.dataset.zone : foot.contains(e.target) && nearest(e);
    if (id) { if (!foot.contains(e.target)) ptr = null; setZone(id); land(); }
  });
  // Pointing at or focusing a name swells its spot, and the other way round
  const near = on => e => { const b = e.target.closest && e.target.closest('.zone-btn, .hot'); if (b) $$(`.zone-btn[data-zone="${b.dataset.zone}"], .hot[data-zone="${b.dataset.zone}"]`, root).forEach(x => x.toggleAttribute('data-near', on)); };
  ['pointerover', 'focusin'].forEach(t => root.addEventListener(t, near(true)));
  ['pointerout', 'focusout'].forEach(t => root.addEventListener(t, near(false)));
  return { setZone, setView, setMode, show, glyph };
})();
window.__setZone = finder.setZone;
window.__foot = finder;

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
      <div class="guide-body">
        <h3>It could be</h3><div class="pills">${z.conditions.map(c => `<span class="pill">${esc(c)}</span>`).join('')}</div>
        <h3>Treatments that help</h3>${z.tx.slice(0, 3).map(t => svc(t)).filter(Boolean).map(s => `<button type="button" class="tx-link" data-svc="${s.id}">${esc(s.name)} ${ARR}</button>`).join('')}
        <a class="guide-more" href="#finder" data-gmap>See it on the foot map →</a>
        <div class="guide-act">
          <h3>Choose an office</h3><div class="office-pick" role="group" aria-label="Choose an office">${officeBtns()}</div>
          <div class="guide-ctas">
            <a class="btn btn-ink" href="${BOOK_URL}" target="_blank" rel="noopener" aria-describedby="guideNote">Book in ${esc(off.name)}<span class="sr"> (opens in a new tab)</span> ${ARR}</a>
            <a class="btn btn-line" href="${tel(off.phone)}">Call ${esc(off.phone)}</a>
          </div>
          <p class="guide-note" id="guideNote">You choose the office again when you book.</p>
        </div>
      </div>`;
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
  // The reasons are written in phone order. On wide screens the sprain button sits after the nails button (CSS order), so it moves there in the document too and Tab follows what is seen.
  const wide = matchMedia('(min-width: 721px)'), sortIntents = () => intents.insertBefore($('[data-intent="ankle"]', intents), $(`[data-intent="${wide.matches ? 'ball' : 'bunion'}"]`, intents));
  sortIntents(); wide.addEventListener('change', sortIntents);
  // Short phone screens show the reasons as one row; "More" opens all six and hands focus to the first.
  $('#intentsMore').addEventListener('click', e => { intents.classList.add('all'); e.currentTarget.setAttribute('aria-expanded', 'true'); intents.firstElementChild.focus({ preventScroll: true }); intents.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' }); });
  el.addEventListener('click', e => {
    if (e.target.closest('[data-gclose]')) return close();
    const o = e.target.closest('[data-goff]'); if (o) { offices.pick(o.dataset.goff); el.querySelector(`[data-goff="${state.office}"]`).focus(); return; }
    if (e.target.closest('[data-gmap]')) { e.preventDefault(); (window.__foot.show || (id => { window.__setZone(id); document.getElementById('finder').scrollIntoView(); }))(zoneId); }
  });
  el.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  // Phones: keyboard focus must not land on something hidden, whether a row behind the office buttons that ride above the dock or, on a short screen, a button under the dock.
  el.addEventListener('focusin', e => {
    const t = e.target, act = $('.guide-act', el), d = $('.dock').getBoundingClientRect();
    if (!act || !d.height || !t.matches(':focus-visible')) return;
    const b = t.getBoundingClientRect().bottom, by = act.contains(t) ? (b > d.top ? el.getBoundingClientRect().bottom - d.top + 8 : 0) : b - act.getBoundingClientRect().top + 12;
    if (by > 0) scrollBy({ top: by, behavior: 'instant' });
  });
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
  'Go to': '<path d="M5 12h14m-6-6 6 6-6 6"/>',
};
const INDEX = (() => {
  const out = [], seen = new Set();
  const add = o => { const k = o.type + o.label; if (!seen.has(k)) { seen.add(k); out.push(o); } };
  ZONES.forEach(z => add({ type: 'Concern', label: z.label, sub: z.conditions.join(', '), terms: [z.label, ...z.conditions, z.desc], g: z.id, area: 1, go: () => runGuide(z.id) }));
  ZONES.forEach(z => z.conditions.forEach(c => add({ type: 'Concern', label: c, sub: z.label, terms: [c, z.label], g: z.id, go: () => runGuide(z.id) })));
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
/* Sentences ("my heel hurts"): tried only when the strict search above finds nothing. The word lists live here, not in data.js. */
const FILLER = new Set("my me we us you your our he she her his him they them their the an and or of in on at to for from with is are am was be been it its this that there do does did can could would will should have has had having got get need want like take takes accept accepts see help please think feel feels feeling really very so too bad much what where when why how which who if about im i'm i've dont don't cant can't hurt hurts hurting pain pains painful ache aches aching sore foot feet both left right top new long same day time walk walking treat treats treated treatment problem".split(' '));
const SAY = { heal: 'heel', bunyon: 'bunion', xray: 'x-ray', xrays: 'x-ray', nail: 'toenail', nails: 'toenail', broken: 'fracture', broke: 'fracture', insole: 'orthotics', insoles: 'orthotics', address: 'location' };
const SYMPTOM = /\b(numb|numbness|tingl(e|es|y|ing)|burning|pins\W+and\W+needles)\b/; // a feeling, not a condition: it leads to an area of the foot, never to a diagnosis
const jump = (sel, to) => { if (palette.open) palette.close(); scrollToEl($(sel)); $(to).focus({ preventScroll: true }); };
const GO = [
  ['Book a visit', 'Online or by phone', 'appointment appointments book booking schedule visit', () => jump('#book', '#book .btn')],
  ['Find the office nearest me', 'Four New York offices', 'near nearest nearby closest', () => { jump('#offices', '#nearBtn'); $('#nearBtn').click(); }],
  ['Call an office', 'All four phone numbers', 'call phone telephone number contact hours open cost costs price prices fee fees copay pay payment bill', () => jump('#offices', '#offList a')], // the page states no hours or prices, so this row does not either
  ['Check my insurance', 'See the plans we accept', 'insurance insured coverage covered plan plans', () => jump('#insurance', '#insInput')],
].map(([label, sub, words, go]) => ({ type: 'Go to', label, sub, words: words.split(' '), go }));
const SKIN = INDEX.find(o => o.g === 'skin');
const split = s => s.toLowerCase().split(/[^a-z0-9']+/).filter(t => t.length > 1);
const PAIN = /\b(hurts?|hurting|pains?|painful|aches?|aching|sore)\b/i;
function find(q) {
  // "heal" beside a pain word and nothing else that means anything ("heal pain", "my heal hurts") is read as "heel"; every other query is searched as typed
  let key = PAIN.test(q) && split(q).every(t => t === 'heal' || FILLER.has(t)) ? q.replace(/\bheal\b/gi, 'heel') : q, r = search(key);
  const strict = r.length, sym = SYMPTOM.test(q.toLowerCase());
  if (!strict) {
    const w = split(split(q).map(t => SAY[t] || t).join(' '));
    const acts = GO.filter(a => w.some(t => a.words.includes(t)));
    const keep = w.filter(t => !FILLER.has(t) && !acts.some(a => a.words.includes(t)));
    const rank = new Map(); // best partial match: rows found by more of the words, and nearer the top, come first
    keep.forEach(t => search(t).forEach((o, n) => {
      // the word must begin a word of the row itself; for a treatment that is its name and "helps with" list, not its description
      const stem = t.length > 5 ? t.slice(0, -2) : t;
      if (split((o.type === 'Treatment' ? o.terms.slice(0, -1) : o.terms).join(' ')).some(x => x.startsWith(stem))) rank.set(o, (rank.get(o) || 0) + 8 - n);
    }));
    r = [...rank.keys()].sort((a, b) => rank.get(b) - rank.get(a)).filter(o => !sym || o.area); // with a symptom word, only areas of the foot
    r = [...acts.filter(a => a !== GO[3] || !r.some(o => o.type === 'Insurance')), ...r];
    key = keep[0] || '';
  }
  if (sym) r = [...new Set([SKIN, ...r])];
  return [strict ? r : r.slice(0, 8), key];
}
const hl = (s, q) => {
  const t = q.trim().split(/\s+/)[0]; if (!t || t.length < 2) return esc(s);
  const i = s.toLowerCase().indexOf(t.toLowerCase()); if (i < 0) return esc(s);
  return esc(s.slice(0, i)) + '<mark>' + esc(s.slice(i, i + t.length)) + '</mark>' + esc(s.slice(i + t.length));
};
const NO_MATCH = `<span>No match yet. Try a body part like “heel” or “toe”.</span><a href="tel:+17186263338">${$('.dock svg').outerHTML}Or call 718-626-3338</a><span class="nm-go"><span class="sr">Or go to </span><a href="#finder">Where it hurts</a><a href="#insurance">Insurance</a><a href="#offices">Offices</a></span>`;
function combobox(input, list, { onPick, alwaysOpen = false, empty = '', place, uniq }) {
  let results = [], active = -1, noMatch = false;
  const idp = list.id + '-o', none = list.nextElementSibling, box = input.closest('form');
  const draw = () => {
    const q = input.value;
    let key; [results, key] = find(q);
    if (uniq) results = results.filter((o, n) => !o.g || results.findIndex(x => x.g === o.g) === n); // one row per guide: the best match stands for the others
    active = results.length ? 0 : -1;
    if (!q.trim()) { list.innerHTML = empty; input.removeAttribute('aria-activedescendant'); set(alwaysOpen && !!empty); return; }
    list.innerHTML = results.length ? results.map((o, n) => `
      <li class="opt" role="option" id="${idp}${n}" aria-selected="${n === active}" data-n="${n}">
        <span class="k" aria-hidden="true"><svg viewBox="0 0 24 24">${ICON[o.type]}</svg></span>
        <span class="t">${hl(o.label, key)}</span><span class="ty">${o.type}</span>
        <span class="s">${esc(o.sub || '')}</span></li>`).join('') : '';
    set(!!results.length, !results.length); mark();
  };
  // miss: the listbox closes and the status line after it offers the phone number
  const set = (open, miss = false) => {
    if (miss !== noMatch) { noMatch = miss; none.innerHTML = miss ? NO_MATCH : ''; }
    if (place && (open || miss)) place();
    list.hidden = miss || (!open && !alwaysOpen); input.setAttribute('aria-expanded', String(!miss && (open || alwaysOpen)));
    if (list.hidden) input.removeAttribute('aria-activedescendant');
  };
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
    else if (e.key === 'Escape' && !alwaysOpen && (!list.hidden || noMatch)) { e.preventDefault(); e.stopPropagation(); set(false); }
  });
  list.addEventListener('mousedown', e => e.preventDefault());
  none.addEventListener('mousedown', e => e.preventDefault()); // focus stays in the field while the phone link is tapped
  none.addEventListener('click', e => { if (e.target.closest('a[href^="#"]')) palette.open ? palette.close() : input.blur(); }); // a starter link: close up, then the link goes to its section
  list.addEventListener('click', e => { const li = e.target.closest('.opt'); if (li) pick(+li.dataset.n); });
  if (!alwaysOpen) box.addEventListener('focusout', () => setTimeout(() => { if (!(noMatch && box.contains(document.activeElement))) set(false); }, 120)); // a miss stays while focus is on its phone link
  return { draw, first: () => results[0] };
}
function runGuide(zoneId) {
  if (palette.open) palette.close();
  if (scrollY > innerHeight * .6) scrollToEl($('.hero'));
  guide.open(zoneId);
}
function showDoctor(n) { openDoc(n); }
function showOffice(id) { if (palette.open) palette.close(); scrollToEl($('#offices')); offices.pick(id); }
function showIns(p) {
  if (palette.open) palette.close();
  const i = $('#insInput'); scrollToEl($('#insurance'));
  i.value = p; i.dispatchEvent(new Event('input'));
}
// Hero box
// Phones: the list opens above the field when there is more room there than below it, clear of the header, the dock and the on-screen keyboard.
const askPlace = () => {
  const list = $('#askList');
  if (!matchMedia('(max-width: 720px)').matches) { list.style.maxHeight = ''; return; }
  const f = $('.ask-field').getBoundingClientRect(), vv = window.visualViewport;
  const up = f.top - Math.max(top.getBoundingClientRect().bottom, vv ? vv.offsetTop : 0);
  const down = Math.min(vv ? vv.offsetTop + vv.height : innerHeight, $('.dock').getBoundingClientRect().top, $('.hero').getBoundingClientRect().bottom) - f.bottom;
  $('#askForm').classList.toggle('up', up >= down);
  let h = Math.max(120, Math.min(360, Math.max(up, down) - 20));
  if (up >= down) { // a full-height list would stop half-way over the scene name: end it just below the name instead
    const c = $('.hero-dot[aria-current] .lbl').getBoundingClientRect(), t = f.top - 10 - h;
    if (t > c.top - 44 && t < c.bottom + 6) h = f.top - 16 - c.bottom;
  }
  list.style.maxHeight = h + 'px';
};
const ask = combobox($('#askInput'), $('#askList'), { onPick: o => o.go(), place: askPlace });
if (matchMedia('(max-width: 720px)').matches) $('#askInput').placeholder = 'Heel pain, bunion…'; // the long example does not fit
$('#askForm').addEventListener('submit', e => { e.preventDefault(); const o = ask.first(); if (o) o.go(); });
// Palette
const palette = $('#palette'), palInput = $('#palInput');
const SUGGEST = `<li class="no-res" role="presentation">Popular: heel pain · bunion · ingrown toenail · Medicare · Floral Park</li>`;
const pal = combobox(palInput, $('#palList'), { onPick: o => o.go(), alwaysOpen: true, empty: SUGGEST, uniq: true });
if (matchMedia('(max-width: 720px)').matches) palInput.placeholder = 'Search this site…'; // the long one is cut off beside the close button
const openPalette = () => { if (sheet.open) return; palInput.value = ''; pal.draw(); palette.showModal(); palInput.focus(); };
$('#searchBtn').addEventListener('click', openPalette);
palette.addEventListener('click', e => { if (e.target === palette || e.target.closest('#palClose')) palette.close(); });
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
      } else if (node.nodeType === 1 && node.tagName !== 'BR') { const [w, inner] = wrap(); if (node.tagName === 'EM') w.classList.add('it'); node.replaceWith(w); inner.append(node); }
    });
  });
}
const rv = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); rv.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' });
$$('.reveal, [data-split]').forEach(el => rv.observe(el));
/* Photo sections ask for their background only within a screen of the viewport */
const bgObs = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('bg-on'); bgObs.unobserve(en.target); } }), { rootMargin: '100% 0px' });
$$('.bg-photo').forEach(el => bgObs.observe(el));
/* iOS shows :active only when a touch listener exists */
document.addEventListener('touchstart', () => {}, { passive: true });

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

/* Team: warm cards, full story in a sheet ------------------ */
const OFF_CLOCK = {
  'Jacqueline E. Babayev': 'Volunteers as medical staff at marathons and triathlons, and is a classically trained pianist.',
  'David Mandil': 'Plays basketball in his off-hours.',
};
const lastName = d => d.name.split(' ').slice(-1)[0];
const mono = d => esc(d.initials || d.name.split(' ').map(w => w[0]).join(''));
$('#docs').innerHTML = DOCTORS.map((d, n) => `
  <li class="doc-card reveal${OFF_CLOCK[d.name] ? '' : ' doc-plain'}" style="--d:${n}">
    <div class="doc-portrait p${n % 4}" aria-hidden="true"><span class="doc-mono">${mono(d)}</span></div>
    <div class="doc-info">
      <div class="doc-head"><p class="doc-role">${esc((d.tags || [])[0] || 'Podiatrist')}</p>
      <h3 class="doc-name">Dr. ${esc(d.name)}<span>, ${esc(d.cred)}</span></h3></div>
      <p class="doc-bio">${esc(d.bio)}</p>
      <div class="pills">${(d.tags || []).slice(1).map(t => `<span class="pill">${esc(t)}</span>`).join('')}</div>
      ${OFF_CLOCK[d.name] ? `<p class="doc-off"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg><span><b>Off the clock:</b> ${esc(OFF_CLOCK[d.name])}</span></p>` : ''}
      <div class="doc-actions">
        <button class="btn btn-line" type="button" data-doc="${n}">About Dr. ${esc(lastName(d))}</button>
        <a class="btn btn-ink" href="${BOOK_URL}" target="_blank" rel="noopener">Book<span class="sr"> with Dr. ${esc(lastName(d))} (opens in a new tab)</span> ${ARR}</a>
      </div>
    </div>
  </li>`).join('');
$$('#docs .reveal').forEach(el => rv.observe(el));
function openDoc(n) {
  const d = DOCTORS[n];
  sheetBody.innerHTML = `
    <div class="sheet-doc"><div class="doc-portrait p${n % 4}" aria-hidden="true"><span class="doc-mono">${mono(d)}</span></div>
    <div><p class="eyebrow">${esc((d.tags || [])[0] || 'Podiatrist')}</p><h2 id="sheetTitle">Dr. ${esc(d.name)}, ${esc(d.cred)}</h2></div></div>
    <p class="lead">${esc(d.bio)}</p>
    <h3>Training and background</h3><ol>${(d.full || []).map(p => `<li><span>${esc(p)}</span></li>`).join('')}</ol>
    ${(d.tags || []).length ? `<h3>Highlights</h3><div class="pills">${d.tags.map(t => `<span class="pill">${esc(t)}</span>`).join('')}</div>` : ''}
    <a class="btn btn-ink btn-lg" href="${BOOK_URL}" target="_blank" rel="noopener">Book with Dr. ${esc(lastName(d))}<span class="sr"> (opens in a new tab)</span> ${ARR}</a>`;
  if (palette.open) palette.close();
  sheet.showModal(); sheet.scrollTop = 0;
}
document.addEventListener('click', e => { const b = e.target.closest('[data-doc]'); if (b) openDoc(+b.dataset.doc); });

/* Reviews ------------------------------------------------- */
(function reviews() {
  let q = 0;
  const text = $('#quoteText'), name = $('#quoteName'), count = $('#quoteCount'), box = $('#quote');
  const pad = n => String(n).padStart(2, '0');
  const show = n => {
    q = (n + REVIEWS.length) % REVIEWS.length;
    text.textContent = REVIEWS[q].q; name.textContent = REVIEWS[q].n;
    box.dataset.len = REVIEWS[q].q.length > 200 ? 'l' : REVIEWS[q].q.length > 130 ? 'm' : 's'; // longer reviews are set smaller, so the stage keeps one height
    count.textContent = `${pad(q + 1)} / ${pad(REVIEWS.length)}`;
    box.classList.remove('fade-in'); void box.offsetWidth; box.classList.add('fade-in');
  };
  $('#qPrev').addEventListener('click', () => show(q - 1));
  $('#qNext').addEventListener('click', () => show(q + 1));
  show(0);
})();

/* Insurance ----------------------------------------------- */
const insure = (function insurance() {
  const chips = $('#insChips'), input = $('#insInput'), out = $('#insResult'), next = $('#insNext'), card = $('#insCard');
  chips.innerHTML = INSURANCE.map(p => `<li><button type="button" class="ins-pick" aria-pressed="false">${esc(p)}</button></li>`).join('');
  const more = $('#insMore'), insSec = $('#insurance');
  const setAll = all => {
    insSec.classList.toggle('all', all);
    more.setAttribute('aria-expanded', String(all));
    more.textContent = all ? 'Show fewer' : `See all ${INSURANCE.length} accepted plans`;
  };
  setAll(false);
  more.addEventListener('click', () => setAll(!insSec.classList.contains('all')));
  const items = $$('li', chips), call = document.createElement('a'), PHONE = $('.dock svg').outerHTML;
  call.className = 'btn btn-ink';
  // The Call button dials and names the office the visitor chose, or the office shown until they choose one.
  const office = () => {
    const l = LOCATIONS.find(x => x.id === (state.picked || state.office));
    // "Or call" under the not-found sentence when that sentence names another office's number
    call.href = tel(l.phone); call.innerHTML = `${PHONE}<span>${shown === 'none' && l !== LOCATIONS[0] ? 'Or call' : 'Call'} ${esc(dock.name(l))}</span> <span>${esc(l.phone)}</span>`;
  };
  let shown = '';
  // A Yes needs one plan: the typed words must match exactly one plan, or be a plan's full name (a tapped plan). Several matches are offered as choices, never as a Yes.
  const ask = () => {
    const raw = input.value.trim(), v = raw.toLowerCase(), full = INSURANCE.find(p => p.toLowerCase() === v);
    const alias = Object.keys(INS_ALIASES).find(k => v === k || (v.length >= 3 && k.startsWith(v)));
    const hits = v.length < 2 ? [] : full ? [full] : INSURANCE.filter(p => p.toLowerCase().includes(v) || (alias && INS_ALIASES[alias] === p));
    const is = v.length < 2 ? '' : hits.length === 1 ? 'yes' : hits.length ? 'pick' : 'none', key = is + hits, fresh = key !== shown;
    items.forEach((li, i) => {
      const on = is === 'yes' && INSURANCE[i] === hits[0];
      li.classList.toggle('hit', on); li.classList.toggle('maybe', is === 'pick' && hits.includes(INSURANCE[i]));
      li.firstChild.setAttribute('aria-pressed', String(on));
    });
    out.className = 'ins-result';
    if (fresh) void out.offsetWidth; // a new answer: the tick may pop again
    if (is === 'yes') out.classList.add('yes');
    const say = is === 'yes' ? `Yes, we accept ${hits[0]}.` : is === 'pick' ? `${hits.length} plans match “${raw}”. Which one is yours?` : '';
    if (is === 'none') { if (fresh) out.innerHTML = 'We could not find that plan. Please call <a href="tel:+17186263338">718-626-3338</a> and we will check for you.'; }
    else if (out.textContent !== say) out.innerHTML = esc(say).replace(/\//g, '/<wbr>'); // same words; a long plan name may break after its slash
    if (!fresh) return;
    shown = key; office();
    if (is) card.dataset.is = is; else delete card.dataset.is;
    insSec.classList.toggle('asked', is === 'yes' || is === 'pick'); // phones fold the list away under an answer
    if (is === 'yes' || is === 'pick') setAll(false);
    // What comes with the answer sits outside the live region, so it is not read out twice.
    next.innerHTML = is === 'yes' ? '<p>Coverage varies by plan. Please call to confirm your benefits.</p><a class="btn btn-line" href="#book">Book a visit</a>'
      : is === 'pick' ? hits.map(p => `<button type="button" class="ins-pick">${esc(p)}</button>`).join('')
      : is === 'none' ? '<p>It is not on our list of accepted plans. Check the spelling, or choose your plan from the list.</p>' : '';
    if (is === 'yes') next.firstChild.after(call); else if (is === 'none') next.append(call);
  };
  input.addEventListener('input', ask);
  // A tapped plan answers for that plan; focus goes to the answer, so Call and Book come next and the phone keyboard stays closed.
  insSec.addEventListener('click', e => {
    const b = e.target.closest('.ins-pick'); if (!b) return;
    input.value = b.textContent; ask();
    out.focus({ preventScroll: true }); card.scrollIntoView({ block: 'nearest' });
  });
  return { office };
})();

/* Phone dock: Call follows the chosen office; the page's bottom padding follows the dock's real height */
const dock = (function dock() {
  const el = $('.dock'), call = $('#dockCall'), name = $('#dockOffice'), SHORT = { astoria2: 'Astoria 35th' }; // short office names: the label has to fit at the largest text size
  if (window.ResizeObserver) new ResizeObserver(() => document.documentElement.style.setProperty('--dock-h', el.offsetHeight + 'px')).observe(el);
  const nm = l => SHORT[l.id] || l.name;
  return { name: nm, call(l) { call.href = tel(l.phone); call.classList.add('on'); name.textContent = nm(l); name.hidden = false; $('#dockNum').textContent = ', ' + l.phone; } };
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
  // Every office choice comes through here: list, guide, nearest-to-me, search. chosen = false only for the office shown at load.
  const pick = (id, chosen = true) => {
    const l = LOCATIONS.find(x => x.id === id); if (!l) return;
    state.office = id;
    if (chosen) { state.picked = id; dock.call(l); }
    $$('[data-off]', list).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.off === id)));
    map.title = `Map of the ${l.name} office, ${l.street}`;
    const src = `https://www.google.com/maps?q=${encodeURIComponent('Ideal Foot & Ankle Group, ' + addr(l))}&z=15&output=embed`;
    if (map.getAttribute('src') !== src) map.src = src; // choosing the same office again does not reload the map
    guide.refresh(); insure.office();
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
  draw(); pick(LOCATIONS[0].id, false);
  $('#footOffices').innerHTML = LOCATIONS.map(l => `<li><a href="${tel(l.phone)}">${esc(l.name)} · ${esc(l.phone)}</a></li>`).join('');
  window.__state = { get office() { return state.office; }, get picked() { return state.picked; } }; // read-only view for the checks
  return { pick };
})();
})();
