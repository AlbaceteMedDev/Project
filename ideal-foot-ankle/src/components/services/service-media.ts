/**
 * Pictures for the service pages and the service grids.
 *
 * Two pictures per service:
 *  - the card picture (`pictureFor`), used wherever the service appears as a story card;
 *  - the top picture (`topPictureFor`), the large picture under the page head.
 *
 * Rules (src/data/lifestyle.ts and src/data/media.ts):
 *  - Renders come only from src/data/media.ts and carry `illustrationNote` near them.
 *  - Lifestyle pictures come only from src/data/lifestyle.ts, through the Lifestyle primitive.
 *  - Clinical subjects show a render of the service's zone. "Back to activity" services show a
 *    lifestyle picture.
 *  - No barefoot lifestyle picture on a skin, nail, wart, fungal, diabetic or wound subject.
 *  - Wound pages never show a lifestyle picture: a render or nothing.
 *  - In a grid, neighbours differ in subject, scale and tone, and no picture appears twice on a page.
 *    `arrangeGrid` picks from each service's candidates until that holds. There is no shared fallback
 *    list: a service shows its own pictures or its zone's renders, never another service's.
 *
 * Every service now has an explainer diagram (src/explain), and the page top and every card show that
 * diagram instead (ServiceArticle, ServiceCards). These plans remain the fallback for a service added
 * without a diagram.
 */
import { getLifestyle, type LifestyleScale } from '../../data/lifestyle';
import { getMedia, mediaForZone } from '../../data/media';
import type { ZoneId } from '../../data/zones';

export type PictureKind = 'lifestyle' | 'media';

export interface PictureRef {
  kind: PictureKind;
  id: string;
}

/** A picture with the facts the neighbour rule compares. */
export interface PictureInfo extends PictureRef {
  /** What the picture shows: a lifestyle picture's first theme, or a render's subject. */
  subject: string;
  scale: LifestyleScale;
  /** A lifestyle picture's tone (warm, cool, neutral); a render's medium (scan, relief). */
  tone: string;
  barefoot: boolean;
}

const L = (id: string): PictureRef => ({ kind: 'lifestyle', id });
const M = (id: string): PictureRef => ({ kind: 'media', id });

/** Subjects where a barefoot lifestyle picture is never shown. */
const NO_BAREFOOT = new Set([
  'ingrown-toenails',
  'fungal-nails',
  'diabetic-foot-care',
  'skin-infections',
  'plantar-warts',
  'athletes-foot',
  'ingrown-toenail-removal',
  'laser-fungal-nail-treatment',
  'vitamin-b12-injections',
]);

interface Plan {
  /** The large picture under the page head. */
  top: PictureRef;
  /** The card picture first, then alternates for grids where the first would clash. */
  cards: PictureRef[];
  /** Zones whose renders may stand in when every listed card picture clashes. */
  zones?: ZoneId[];
  /** Wound pages: renders only. */
  rendersOnly?: boolean;
}

