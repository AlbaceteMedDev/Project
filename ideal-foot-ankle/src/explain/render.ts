/**
 * Builds the SVG for an explainer diagram. Pure string work, so the page component and the preview
 * script share it. Ids are prefixed with `uid` so several diagrams can sit on one page.
 *
 * Variants
 *   feature  The full view, with text labels and numbered markers. For wide containers.
 *   compact  A crop for phones fitted to the markers and the art around them (compactFrame): labels
 *            become lettered keys (listed under the picture), markers are drawn for a 280px-wide picture
 *            and pushed apart where they would come too close, with a short leader back to the spot
 *            they mark.
 *   tile     The card crop: art only.
 *
 * The art fades out towards the edges of the view, so no shape ends in a hard straight cut.
 */
import { artParts } from './extent.ts';
import type { XScene, XState } from './types';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const eyebrow: Record<XScene['kind'], string> = {
  inside: 'What happens inside',
  how: 'How it works',
  shows: 'What it shows',
};

export const DIAGRAM_NOTE = 'Diagram: simplified and not to scale. Not a picture of your foot.';

/** The points of one state, numbered from 1. */
export function pointsOf(scene: XScene, state: XState) {
  return scene.points.filter((p) => p.state === state).map((p, i) => ({ ...p, n: i + 1 }));
}

/**
  Keys for the labels in the compact view: A, B, C... in label order. A part named once in each state
  (the same words, drawn at two places) keeps one letter, so the list names it once.
*/
export function labelKeys(scene: XScene) {
  const byText = new Map<string, { key: string; states: Set<XState | undefined> }>();
  let next = 0;
  return scene.labels.map((l) => {
    const seen = byText.get(l.text);
    if (seen && l.state && !seen.states.has(l.state) && !seen.states.has(undefined)) {
      seen.states.add(l.state);
      return { ...l, key: seen.key };
    }
    const key = String.fromCharCode(65 + next++);
    byText.set(l.text, { key, states: new Set([l.state]) });
    return { ...l, key };
  });
}

/** The list under the compact view: one line per key, with a state only when the key is drawn in one state. */
export function partsList(scene: XScene) {
  const parts = new Map<string, { key: string; text: string; state?: XState }>();
  for (const k of labelKeys(scene)) {
    const had = parts.get(k.key);
    if (had) had.state = undefined;
    else parts.set(k.key, { key: k.key, text: k.text, state: k.state });
  }
  return [...parts.values()];
}

export type Box = [number, number, number, number];
type Pt = [number, number];

/*
  The compact view is the phone picture. It spans the stage from edge to edge, through the stage's
  padding, while its markers and keys stay inside that padding (COMPACT_INSET of the width each side).
  Markers and keys are drawn for the narrowest picture, COMPACT_MIN_PX wide (a 320px phone): a 13px
  marker radius there. The CSS bands in Explainer.astro scale them down on wider pictures, so the radius
  stays between about 12 and 14.5px.
*/
export const COMPACT_MIN_PX = 280;
const COMPACT_INSET = 0.05;
const MARK_PX = 13;
const KEY_PX = 11;
/*
  The crop is fitted for a 390px phone, where the picture is COMPACT_AT_PX wide and the CSS draws markers
  and keys at COMPACT_AT_MK of their size: there the art is at least COMPACT_ART_PX tall in each state,
  leaves no empty band of rows taller than COMPACT_GAP_PX where it can (trimming at most COMPACT_TRIM_PX
  of the body as drawn in one state only to do so), and markers and keys keep at least COMPACT_APART_PX between
  their edges.
*/
const COMPACT_AT_PX = 349;
const COMPACT_AT_MK = 0.86;
const COMPACT_ART_PX = 140;
const COMPACT_GAP_PX = 40;
const COMPACT_APART_PX = 13;
const COMPACT_TRIM_PX = 25;
/*
  Letter and number sizes, as a share of the disc radius. The CSS bands keep the drawn scale within about
  0.9 to 1.1 of the 280px drawing, so a key letter stays at 13px or more and a number at 14px or more.
*/
const KEY_FONT = 1.3;
const MARK_FONT = 1.15;

