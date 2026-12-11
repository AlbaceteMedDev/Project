/* Ideal Foot & Ankle Group — 2026 site
   Plain JS, no build step. Content mirrors idealpodiatry.com as of Dec 2026. */
(() => {
'use strict';

/* ----------------------------------------------------------
   Config
---------------------------------------------------------- */
// Set to a form-handling endpoint (e.g. Formspree, a HIPAA-compliant intake service)
// that accepts a JSON POST. Left empty, the form tells the patient to call instead.
const FORM_ENDPOINT = '';
const LINKS = {
  zocdoc: 'https://www.zocdoc.com/booking-link/practice/ideal-foot-and-ankle-group-28722',
  calendar: 'https://bookedin.com/book/ideal-foot-and-ankle-group',
  pay: 'https://idealpodiatry.com/pay-now/',
};
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ----------------------------------------------------------
   Display settings: theme + text size
---------------------------------------------------------- */
const root = document.documentElement;
root.classList.remove('no-js');
const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
$('#themeToggle').addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next; store.set('ifa-theme', next);
});
const sizeBtns = $$('[data-text-size]');
const setSize = v => { root.dataset.text = v; store.set('ifa-text', v); sizeBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.textSize === v))); };
sizeBtns.forEach(b => b.addEventListener('click', () => setSize(b.dataset.textSize)));
setSize(root.dataset.text || 'md');

/* ----------------------------------------------------------
   Header
---------------------------------------------------------- */
const nav = $('#nav');
addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 60), { passive: true });
const menuBtn = $('#menuBtn'), mobileMenu = $('#mobileMenu');
menuBtn.addEventListener('click', () => { const open = mobileMenu.hidden; mobileMenu.hidden = !open; menuBtn.setAttribute('aria-expanded', String(open)); });
mobileMenu.addEventListener('click', e => { if (e.target.closest('a')) { mobileMenu.hidden = true; menuBtn.setAttribute('aria-expanded', 'false'); } });
const navLinks = $$('#subnavLinks a');
const secObs = new IntersectionObserver(entries => entries.forEach(en => {
  if (!en.isIntersecting) return;
  const key = en.target.dataset.nav || en.target.id;
  navLinks.forEach(a => { const on = a.getAttribute('href') === '#' + key; a.classList.toggle('active', on); if (on) { a.setAttribute('aria-current', 'true'); const box = a.parentElement; box.scrollTo({ left: a.offsetLeft - box.clientWidth / 2 + a.clientWidth / 2, behavior: reduceMotion ? 'auto' : 'smooth' }); } else a.removeAttribute('aria-current'); });
}), { rootMargin: '-45% 0px -50% 0px' });
['top', 'painmap', 'treatments', 'visit', 'doctors', 'reviews', 'insurance', 'locations', 'book'].forEach(id => { const el = document.getElementById(id); if (el) secObs.observe(el); });
$$('[data-nav]').forEach(el => secObs.observe(el));

/* ----------------------------------------------------------
   Living photo bands: short looping videos over the still photo.
   Loaded only near the viewport, paused off-screen, each with its own
   Pause button; never autoplay for reduced motion or Save-Data.
---------------------------------------------------------- */
(function livingBands() {
  const saveData = navigator.connection && navigator.connection.saveData;
  $$('.photo-band').forEach(band => {
    const v = band.querySelector('.photo-band-video'), btn = band.querySelector('.band-pause');
    if (!v || !btn) return;
    if (reduceMotion || saveData) { v.remove(); btn.remove(); return; }
    let userPaused = false, onScreen = false;
    const label = btn.querySelector('span');
    const sync = () => {
      const run = onScreen && !userPaused && !document.hidden;
      if (run) { if (!v.src) { v.src = v.dataset.src; } v.play().catch(() => {}); } else if (v.src) v.pause();
      btn.setAttribute('aria-pressed', String(userPaused)); label.textContent = userPaused ? 'Play video' : 'Pause video';
    };
    v.addEventListener('playing', () => band.classList.add('is-live'));
    v.addEventListener('error', () => { band.classList.remove('is-live'); btn.hidden = true; });
    btn.hidden = false;
    btn.addEventListener('click', () => { userPaused = !userPaused; sync(); });
    new IntersectionObserver(([en]) => { onScreen = en.isIntersecting; sync(); }, { rootMargin: '200px 0px' }).observe(band);
    document.addEventListener('visibilitychange', sync);
  });
})();

