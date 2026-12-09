/**
 * Rendered pictures: the volumetric scan, the pressure relief and the stage scenes.
 *
 * Every picture here is drawn by the programs in media/ (see media/README.md). None of
 * them shows a patient: wherever one appears, put `illustrationNote` in plain text
 * near it.
 *
 * Rules for anyone placing these pictures:
 *  - Refer to a picture by id through `getMedia(id)`; it throws on an unknown id, so a
 *    typo fails the build.
 *  - Neighbouring tiles must differ in medium, view and scale. Use `medium`, `view`
 *    and `scale` below to check a grid before shipping it.
 *  - `alt` describes the render and nothing else.
 *  - Files live in src/assets/media/ and go through the image pipeline. The hero
 *    loops are the only media in public/ (see `heroLoops`).
 *  - The finder bases are drawn with parallel rays at a fixed scale. `framing` maps
 *    model units to pixels; `finderPixel()` does the arithmetic.
 */
import type { ImageMetadata } from 'astro';
import type { ZoneId } from './zones';

import scanThreeQuarter from '../assets/media/scan-three-quarter.webp';
import scanThreeQuarterPortrait from '../assets/media/scan-three-quarter-portrait.webp';
import scanInnerSide from '../assets/media/scan-inner-side.webp';
import scanHeelBack from '../assets/media/scan-heel-back.webp';
import scanTop from '../assets/media/scan-top.webp';
import scanForefoot from '../assets/media/scan-forefoot.webp';
import scanAnkle from '../assets/media/scan-ankle.webp';
import scanSole from '../assets/media/scan-sole.webp';
import scanBigToeJoint from '../assets/media/scan-big-toe-joint.webp';
import scanNails from '../assets/media/scan-nails.webp';
import reliefThreeQuarter from '../assets/media/relief-three-quarter.webp';
import reliefThreeQuarterPortrait from '../assets/media/relief-three-quarter-portrait.webp';
import reliefHeelPeak from '../assets/media/relief-heel-peak.webp';
import reliefForefootPeaks from '../assets/media/relief-forefoot-peaks.webp';
import reliefArchValley from '../assets/media/relief-arch-valley.webp';
import reliefPlan from '../assets/media/relief-plan.webp';
import reliefRakingSide from '../assets/media/relief-raking-side.webp';
import reliefStride from '../assets/media/relief-stride.webp';
import abstractOffice1 from '../assets/media/abstract-office-1.webp';
import abstractOffice2 from '../assets/media/abstract-office-2.webp';
import abstractOffice3 from '../assets/media/abstract-office-3.webp';
import abstractBand from '../assets/media/abstract-band.webp';
import closing from '../assets/media/closing.webp';
import finderSole from '../assets/media/finder-sole.webp';
import finderInner from '../assets/media/finder-inner.webp';
import finderBack from '../assets/media/finder-back.webp';
import finderTop from '../assets/media/finder-top.webp';
import heroScanPoster from '../assets/media/hero-scan-poster.webp';
import heroScanPortrait from '../assets/media/hero-scan-portrait.webp';
import heroReliefPoster from '../assets/media/hero-relief-poster.webp';
import heroReliefPortrait from '../assets/media/hero-relief-portrait.webp';
import heroForefootPoster from '../assets/media/hero-forefoot-poster.webp';
import heroForefootPortrait from '../assets/media/hero-forefoot-portrait.webp';

/** Shown in plain text near every picture of a foot. */
export const illustrationNote = 'Illustration, not patient data.';

/** scan: the foot as contour slices. relief: the pressure field of a footprint. abstract: no foot. */
export type MediaMedium = 'scan' | 'relief' | 'abstract';

/** What a picture is of when it is not one zone of the foot. */
export type MediaTheme = 'whole-foot' | 'footprint' | 'sole' | 'gait' | 'office' | 'closing';

/** A zone id from src/data/zones.ts, or a theme. */
export type MediaSubject = ZoneId | MediaTheme;