const round = (n: number) => Math.round(n * 10) / 10;

/*
  The scan-in (explain.css): a beam crosses the drawing once and the drawing appears behind it. The beam
  eases as --ease-scan in tokens.css does, cubic-bezier(0.45, 0, 0.2, 1), so it does not reach a point
  half way across at half time. `scanAt` gives the share of the scan's time at which the beam reaches a
  share of the width; a marker or a label carries it as --st and settles as the beam passes it.
*/
const SCAN_EASE_X = [0.45, 0.2] as const;
export function scanAt(share: number): number {
  const p = Math.min(1, Math.max(0, share));
  // Progress along the curve is 3s² - 2s³ (its y handles are 0 and 1); find s, then the time at s.
  let [lo, hi] = [0, 1];
  for (let i = 0; i < 24; i++) {
    const s = (lo + hi) / 2;
    if (3 * s * s - 2 * s * s * s < p) lo = s;
    else hi = s;
  }
  const s = (lo + hi) / 2;
  const t = 3 * (1 - s) * (1 - s) * s * SCAN_EASE_X[0] + 3 * (1 - s) * s * s * SCAN_EASE_X[1] + s * s * s;
  return Math.round(t * 100) / 100;
}

/** A point turned by a quarter turn (degrees, as SVG's rotate: positive is clockwise on screen). */
const turnPt = (turn: number, [x, y]: Pt): Pt => (turn === -90 ? [y, -x] : turn === 90 ? [-y, x] : [x, y]);

/** A box turned by a quarter turn, as the box around its turned corners. */
function turnBox(turn: number, [x, y, w, h]: Box): Box {
  const c = [turnPt(turn, [x, y]), turnPt(turn, [x + w, y + h])];
  const [x0, x1] = [Math.min(c[0][0], c[1][0]), Math.max(c[0][0], c[1][0])];
  const [y0, y1] = [Math.min(c[0][1], c[1][1]), Math.max(c[0][1], c[1][1])];
  return [x0, y0, x1 - x0, y1 - y0];
}

/** The overlap of two boxes: the part of the crop the scene's view covers. */
function overlap(a: Box, b: Box): Box {
  const x = Math.max(a[0], b[0]);
  const y = Math.max(a[1], b[1]);
  const x2 = Math.min(a[0] + a[2], b[0] + b[2]);
  const y2 = Math.min(a[1] + a[3], b[1] + b[3]);
  return [x, y, Math.max(1, x2 - x), Math.max(1, y2 - y)];
}

export interface CompactFrame {
  /** The crop, in the turned frame: the compact SVG's viewBox. */
  box: Box;
  /** The quarter turn the art is drawn with (0 when it is not turned). */
  turn: 0 | 90 | -90;
  /** Where the art fades out, in the scene's own frame (before the turn). */
  fade: Box;
  /**
   * On a 390px phone, per state: the art's height, the tallest band of rows with no art, and how much of
   * the body as drawn in that state only the crop leaves out (CSS px).
   */
  fit: Record<XState, { art: number; gap: number; cut: number }>;
}

const frames = new WeakMap<XScene, CompactFrame>();

/** Points sorted by x, as two arrays, for slicing by x with a binary search. */
interface Cloud {
  x: Float64Array;
  y: Float64Array;
}
const cloud = (pts: Pt[]): Cloud => {
  const s = [...pts].sort((p, q) => p[0] - q[0]);
  return { x: Float64Array.from(s, (p) => p[0]), y: Float64Array.from(s, (p) => p[1]) };
};
/** The first index whose value is at least v (or above v, with `after`). */
function seek(a: Float64Array, v: number, after = false) {
  let [lo, hi] = [0, a.length];
  while (lo < hi) {
    const m = (lo + hi) >> 1;
    if (after ? a[m] <= v : a[m] < v) lo = m + 1;
    else hi = m;
  }
  return lo;
}

