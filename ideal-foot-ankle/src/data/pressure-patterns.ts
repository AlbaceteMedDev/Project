/**
 * Pressure patterns for the pressure-relief image (media/relief). Each pattern says how load under
 * the sole shifts against a typical foot, which hotspots and pages it links to, and what can help.
 *
 * Rules (checked by scripts/validate-hotspots.mjs):
 * - `level` is a drawing value from 0 to 1 on one scale shared by every pattern. It is never shown
 *   as a number. The typical pattern comes from measured peak pressures (see TYPICAL_BASIS).
 *   Other patterns move a region only in the direction a source reports (`vsTypical`), and keep
 *   the typical level where no source reports a change ('not-reported').
 * - Every claim carries sourceIds, resolved against footSources in ./hotspots.
 * - Wound slugs pass through linkSlug() or shownSlugs() from ./hotspots before they render.
 * - Educational, not a diagnosis: show EDUCATIONAL_LINE and URGENT_LINE from ./hotspots beside
 *   the image.
 */
import { sourcesFor, type HotspotSource } from './hotspots.ts';

export const pressureRegions = ['heel', 'midfoot-lateral', 'midfoot-medial', 'met1', 'met2-3', 'met4-5', 'hallux', 'lesser-toes'] as const;
export type PressureRegion = (typeof pressureRegions)[number];

export interface RegionLoad {
  region: PressureRegion;
  /** Drawing value, 0 to 1, on the scale shared by every pattern. */
  level: number;
  /** Direction against the typical pattern, as the cited sources report it. */
  vsTypical: 'higher' | 'lower' | 'same' | 'not-reported';
  sourceIds: string[];
}

export interface PressurePattern {
  id: string;
  /** Plain label, at most four words. */
  label: string;
  /** What the pattern means for the foot, in plain words. */
  what: string;
  whatSourceIds: string[];
  /** One entry per region, in pressureRegions order. */
  load: RegionLoad[];
  /** How the levels were set. */
  loadBasis: string;
  linkedTo: { hotspots: string[]; slugs: string[] };
  /** Treatment slugs the cited evidence supports for this pattern. */
  helps: string[];
  helpsSourceIds: string[];
  sources: HotspotSource[];
}

/**
 * Typical levels: Zammit 2010, Table 5, peak pressure (mean of three trials, session 1), 30
 * healthy adults walking barefoot. Ratios to the highest region (second toe joint, MPJ2):
 * heel 0.95, midfoot 0.35, MPJ3-5 0.83, MPJ2 1.00, MPJ1 0.62, hallux 0.70, lesser toes 0.38.
 * Scaled by 0.85 so patterns that load a region more stay inside 0 to 1. Zammit reports one
 * midfoot region: the outer midfoot takes its value and the inner midfoot is drawn lower, as
 * Zammit names the medial midfoot an area of lesser loading. met2-3 uses MPJ2 and met4-5 uses
 * MPJ3-5.
 */
export const TYPICAL_BASIS =
  'Zammit 2010 Table 5 peak pressures as ratios to the second toe joint, scaled by 0.85; one midfoot value split so the inner midfoot sits lower.';

export const typicalLevels: Record<PressureRegion, number> = {
  heel: 0.81,
  'midfoot-lateral': 0.3,
  'midfoot-medial': 0.15,
  met1: 0.53,
  'met2-3': 0.85,
  'met4-5': 0.71,
  hallux: 0.6,
  'lesser-toes': 0.32,
};

type Shift = Partial<Record<PressureRegion, { level: number; vsTypical: 'higher' | 'lower'; sourceIds: string[] }>>;

/** Typical levels, with the reported shifts applied. Regions with no shift keep the typical level. */
function loads(shift: Shift): RegionLoad[] {
  return pressureRegions.map((region) => {
    const s = shift[region];
    return s
      ? { region, level: s.level, vsTypical: s.vsTypical, sourceIds: s.sourceIds }
      : { region, level: typicalLevels[region], vsTypical: 'not-reported', sourceIds: [] };
  });
}

