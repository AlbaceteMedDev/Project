/* Ideal Foot & Ankle Group, Direction C ("The step that becomes the map").
   Everything here is an upgrade: without this file the page still shows the film poster, every area's
   panel, the treatments, doctors and offices, and Call and Book work as plain links.
   - Call: uses the office the visitor chose on the B pages (localStorage ifa-b-office), else Astoria.
   - Film: plays once, muted, after the page has loaded; never with reduced motion or Save-Data (then
     Play film starts it on request). Pause, Skip intro and Esc stop it on its last frame.
   - Map: native scroll only. As the stage comes into view, the planted-shoe still dissolves from the
     sole up into the 3D foot (foot3d.js, loaded only near the map, only with WebGL and without
     Save-Data). Without it the page keeps the still render of the same foot and the same numbered pins.
   - Treatments: on wide screens with a mouse, the photo beside the list follows the hovered or focused row.
   - Treatment details: a treatment link (#tx-<slug>) opens that treatment over the page in a modal dialog.
     Back, Esc, Close and a click outside close it and return focus to the link; #tx-<slug> in the address
     opens it directly. Without this file the same details are a list at the end of the page. */

const d = document, html = d.documentElement;
const $ = (s, r = d) => r.querySelector(s), $$ = (s, r = d) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const DATA = JSON.parse($('#cData').textContent);
const mq = q => { try { return matchMedia(q); } catch (e) { return { matches: false, addEventListener() {} }; } };
const reducedMq = mq('(prefers-reduced-motion: reduce)');
let reduced = reducedMq.matches;
const saveData = html.dataset.data === 'save';
const hasZone = id => !!id && Object.prototype.hasOwnProperty.call(DATA.zones, id);
const store = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } } };

/* ---------- Call: the visitor's office ---------- */
(() => {
  const id = store.get('ifa-b-office'), o = id && DATA.phones[id];
  if (!o) return;
  $('#callBtn').href = 'tel:+1' + o.p.replace(/\D/g, '');
  $('#callName').textContent = ' ' + o.n;
  $('#callPhone').textContent = o.p;
})();

/* ---------- Film ---------- */
const film = (() => {
  const sec = $('#film'), v = $('#filmVideo'), play = $('#filmPlay'), playL = $('#filmPlayL'), skip = $('#filmSkip');
  const endImg = $('#filmEnd');
  let state = 'idle';   // idle | loading | playing | paused | ended
  let failed = false;   // the film could not be loaded or decoded: the poster stays and the film controls go
  // the button's name says what it will do; no aria-pressed, so a screen reader never hears a name and a state that disagree
  const set = s => {
    state = s;
    sec.dataset.film = failed ? 'failed' : s;
    const skipOn = !failed && (s === 'playing' || s === 'paused' || s === 'loading');
    if (!skipOn && d.activeElement === skip && !failed) play.focus({ preventScroll: true });
    play.hidden = failed;
    play.classList.toggle('is-playing', s === 'playing' || s === 'loading');
    playL.textContent = s === 'playing' || s === 'loading' ? 'Pause film' : s === 'paused' ? 'Resume film' : s === 'ended' ? 'Replay film' : 'Play film';
    skip.hidden = !skipOn;
  };
  const load = () => {
    if (v.src) return;
    v.src = innerWidth < 700 ? v.dataset.s : v.dataset.l;
  };
  const start = () => {
    if (failed) return;
    // decide before the state changes: after Skip the video is only paused, so v.ended alone is not enough
    const replay = state === 'ended' || v.ended || !endImg.hidden;
    load();
    set('loading');
    if (replay) { try { v.currentTime = 0; } catch (e) {} endImg.hidden = true; }
    const p = v.play();
    // a pause, Skip or Esc during loading rejects play() with AbortError: keep the state the reader chose
    if (p && p.catch) p.catch(e => { if (e && e.name === 'AbortError') return; if (state === 'loading') set('idle'); });
  };
  v.addEventListener('playing', () => { sec.classList.add('has-video'); set('playing'); });
  v.addEventListener('pause', () => { if (v.error || failed || v.ended || state === 'ended' || state === 'idle') return; set('paused'); });
  v.addEventListener('ended', () => set('ended'));
  // the film could not be loaded or decoded: keep the poster, drop the film controls, say so, and keep the reader's focus
  v.addEventListener('error', () => {
    const hadFocus = $('.film-bar', sec).contains(d.activeElement);
    failed = true; sec.classList.remove('has-video'); endImg.hidden = true; set('idle');
    $('#filmStatus').textContent = 'The film could not be played.';
    if (hadFocus) $('#filmTitle').focus({ preventScroll: true });
  });
  play.addEventListener('click', () => {
    if (state === 'playing' || state === 'loading') v.pause();
    else start();
  });
  // Skip shows the film's last frame as a still: it does not depend on the server allowing a seek to the end
  const toEnd = () => {
    if (!(state === 'playing' || state === 'paused' || state === 'loading')) return;
    v.pause();
    const webp = d.createElement('canvas').toDataURL('image/webp').startsWith('data:image/webp');
    if (!endImg.src) endImg.src = webp ? (innerWidth < 700 ? endImg.dataset.s : endImg.dataset.l) : endImg.dataset.j;
    endImg.hidden = false;
    set('ended');
  };
  skip.addEventListener('click', () => { toEnd(); play.focus(); });
  // Esc skips the film, unless it is closing the treatment details
  addEventListener('keydown', e => { if (e.key === 'Escape' && !d.querySelector('dialog[open]') && (state === 'playing' || state === 'loading')) toEnd(); });
  set('idle');
  // autoplay once, after load, only when motion and data are welcome
  const auto = () => {
    if (reduced || saveData || state !== 'idle') return;
    const go = () => { if (!reduced && state === 'idle' && sec.getBoundingClientRect().bottom > 0) start(); };
    ('requestIdleCallback' in window) ? requestIdleCallback(go, { timeout: 1200 }) : setTimeout(go, 300);
  };
  if (d.readyState === 'complete') auto(); else addEventListener('load', auto, { once: true });
  reducedMq.addEventListener && reducedMq.addEventListener('change', e => { reduced = e.matches; if (reduced && (state === 'playing' || state === 'loading')) toEnd(); });
  return { toEnd };
})();