/*
  One plan per service. Card pictures are spread so that the 37 services use the whole set: the
  sixteen landscape renders and the twenty-four lifestyle pictures.
*/
const plans: Record<string, Plan> = {
  /* ---- conditions ---- */
  'heel-pain': { top: L('first-steps-morning'), cards: [L('first-steps-morning'), M('relief-heel-peak'), L('treadmill'), L('dog-walk')], zones: ['heel'] },
  'plantar-fasciitis': { top: M('relief-plan'), cards: [M('relief-plan'), L('road-race'), M('scan-sole'), L('runner-lacing')], zones: ['heel', 'arch'] },
  'heel-spurs': { top: M('relief-heel-peak'), cards: [M('relief-heel-peak'), L('subway-stairs'), M('scan-heel-back'), L('dog-walk')], zones: ['heel'] },
  bunions: { top: M('scan-big-toe-joint'), cards: [M('scan-big-toe-joint'), L('shoe-fitting'), L('heels-off')], zones: ['big-toe-joint'] },
  hammertoes: { top: M('scan-forefoot'), cards: [L('heels-off'), M('scan-forefoot'), L('crosswalk-commute')], zones: ['toes'] },
  'ingrown-toenails': { top: M('scan-nails'), cards: [L('soccer-strike'), M('scan-nails'), L('shoe-fitting')], zones: ['toenails'] },
  'fungal-nails': { top: M('scan-nails'), cards: [M('scan-nails'), L('winter-boots'), M('scan-forefoot')], zones: ['toenails'] },
  'ankle-sprains': { top: L('basketball-pivot'), cards: [L('basketball-pivot'), M('scan-ankle'), L('trail-hiker')], zones: ['ankle'] },
  'achilles-tendinitis': { top: M('scan-heel-back'), cards: [M('scan-heel-back'), L('runner-lacing'), L('road-race')], zones: ['achilles', 'heel'] },
  'mortons-neuroma': { top: M('relief-forefoot-peaks'), cards: [M('relief-forefoot-peaks'), L('crosswalk-commute'), L('heels-off')], zones: ['ball', 'toes'] },
  'flat-feet-high-arches': { top: M('relief-arch-valley'), cards: [L('shoreline-walk'), M('relief-arch-valley'), M('scan-inner-side'), L('yoga-mat')], zones: ['arch'] },
  arthritis: { top: L('park-walk-couple'), cards: [L('gardener'), M('scan-top'), L('park-walk-couple'), M('scan-ankle')], zones: ['big-toe-joint', 'ankle', 'top'] },
  'sports-injuries': { top: L('soccer-strike'), cards: [L('tennis-slide'), M('relief-stride'), L('soccer-strike')], zones: ['ankle', 'achilles', 'ball', 'top'] },
  fractures: { top: M('scan-three-quarter'), cards: [M('scan-three-quarter'), L('work-boots-site'), M('scan-top'), L('subway-stairs')], zones: ['toes', 'ball', 'top', 'ankle'] },
  'diabetic-foot-care': { top: M('relief-three-quarter'), cards: [L('dog-walk'), M('relief-three-quarter'), L('park-walk-couple'), M('scan-sole')], zones: ['skin', 'toenails'] },
  'skin-infections': { top: M('scan-three-quarter'), cards: [M('scan-three-quarter'), L('chef-on-shift'), M('scan-forefoot')], zones: ['skin'] },
  'plantar-warts': { top: M('scan-sole'), cards: [M('scan-sole'), L('treadmill'), M('relief-forefoot-peaks')], zones: ['skin', 'ball', 'heel'] },
  'athletes-foot': { top: M('scan-forefoot'), cards: [L('winter-boots'), M('scan-forefoot'), L('crosswalk-commute')], zones: ['skin', 'toes'] },
  'stiff-big-toe-joint': { top: M('scan-big-toe-joint'), cards: [L('dancer-studio'), M('scan-big-toe-joint'), L('road-race')], zones: ['big-toe-joint'] },
  'tendon-injuries': { top: M('scan-inner-side'), cards: [L('trail-hiker'), M('scan-inner-side'), M('scan-heel-back')], zones: ['achilles', 'ankle', 'arch', 'top'] },

  /* ---- surgical care ---- */
  'bunion-surgery': { top: M('scan-big-toe-joint'), cards: [L('avenue-crossing-wide'), M('scan-big-toe-joint'), L('shoe-fitting')], zones: ['big-toe-joint'] },
  'hammertoe-surgery': { top: M('scan-forefoot'), cards: [M('scan-forefoot'), L('crosswalk-commute'), L('heels-off')], zones: ['toes'] },
  'heel-spur-surgery': { top: M('relief-heel-peak'), cards: [L('dog-walk'), M('relief-heel-peak'), M('scan-heel-back')], zones: ['heel'] },
  'plantar-fasciitis-surgery': { top: M('relief-plan'), cards: [M('scan-sole'), L('promenade-dawn-wide'), M('relief-plan')], zones: ['heel', 'arch'] },
  'ankle-arthroscopy': { top: M('scan-ankle'), cards: [M('scan-ankle'), L('trail-hiker'), L('basketball-pivot')], zones: ['ankle'] },
  'ingrown-toenail-removal': { top: M('scan-nails'), cards: [M('scan-nails'), L('shoe-fitting'), L('soccer-strike')], zones: ['toenails'] },
  tenex: { top: M('scan-heel-back'), cards: [L('road-race'), M('scan-heel-back'), M('scan-inner-side')], zones: ['achilles', 'heel'] },

  /* ---- non-surgical and regenerative care ---- */
  'shockwave-therapy': { top: M('relief-raking-side'), cards: [M('relief-raking-side'), L('treadmill'), M('relief-heel-peak')], zones: ['heel', 'achilles'] },
  'laser-therapy': { top: M('relief-three-quarter'), cards: [L('yoga-mat'), M('relief-three-quarter'), L('tennis-slide')], zones: ['heel', 'ankle'] },
  'laser-fungal-nail-treatment': { top: M('scan-nails'), cards: [M('scan-nails'), L('winter-boots'), M('scan-forefoot')], zones: ['toenails'] },
  'custom-orthotics': { top: L('orthotics-still-life'), cards: [L('orthotics-still-life'), M('relief-plan'), L('shoe-fitting')], zones: ['arch', 'heel'] },
  'kinesiology-taping': { top: L('tennis-slide'), cards: [M('scan-ankle'), L('tennis-slide'), L('basketball-pivot')], zones: ['ankle', 'arch'] },
  'prp-injections': { top: M('scan-inner-side'), cards: [M('scan-inner-side'), L('road-race'), M('scan-heel-back')], zones: ['achilles', 'arch'] },
  'amniotic-injections': { top: M('relief-arch-valley'), cards: [M('relief-arch-valley'), L('gardener'), M('scan-top')], zones: ['arch', 'top'] },
  'vitamin-b12-injections': { top: M('relief-stride'), cards: [M('relief-stride'), L('promenade-dawn-wide'), L('park-walk-couple')], zones: ['skin'] },

  /* ---- in-office diagnostics ---- */
  'digital-x-ray': { top: M('scan-three-quarter'), cards: [M('scan-three-quarter'), L('subway-stairs'), M('scan-top')], zones: ['top', 'ankle'] },
  'diagnostic-ultrasound': { top: M('scan-inner-side'), cards: [L('chef-on-shift'), M('scan-inner-side'), M('scan-heel-back')], zones: ['achilles', 'arch'] },

  /* ---- wound care: renders only ---- */
  'wound-care': { top: M('relief-three-quarter'), cards: [M('relief-three-quarter'), M('scan-three-quarter')], zones: ['skin'], rendersOnly: true },
  'diabetic-foot-ulcers': { top: M('relief-forefoot-peaks'), cards: [M('relief-forefoot-peaks'), M('scan-sole'), M('relief-plan')], zones: ['ball', 'toes', 'heel'], rendersOnly: true },
  'pressure-injuries': { top: M('relief-heel-peak'), cards: [M('scan-heel-back'), M('relief-heel-peak'), M('scan-ankle')], zones: ['heel', 'ankle'], rendersOnly: true },
  'arterial-wounds': { top: M('scan-forefoot'), cards: [M('relief-stride'), M('scan-forefoot'), M('scan-nails')], zones: ['toes', 'heel'], rendersOnly: true },
  'venous-ulcers': { top: M('scan-ankle'), cards: [M('scan-ankle'), M('relief-raking-side'), M('scan-inner-side')], zones: ['ankle'], rendersOnly: true },
};