/**
 * The phone crop. It holds every marker and label point (each key in the list under the picture names a
 * spot on it) and frames them tightly with the art around them: as wide as the points need, and as tall
 * as the art in that slice of the scene, so no band of empty stage sits above or below the drawing.
 * Between 4:5 and 12:5, kept inside the view where it fits.
 *
 * Of the widths that hold the points it takes the narrowest (the largest art) that, on a 390px phone,
 * keeps the art at least COMPACT_ART_PX tall in both states and every empty band at COMPACT_GAP_PX or
 * less; when none does, the one that comes closest. An instrument, a wave or an arrow may run off its
 * edge; part of the body drawn in one state only (a toe bent up, say) loses at most COMPACT_TRIM_PX to
 * spare the other state an empty band, never more: past that, the empty band stays. The art's height
 * leaves out faint hairlines and tints (see extent.ts), which can vanish at phone size. Points near an
 * edge may sit closer to it than a marker's radius: the marker then moves inward and a short leader
 * marks the spot. A scene with `compactTurn` is drawn a quarter turn round for phones.
 */
export function compactFrame(scene: XScene): CompactFrame {
  const hit = frames.get(scene);
  if (hit) return hit;
  const turn = scene.compactTurn ?? 0;
  const tp = (p: Pt) => turnPt(turn, p);
  const view = turnBox(turn, scene.view);
  const [vx, vy, vw, vh] = view;
  const inView = ([x, y]: Pt) => x >= vx && x <= vx + vw && y >= vy && y <= vy + vh;
  const parts = artParts(scene);
  // Faint hairlines and tints fill a band of the stage (so they count against an empty band) but may be
  // too faint to see at phone size, so the art's height is measured without them.
  const solid = { a: [...parts.body.a, ...parts.tool.a].map(tp), b: [...parts.body.b, ...parts.tool.b].map(tp) };
  const whole = { a: [...solid.a, ...parts.faint.a.map(tp)], b: [...solid.b, ...parts.faint.b.map(tp)] };
  const art = { a: cloud(whole.a.filter(inView)), b: cloud(whole.b.filter(inView)) };
  const seen = { a: cloud(solid.a.filter(inView)), b: cloud(solid.b.filter(inView)) };
  const body = { a: cloud(parts.body.a.map(tp).filter(inView)), b: cloud(parts.body.b.map(tp).filter(inView)) };
  const all = cloud([...whole.a, ...whole.b]);
  const marks = [...scene.points.map((p) => tp(p.at)), ...scene.labels.map((l) => tp(l.at))];
  const xs = marks.map((p) => p[0]);
  const ys = marks.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const mid = (x0 + x1) / 2;
  const place = (c: number, size: number, start: number, span: number) =>
    size >= span ? start + (span - size) / 2 : Math.min(Math.max(c - size / 2, start), start + span - size);
  const states = ['a', 'b'] as XState[];

  /** The y values of a cloud between two x values, sorted. */
  const slice = (c: Cloud, from: number, to: number) => c.y.slice(seek(c.x, from), seek(c.x, to, true)).sort();
  /** The lowest and highest of a cloud's y values between two x values. */
  const span = (c: Cloud, from: number, to: number): [number, number] => {
    let [lo, hi] = [Infinity, -Infinity];
    for (let i = seek(c.x, from), e = seek(c.x, to, true); i < e; i++) [lo, hi] = [Math.min(lo, c.y[i]), Math.max(hi, c.y[i])];
    return [lo, hi];
  };

  /**
   * The best crop of a width, with every point at least `room` px (on a 390px phone) inside its edges.
   * Its top and bottom are each tried at the points, and at the top or bottom of the art of either state
   * or of both in that slice. Returns how far it falls short of the targets (0 when it meets them).
   */
  const fit = (width: number, room: number) => {
    let w = width;
    for (let i = 0; i < 4; i++) w = Math.max(w, x1 - x0 + (2 * room * w) / COMPACT_AT_PX, ((y1 - y0 + (2 * room * w) / COMPACT_AT_PX) * 4) / 5);
    const u = w / COMPACT_AT_PX;
    const k = 1 / u;
    const bx = place(mid, w, vx, vw);
    const pad = 3 * u;
    const ys2 = { a: slice(art.a, bx, bx + w), b: slice(art.b, bx, bx + w) };
    const solidYs = { a: slice(seen.a, bx, bx + w), b: slice(seen.b, bx, bx + w) };
    const bodyYs = { a: span(body.a, bx, bx + w), b: span(body.b, bx, bx + w) };
    const ends = states.filter((s) => ys2[s].length).map((s) => [ys2[s][0] - pad, ys2[s][ys2[s].length - 1] + pad]);
    // Art beyond the crop's top or bottom (in the view or not) makes it fade there.
    const [wholeTop, wholeBot] = span(all, bx, bx + w);
    const [lo, hi] = [y0 - room * u, y1 + room * u];
    const tops = [lo, ...ends.map((e) => e[0]), Math.min(lo, ...ends.map((e) => e[0]))].map((v) => Math.max(Math.min(v, lo), vy));
    const bots = [hi, ...ends.map((e) => e[1]), Math.max(hi, ...ends.map((e) => e[1]))].map((v) => Math.min(Math.max(v, hi), vy + vh));
    const tall = (w * 5) / 4;
    let best: { box: Box; short: number; tie: number; out: CompactFrame['fit'] } | undefined;
    for (const t of tops)
      for (const b of bots) {
        let [top, h] = [t, b - t];
        if (h > tall) {
          top = Math.min(Math.max((y0 + y1) / 2 - tall / 2, t), b - tall);
          h = tall;
        }
        if (w / h > 12 / 5) {
          const c = top + h / 2;
          h = (w * 5) / 12;
          top = place(c, h, vy, vh);
        }
        const bot = top + h;
        // Where the art fades, the outer part of the fade is too faint to count as art.
        const band = 0.4 * Math.min(0.1 * h, 60);
        const [fadeTop, fadeBot] = [wholeTop < top - 2, wholeBot > bot + 2];
        const seenTop = fadeTop ? Math.max(top, vy) + band : top;
        const seenBot = fadeBot ? Math.min(bot, vy + vh) - band : bot;
        let short = 0;
        const out = {} as CompactFrame['fit'];
        for (const s of states) {
          const v = ys2[s];
          const i0 = seek(v, seenTop);
          const i1 = seek(v, seenBot, true);
          let gap = i1 > i0 ? Math.max(v[i0] - top, bot - v[i1 - 1]) : h;
          for (let i = i0 + 1; i < i1; i++) gap = Math.max(gap, v[i] - v[i - 1]);
          const sv = solidYs[s];
          const [j0, j1] = [seek(sv, seenTop), seek(sv, seenBot, true)];
          const artPx = j1 > j0 ? (sv[j1 - 1] - sv[j0]) * k : 0;
          // The body as drawn in this state only, left out above or below the crop. (An instrument, a wave
          // or an arrow may run off the edge.)
          const [sTop, sBot] = bodyYs[s];
          const [oTop, oBot] = bodyYs[s === 'a' ? 'b' : 'a'];
          let cut = 0;
          if (sTop <= sBot) cut = Math.max(0, Math.min(top, oTop) - sTop) + Math.max(0, sBot - Math.max(bot, oBot));
          out[s] = { art: Math.round(artPx), gap: Math.round(gap * k), cut: Math.round(cut * k) };
          short +=
            Math.max(0, COMPACT_ART_PX + 10 - artPx) * 4 +
            Math.max(0, gap * k - (COMPACT_GAP_PX - 4)) +
            Math.max(0, cut * k - COMPACT_TRIM_PX) * 8;
        }
        // Between crops that meet the targets equally well: the shorter picture, but an edge that cuts
        // through the art (and so fades it) counts as 20px of extra height.
        const tie = h * k + 20 * (+fadeTop + +fadeBot);
        if (!best || short < best.short - 0.01 || (short < best.short + 0.01 && tie < best.tie)) best = { box: [bx, top, w, h], short, tie, out };
      }
    return best!;
  };

  // Of the widths from the narrowest that holds the points to 1.8 times that, take the first that meets
  // the targets, trying first with room for a marker beside each point and then with less (down to 4px,
  // where a marker at the edge moves inward on a leader).
  let best: ReturnType<typeof fit> | undefined;
  for (const room of [34, 20, 8, 4]) {
    const narrow = Math.max(x1 - x0, vw * 0.4);
    for (let f = 1; f <= 1.8 && !(best && best.short === 0); f += 0.02) {
      const got = fit(narrow * f, room);
      if (!best || got.short < best.short - 0.5) best = got;
    }
    if (best && best.short === 0) break;
  }
  const box = best!.box.map(round) as Box;

  // The art fades out where the crop cuts through it (or where the view ends), and nowhere else, so a
  // crop that holds all of the art in a slice shows that art's edge whole.
  const [bx, by, bw, bh] = box;
  const [sliceTop, sliceBot] = span(all, bx, bx + bw);
  let [cutLeft, cutRight] = [false, false];
  for (let i = 0; i < all.x.length; i++) {
    if (all.y[i] < by || all.y[i] > by + bh) continue;
    if (all.x[i] < bx - 2) cutLeft = true;
    if (all.x[i] > bx + bw + 2) cutRight = true;
  }
  const ex = Math.min(0.1 * bw, 60);
  const ey = Math.min(0.125 * bh, 60);
  const left = cutLeft ? bx : bx - ex;
  const right = cutRight ? bx + bw : bx + bw + ex;
  const top = sliceTop < by - 2 ? by : by - ey;
  const bottom = sliceBot > by + bh + 2 ? by + bh : by + bh + ey;
  const fadeTurned = overlap([left, top, right - left, bottom - top], view);
  const fade = turnBox(turn === 0 ? 0 : -turn, fadeTurned).map(round) as Box;
  const frame: CompactFrame = { box, turn, fade, fit: best!.out };
  frames.set(scene, frame);
  return frame;
}