/* ---------- Map ---------- */
const map = (() => {
  const stage = $('#stage'), canvas = $('#footGl'), pinsBox = $('#pins');
  const zoneBtns = $$('.zb'), pins = $$('.pin'), panels = $$('.zp'), intro = $('#zpIntro'), status = $('#zoneStatus');
  const tools = { l: $('#turnL'), r: $('#turnR'), motion: $('#mapMotion'), hint: $('#stageHint') };
  const intro3d = $('#zpIntro3d');
  let ctrl = null, current = null, engaged = false, paused = false, raf = 0, lostCtrl = null;

  panels.forEach(p => { p.hidden = true; });

  /* Pins: the still render's positions come from the build (data-x, data-y, data-back); the 3D foot moves them every frame.
     Visible pins that would touch are pushed apart, so each keeps a target of its own (40px; 36px with the smaller pins
     of a narrow stage). A pin whose spot has left the frame is hidden like one on the far side, never parked on the edge.
     In 3D a pin eases into the spacing as it turns toward the camera, so nothing jumps when a pin appears or goes;
     until it is fully spaced it is drawn faint and cannot be tapped, so it never covers a neighbour's target.
     On the still, the chosen far-side pin (dashed) moves out of the others' way and never moves them. */
  const place = pts => {
    const w = pinsBox.clientWidth || 1, h = pinsBox.clientHeight || 1;
    const small = w < 320, R = small ? 15 : 17, GAP = small ? 36 : 40;
    stage.classList.toggle('is-small', small);
    pts.forEach(p => {
      p.out = p.x < -R || p.x > w + R || p.y < -R || p.y > h + R;
      p.vis = !p.out && (!p.back || (!ctrl && p.id === current));
      p.wt = !p.vis ? 0 : p.f == null ? 1 : clamp((p.f - .05) / .07, 0, 1);
      if (p.vis) { p.x = clamp(p.x, R, w - R); p.y = clamp(p.y, R, h - R); }
    });
    const shown = pts.filter(p => p.vis);
    for (let it = 0; it < 6; it++) {
      for (let i = 0; i < shown.length; i++) for (let j = i + 1; j < shown.length; j++) {
        const a = shown[i], b = shown[j], k = Math.min(a.wt, b.wt); if (!k) continue;
        let dx = b.x - a.x, dy = b.y - a.y; const dist = Math.hypot(dx, dy);
        if (dist >= GAP) continue;
        if (dist < .01) { dx = 1; dy = 0; } else { dx /= dist; dy /= dist; }
        const o = (GAP - dist) * k, sa = a.back === b.back ? .5 : a.back ? 1 : 0, sb = 1 - sa;
        a.x -= dx * o * sa; a.y -= dy * o * sa; b.x += dx * o * sb; b.y += dy * o * sb;
      }
      shown.forEach(p => { p.x = clamp(p.x, R, w - R); p.y = clamp(p.y, R, h - R); });
    }
    pts.forEach(p => {
      const el = pinsBox.querySelector(`[data-zone="${p.id}"]`); if (!el) return;
      el.style.setProperty('--x', (p.x / w * 100).toFixed(2) + '%');
      el.style.setProperty('--y', (p.y / h * 100).toFixed(2) + '%');
      el.classList.toggle('is-back', p.back || p.out);
      const easing = p.vis && p.wt < 1;
      el.classList.toggle('is-easing', easing);
      if (easing) el.style.setProperty('--w', Math.max(.15, p.wt).toFixed(2));
    });
  };
  const stillPins = () => {
    const w = pinsBox.clientWidth, h = pinsBox.clientHeight; if (!w || !h) return;
    place(pins.map(el => ({ id: el.dataset.zone, x: +el.dataset.x / 100 * w, y: +el.dataset.y / 100 * h, back: el.dataset.back === '1' })));
  };

  const select = (id, opt = {}) => {
    if (!hasZone(id)) return;
    current = id; engaged = true;
    zoneBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.zone === id)));
    pins.forEach(p => p.classList.toggle('is-on', p.dataset.zone === id));
    panels.forEach(p => { p.hidden = p.dataset.zone !== id; });
    intro.hidden = true;
    stage.classList.toggle('is-all', id === 'skin');
    status.textContent = 'Showing ' + DATA.zones[id] + '.';
    if (ctrl) ctrl.setZone(id); else stillPins();
    tick();
    if (opt.url !== false) { try { const u = new URL(location.href); u.searchParams.set('zone', id); history.replaceState(history.state, '', u); } catch (e) {} }
    if (opt.reveal) {
      // narrow screens: the panel sits under the foot; bring its heading up once the turn has started
      // and move focus with it, so the next Tab continues in the panel the page has just shown
      const h = $('#zone-' + id + '-h'), r = h.getBoundingClientRect();
      if (r.top > innerHeight - 80 || r.bottom < 0) setTimeout(() => { h.focus({ preventScroll: true }); h.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }); }, reduced ? 0 : 450);
    }
  };
  zoneBtns.forEach(b => b.addEventListener('click', () => select(b.dataset.zone, { reveal: innerWidth < 1000 })));
  pins.forEach(p => p.addEventListener('click', () => select(p.dataset.zone, { reveal: innerWidth < 1000 })));

  // scroll progress: 0 when the stage top meets the bottom of the window, 1 when its middle reaches the middle
  const tick = () => {
    raf = 0;
    const r = stage.getBoundingClientRect(), vh = innerHeight;
    const t = (reduced || engaged) ? 1 : clamp((vh - r.top) / (vh * .5 + r.height * .5), 0, 1);
    const m = clamp((t - .3) / .5, 0, 1);
    stage.style.setProperty('--m', m.toFixed(4));
    stage.classList.toggle('is-mapped', m >= .98);
    stage.classList.toggle('is-moving', m > 0 && m < .98);
    // the 3D foot holds the shoe's pose while the photo dissolves, then turns to its resting view
    if (ctrl) ctrl.setProgress(clamp((t - .62) / .38, 0, 1), m);
  };
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(tick); };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { onScroll(); if (!ctrl) stillPins(); }, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(() => { if (!ctrl) stillPins(); }).observe(pinsBox);
  stillPins();
  tick();

  // 3D: only with WebGL, without Save-Data, and only once the map is near
  // a cheap check only: creating a test context costs a long task, and mountFoot falls back to the still if WebGL fails
  const glOk = 'WebGLRenderingContext' in window;
  // back to the still render: its pins, no turn tools (used when the 3D fails or its context is lost)
  const toStill = () => {
    stage.classList.remove('is-3d');
    tools.l.hidden = tools.r.hidden = tools.hint.hidden = tools.motion.hidden = true;
    if (intro3d) intro3d.hidden = true;
    stillPins(); tick();
  };
  let mounting = false;
  const mount = async () => {
    if (mounting || ctrl) return;
    mounting = true;
    try {
      const mod = await import($('script[data-gl]').dataset.gl);
      const c = await mod.mountFoot(canvas, {
        base: 'foot/', reduced,
        onFrame: pts => {
          if (ctrl !== c) return;
          place(pts.map(p => ({ id: p.id, x: p.x, y: p.y, f: p.front, back: p.front < .05 })));
        },
        onLost: () => { if (ctrl === c) { lostCtrl = c; ctrl = null; toStill(); } },
      });
      ctrl = c;
      if (paused) ctrl.setPaused(true);
      stage.classList.add('is-3d');
      tools.l.hidden = tools.r.hidden = tools.hint.hidden = false;
      tools.motion.hidden = reduced;
      if (intro3d) intro3d.hidden = false;
      if (current) ctrl.setZone(current);
      tick();
    } catch (e) {
      ctrl = null; toStill();
    } finally { mounting = false; }
  };
  canvas.addEventListener('pointerdown', () => { if (ctrl) { engaged = true; tick(); } });
  // a lost context can come back (iOS often drops it in a background tab): start the 3D again
  canvas.addEventListener('webglcontextrestored', () => { if (lostCtrl) { try { lostCtrl.destroy(); } catch (e) {} lostCtrl = null; } mount(); });
  reducedMq.addEventListener && reducedMq.addEventListener('change', () => {
    if (ctrl) { ctrl.setReduced(reduced); tools.motion.hidden = reduced; }
    tick();
  });
  tools.l.addEventListener('click', () => { engaged = true; tick(); ctrl && ctrl.turn(-.6); });
  tools.r.addEventListener('click', () => { engaged = true; tick(); ctrl && ctrl.turn(.6); });
  tools.motion.addEventListener('click', () => {
    paused = !paused;
    tools.motion.classList.toggle('is-on', paused);
    tools.motion.textContent = paused ? 'Resume motion' : 'Pause motion';
    ctrl && ctrl.setPaused(paused);
  });
  if (glOk && !saveData && 'IntersectionObserver' in window) {
    const idle = f => ('requestIdleCallback' in window) ? requestIdleCallback(f, { timeout: 600 }) : setTimeout(f, 60);
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); idle(mount); } }, { rootMargin: '320px 0px' });
    io.observe(stage);
  }

  // ?zone=heel opens that area (the same parameter the B guide uses)
  const z = new URLSearchParams(location.search).get('zone');
  if (hasZone(z)) select(z, { url: false });
  return { select };
})();