/** Where the camera stands. */
export type MediaView =
  | 'three-quarter'
  | 'inner side'
  | 'outer side'
  | 'back'
  | 'front'
  | 'above'
  | 'below'
  | 'plan'
  | 'low side'
  | 'stage';

export type MediaAspect = '3:2' | '4:5' | '1:1' | '16:9' | '2:3' | '8:3' | '20:9';
export type MediaScale = 'close' | 'mid' | 'wide';

/** still: tiles, cards and panels. finder-base: under the finder's zone outlines. hero-*: the home hero. */
export type MediaRole = 'still' | 'finder-base' | 'hero-poster' | 'hero-portrait';

type Axis = 'x' | 'y' | 'z';

/**
 * How a finder base maps its model to pixels. The bases are square, drawn with parallel
 * rays, so the mapping is exact everywhere in the frame:
 *
 *   px = size / 2 + right.sign * pxPerUnit * (model[right.axis] - right.centre)
 *   py = size / 2 - up.sign    * pxPerUnit * (model[up.axis]    - up.centre)
 *
 * One model unit is the length of the foot, heel to the tip of the big toe.
 *
 * model 'scan' (media/scan/foot-sdf.mjs): a right foot; x is across the foot with the
 * big toe at +x, y is up from the floor, z runs from the back of the heel (0) to the
 * tip of the big toe (1).
 * model 'relief' (media/relief/foot.js): a right sole seen from above; x is across
 * the foot with the big toe at -x, y runs from the back of the heel (0) to the tip of
 * the big toe (1).
 */
export interface FinderFraming {
  model: 'scan' | 'relief';
  /** Width and height of the source in pixels. */
  size: number;
  /** Pixels per model unit at the source size. */
  pxPerUnit: number;
  /** The model axis that runs to the right in the picture, and its value at the centre. */
  right: { axis: Axis; sign: 1 | -1; centre: number };
  /** The model axis that runs up in the picture, and its value at the centre. */
  up: { axis: Axis; sign: 1 | -1; centre: number };
}

export interface MediaPicture {
  /** File name without extension, in src/assets/media/. */
  id: string;
  src: ImageMetadata;
  alt: string;
  medium: MediaMedium;
  subject: MediaSubject;
  /** Every zone the picture can stand for, the subject first when it is a zone. */
  zones: readonly ZoneId[];
  view: MediaView;
  aspect: MediaAspect;
  scale: MediaScale;
  role: MediaRole;
  /** Where the subject sits, for object-position when the slot crops. */
  focus: string;
  /** Finder bases only. */
  framing?: FinderFraming;
}

const FINDER_SIZE = 2000;
const FINDER_PX_PER_UNIT = 1400;