/** The phone crop's viewBox (see compactFrame). */
export function compactBox(scene: XScene): Box {
  return compactFrame(scene).box;
}

/** The part of the scene the phone picture shows, in the scene's own frame (before any quarter turn). */
export function compactArea(scene: XScene): Box {
  const { box, turn } = compactFrame(scene);
  return turnBox(turn === 0 ? 0 : -turn, box).map(round) as Box;
}

interface Disc {
  at: Pt;
  pos: Pt;
  r: number;
  state?: XState;
}

/**
 * Push discs apart until every pair that can show together (the same state, or a key with no state
 * against anything) keeps `apart` between their drawn edges (ring included), pulling each gently home.
 * A disc that has to leave its spot also keeps clear of every other disc's spot, so it never hides what
 * another one marks. Discs stay inside the box, `inset` of its width clear of each side. The radii are
 * drawn at `scale` of their size, with a ring `ring` wide.
 */
function separate(discs: Disc[], box: Box, o: { scale: number; apart: number; inset: number; ring: number }) {
  const [bx, by, bw, bh] = box;
  const meets = (a: Disc, b: Disc) => !a.state || !b.state || a.state === b.state;
  const away = (c: Disc) => Math.hypot(c.pos[0] - c.at[0], c.pos[1] - c.at[1]) >= c.r * 0.6;
  const keep = (c: Disc) => {
    const side = bw * o.inset + c.r;
    c.pos = [Math.min(Math.max(c.pos[0], bx + side), bx + bw - side), Math.min(Math.max(c.pos[1], by + c.r), by + bh - c.r)];
  };
  /** Move c out to `need` from a fixed point. */
  const shove = (c: Disc, from: Pt, need: number, seed: number) => {
    let dx = c.pos[0] - from[0];
    let dy = c.pos[1] - from[1];
    let d = Math.hypot(dx, dy);
    if (d >= need) return false;
    if (d < 0.001) {
      const t = seed % (2 * Math.PI);
      [dx, dy, d] = [Math.cos(t), Math.sin(t), 1];
    }
    c.pos = [c.pos[0] + (dx / d) * (need - d + 0.01), c.pos[1] + (dy / d) * (need - d + 0.01)];
    return true;
  };
  /** One pass of pushes; true when anything moved. */
  const push = () => {
    let moved = false;
    for (let i = 0; i < discs.length; i++)
      for (let j = i + 1; j < discs.length; j++) {
        const a = discs[i];
        const b = discs[j];
        if (!meets(a, b)) continue;
        let dx = b.pos[0] - a.pos[0];
        let dy = b.pos[1] - a.pos[1];
        let d = Math.hypot(dx, dy);
        const need = (a.r + b.r + o.ring) * o.scale + o.apart;
        if (d >= need) continue;
        if (d < 0.001) {
          const t = (i * 2.399 + j) % (2 * Math.PI);
          [dx, dy, d] = [Math.cos(t), Math.sin(t), 1];
        }
        const step = (need - d) / 2 + 0.01;
        a.pos = [a.pos[0] - (dx / d) * step, a.pos[1] - (dy / d) * step];
        b.pos = [b.pos[0] + (dx / d) * step, b.pos[1] + (dy / d) * step];
        moved = true;
      }
    // A disc away from its own spot keeps off the spots other discs mark.
    for (let i = 0; i < discs.length; i++) {
      const c = discs[i];
      if (!away(c)) continue;
      for (let j = 0; j < discs.length; j++) {
        const other = discs[j];
        if (j === i || !meets(c, other) || Math.hypot(other.at[0] - c.at[0], other.at[1] - c.at[1]) < c.r) continue;
        if (shove(c, other.at, (c.r + o.ring / 2) * o.scale + o.apart / 2, i * 1.7 + j)) moved = true;
      }
    }
    for (const c of discs) keep(c);
    return moved;
  };
  for (let round = 0; round < 500; round++) {
    const moved = push();
    for (const c of discs) {
      c.pos = [c.pos[0] + (c.at[0] - c.pos[0]) * 0.02, c.pos[1] + (c.at[1] - c.pos[1]) * 0.02];
      keep(c);
    }
    if (!moved && round > 20) break;
  }
  // The pull home can undo a little of the last push: finish with pushes alone.
  for (let round = 0; round < 200 && push(); round++);
}