type PatternDef = Omit<PressurePattern, 'sources'>;

const defs: PatternDef[] = [
  {
    id: 'typical',
    label: 'Typical foot',
    what: 'In healthy adults walking barefoot, the heel and the ball of the foot behind the second toe take the highest peak pressure. The inner midfoot takes the least.',
    whatSourceIds: ['zammit-2010', 'mckay-2017'],
    load: pressureRegions.map((region) => ({ region, level: typicalLevels[region], vsTypical: 'same', sourceIds: ['zammit-2010'] })),
    loadBasis: TYPICAL_BASIS,
    linkedTo: { hotspots: [], slugs: [] },
    helps: [],
    helpsSourceIds: [],
  },
  {
    id: 'planus',
    label: 'Flat foot',
    what: 'A flat foot loads the inner arch, the middle of the ball of the foot and the big toe more. It loads the inner and outer edges of the ball of the foot less.',
    whatSourceIds: ['buldt-review-2018', 'buldt-2018'],
    load: loads({
      'midfoot-medial': { level: 0.35, vsTypical: 'higher', sourceIds: ['buldt-review-2018'] },
      met1: { level: 0.45, vsTypical: 'lower', sourceIds: ['buldt-review-2018'] },
      'met2-3': { level: 0.95, vsTypical: 'higher', sourceIds: ['buldt-review-2018'] },
      'met4-5': { level: 0.6, vsTypical: 'lower', sourceIds: ['buldt-review-2018', 'buldt-2018'] },
      hallux: { level: 0.7, vsTypical: 'higher', sourceIds: ['buldt-review-2018'] },
    }),
    loadBasis: 'Directions from the Buldt 2018 review and Buldt 2018 comparison; sizes are drawing choices. Heel, outer midfoot and lesser toes keep typical levels because neither source reports a change there.',
    linkedTo: { hotspots: ['inner-arch', 'medial-ankle'], slugs: ['flat-feet-high-arches'] },
    helps: ['custom-orthotics'],
    helpsSourceIds: ['aafp-tendinopathies-2022'],
  },
  {
    id: 'cavus',
    label: 'High arch',
    what: 'A high arch loads the heel and the outer ball of the foot more, and the midfoot and big toe less. More load over time under the heel and forefoot goes with more foot pain.',
    whatSourceIds: ['buldt-review-2018', 'burns-2005'],
    load: loads({
      heel: { level: 0.95, vsTypical: 'higher', sourceIds: ['buldt-review-2018', 'burns-2005'] },
      'midfoot-lateral': { level: 0.15, vsTypical: 'lower', sourceIds: ['buldt-review-2018'] },
      'midfoot-medial': { level: 0.05, vsTypical: 'lower', sourceIds: ['buldt-review-2018'] },
      met1: { level: 0.6, vsTypical: 'higher', sourceIds: ['burns-2005'] },
      'met2-3': { level: 0.9, vsTypical: 'higher', sourceIds: ['burns-2005'] },
      'met4-5': { level: 0.9, vsTypical: 'higher', sourceIds: ['buldt-review-2018', 'burns-2005'] },
      hallux: { level: 0.45, vsTypical: 'lower', sourceIds: ['buldt-review-2018'] },
    }),
    loadBasis: 'Directions from the Buldt 2018 review (heel, outer forefoot, midfoot, big toe) and Burns 2005 (more load over time under the rearfoot and forefoot); sizes are drawing choices. Lesser toes keep the typical level.',
    linkedTo: { hotspots: ['plantar-heel', 'fifth-met-base', 'outer-ankle'], slugs: ['flat-feet-high-arches'] },
    helps: ['custom-orthotics'],
    helpsSourceIds: ['hawke-2008'],
  },
  {
    id: 'forefoot-overload',
    label: 'Forefoot overload',
    what: 'A raised heel, as in high heels, moves load off the heel and midfoot onto the ball of the foot, most of all under the big toe side. Ball-of-foot pain often comes with high heels.',
    whatSourceIds: ['shang-2020', 'hong-2005', 'ko-2009'],
    load: loads({
      heel: { level: 0.45, vsTypical: 'lower', sourceIds: ['shang-2020', 'hong-2005'] },
      'midfoot-lateral': { level: 0.15, vsTypical: 'lower', sourceIds: ['shang-2020', 'hong-2005'] },
      'midfoot-medial': { level: 0.08, vsTypical: 'lower', sourceIds: ['shang-2020', 'hong-2005'] },
      met1: { level: 0.95, vsTypical: 'higher', sourceIds: ['shang-2020', 'hong-2005', 'ko-2009'] },
      'met2-3': { level: 1, vsTypical: 'higher', sourceIds: ['shang-2020', 'ko-2009'] },
      hallux: { level: 0.75, vsTypical: 'higher', sourceIds: ['shang-2020'] },
    }),
    loadBasis: 'Directions from Shang 2020, Hong 2005 and Ko 2009 (heel height raised); sizes are drawing choices. Outer ball of the foot and lesser toes keep typical levels because no source reports a change there.',
    linkedTo: { hotspots: ['ball-2-3', 'sesamoids', 'interspace-3-4', 'bunion'], slugs: ['mortons-neuroma'] },
    helps: ['custom-orthotics'],
    helpsSourceIds: ['hong-2005'],
  },
  {
    id: 'bunion',
    label: 'Bunion',
    what: 'A foot with a bunion loads the big toe less and the smaller toes more than a foot with no foot problem.',
    whatSourceIds: ['galica-2013'],
    load: loads({
      hallux: { level: 0.45, vsTypical: 'lower', sourceIds: ['galica-2013'] },
      'lesser-toes': { level: 0.45, vsTypical: 'higher', sourceIds: ['galica-2013'] },
    }),
    loadBasis: 'Directions from Galica 2013 (Framingham foot study, feet with a bunion and no other foot problem); sizes are drawing choices. Other regions keep typical levels.',
    linkedTo: { hotspots: ['bunion', 'lesser-toes'], slugs: ['bunions'] },
    helps: ['custom-orthotics', 'bunion-surgery'],
    helpsSourceIds: ['hawke-2008', 'orthoinfo-bunions'],
  },
  {
    id: 'diabetic-neuropathic',
    label: 'Diabetes with numb feet',
    what: 'Nerve damage from diabetes can take away the pain that warns of too much pressure. Pressure under the heel, midfoot and forefoot is higher on average, and higher again after a past ulcer. Calluses and sores form where pressure is high.',
    whatSourceIds: ['fernando-2013', 'fernando-2014', 'iwgdf-practical-2023'],
    load: loads({
      heel: { level: 0.9, vsTypical: 'higher', sourceIds: ['fernando-2013'] },
      'midfoot-lateral': { level: 0.4, vsTypical: 'higher', sourceIds: ['fernando-2013'] },
      'midfoot-medial': { level: 0.22, vsTypical: 'higher', sourceIds: ['fernando-2013'] },
      met1: { level: 0.62, vsTypical: 'higher', sourceIds: ['fernando-2013'] },
      'met2-3': { level: 0.95, vsTypical: 'higher', sourceIds: ['fernando-2013'] },
      'met4-5': { level: 0.8, vsTypical: 'higher', sourceIds: ['fernando-2013'] },
    }),
    loadBasis: 'Direction from the Fernando 2013 meta-analysis (rearfoot, midfoot and forefoot higher than in people without nerve damage); sizes are drawing choices. Big toe and lesser toes keep typical levels: the findings cited here name only the rearfoot, midfoot and forefoot.',
    linkedTo: { hotspots: ['sole-skin', 'ball-2-3', 'sesamoids', 'plantar-heel'], slugs: ['diabetic-foot-care', 'diabetic-foot-ulcers'] },
    helps: ['diabetic-foot-care', 'custom-orthotics', 'wound-care'],
    helpsSourceIds: ['iwgdf-prevention-2023', 'iwgdf-practical-2023'],
  },
];

export const pressurePatterns: PressurePattern[] = defs.map((p) => ({ ...p, sources: sourcesFor(p) }));