/* ----------------------------------------------------------
   Hero: walking pressure illustration (pausable)
---------------------------------------------------------- */
(function gaitSim() {
  const canvas = $('#gait'); if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const CELL = 7;
  const sole = new Path2D(FOOT.sole);
  const toes = FOOT.toes.map(([cx, cy, rx, ry]) => { const p = new Path2D(); p.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); return p; });
  const outline = new Path2D(); outline.addPath(sole); toes.forEach(t => outline.addPath(t));
  const probe = document.createElement('canvas').getContext('2d');
  const inside = (x, y) => probe.isPointInPath(sole, x, y) || toes.some(t => probe.isPointInPath(t, x, y));
  const [bx0, by0, bx1, by1] = FOOT.bbox;
  const cells = [];
  for (let y = by0; y < by1; y += CELL) for (let x = bx0; x < bx1; x += CELL) { const cx = x + CELL / 2, cy = y + CELL / 2; if (inside(cx, cy)) cells.push([cx, cy]); }
  // Pressure sources: x, y, spread, start, end (as a share of the step), strength
  const P = [
    [112, 396, 24, 0.00, 0.46, 1.00], [108, 362, 20, 0.05, 0.52, 0.55],
    [150, 292, 18, 0.15, 0.62, 0.42], [156, 232, 16, 0.25, 0.70, 0.42],
    [154, 152, 15, 0.36, 0.86, 0.70], [122, 146, 17, 0.40, 0.90, 0.90], [84, 158, 17, 0.45, 0.95, 1.00],
    [74, 80, 15, 0.64, 1.00, 1.00], [110, 66, 8, 0.70, 1.00, 0.60], [134, 76, 7, 0.72, 1.00, 0.45],
    [154, 92, 6, 0.73, 0.99, 0.35], [170, 112, 5, 0.74, 0.98, 0.30],
  ];
  const STOPS = [[0, [20, 27, 58]], [0.2, [59, 45, 143]], [0.4, [109, 75, 255]], [0.58, [224, 55, 154]], [0.75, [255, 91, 31]], [0.9, [255, 179, 71]], [1, [255, 244, 214]]];
  const LUT = Array.from({ length: 256 }, (_, i) => {
    const t = i / 255; let k = 0; while (k < STOPS.length - 2 && t > STOPS[k + 1][0]) k++;
    const [t0, c0] = STOPS[k], [t1, c1] = STOPS[k + 1]; const f = (t - t0) / (t1 - t0);
    return `rgb(${c0.map((c, j) => Math.round(c + (c1[j] - c) * f)).join(',')})`;
  });
  const env = (t, a, b) => (t <= a || t >= b) ? 0 : Math.pow(Math.sin(Math.PI * (t - a) / (b - a)), 1.3);
  const STANCE = 0.62, PERIOD = 2200; // slower than real walking so it is easy to follow
  const phaseName = t => t < 0 ? 'In the air' : t < 0.15 ? 'Heel lands' : t < 0.45 ? 'Foot flat' : t < 0.78 ? 'Rolling forward' : 'Pushing off';
  const trails = [[], []];
  const hud = { L: $('#phaseL'), R: $('#phaseR') };
  const pauseBtn = $('#gaitPause');
  let W = 0, H = 0, dpr = 1, s = 1, ox = [0, 0], oy = 0;
  let visible = false, paused = reduceMotion, raf = 0, clock = PERIOD * 0.3, prev = 0, lastHud = -1e9;
  const scrub = $('#gaitScrub');
  const SOLE_ZONES = ZONES.filter(z => ['nails', 'toes', 'bunion', 'ball', 'arch', 'heel'].includes(z.id));
  let spot = null; // { f: 0 left | 1 right, x, y, zone }
  const field = (t, x, y) => {
    if (t < 0) return 0; let v = 0;
    for (const p of P) { const a = p[5] * env(t, p[3], p[4]); if (!a) continue; const dx = x - p[0], dy = y - p[1]; v += a * Math.exp(-(dx * dx + dy * dy) / (2 * p[2] * p[2])); }
    return 1 - Math.exp(-1.7 * v);
  };
  const cop = t => { let sx = 0, sy = 0, sw = 0; for (const [cx, cy] of cells) { const v = field(t, cx, cy); if (v > 0.035) { sx += cx * v; sy += cy * v; sw += v; } } return sw > 0.5 ? [sx / sw, sy / sw] : null; };
  const rebuildTrail = (f, t) => { const tr = trails[f]; tr.length = 0; if (t < 0) return; for (let k = 40; k >= 0; k--) { const tt = t - k * 0.012; if (tt < 0) continue; const c = cop(tt); if (c) tr.push(c); } };

  function resize() {
    const r = canvas.getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, 2);
    W = r.width; H = r.height; canvas.width = W * dpr; canvas.height = H * dpr;
    const bw = bx1 - bx0, bh = by1 - by0, gap = 30, pad = 18;
    s = Math.min((W - pad * 2) / (2 * bw + gap), (H - pad * 2) / bh);
    const total = (2 * bw + gap) * s;
    ox = [W / 2 - total / 2, W / 2 + gap * s / 2];
    oy = (H - bh * s) / 2;
  }
  const toScreen = (foot, x, y) => [foot === 0 ? ox[0] + (bx1 - x) * s : ox[1] + (x - bx0) * s, oy + (y - by0) * s];

  function draw() {
    const g = (clock % PERIOD) / PERIOD;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const local = [(g + 0.5) % 1, g].map(v => v < STANCE ? v / STANCE : -1);
    if (paused) { rebuildTrail(0, local[0]); rebuildTrail(1, local[1]); }
    const size = CELL * s;
    for (let f = 0; f < 2; f++) {
      const t = local[f];
      const act = P.map(p => t < 0 ? 0 : p[5] * env(t, p[3], p[4]));
      let sx = 0, sy = 0, sw = 0;
      for (const [cx, cy] of cells) {
        let v = 0;
        for (let i = 0; i < P.length; i++) { if (!act[i]) continue; const dx = cx - P[i][0], dy = cy - P[i][1]; v += act[i] * Math.exp(-(dx * dx + dy * dy) / (2 * P[i][2] * P[i][2])); }
        v = 1 - Math.exp(-1.7 * v);
        const [X, Y] = toScreen(f, cx, cy);
        if (v > 0.035) {
          ctx.fillStyle = LUT[Math.min(255, v * 255 | 0)];
          const q = size * (0.62 + 0.26 * v);
          ctx.beginPath(); ctx.roundRect ? ctx.roundRect(X - q / 2, Y - q / 2, q, q, q * 0.28) : ctx.rect(X - q / 2, Y - q / 2, q, q); ctx.fill();
          sx += cx * v; sy += cy * v; sw += v;
        } else { ctx.fillStyle = 'rgba(233,238,248,.12)'; ctx.fillRect(X - 1, Y - 1, 2, 2); }
      }
      ctx.save();
      if (f === 0) { ctx.translate(ox[0] + bx1 * s, oy - by0 * s); ctx.scale(-s, s); } else { ctx.translate(ox[1] - bx0 * s, oy - by0 * s); ctx.scale(s, s); }
      ctx.lineWidth = 1.2 / s; ctx.strokeStyle = 'rgba(233,238,248,.28)'; ctx.stroke(outline); ctx.restore();
      const tr = trails[f];
      if (!paused) { if (sw > 0.5) { tr.push([sx / sw, sy / sw]); if (tr.length > 60) tr.shift(); } else tr.length = 0; }
      if (tr.length > 1) {
        ctx.beginPath(); tr.forEach(([x, y], i) => { const [X, Y] = toScreen(f, x, y); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); });
        ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 1.5; ctx.setLineDash([2, 4]); ctx.stroke(); ctx.setLineDash([]);
        const [X, Y] = toScreen(f, ...tr[tr.length - 1]);
        ctx.beginPath(); ctx.arc(X, Y, 5, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
      }
    }
    if (spot) {
      const [X, Y] = toScreen(spot.f, spot.x, spot.y);
      ctx.beginPath(); ctx.arc(X, Y, 13, 0, Math.PI * 2); ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.stroke();
      ctx.beginPath(); ctx.arc(X, Y, 18, 0, Math.PI * 2); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(226,194,125,.9)'; ctx.stroke();
      ctx.beginPath(); ctx.arc(X, Y, 3, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
    }
    if (paused || clock - lastHud > 150 || clock < lastHud) {
      lastHud = clock; hud.L.textContent = phaseName(local[0]); hud.R.textContent = phaseName(local[1]);
      if (document.activeElement !== scrub) scrub.value = String(Math.round(g * 999));
      scrub.setAttribute('aria-valuetext', `Left foot: ${phaseName(local[0])}. Right foot: ${phaseName(local[1])}.`);
      if (spot) readout(local[spot.f]);
    }
  }
  const loop = now => { if (prev) clock += Math.min(64, now - prev); prev = now; draw(); raf = requestAnimationFrame(loop); };
  const sync = () => {
    cancelAnimationFrame(raf); prev = 0;
    if (visible && !paused && !document.hidden) raf = requestAnimationFrame(loop); else draw();
    pauseBtn.setAttribute('aria-pressed', String(paused)); pauseBtn.querySelector('span').textContent = paused ? 'Play' : 'Pause';
  };
  pauseBtn.addEventListener('click', () => { paused = !paused; sync(); });

  // Scrub to any moment of the step (pauses the animation)
  scrub.addEventListener('input', () => { paused = true; clock = PERIOD * (+scrub.value / 999); sync(); });

  // Pick a spot: tap the canvas, or use the area buttons
  const chips = $('#labChips'), panel = $('#labReadout'), announce = $('#labAnnounce');
  chips.innerHTML = SOLE_ZONES.map(z => `<button type="button" class="lab-chip" data-spot="${z.id}" aria-pressed="false">${esc(z.label)}</button>`).join('');
  const level = v => v < 0.05 ? 'Very little pressure' : v < 0.35 ? 'Light pressure' : v < 0.7 ? 'Moderate pressure' : 'Heavy pressure';
  function readout(t) {
    const v = field(t, spot.x, spot.y);
    $('#labMeter').style.width = `${Math.round(v * 100)}%`;
    $('#labSpotVal').textContent = t < 0 ? 'No pressure: this foot is in the air.' : `${level(v)} (${Math.round(v * 100)}%) ${({ 'Heel lands': 'as the heel lands', 'Foot flat': 'with the foot flat on the ground', 'Rolling forward': 'as the foot rolls forward', 'Pushing off': 'as the foot pushes off' })[phaseName(t)]}.`;
  }
  function setSpot(f, x, y, zone) {
    spot = { f, x, y, zone };
    chips.querySelectorAll('.lab-chip').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.spot === zone.id)));
    panel.hidden = false;
    $('#labSpotName').textContent = zone.label;
    $('#labSpotFoot').textContent = f ? 'Right foot' : 'Left foot';
    $('#labSpotCond').textContent = 'Often linked to: ' + zone.conditions.join(', ') + '.';
    const g = (clock % PERIOD) / PERIOD, t = [(g + 0.5) % 1, g].map(v => v < STANCE ? v / STANCE : -1)[f];
    readout(t); draw();
    announce.textContent = `${zone.label}, ${f ? 'right' : 'left'} foot selected. ${$('#labSpotVal').textContent}`;
  }
  chips.addEventListener('click', e => {
    const b = e.target.closest('[data-spot]'); if (!b) return;
    const z = SOLE_ZONES.find(z => z.id === b.dataset.spot);
    paused = true; sync(); setSpot(1, z.x, z.y, z);
  });
  canvas.addEventListener('click', e => {
    const r = canvas.getBoundingClientRect(), X = e.clientX - r.left, Y = e.clientY - r.top, y = (Y - oy) / s + by0;
    const cand = [[0, bx1 - (X - ox[0]) / s], [1, (X - ox[1]) / s + bx0]].find(([, x]) => inside(x, y));
    if (!cand) return;
    const [f, x] = cand;
    const zone = SOLE_ZONES.reduce((a, z) => (Math.hypot(z.x - x, z.y - y) < Math.hypot(a.x - x, a.y - y) ? z : a));
    paused = true; sync(); setSpot(f, x, y, zone);
  });
  $('#labSpotMore').addEventListener('click', () => {
    document.getElementById('painmap').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    window.__selectZone && window.__selectZone(spot.zone.id);
  });
  new ResizeObserver(() => { resize(); if (paused || !visible) draw(); }).observe(canvas);
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; sync(); }).observe(canvas);
  document.addEventListener('visibilitychange', sync);
  resize(); sync();
})();