function defs(uid: string, fade: Box): string {
  const [x, y, w, h] = fade;
  const stops = (edge: number) =>
    `<stop offset="0" stop-color="#000"/><stop offset="${edge}" stop-color="#fff"/><stop offset="${1 - edge}" stop-color="#fff"/><stop offset="1" stop-color="#000"/>`;
  const ex = Math.min(0.08, 60 / w);
  const ey = Math.min(0.1, 60 / h);
  return `<defs>
<filter id="${uid}-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur in="SourceGraphic" stdDeviation="7" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="${uid}-haze" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="18"/></filter>
<marker id="${uid}-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="x-arrowhead"/></marker>
<linearGradient id="${uid}-gx" x1="0" x2="1" y1="0" y2="0">${stops(round(ex * 1000) / 1000)}</linearGradient>
<linearGradient id="${uid}-gy" x1="0" x2="0" y1="0" y2="1">${stops(round(ey * 1000) / 1000)}</linearGradient>
<mask id="${uid}-fx" maskUnits="userSpaceOnUse" x="${x}" y="${y}" width="${w}" height="${h}"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${uid}-gx)"/></mask>
<mask id="${uid}-fy" maskUnits="userSpaceOnUse" x="${x}" y="${y}" width="${w}" height="${h}"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${uid}-gy)"/></mask>
</defs>`;
}

