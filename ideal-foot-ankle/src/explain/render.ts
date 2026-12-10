/**
 * Builds the SVG for an explainer diagram. Pure string work, so the page component and the preview
 * script share it. Ids are prefixed with `uid` so several diagrams can sit on one page.
 *
 * Variants
 *   feature  The full view, with text labels and numbered markers. For wide containers.
 *   compact  A taller crop around the markers for phones: labels become lettered keys (listed under the
 *            picture), markers are drawn for a 248px-wide picture and pushed apart where they would
 *            touch, with a short leader back to the spot they mark.
 *   tile     The card crop: art only.
 *
 * The art fades out towards the edges of the view, so no shape ends in a hard straight cut.
 */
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

/** The narrowest picture width (CSS px) the compact view is drawn for, and its marker radius there. */
export const COMPACT_MIN_PX = 248;
const MARK_PX = 13;
const KEY_PX = 11;
/*
  Letter and number sizes, as a share of the disc radius. The CSS bands keep the drawn scale within about
  0.95 to 1.15 of the 248px drawing, so a key letter stays at 13.5px or more and a number at 14px or more.
*/
const KEY_FONT = 1.3;
const MARK_FONT = 1.15;

const round = (n: number) => Math.round(n * 10) / 10;

/** A crop around every marker and label point, between 4:5 and 21:20, kept inside the view where it fits. */
export function compactBox(scene: XScene): Box {
  const pts = [...scene.points.map((p) => p.at), ...scene.labels.map((l) => l.at)];
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const [vx, vy, vw, vh] = scene.view;
  let w = Math.max(x1 - x0, vw * 0.4);
  let h = y1 - y0;
  for (let i = 0; i < 4; i++) {
    const pad = (MARK_PX * 2.2 * w) / COMPACT_MIN_PX;
    w = Math.max(x1 - x0 + 2 * pad, vw * 0.4);
    h = y1 - y0 + 2 * pad;
    if (w / h > 21 / 20) h = (w * 20) / 21;
    if (w / h < 4 / 5) w = (h * 4) / 5;
  }
  const place = (lo: number, hi: number, size: number, start: number, span: number) => {
    const c = (lo + hi) / 2;
    if (size >= span) return start + (span - size) / 2;
    return Math.min(Math.max(c - size / 2, start), start + span - size);
  };
  return [round(place(x0, x1, w, vx, vw)), round(place(y0, y1, h, vy, vh)), round(w), round(h)];
}

interface Disc {
  at: [number, number];
  pos: [number, number];
  r: number;
  state?: XState;
}