/* ----------------------------------------------------------
   Pain map: numbered points on the foot + a matching list
---------------------------------------------------------- */
(function painMap() {
  const svg = $('#pmSvg'), foot = $('#pmFoot'), list = $('#pmList'), panel = $('#pmPanel');
  const toesSvg = FOOT.toes.map(([cx, cy, rx, ry]) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`).join('');
  const spots = ZONES.filter(z => z.x != null);
  svg.innerHTML = `
    <defs>
      <radialGradient id="zoneGlow"><stop offset="0" stop-color="#FF5B1F" stop-opacity=".7"/><stop offset=".5" stop-color="#E0379A" stop-opacity=".3"/><stop offset="1" stop-color="#6D4BFF" stop-opacity="0"/></radialGradient>
      <clipPath id="footClip"><path d="${FOOT.sole}"/>${toesSvg}</clipPath>
    </defs>
    <g class="foot-body"><path d="${FOOT.sole}"/>${toesSvg}</g>
    <g clip-path="url(#footClip)">
      ${spots.map(z => `<circle class="foot-zone-glow" data-glow="${z.id}" cx="${z.x}" cy="${Math.min(z.y, 425)}" r="64" fill="url(#zoneGlow)"/>`).join('')}
      <rect class="foot-zone-glow" data-glow="skin" x="0" y="0" width="200" height="460" fill="rgba(255,91,31,.22)"/>
    </g>`;
  spots.forEach((z, i) => {
    const b = document.createElement('button');
    b.className = 'hotspot'; b.type = 'button'; b.dataset.zone = z.id;
    b.style.left = ((z.x + 30) / 260 * 100) + '%'; b.style.top = ((z.y - 20) / 440 * 100) + '%';
    b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', `${i + 1}: ${z.label}`);
    b.innerHTML = `<span aria-hidden="true">${i + 1}</span>`;
    foot.appendChild(b);
  });
  list.innerHTML = ZONES.map((z, i) => `<button class="zone-btn" type="button" data-zone="${z.id}" aria-pressed="false"><i aria-hidden="true">${z.x != null ? i + 1 : '★'}</i>${esc(z.label)}</button>`).join('');

  function select(id, fromList) {
    const z = ZONES.find(z => z.id === id); if (!z) return;
    $$('[data-zone]').forEach(el => el.setAttribute('aria-pressed', String(el.dataset.zone === id)));
    $$('.foot-zone-glow', svg).forEach(g => g.classList.toggle('on', g.dataset.glow === id));
    panel.innerHTML = `
      <div class="zone-view">
        <div><h3>${esc(z.label)}</h3><p>${esc(z.desc)}</p></div>
        <div><h4>It could be</h4><div class="cond-chips">${z.conditions.map(c => `<span>${esc(c)}</span>`).join('')}</div></div>
        <div><h4>How we treat it</h4><div class="tx-list">${z.tx.map(t => { const v = svc(t); return `<button class="tx-link" type="button" data-open="${v.id}">${esc(v.name)}<span aria-hidden="true">→</span></button>`; }).join('')}</div></div>
        <div class="zone-ctas">
          <a class="btn btn-primary" href="#book">Book an exam</a>
          <button class="btn btn-outline" type="button" data-ask="${esc(z.label.toLowerCase())} pain">Ask the doctor about this</button>
        </div>
      </div>`;
    if (innerWidth < 1088) panel.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' });
  }
  document.addEventListener('click', e => { const z = e.target.closest('[data-zone]'); if (z) select(z.dataset.zone); });
  window.__selectZone = select;
})();

/* ----------------------------------------------------------
   Treatments, grouped by category
---------------------------------------------------------- */
const catKeys = Object.keys(CATS);
$('#txTabs').innerHTML = catKeys.map((k, i) => `
  <button class="tx-tab" type="button" role="tab" id="tab-${k}" aria-controls="panel-${k}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">
    <span class="tx-ico"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[k]}</svg></span>${esc(CATS[k])}
  </button>`).join('');
$('#txGroups').innerHTML = catKeys.map((k, i) => `
  <div class="tx-panel" role="tabpanel" id="panel-${k}" aria-labelledby="tab-${k}"${i === 0 ? '' : ' hidden'}>
    <div class="tx-cards">${SERVICES.filter(s => s.cat === k).map(s => `
      <button class="card" type="button" data-open="${s.id}">
        <strong>${esc(s.name)}</strong><span>${esc(s.short)}</span><span class="more">Learn more</span>
      </button>`).join('')}</div>
  </div>`).join('');
const txTabs = $$('.tx-tab');
function showTab(tab, focus) {
  txTabs.forEach(t => { const on = t === tab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; document.getElementById(t.getAttribute('aria-controls')).hidden = !on; });
  if (focus) tab.focus();
}
txTabs.forEach((t, i) => {
  t.addEventListener('click', () => showTab(t));
  t.addEventListener('keydown', e => {
    const n = txTabs.length, to = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: n - 1 }[e.key];
    if (to === undefined) return; e.preventDefault(); showTab(txTabs[(to + n) % n], true);
  });
});
$('#occList').innerHTML = OCCUPATIONS.map(o => `<li>${esc(o)}</li>`).join('');

/* ----------------------------------------------------------
   Treatment detail panel
---------------------------------------------------------- */
const drawer = $('#drawer');
function openService(id) {
  const s = svc(id); if (!s) return;
  $('#drawerBody').innerHTML = `
    <p class="dr-cat">${esc(CATS[s.cat])}</p>
    <h2 class="dr-title" id="drawerTitle">${esc(s.name)}</h2>
    <p class="dr-lead">${esc(s.lead)}</p>
    ${s.facts?.length ? `<dl class="dr-facts">${s.facts.map(([k, v]) => `<div class="dr-fact"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
    <div class="dr-sec"><h3>Can help with</h3><ul>${s.treats.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>
    <div class="dr-sec"><h3>What to expect</h3><ol class="dr-steps">${s.steps.map(t => `<li>${esc(t)}</li>`).join('')}</ol></div>
    ${s.note ? `<p class="note dr-note">${esc(s.note)}</p>` : ''}
    <div class="dr-ctas">
      <a class="btn btn-primary" href="${LINKS.calendar}" target="_blank" rel="noopener">Book a visit<span class="sr-only"> (opens in a new tab)</span></a>
      <button class="btn btn-outline" type="button" data-ask="${esc(s.name)}">Ask a question</button>
    </div>
    <p class="note dr-note">An exam is needed to know whether a treatment is right for you. Results vary from person to person.</p>`;
  if (!drawer.open) drawer.showModal();
  drawer.querySelector('.drawer-inner').scrollTop = 0;
}
document.addEventListener('click', e => {
  const o = e.target.closest('[data-open]'); if (o) { e.preventDefault(); openService(o.dataset.open); return; }
  const a = e.target.closest('[data-ask]');
  if (a) {
    if (drawer.open) drawer.close();
    const msg = $('#askMsg'); msg.value = `I have a question about ${a.dataset.ask}: `;
    $('#askForm').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    setTimeout(() => { msg.focus({ preventScroll: true }); msg.setSelectionRange(msg.value.length, msg.value.length); }, reduceMotion ? 0 : 600);
  }
});
drawer.addEventListener('click', e => { if (e.target === drawer || e.target.closest('[data-close]')) drawer.close(); });

/* ----------------------------------------------------------
   Doctors
---------------------------------------------------------- */
$('#docGrid').innerHTML = DOCTORS.map((d, i) => `
  <article class="doc reveal">
    <div class="doc-portrait" style="--g1:${d.g1};--g2:${d.g2}"><span class="doc-mono" aria-hidden="true">${d.initials}</span></div>
    <div class="doc-body">
      <h3>Dr. ${esc(d.name)}, ${esc(d.cred)}</h3>
      <ul class="doc-tags">${d.tags.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
      <p class="doc-bio">${esc(d.bio)}</p>
      <div class="doc-bio-full" id="bio-${i}"><div>${d.full.map(p => `<p>${esc(p)}</p>`).join('')}</div></div>
      <div class="doc-actions">
        <button class="btn btn-outline" type="button" data-bio="${i}" aria-expanded="false" aria-controls="bio-${i}">Read more</button>
        <a class="btn btn-primary" href="${LINKS.zocdoc}" target="_blank" rel="noopener">Book<span class="sr-only"> with Dr. ${esc(d.name)} (opens in a new tab)</span></a>
      </div>
    </div>
  </article>`).join('');
$('#docGrid').addEventListener('click', e => {
  const b = e.target.closest('[data-bio]'); if (!b) return;
  const open = b.closest('.doc').classList.toggle('open');
  b.setAttribute('aria-expanded', String(open)); b.textContent = open ? 'Show less' : 'Read more';
});

/* ----------------------------------------------------------
   Reviews (no auto-scrolling)
---------------------------------------------------------- */
{
  const FIRST = 6, grid = $('#reviewGrid'), more = $('#moreReviews');
  grid.innerHTML = REVIEWS.map((r, i) => `<figure class="review"${i >= FIRST ? ' hidden' : ''}><span class="stars" role="img" aria-label="5 out of 5 stars">★★★★★</span><blockquote>“${esc(r.q)}”</blockquote><figcaption>${esc(r.n)} <small>· Google review</small></figcaption></figure>`).join('');
  more.addEventListener('click', () => { $$('.review[hidden]', grid).forEach(el => el.hidden = false); more.hidden = true; });
}

/* ----------------------------------------------------------
   Insurance checker
---------------------------------------------------------- */
(function insurance() {
  const cloud = $('#insCloud'), input = $('#insInput'), out = $('#insResult');
  cloud.innerHTML = INSURANCE.map(p => `<li>${esc(p)}</li>`).join('');
  const lis = $$('li', cloud);
  const norm = s => s.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  input.addEventListener('input', () => {
    const q = norm(input.value);
    if (!q) { lis.forEach(l => l.classList.remove('match', 'dim')); out.textContent = ''; out.className = 'ins-result'; return; }
    const alias = Object.entries(INS_ALIASES).find(([k]) => q.startsWith(k) || k.startsWith(q) && q.length >= 3);
    const hits = new Set(INSURANCE.filter(p => norm(p).includes(q) || q.includes(norm(p))));
    if (alias) hits.add(alias[1]);
    lis.forEach(l => { const m = hits.has(l.textContent); l.classList.toggle('match', m); l.classList.toggle('dim', !m); });
    if (hits.size) { out.className = 'ins-result yes'; out.textContent = `✓ ${[...hits].join(', ')} — accepted. Call to confirm your specific plan.`; }
    else if (q.length > 2) { out.className = 'ins-result no'; out.textContent = 'Not on our list — call 718-626-3338 and we\'ll check for you.'; }
    else { out.className = 'ins-result'; out.textContent = ''; }
  });
})();

/* ----------------------------------------------------------
   Locations
---------------------------------------------------------- */
(function locations() {
  const list = $('#locList'), map = $('#locMap'), note = $('#nearestNote');
  let current = LOCATIONS[0].id, mapReady = false;
  const addr = l => `${l.street}, ${l.city}`;
  const tel = l => 'tel:+1' + l.phone.replace(/-/g, '');
  const render = (order = LOCATIONS, dist = {}) => {
    list.innerHTML = order.map((l, i) => `
      <div class="loc" role="option" tabindex="0" aria-selected="${l.id === current}" data-loc="${l.id}">
        <h3>${esc(l.name)} <small>${esc(l.tag)}</small>${i === 0 && dist[l.id] != null ? ' <span class="badge">Nearest to you</span>' : ''}</h3>
        ${dist[l.id] != null ? `<span class="dist">${dist[l.id].toFixed(1)} miles</span>` : ''}
        <address>${esc(l.street)}<br>${esc(l.city)}</address>
        <div class="loc-actions">
          <a class="btn btn-outline" href="${tel(l)}">Call ${esc(l.phone)}</a>
          <a class="btn btn-quiet" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent('Ideal Foot & Ankle Group, ' + addr(l))}" target="_blank" rel="noopener">Get directions<span class="sr-only"> (opens in a new tab)</span></a>
        </div>
      </div>`).join('');
  };
  const setMap = () => { const l = LOCATIONS.find(x => x.id === current); map.src = `https://www.google.com/maps?q=${encodeURIComponent('Ideal Foot & Ankle Group, ' + addr(l))}&z=15&output=embed`; };
  const choose = id => { current = id; $$('.loc', list).forEach(el => el.setAttribute('aria-selected', String(el.dataset.loc === id))); if (mapReady) setMap(); };
  render();
  list.addEventListener('click', e => { if (e.target.closest('a')) return; const el = e.target.closest('.loc'); if (el) choose(el.dataset.loc); });
  list.addEventListener('keydown', e => { if (e.target.matches('.loc') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); choose(e.target.dataset.loc); } });
  new IntersectionObserver(([en], o) => { if (en.isIntersecting) { mapReady = true; setMap(); o.disconnect(); } }, { rootMargin: '400px' }).observe(map);
  const hav = (a, b, c, d) => { const R = 3958.8, r = Math.PI / 180; const x = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); };
  $('#nearestBtn').addEventListener('click', () => {
    if (!navigator.geolocation) { note.textContent = 'Your browser can\'t share a location. Please pick an office from the list.'; return; }
    note.textContent = 'Finding your location…';
    navigator.geolocation.getCurrentPosition(p => {
      const { latitude: la, longitude: lo } = p.coords; const dist = {};
      LOCATIONS.forEach(l => dist[l.id] = hav(la, lo, l.lat, l.lng));
      const order = [...LOCATIONS].sort((a, b) => dist[a.id] - dist[b.id]);
      current = order[0].id; render(order, dist); if (mapReady) setMap();
      note.textContent = `Nearest: ${order[0].name}. Distances are straight-line. Your location is not saved or sent to us.`;
    }, () => { note.textContent = 'We couldn\'t get your location. Please pick an office from the list.'; }, { timeout: 10000, maximumAge: 600000 });
  });
  $('#officeSelect').innerHTML = LOCATIONS.map(l => `<option value="${l.id}">${esc(l.name)} — ${esc(l.street)}</option>`).join('');
  $('#footOffices').innerHTML = LOCATIONS.map(l => `<li><a href="${tel(l)}">${esc(l.name)}: ${esc(l.phone)}</a><small>${esc(l.street)}, ${esc(l.city)}</small></li>`).join('');
  $('#footServices').innerHTML = SERVICES.map(s => `<li><a href="#treatments" data-open="${s.id}">${esc(s.name)}</a></li>`).join('');
})();