/**
 * The scene's art once, faded at the edges of its view, as a group other SVGs on the page draw with
 * <use href="#<uid>-art">: any crop of the scene, in either state, for the weight of a few attributes.
 * The group carries `xp-svg` so the colour roles in explain.css reach every copy; `xp-art` lets a copy
 * take its state from the --xp-k custom property on its own SVG (0 is state a, 1 is state b). The
 * returned SVG draws nothing itself. A copy sets --glow, --haze and --arrow (see `artVars`).
 */
export function sceneArt(scene: XScene, uid: string): string {
  return `<svg class="xp-svg xp-def" aria-hidden="true" focusable="false" style="${artVars(uid)}"><defs>${defs(uid, scene.view)}<g id="${uid}-art" class="xp-svg xp-art"><g mask="url(#${uid}-fy)"><g class="x-art" mask="url(#${uid}-fx)">${scene.art}</g></g></g></defs></svg>`;
}

/** The custom properties a copy of `sceneArt` needs on its SVG for glows, hazes and arrowheads. */
export function artVars(uid: string): string {
  return `--glow:url(#${uid}-glow);--haze:url(#${uid}-haze);--arrow:url(#${uid}-arrow)`;
}

/**
 * A point of the scene as a share of a variant's picture, from its left and top edges: where an overlay
 * laid over the drawing (the light that spreads from the problem when the state changes) is centred.
 */