/** Push discs apart until none touch (same state, or a key against anything), pulling each gently home. */
function separate(discs: Disc[], box: Box, gap: number) {
  const [bx, by, bw, bh] = box;
  const meets = (a: Disc, b: Disc) => !a.state || !b.state || a.state === b.state;
  for (let round = 0; round < 400; round++) {
    let moved = false;
    for (let i = 0; i < discs.length; i++)
      for (let j = i + 1; j < discs.length; j++) {
        const a = discs[i];
        const b = discs[j];
        if (!meets(a, b)) continue;
        let dx = b.pos[0] - a.pos[0];
        let dy = b.pos[1] - a.pos[1];
        let d = Math.hypot(dx, dy);
        const need = a.r + b.r + gap;
        if (d >= need) continue;
        if (d < 0.001) {
          const t = (i * 2.399 + j) % (2 * Math.PI);
          dx = Math.cos(t);
          dy = Math.sin(t);
          d = 1;
        }
        const push = (need - d) / 2 + 0.01;
        a.pos = [a.pos[0] - (dx / d) * push, a.pos[1] - (dy / d) * push];
        b.pos = [b.pos[0] + (dx / d) * push, b.pos[1] + (dy / d) * push];
        moved = true;
      }
    for (const c of discs) {
      c.pos = [c.pos[0] + (c.at[0] - c.pos[0]) * 0.02, c.pos[1] + (c.at[1] - c.pos[1]) * 0.02];
      c.pos = [Math.min(Math.max(c.pos[0], bx + c.r), bx + bw - c.r), Math.min(Math.max(c.pos[1], by + c.r), by + bh - c.r)];
    }
    if (!moved && round > 20) break;
  }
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

/** The overlap of two boxes: the part of the crop the scene's view covers. */
function overlap(a: Box, b: Box): Box {
  const x = Math.max(a[0], b[0]);
  const y = Math.max(a[1], b[1]);
  const x2 = Math.min(a[0] + a[2], b[0] + b[2]);
  const y2 = Math.min(a[1] + a[3], b[1] + b[3]);
  return [x, y, Math.max(1, x2 - x), Math.max(1, y2 - y)];
}

export function sceneSvg(scene: XScene, o: { uid: string; variant: 'feature' | 'compact' | 'tile'; state?: XState }): string {
  const { uid, variant } = o;
  const box: Box = variant === 'tile' ? scene.tile : variant === 'compact' ? compactBox(scene) : scene.view;
  const style = `--glow:url(#${uid}-glow);--haze:url(#${uid}-haze);--arrow:url(#${uid}-arrow)`;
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
        return `<g class="x-label${st}"><line x1="${ax}" y1="${ay}" x2="${tx + gap}" y2="${ty - r(8)}" style="stroke-width:${r(1.3)}px"/><circle cx="${ax}" cy="${ay}" r="${r(4.5)}"/><text x="${tx}" y="${ty}" text-anchor="${anchor}">${esc(l.text)}</text></g>`;
      })
      .join('');
    const marks = (['a', 'b'] as XState[])
      .flatMap((s) =>
        pointsOf(scene, s).map(
          (p) =>
            `<g class="x-mark only-${s}" style="transform-origin:${p.at[0]}px ${p.at[1]}px"><circle cx="${p.at[0]}" cy="${p.at[1]}" r="${r(18)}" style="stroke-width:${r(3)}px"/><text x="${p.at[0]}" y="${p.at[1] + r(7)}" text-anchor="middle" style="font-size:${r(20)}px">${p.n}</text></g>`,
        ),
      )
      .join('');
    extra = `<g class="x-labels" style="font-size:${r(25)}px">${labels}</g><g class="x-marks">${marks}</g>`;
  } else if (variant === 'compact') {
    // Sized for the narrowest picture; CSS scales markers and keys down on wider ones.
    const px = box[2] / COMPACT_MIN_PX;
    const R = MARK_PX * px;
    const K = KEY_PX * px;
    const keys = labelKeys(scene);
    const discs: (Disc & { kind: 'key' | 'mark'; text: string })[] = [
      ...keys.map((k) => ({ at: k.at, pos: [...k.at] as [number, number], r: K, state: k.state, kind: 'key' as const, text: k.key })),
      ...(['a', 'b'] as XState[]).flatMap((s) =>
        pointsOf(scene, s).map((p) => ({ at: p.at, pos: [...p.at] as [number, number], r: R, state: s, kind: 'mark' as const, text: String(p.n) })),
      ),
    ];
    // A key with no state meets everything; a marker or key with a state only meets its own state.
    separate(discs, box, R * 0.3);
    const drawn = discs
      .map((d) => {
        const [x, y] = d.pos.map(round);
        const [ax, ay] = d.at;
        const away = Math.hypot(x - ax, y - ay) > d.r * 0.6;
        const st = d.state ? ` only-${d.state}` : '';
        const lead = away
          ? `<line class="x-lead" x1="${ax}" y1="${ay}" x2="${x}" y2="${y}" style="stroke-width:${round(1.5 * px)}px"/><circle class="x-anchor" cx="${ax}" cy="${ay}" r="${round(3 * px)}"/>`
          : '';
        const cls = d.kind === 'key' ? 'x-key' : 'x-mark';
        const size = d.kind === 'key' ? round(K * KEY_FONT) : round(R * MARK_FONT);
        return `<g class="${cls}${st}" style="transform-origin:${x}px ${y}px">${lead}<circle cx="${x}" cy="${y}" r="${round(d.r)}" style="stroke-width:${round(2 * px)}px"/><text x="${x}" y="${round(y + size * 0.36)}" text-anchor="middle" style="font-size:${size}px">${d.text}</text></g>`;
      })
      .join('');
    extra = `<g class="x-marks">${drawn}</g>`;
  }
  // The fade follows the part of the box the scene's view covers, so a crop wider than the view fades
  // where the drawing stops, not at the crop's edge.
  const fade = variant === 'tile' ? null : overlap(box, scene.view);
  const art = fade ? `<g mask="url(#${uid}-fy)"><g class="x-art" mask="url(#${uid}-fx)">${scene.art}</g></g>` : `<g class="x-art">${scene.art}</g>`;
  return `${head}${defs(uid, fade ?? box)}${art}${extra}</svg>`;
}
