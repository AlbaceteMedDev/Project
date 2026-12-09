/* The shot list: every still and loop the site uses, in the order they are shot.
 *
 * Each entry: id, kind ('still' | 'loop'), medium ('scan' | 'relief' | 'abstract'), renderer
 * ('scan' | 'relief'), file (in src/assets/media/ for stills), encode, and frame(t), which returns
 * the plain description the renderer page draws. Cameras and gains live beside each renderer:
 * scan/shots.mjs and relief/shots.mjs.
 */
import * as scan from './scan/shots.mjs';
import * as relief from './relief/shots.mjs';

/* Sources for the picture pipeline are lossless. Hero posters, phone stills and the closing stage
 * still may be served as they are (ClosingBand links closing.webp directly), so they are encoded
 * at a quality that keeps them small enough to serve. */
const encodeOf = (id) => (id.startsWith('hero-') || id === 'closing' ? { quality: 86 } : 'lossless');
const mediumOf = (id, renderer) => (id.startsWith('abstract-') ? 'abstract' : renderer);

const stills = (mod, renderer) => Object.keys(mod.STILLS).map((id) => ({
  id, kind: 'still', medium: mediumOf(id, renderer), renderer, file: `${id}.webp`, encode: encodeOf(id), frame: () => mod.STILLS[id],
}));
const loops = (mod, renderer) => Object.entries(mod.LOOPS).map(([id, L]) => ({
  id, kind: 'loop', medium: renderer, renderer, seconds: L.seconds, fps: L.fps, posterAt: L.posterAt, crf: L.crf, crfVp9: L.crfVp9,
  frame: (t) => ({ ...L.frame(t), ...(L.samples ? { samples: L.samples } : {}) }),
}));

export const SHOTS = [...stills(scan, 'scan'), ...stills(relief, 'relief'), ...loops(scan, 'scan'), ...loops(relief, 'relief')];

export const FINDER = { scan: scan.FINDER, relief: relief.FINDER };