export function spotIn(scene: XScene, variant: 'feature' | 'compact', at: [number, number]): { x: number; y: number } {
  const frame = variant === 'compact' ? compactFrame(scene) : undefined;
  const box = frame ? frame.box : scene.view;
  const [x, y] = frame ? turnPt(frame.turn, at) : at;
  const share = (v: number) => Math.round(Math.min(1, Math.max(0, v)) * 1000) / 10;
  return { x: share((x - box[0]) / box[2]), y: share((y - box[1]) / box[3]) };
}

export function sceneSvg(scene: XScene, o: { uid: string; variant: 'feature' | 'compact' | 'tile'; state?: XState }): string {
  const { uid, variant } = o;
  const frame = variant === 'compact' ? compactFrame(scene) : undefined;
  const box: Box = variant === 'tile' ? scene.tile : frame ? frame.box : scene.view;
  const style = `--glow:url(#${uid}-glow);--haze:url(#${uid}-haze);--arrow:url(#${uid}-arrow)`;
  /* When the scan beam reaches an x of this view, as a share of the scan's time (--st on a marker or label). */
  const when = (x: number) => scanAt((x - box[0]) / box[2]);
  const head =
    variant === 'tile'
      ? `<svg class="xp-svg" viewBox="${box.join(' ')}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" style="${style}">`
      : `<svg class="xp-svg xp-svg--${variant}" viewBox="${box.join(' ')}" role="img" aria-labelledby="${uid}-t ${uid}-d" style="${style}"><title id="${uid}-t">${esc(scene.states.b)}: ${esc(scene.viewName)}</title><desc id="${uid}-d">${esc(scene.states.a)}: ${esc(scene.alt.a)} ${esc(scene.states.b)}: ${esc(scene.alt.b)}</desc>`;

  let extra = '';
  if (variant === 'feature') {
    // Labels and markers keep one on-screen size whatever the crop: scale them with the view width.
    const u = Math.round((scene.view[2] / 1100) * 1000) / 1000;
    const r = (n: number) => Math.round(n * u * 10) / 10;
    const labels = scene.labels
      .map((l) => {
        const [ax, ay] = l.at;
        const [tx, ty] = l.to;
        const anchor = l.anchor ?? (tx < ax ? 'end' : 'start');
        const gap = anchor === 'end' ? r(8) : anchor === 'start' ? -r(8) : 0;
        const st = l.state ? ` only-${l.state}` : '';
        return `<g class="x-label${st}"><line pathLength="1" x1="${ax}" y1="${ay}" x2="${tx + gap}" y2="${ty - r(8)}" style="stroke-width:${r(1.3)}px;--st:${when(ax)}"/><circle cx="${ax}" cy="${ay}" r="${r(4.5)}" style="--st:${when(ax)}"/><text x="${tx}" y="${ty}" text-anchor="${anchor}">${esc(l.text)}</text></g>`;
      })
      .join('');
    const marks = (['a', 'b'] as XState[])
      .flatMap((s) =>
        pointsOf(scene, s).map(
          (p) =>
            `<g class="x-mark only-${s}" data-n="${p.n}" style="transform-origin:${p.at[0]}px ${p.at[1]}px;--st:${when(p.at[0])}"><circle cx="${p.at[0]}" cy="${p.at[1]}" r="${r(18)}" style="stroke-width:${r(3)}px"/><text x="${p.at[0]}" y="${p.at[1] + r(7)}" text-anchor="middle" style="font-size:${r(20)}px">${p.n}</text></g>`,
        ),
      )
      .join('');
    extra = `<g class="x-labels" style="font-size:${r(25)}px">${labels}</g><g class="x-marks">${marks}</g>`;
  } else if (frame) {
    // Sized for the narrowest picture; CSS scales markers and keys down on wider ones.
    const px = box[2] / COMPACT_MIN_PX;
    const R = MARK_PX * px;
    const K = KEY_PX * px;
    const keys = labelKeys(scene);
    const tp = (p: Pt) => turnPt(frame.turn, p).map(round) as Pt;
    const discs: (Disc & { kind: 'key' | 'mark'; text: string })[] = [
      ...keys.map((k) => ({ at: tp(k.at), pos: tp(k.at), r: K, state: k.state, kind: 'key' as const, text: k.key })),
      ...(['a', 'b'] as XState[]).flatMap((s) =>
        pointsOf(scene, s).map((p) => ({ at: tp(p.at), pos: tp(p.at), r: R, state: s, kind: 'mark' as const, text: String(p.n) })),
      ),
    ];
    // A key with no state meets everything; a marker or key with a state only meets its own state. The
    // gap is set where the picture is COMPACT_AT_PX wide and the discs drawn at COMPACT_AT_MK.
    separate(discs, box, { scale: COMPACT_AT_MK, apart: (COMPACT_APART_PX * box[2]) / COMPACT_AT_PX, inset: COMPACT_INSET, ring: 2 * px });
    const drawn = discs
      .map((d) => {
        const [x, y] = d.pos.map(round);
        const [ax, ay] = d.at;
        const away = Math.hypot(x - ax, y - ay) > d.r * 0.6;
        const st = d.state ? ` only-${d.state}` : '';
        const lead = away
          ? `<line class="x-lead" pathLength="1" x1="${ax}" y1="${ay}" x2="${x}" y2="${y}" style="stroke-width:${round(1.5 * px)}px"/><circle class="x-anchor" cx="${ax}" cy="${ay}" r="${round(3 * px)}"/>`
          : '';
        const cls = d.kind === 'key' ? 'x-key' : 'x-mark';
        const size = d.kind === 'key' ? round(K * KEY_FONT) : round(R * MARK_FONT);
        const n = d.kind === 'mark' ? ` data-n="${d.text}"` : '';
        return `<g class="${cls}${st}"${n} style="transform-origin:${x}px ${y}px;--st:${when(x)}">${lead}<circle cx="${x}" cy="${y}" r="${round(d.r)}" style="stroke-width:${round(2 * px)}px"/><text x="${x}" y="${round(y + size * 0.36)}" text-anchor="middle" style="font-size:${size}px">${d.text}</text></g>`;
      })
      .join('');
    extra = `<g class="x-marks">${drawn}</g>`;
  }
  // The fade follows the part of the box the scene's view covers, so a crop wider than the view fades
  // where the drawing stops, not at the crop's edge. The phone crop fades only where it cuts the art.
  const fade = variant === 'tile' ? null : frame ? frame.fade : overlap(box, scene.view);
  let art = fade ? `<g mask="url(#${uid}-fy)"><g class="x-art" mask="url(#${uid}-fx)">${scene.art}</g></g>` : `<g class="x-art">${scene.art}</g>`;
  if (frame?.turn) art = `<g transform="rotate(${frame.turn})">${art}</g>`;
  return `${head}${defs(uid, fade ?? box)}${art}${extra}</svg>`;
}