/** Renders that never stand for a service (office scenes, closing stage, portrait crops). */
const notForServices = new Set(['scan-three-quarter-portrait', 'relief-three-quarter-portrait']);

function planFor(slug: string): Plan {
  const plan = plans[slug];
  if (!plan) throw new Error(`service-media: no picture plan for "${slug}".`);
  return plan;
}

/** The facts the neighbour rule compares, read from the two manifests. */
export function describe(ref: PictureRef): PictureInfo {
  if (ref.kind === 'lifestyle') {
    const p = getLifestyle(ref.id);
    return { ...ref, subject: `life:${p.themes[0]}`, scale: p.scale, tone: p.tone, barefoot: p.barefoot };
  }
  const m = getMedia(ref.id);
  return { ...ref, subject: `render:${m.subject}`, scale: m.scale, tone: m.medium, barefoot: false };
}

/** True for wound pages: renders only. */
export function rendersOnly(slug: string): boolean {
  return planFor(slug).rendersOnly === true;
}

/** True where a barefoot lifestyle picture must not appear (skin, nail, wart, fungal, diabetic, wound). */
export function noBarefoot(slug: string): boolean {
  return NO_BAREFOOT.has(slug) || rendersOnly(slug);
}

/** The card picture for a service. */
export function pictureFor(slug: string): PictureRef {
  return planFor(slug).cards[0]!;
}