export const media = [
  /* ---- volumetric scan ---- */
  {
    id: 'scan-three-quarter',
    src: scanThreeQuarter,
    alt: 'Contour scan of a whole foot and ankle seen from the front at three-quarter view, a sheet of light crossing the midfoot.',
    medium: 'scan',
    subject: 'whole-foot',
    zones: [],
    view: 'three-quarter',
    aspect: '3:2',
    scale: 'wide',
    role: 'still',
    focus: '50% 55%',
  },
  {
    id: 'scan-three-quarter-portrait',
    src: scanThreeQuarterPortrait,
    alt: 'Contour scan of a whole foot and ankle seen from the front at three-quarter view, upright frame.',
    medium: 'scan',
    subject: 'whole-foot',
    zones: [],
    view: 'three-quarter',
    aspect: '4:5',
    scale: 'wide',
    role: 'still',
    focus: '50% 60%',
  },
  {
    id: 'scan-inner-side',
    src: scanInnerSide,
    alt: 'Contour scan of a foot seen from the inner side, the arch lit.',
    medium: 'scan',
    subject: 'arch',
    zones: ['arch', 'heel'],
    view: 'inner side',
    aspect: '3:2',
    scale: 'mid',
    role: 'still',
    focus: '50% 60%',
  },
  {
    id: 'scan-heel-back',
    src: scanHeelBack,
    alt: 'Contour scan of the back of a heel and the Achilles tendon, the tendon lit.',
    medium: 'scan',
    subject: 'achilles',
    zones: ['achilles', 'heel'],
    view: 'back',
    aspect: '3:2',
    scale: 'mid',
    role: 'still',
    focus: '50% 50%',
  },
  {
    id: 'scan-top',
    src: scanTop,
    alt: 'Contour scan of the top of a foot seen from above and in front, the instep lit.',
    medium: 'scan',
    subject: 'top',
    zones: ['top'],
    view: 'above',
    aspect: '3:2',
    scale: 'mid',
    role: 'still',
    focus: '55% 50%',
  },
  {
    id: 'scan-forefoot',
    src: scanForefoot,
    alt: 'Contour scan of the forefoot and five toes seen close from the front, the toes lit.',
    medium: 'scan',
    subject: 'toes',
    zones: ['toes', 'ball'],
    view: 'front',
    aspect: '3:2',
    scale: 'close',
    role: 'still',
    focus: '50% 55%',
  },
  {
    id: 'scan-ankle',
    src: scanAnkle,
    alt: 'Contour scan of an ankle seen close from the outer side, the ankle bone and the joint lit.',
    medium: 'scan',
    subject: 'ankle',
    zones: ['ankle'],
    view: 'outer side',
    aspect: '3:2',
    scale: 'close',
    role: 'still',
    focus: '45% 50%',
  },
  {
    id: 'scan-sole',
    src: scanSole,
    alt: 'Contour scan of a foot seen from below, the areas that touch the ground lit.',
    medium: 'scan',
    subject: 'sole',
    zones: ['heel', 'ball', 'arch'],
    view: 'below',
    aspect: '3:2',
    scale: 'mid',
    role: 'still',
    focus: '50% 50%',
  },
  {
    id: 'scan-big-toe-joint',
    src: scanBigToeJoint,
    alt: 'Contour scan of the joint at the base of the big toe seen close from the inner side, the joint lit.',
    medium: 'scan',
    subject: 'big-toe-joint',
    zones: ['big-toe-joint'],
    view: 'inner side',
    aspect: '3:2',
    scale: 'close',
    role: 'still',
    focus: '50% 50%',
  },
  {
    id: 'scan-nails',
    src: scanNails,
    alt: 'Contour scan of the tips of the toes seen close from above, the five toenails outlined in light.',
    medium: 'scan',
    subject: 'toenails',
    zones: ['toenails', 'toes'],
    view: 'above',
    aspect: '3:2',
    scale: 'close',
    role: 'still',
    focus: '45% 50%',
  },

  /* ---- pressure relief ---- */
  {
    id: 'relief-three-quarter',
    src: reliefThreeQuarter,
    alt: 'Pressure relief of a whole footprint seen from the front at three-quarter view, peaks under the heel, the ball of the foot and the toes.',
    medium: 'relief',
    subject: 'footprint',
    zones: [],
    view: 'three-quarter',
    aspect: '3:2',
    scale: 'wide',
    role: 'still',
    focus: '50% 50%',
  },
  {
    id: 'relief-three-quarter-portrait',
    src: reliefThreeQuarterPortrait,
    alt: 'Pressure relief of a whole footprint seen from the front at three-quarter view, upright frame.',
    medium: 'relief',
    subject: 'footprint',
    zones: [],
    view: 'three-quarter',
    aspect: '4:5',
    scale: 'wide',
    role: 'still',
    focus: '50% 50%',
  },
  {
    id: 'relief-heel-peak',
    src: reliefHeelPeak,
    alt: 'Pressure relief of the heel seen close: one broad dome of contour lines with a bar of light across it.',
    medium: 'relief',
    subject: 'heel',
    zones: ['heel'],
    view: 'low side',
    aspect: '3:2',
    scale: 'close',
    role: 'still',
    focus: '45% 50%',
  },
  {
    id: 'relief-forefoot-peaks',
    src: reliefForefootPeaks,
    alt: 'Pressure relief of the forefoot seen close from the front: the ridge under the ball of the foot and five toe pads.',
    medium: 'relief',
    subject: 'ball',
    zones: ['ball', 'toes', 'big-toe-joint'],
    view: 'front',
    aspect: '3:2',
    scale: 'close',
    role: 'still',
    focus: '50% 50%',
  },
  {
    id: 'relief-arch-valley',
    src: reliefArchValley,
    alt: 'Pressure relief of the midfoot seen from the inner side: the low valley of the arch between the heel dome and the forefoot ridge.',
    medium: 'relief',
    subject: 'arch',
    zones: ['arch'],
    view: 'inner side',
    aspect: '3:2',
    scale: 'mid',
    role: 'still',
    focus: '50% 50%',
  },
  {
    id: 'relief-plan',
    src: reliefPlan,
    alt: 'Pressure map of a footprint seen straight from above, drawn as contour lines, toes to the right.',
    medium: 'relief',
    subject: 'sole',
    zones: ['heel', 'ball', 'arch', 'toes'],
    view: 'plan',
    aspect: '3:2',
    scale: 'mid',
    role: 'still',
    focus: '50% 50%',
  },
  {
    id: 'relief-raking-side',
    src: reliefRakingSide,
    alt: 'Pressure relief of a footprint seen low from the outer side: the heel, forefoot and toe peaks in profile.',
    medium: 'relief',
    subject: 'footprint',
    zones: [],
    view: 'low side',
    aspect: '3:2',
    scale: 'wide',
    role: 'still',
    focus: '50% 40%',
  },
  {
    id: 'relief-stride',
    src: reliefStride,
    alt: 'Pressure relief of two footprints mid-stride, the near one in focus and the far one soft.',
    medium: 'relief',
    subject: 'gait',
    zones: [],
    view: 'three-quarter',
    aspect: '3:2',
    scale: 'wide',
    role: 'still',
    focus: '55% 55%',
  },

  /* ---- stage scenes, no foot ---- */
  {
    id: 'abstract-office-1',
    src: abstractOffice1,
    alt: 'A thin column of light standing on rings of light on a dark floor, two more columns out of focus behind it.',
    medium: 'abstract',
    subject: 'office',
    zones: [],
    view: 'stage',
    aspect: '3:2',
    scale: 'mid',
    role: 'still',
    focus: '50% 60%',
  },
  {
    id: 'abstract-office-2',
    src: abstractOffice2,
    alt: 'Three sets of rings of light overlapping on a dark floor, seen from above.',
    medium: 'abstract',
    subject: 'office',
    zones: [],
    view: 'stage',
    aspect: '3:2',
    scale: 'wide',
    role: 'still',
    focus: '50% 50%',
  },
  {
    id: 'abstract-office-3',
    src: abstractOffice3,
    alt: 'Contour lines of light on a dark floor, like the map of three low hills.',
    medium: 'abstract',
    subject: 'office',
    zones: [],
    view: 'stage',
    aspect: '3:2',
    scale: 'close',
    role: 'still',
    focus: '45% 50%',
  },
  {
    id: 'abstract-band',
    src: abstractBand,
    alt: 'A dark floor of fine points of light running to the horizon, one bar of light crossing it.',
    medium: 'abstract',
    subject: 'closing',
    zones: [],
    view: 'stage',
    aspect: '8:3',
    scale: 'wide',
    role: 'still',
    focus: '70% 50%',
  },
  {
    id: 'closing',
    src: closing,
    alt: 'Pressure relief of a footprint seen low from the front, at the right of a wide dark stage.',
    medium: 'relief',
    subject: 'closing',
    zones: [],
    view: 'front',
    aspect: '20:9',
    scale: 'wide',
    role: 'still',
    focus: '72% 55%',
  },

  /* ---- finder bases: square, parallel rays, 1400 px per foot length, plain stage colour ---- */
  {
    id: 'finder-sole',
    src: finderSole,
    alt: 'Pressure map of the sole of a right foot seen from above, toes at the top, big toe at the left.',
    medium: 'relief',
    subject: 'sole',
    zones: ['toes', 'toenails', 'big-toe-joint', 'ball', 'arch', 'heel'],
    view: 'plan',
    aspect: '1:1',
    scale: 'mid',
    role: 'finder-base',
    focus: '50% 50%',
    framing: {
      model: 'relief',
      size: FINDER_SIZE,
      pxPerUnit: FINDER_PX_PER_UNIT,
      right: { axis: 'x', sign: 1, centre: 0 },
      up: { axis: 'y', sign: 1, centre: 0.5 },
    },
  },
  {
    id: 'finder-inner',
    src: finderInner,
    alt: 'Contour scan of a right foot and ankle seen from the inner side, toes at the left, heel at the right.',
    medium: 'scan',
    subject: 'whole-foot',
    zones: ['arch', 'big-toe-joint', 'heel', 'ankle', 'toes', 'top'],
    view: 'inner side',
    aspect: '1:1',
    scale: 'mid',
    role: 'finder-base',
    focus: '50% 50%',
    framing: {
      model: 'scan',
      size: FINDER_SIZE,
      pxPerUnit: FINDER_PX_PER_UNIT,
      right: { axis: 'z', sign: -1, centre: 0.5 },
      up: { axis: 'y', sign: 1, centre: 0.33 },
    },
  },
  {
    id: 'finder-back',
    src: finderBack,
    alt: 'Contour scan of a right heel, ankle and Achilles tendon seen from behind, the inner side at the left.',
    medium: 'scan',
    subject: 'whole-foot',
    zones: ['achilles', 'heel', 'ankle'],
    view: 'back',
    aspect: '1:1',
    scale: 'mid',
    role: 'finder-base',
    focus: '50% 50%',
    framing: {
      model: 'scan',
      size: FINDER_SIZE,
      pxPerUnit: FINDER_PX_PER_UNIT,
      right: { axis: 'x', sign: -1, centre: 0 },
      up: { axis: 'y', sign: 1, centre: 0.33 },
    },
  },
  {
    id: 'finder-top',
    src: finderTop,
    alt: 'Contour scan of a right foot seen from above, toes at the top, big toe at the left, the leg cut away above the ankle.',
    medium: 'scan',
    subject: 'whole-foot',
    zones: ['top', 'toes', 'toenails', 'ankle', 'big-toe-joint'],
    view: 'above',
    aspect: '1:1',
    scale: 'mid',
    role: 'finder-base',
    focus: '50% 50%',
    framing: {
      model: 'scan',
      size: FINDER_SIZE,
      pxPerUnit: FINDER_PX_PER_UNIT,
      right: { axis: 'x', sign: -1, centre: 0 },
      up: { axis: 'z', sign: 1, centre: 0.5 },
    },
  },

  /* ---- home hero: posters (16:9) and stills for phones ---- */
  {
    id: 'hero-scan-poster',
    src: heroScanPoster,
    alt: 'Contour scan of a foot and ankle standing on a ring of light, a sheet of light crossing the midfoot.',
    medium: 'scan',
    subject: 'whole-foot',
    zones: [],
    view: 'three-quarter',
    aspect: '16:9',
    scale: 'wide',
    role: 'hero-poster',
    focus: '65% 55%',
  },
  {
    id: 'hero-scan-portrait',
    src: heroScanPortrait,
    alt: 'Contour scan of a foot and ankle standing on a ring of light, upright frame.',
    medium: 'scan',
    subject: 'whole-foot',
    zones: [],
    view: 'three-quarter',
    aspect: '2:3',
    scale: 'wide',
    role: 'hero-portrait',
    focus: '50% 50%',
  },
  {
    id: 'hero-relief-poster',
    src: heroReliefPoster,
    alt: 'Pressure relief of a whole footprint, peaks under the heel, the ball of the foot and the toes.',
    medium: 'relief',
    subject: 'footprint',
    zones: [],
    view: 'three-quarter',
    aspect: '16:9',
    scale: 'wide',
    role: 'hero-poster',
    focus: '65% 55%',
  },
  {
    id: 'hero-relief-portrait',
    src: heroReliefPortrait,
    alt: 'Pressure relief of a whole footprint, upright frame.',
    medium: 'relief',
    subject: 'footprint',
    zones: [],
    view: 'three-quarter',
    aspect: '2:3',
    scale: 'wide',
    role: 'hero-portrait',
    focus: '50% 35%',
  },
  {
    id: 'hero-forefoot-poster',
    src: heroForefootPoster,
    alt: 'Pressure relief of the forefoot seen close, the peak under the big-toe joint lit.',
    medium: 'relief',
    subject: 'big-toe-joint',
    zones: ['big-toe-joint', 'ball', 'toes'],
    view: 'three-quarter',
    aspect: '16:9',
    scale: 'close',
    role: 'hero-poster',
    focus: '65% 55%',
  },
  {
    id: 'hero-forefoot-portrait',
    src: heroForefootPortrait,
    alt: 'Pressure relief of the forefoot seen close, the peak under the big-toe joint lit, upright frame.',
    medium: 'relief',
    subject: 'big-toe-joint',
    zones: ['big-toe-joint', 'ball', 'toes'],
    view: 'three-quarter',
    aspect: '2:3',
    scale: 'close',
    role: 'hero-portrait',
    focus: '50% 35%',
  },
] as const satisfies readonly MediaPicture[];

