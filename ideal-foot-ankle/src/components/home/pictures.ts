/**
 * Pictures on the home page. Every tile and card names its picture here, either a lifestyle picture
 * (src/data/lifestyle.ts) or the card crop of a service's explainer diagram (src/explain). The rendered
 * scan and relief feet (src/data/media.ts) stay in the hero and the "where it hurts" stage only.
 *
 * Each picture carries data-pic attributes, so tests/home.spec.ts can check that no picture repeats on
 * the page and that neighbours in a grid differ in subject, scale and tone:
 *   data-pic          the picture's id ("diagram:<slug>" for a diagram)
 *   data-pic-kind     lifestyle | diagram
 *   data-pic-subject  the lifestyle picture's first theme; for a diagram, "diagram:<slug>"
 *   data-pic-scale    close | mid | wide; "drawing" for a diagram
 *   data-pic-tone     warm | cool | neutral; "stage" for a diagram (every diagram sits on the dark stage)
 * Two diagrams side by side would share the tone "stage", so the test refuses them as neighbours.
 */
import { getLifestyle } from '../../data/lifestyle';
import { tileArt } from '../../explain';

export type HomePicture = { kind: 'lifestyle'; id: string } | { kind: 'diagram'; slug: string };

export const L = (id: string): HomePicture => ({ kind: 'lifestyle', id });
export const D = (slug: string): HomePicture => ({ kind: 'diagram', slug });

/** The data-pic attributes for a picture. */
export function picAttrs(p: HomePicture): Record<string, string> {
  if (p.kind === 'diagram') {
    return { 'data-pic': `diagram:${p.slug}`, 'data-pic-kind': 'diagram', 'data-pic-subject': `diagram:${p.slug}`, 'data-pic-scale': 'drawing', 'data-pic-tone': 'stage' };
  }
  const pic = getLifestyle(p.id); // throws on an unknown id
  return { 'data-pic': pic.id, 'data-pic-kind': 'lifestyle', 'data-pic-subject': pic.themes[0] ?? 'none', 'data-pic-scale': pic.scale, 'data-pic-tone': pic.tone };
}

/** The card crop of a service's diagram, as SVG markup. Stops the build when the service has none. */
export function artOf(slug: string, uid: string): string {
  const svg = tileArt(slug, uid);
  if (!svg) throw new Error(`Home: the service "${slug}" has no explainer diagram.`);
  return svg;
}