/* ----------------------------------------------------------
   Ask-the-doctor form
---------------------------------------------------------- */
(function form() {
  const f = $('#askForm'), status = $('#formStatus');
  f.addEventListener('submit', async e => {
    e.preventDefault();
    let ok = true;
    $$('input[required]', f).forEach(i => {
      const bad = !i.value.trim() || (i.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(i.value)) || (i.type === 'tel' && i.value.replace(/\D/g, '').length < 10);
      i.classList.toggle('invalid', bad); i.setAttribute('aria-invalid', String(bad)); if (bad) ok = false;
    });
    if (!ok) { status.className = 'form-status err'; status.textContent = 'Please complete the highlighted fields.'; $('.invalid', f)?.focus(); return; }
    const office = LOCATIONS.find(l => l.id === f.office.value);
    if (!FORM_ENDPOINT) {
      status.className = 'form-status';
      status.innerHTML = `Online messages aren't connected yet. Please call <a href="tel:+1${office.phone.replace(/-/g, '')}">${esc(office.phone)}</a> or use the <a href="${LINKS.calendar}" target="_blank" rel="noopener">live calendar</a>.`;
      return;
    }
    status.className = 'form-status'; status.textContent = 'Sending…';
    try {
      const res = await fetch(FORM_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(f))) });
      if (!res.ok) throw new Error(res.status);
      f.reset(); status.className = 'form-status ok'; status.textContent = `Thanks — the ${office.name} office will call you back.`;
    } catch {
      status.className = 'form-status err'; status.textContent = `Couldn't send. Please call ${office.phone}.`;
    }
  });
})();