/** The large picture under the page head. */
export function topPictureFor(slug: string): PictureRef {
  return planFor(slug).top;
}

/** Every picture a service's card may show, best first. */
export function cardCandidates(slug: string, page: { rendersOnly?: boolean; noBarefoot?: boolean } = {}): PictureInfo[] {
  const plan = planFor(slug);
  const own = rendersOnly(slug) || page.rendersOnly === true;
  const bare = noBarefoot(slug) || page.noBarefoot === true;
  const refs: PictureRef[] = [...plan.cards];
  for (const zone of plan.zones ?? []) for (const m of mediaForZone(zone)) refs.push(M(m.id));
  const seen = new Set<string>();
  return refs
    .filter((ref) => !(ref.kind === 'media' && notForServices.has(ref.id)))
    .filter((ref) => (seen.has(ref.id) ? false : (seen.add(ref.id), true)))
    .map(describe)
    .filter((info) => !(own && info.kind === 'lifestyle'))
    .filter((info) => !(bare && info.barefoot));
}

/** True when two neighbouring pictures differ in subject, scale and tone (and are not the same picture). */
export function differ(a: PictureInfo, b: PictureInfo): boolean {
  return a.id !== b.id && a.subject !== b.subject && a.scale !== b.scale && a.tone !== b.tone;
}

/** Index pairs that touch in a grid of `count` items laid out `columns` across. */
export function neighbourPairs(count: number, columns: number): [number, number][] {
  const pairs: [number, number][] = [];
  for (let i = 0; i < count; i++) {
    if (i + 1 < count && Math.floor(i / columns) === Math.floor((i + 1) / columns)) pairs.push([i, i + 1]);
    if (i + columns < count) pairs.push([i, i + columns]);
  }
  return pairs;
}

export interface Arrangement {
  pictures: PictureInfo[];
  /** The column counts for which every pair of neighbours differs in subject, scale and tone. */
  checked: number[];
}

/**
 * Choose one picture per service for a grid. Every picture differs from every other in the grid and
 * from `exclude` (pictures already on the page). Neighbours differ in subject, scale and tone at each
 * column count in `columns`, tried in the order given; when no choice satisfies all of them, the last
 * column count is dropped and the search runs again.
 */
export function arrangeGrid(
  slugs: string[],
  options: { columns: number[]; exclude?: string[]; rendersOnly?: boolean; noBarefoot?: boolean },
): Arrangement {
  const candidates = slugs.map((slug) => cardCandidates(slug, options));
  const excluded = new Set(options.exclude ?? []);

  for (let keep = options.columns.length; keep >= 0; keep--) {
    const columns = options.columns.slice(0, keep);
    const pairs = columns.flatMap((c) => neighbourPairs(slugs.length, c));
    const before = slugs.map((_, i) => pairs.filter(([a, b]) => b === i && a < i).map(([a]) => a));
    const chosen: PictureInfo[] = [];
    const used = new Set<string>();
    let steps = 0;

    const place = (i: number): boolean => {
      if (i === slugs.length) return true;
      if (++steps > 20000) return false;
      for (const pic of candidates[i]!) {
        if (excluded.has(pic.id) || used.has(pic.id)) continue;
        if (!before[i]!.every((j) => differ(chosen[j]!, pic))) continue;
        chosen[i] = pic;
        used.add(pic.id);
        if (place(i + 1)) return true;
        used.delete(pic.id);
      }
      return false;
    };

    if (place(0)) return { pictures: chosen.slice(0, slugs.length), checked: columns };
  }
  throw new Error(`service-media: no distinct pictures for ${slugs.join(', ')}.`);
}

/** The column counts of the ServiceCards layouts, desktop first, then phone, then tablet. */
export function gridColumns(layout: 'index' | 'related'): number[] {
  return layout === 'related' ? [4, 1, 2] : [3, 1, 2];
}
