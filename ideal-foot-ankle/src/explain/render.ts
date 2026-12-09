/**
 * Builds the SVG for an explainer diagram. Pure string work, so the page component and the preview
 * script share it. Ids are prefixed with `uid` so several diagrams can sit on one page.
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

function defs(uid: string): string {
  return `<defs>
<filter id="${uid}-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur in="SourceGraphic" stdDeviation="7" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="${uid}-haze" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="18"/></filter>
<marker id="${uid}-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="x-arrowhead"/></marker>
</defs>`;
}

export function sceneSvg(scene: XScene, o: { uid: string; variant: 'feature' | 'tile'; state?: XState }): string {
  const { uid, variant } = o;
  const box = variant === 'tile' ? scene.tile : scene.view;
  const style = `--glow:url(#${uid}-glow);--haze:url(#${uid}-haze);--arrow:url(#${uid}-arrow)`;
  const head =
    variant === 'tile'
      ? `<svg class="xp-svg" viewBox="${box.join(' ')}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" style="${style}">`
      : `<svg class="xp-svg" viewBox="${box.join(' ')}" role="img" aria-labelledby="${uid}-t ${uid}-d" style="${style}"><title id="${uid}-t">${esc(scene.states.b)}: ${esc(scene.viewName)}</title><desc id="${uid}-d">${esc(scene.states.a)}: ${esc(scene.alt.a)} ${esc(scene.states.b)}: ${esc(scene.alt.b)}</desc>`;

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
  }
  return `${head}${defs(uid)}<g class="x-art">${scene.art}</g>${extra}</svg>`;
}