export type MediaId = (typeof media)[number]['id'];

export const mediaIds = media.map((m) => m.id) as MediaId[];

const mediaById = new Map<string, MediaPicture>(media.map((m) => [m.id, m]));

/** The picture with this id. Throws on an unknown id, so a typo fails the build. */
export function getMedia(id: MediaId | (string & {})): MediaPicture {
  const picture = mediaById.get(id);
  if (!picture) throw new Error(`Unknown media picture: ${id}`);
  return picture;
}

/** Pictures that can stand for a zone, the ones whose subject is that zone first. */
export function mediaForZone(zone: ZoneId, role: MediaRole = 'still'): MediaPicture[] {
  const all: readonly MediaPicture[] = media;
  const hits = all.filter((m) => m.role === role && m.zones.includes(zone));
  return [...hits.filter((m) => m.subject === zone), ...hits.filter((m) => m.subject !== zone)];
}

/** The four finder bases, by view. */
export const finderBases = {
  sole: getMedia('finder-sole'),
  inner: getMedia('finder-inner'),
  back: getMedia('finder-back'),
  top: getMedia('finder-top'),
} as const;

/**
 * Pixel position of a model point on a finder base, at the source size. Divide by
 * `framing.size` for a fraction of the frame. `point` holds the two model coordinates
 * the view shows, keyed by axis, for example `{ z: 0.72, y: 0.07 }` on the inner view.
 */