/* ----------------------------------------------------------
   Search (button, "/" or Ctrl/⌘+K)
---------------------------------------------------------- */
(function search() {
  const dlg = $('#palette'), input = $('#palInput'), list = $('#palList');
  const go = id => { dlg.close(); document.getElementById(id)?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' }); };
  const areaName = l => l.area === 'Queens' ? 'Queens' : l.area === 'Nassau' ? 'Long Island' : 'Manhattan';
  const ITEMS = [
    ...SERVICES.map(s => ({ t: s.name, sub: CATS[s.cat], k: 'Treatment', q: [s.name, s.short, ...s.treats].join(' '), run: () => { dlg.close(); openService(s.id); } })),
    ...ZONES.map(z => ({ t: `${z.label} pain`, sub: z.conditions.join(', '), k: 'Where it hurts', q: [z.label, ...z.conditions].join(' '), run: () => { go('painmap'); window.__selectZone(z.id); } })),
    ...DOCTORS.map(d => ({ t: `Dr. ${d.name}, ${d.cred}`, sub: d.tags.join(' · '), k: 'Doctor', q: d.name + ' ' + d.tags.join(' '), run: () => go('doctors') })),
    ...LOCATIONS.map(l => ({ t: `${l.name} office`, sub: `${l.street}, ${l.city}`, k: 'Office', q: [l.name, l.area, areaName(l), l.street, l.city, l.tag].join(' '), run: () => { go('locations'); $(`.loc[data-loc="${l.id}"]`)?.click(); } })),
    { t: 'Check my insurance', sub: 'See whether your plan is accepted', k: 'Insurance', q: 'insurance coverage plan ' + INSURANCE.join(' '), run: () => { go('insurance'); setTimeout(() => $('#insInput').focus({ preventScroll: true }), 500); } },
    { t: 'Book an appointment', sub: 'Online, by phone, or ask a question', k: 'Booking', q: 'book appointment schedule calendar zocdoc visit', run: () => go('book') },
    { t: 'Pay a bill', sub: 'Online payment', k: 'Billing', q: 'pay bill payment', run: () => open(LINKS.pay, '_blank', 'noopener') },
  ];
  let shown = [], sel = 0;
  const score = (it, q) => {
    if (!q) return 1;
    const t = it.t.toLowerCase(), all = it.q.toLowerCase();
    if (t.startsWith(q)) return 100; if (t.includes(q)) return 60;
    return q.split(/\s+/).every(w => all.includes(w)) ? 30 : 0;
  };
  const draw = () => {
    const q = input.value.trim().toLowerCase();
    shown = ITEMS.map(it => [it, score(it, q)]).filter(([, s]) => s > 0).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([it]) => it);
    sel = Math.min(sel, Math.max(0, shown.length - 1));
    list.innerHTML = shown.length ? shown.map((it, i) => `<li role="option" id="pal-${i}" aria-selected="${i === sel}" data-i="${i}"><span class="t">${esc(it.t)}<small>${esc(it.sub)}</small></span><span class="k">${esc(it.k)}</span></li>`).join('')
      : '<li class="empty">Nothing found. Try "heel", "bunion" or "Medicare" — or call 718-626-3338.</li>';
    input.setAttribute('aria-activedescendant', shown.length ? `pal-${sel}` : '');
    list.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  };
  const openPal = () => { if (dlg.open) return; input.value = ''; sel = 0; draw(); dlg.showModal(); input.focus(); };
  $('#openPalette').addEventListener('click', openPal);
  $('#palClose').addEventListener('click', () => dlg.close());
  document.addEventListener('keydown', e => {
    const typing = /input|textarea|select/i.test(document.activeElement.tagName);
    if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing && !dlg.open)) { e.preventDefault(); openPal(); }
  });
  input.addEventListener('input', () => { sel = 0; draw(); });
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); sel = (sel + 1) % Math.max(1, shown.length); draw(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sel = (sel - 1 + shown.length) % Math.max(1, shown.length); draw(); }
    else if (e.key === 'Enter' && shown[sel]) { e.preventDefault(); shown[sel].run(); }
  });
  list.addEventListener('click', e => { const li = e.target.closest('[data-i]'); if (li) shown[+li.dataset.i].run(); });
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
})();

/* ----------------------------------------------------------
   Gentle fade-in on scroll
---------------------------------------------------------- */
const revealObs = new IntersectionObserver(entries => entries.forEach(en => {
  if (en.isIntersecting) { en.target.classList.add('in'); revealObs.unobserve(en.target); }
}), { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
$$('.reveal').forEach(el => revealObs.observe(el));

$('#year').textContent = new Date().getFullYear();
})();