/* ---------- Treatments: the photo that follows the list ---------- */
(() => {
  const look = $('#careLook'); if (!look) return;
  const img = $('img', look), src = $('source', look), name = $('#careLookN'), il = $('#careLookI');
  const wide = mq('(min-width: 1000px) and (hover: hover)');
  let cur = null;
  const show = id => {
    const c = DATA.care[id]; if (!c || id === cur || !wide.matches) return;
    cur = id;
    src.srcset = c.w; img.src = c.j;
    name.textContent = c.n; il.hidden = !c.il;
    $$('.care-row').forEach(r => r.classList.toggle('is-on', r.dataset.tx === id));
  };
  $$('.care-row').forEach(r => {
    r.addEventListener('pointerenter', () => show(r.dataset.tx));
    r.addEventListener('focus', () => show(r.dataset.tx));
  });
})();

/* ---------- Reviews: a tab stop only while the row scrolls sideways (phones) ---------- */
(() => {
  const r = $('.revs-scroll'); if (!r) return;
  const set = () => { r.tabIndex = r.scrollWidth > r.clientWidth + 1 ? 0 : -1; };
  set(); addEventListener('resize', set);
})();

/* ---------- Treatment details: opened in place, so nothing on this page leads to another one ---------- */
(() => {
  const host = $('#sheets'); if (!host) return;
  if (typeof HTMLDialogElement !== 'function') { html.classList.add('no-dialog'); return; } // the list at the end stays
  const dlg = d.createElement('dialog');
  dlg.className = 'sheet-dlg'; dlg.id = 'txSheet';
  dlg.innerHTML = '<div class="sheet-box"><button class="chip-btn sheet-x" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>Close<span class="sr"> treatment details</span></button><div class="sheet-slot"></div></div>';
  d.body.append(dlg);
  const box = $('.sheet-box', dlg), slot = $('.sheet-slot', dlg);
  let cur = null, mark = null, opener = null, skipPop = false, after = null, settle = null, openedAt = -1e9, closedAt = -1e9, downOut = false;
  const now = () => performance.now();
  // an entry this module added carries txSheet, so closing steps back over it even after a reload or Forward
  const ours = () => !!(history.state && history.state.txSheet);
  const art = hash => { const m = /^#(tx-[a-z0-9-]+)$/.exec(hash || ''), el = m && d.getElementById(m[1]); return el && el.classList.contains('sheet') ? el : null; };

  const open = (el, push) => {
    if (cur === el) return;
    closedAt = -1e9;
    if (cur) mark.replaceWith(cur);
    mark = d.createComment(''); el.before(mark); slot.append(el); cur = el;
    const h = $('h3', el);
    dlg.setAttribute('aria-labelledby', h.id);
    if (push) history.pushState(Object.assign({}, history.state, { txSheet: el.id }), '', '#' + el.id);
    if (!dlg.open) dlg.showModal();
    html.classList.add('sheet-open');
    box.scrollTop = 0;
    h.focus({ preventScroll: true });
  };
  // every way of closing ends here (Close, Esc, a click outside, Back): put the details back and return focus
  dlg.addEventListener('close', () => {
    if (!cur) return;
    const id = cur.id;
    mark.replaceWith(cur); cur = null; mark = null; openedAt = -1e9;
    html.classList.remove('sheet-open');
    const f = after, o = opener; after = null; opener = null;
    // focus goes back to the link that opened the details; opened from the address, to that treatment in the list
    const finish = () => {
      if (f) return f();
      if (o && o.isConnected && o.getClientRects().length) return o.focus({ preventScroll: true });
      const row = $('.care-row[href="#' + id + '"]'); if (row) row.focus();
    };
    if (art(location.hash)) {
      if (ours()) {
        // step back over the entry the details added; the browser restores the scroll position on that step,
        // so focus and any move to the map wait until it has happened
        settle = finish; skipPop = true; history.back();
        setTimeout(() => { if (settle === finish) { settle = null; skipPop = false; finish(); } }, 500);
        return;
      }
      history.replaceState(history.state, '', location.pathname + location.search); // opened from the address
    }
    finish();
  });
  const close = () => { if (dlg.open) dlg.close(); };
  // closedAt and openedAt mark a click that opened or closed the details: the guards below act only right after one
  $('.sheet-x', dlg).addEventListener('click', e => { if (e.detail) closedAt = now(); close(); });
  // the backdrop closes only a click that also started on it (not a text selection dragged out of the details)
  dlg.addEventListener('pointerdown', e => { downOut = e.target === dlg; });
  dlg.addEventListener('click', e => { if (e.target === dlg && downOut) { closedAt = now(); close(); } });
  // the second click of a double click or double tap lands on whatever is there after the first one opened or
  // closed the details (the backdrop, a phone link, the header's Book button): drop it
  // (pointer clicks only: a click from the keyboard has detail 0; the press before it is dropped too, so focus stays put)
  // (any pointer click within 300 ms, or the 2nd click of a double click within 600 ms)
  const drop = e => { e.preventDefault(); e.stopImmediatePropagation(); };
  const stray = (e, since) => { const t = now() - since; return e.detail > 0 && (t < 300 || (e.detail > 1 && t < 600)); };
  for (const type of ['mousedown', 'click']) {
    dlg.addEventListener(type, e => { if (stray(e, openedAt)) drop(e); }, true);
    addEventListener(type, e => { if (!dlg.open && stray(e, closedAt)) drop(e); }, true);
  }
  dlg.addEventListener('cancel', e => { e.preventDefault(); close(); });

  d.addEventListener('click', e => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = e.target.closest && e.target.closest('a[href^="#tx-"]'); if (!link) return;
    const el = art(link.getAttribute('href')); if (!el) return;
    e.preventDefault();
    if (!cur) opener = link;
    if (e.detail) openedAt = now();
    open(el, !cur);
  });
  // "Areas of the foot": close the details, then show that area on the map
  dlg.addEventListener('click', e => {
    const link = e.target.closest && e.target.closest('a[data-goto-zone]'); if (!link) return;
    const id = link.dataset.gotoZone; if (!hasZone(id)) return;
    e.preventDefault();
    if (e.detail) closedAt = now();
    after = () => {
      map.select(id);
      const h = $('#zone-' + id + '-h'), target = innerWidth < 1000 ? h : $('.map-grid');
      h.focus({ preventScroll: true });
      target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    };
    close();
  });
  addEventListener('popstate', () => {
    if (skipPop) { skipPop = false; const f = settle; settle = null; if (f) requestAnimationFrame(f); return; }
    const el = art(location.hash);
    if (el) open(el, false); else if (cur) close();
  });
  html.classList.add('tx-ready'); // the list at the end can stay hidden: every treatment link opens here
  const first = art(location.hash);
  if (first) {
    open(first, false);
    // the browser handles #tx-... in the address after this runs and moves focus to the page; take it back
    const refocus = () => requestAnimationFrame(() => { if (cur && !dlg.contains(d.activeElement)) $('h3', cur).focus({ preventScroll: true }); });
    if (d.readyState === 'complete') refocus(); else addEventListener('load', refocus, { once: true });
  }
})();