export function finderPixel(framing: FinderFraming, point: Partial<Record<Axis, number>>): [number, number] {
  const u = point[framing.right.axis];
  const v = point[framing.up.axis];
  if (u === undefined || v === undefined) {
    throw new Error(`finderPixel needs ${framing.right.axis} and ${framing.up.axis} for this view`);
  }
  return [
    framing.size / 2 + framing.right.sign * framing.pxPerUnit * (u - framing.right.centre),
    framing.size / 2 - framing.up.sign * framing.pxPerUnit * (v - framing.up.centre),
  ];
}

/**
 * The home hero loops, served from public/media/. List the WebM source first, then the
 * MP4. Each loop is 1600x900 and seamless; `seconds` is its length.
 */
export const heroLoops = {
  scan: { webm: '/media/hero-scan.webm', mp4: '/media/hero-scan.mp4', poster: 'hero-scan-poster', portrait: 'hero-scan-portrait', width: 1600, height: 900 },
  relief: { webm: '/media/hero-relief.webm', mp4: '/media/hero-relief.mp4', poster: 'hero-relief-poster', portrait: 'hero-relief-portrait', width: 1600, height: 900 },
  forefoot: { webm: '/media/hero-forefoot.webm', mp4: '/media/hero-forefoot.mp4', poster: 'hero-forefoot-poster', portrait: 'hero-forefoot-portrait', width: 1600, height: 900 },
} as const satisfies Record<string, { webm: string; mp4: string; poster: MediaId; portrait: MediaId; width: number; height: number }>;
