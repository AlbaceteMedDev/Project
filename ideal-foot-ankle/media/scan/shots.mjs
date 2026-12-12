/* Volumetric scan: camera and lighting for every still and loop.
 *
 * Model space (scan/foot-sdf.mjs): a RIGHT foot, length 1. x = medial (+, big-toe side) to
 * lateral (-), y = up from the floor, z = heel (0) to the tip of the big toe (1).
 *
 * Camera: az / el in degrees orbit `target` at `dist`. az 0 looks from the toes back to the heel,
 * az 90 looks at the inner (big-toe) side, az 180 from behind, az -90 at the outer side.
 * `shift` slides the frame (lens shift) so the subject can sit off-centre without a change of
 * perspective. `hi` lights one zone: centre x, y, z and radius, stretched by `hiScale`.
 * `ortho` switches to parallel rays: the value is half the frame height in model units.
 */

const STILL = { w: 2400, h: 1600 }; // 3:2
const TALL = { w: 1920, h: 2400 }; // 4:5
const WIDE = { w: 1600, h: 900 }; // hero posters and loops
const PHONE = { w: 1200, h: 1800 }; // hero stills for phones, 2:3

/* Zone lights */
const Z = {
  heel: { hi: [-0.005, 0.08, 0.1, 0.13], hiScale: [1, 1, 1] },
  arch: { hi: [0.07, 0.05, 0.45, 0.12], hiScale: [1, 0.9, 1.3] },
  joint: { hi: [0.135, 0.075, 0.715, 0.078], hiScale: [1, 1, 1] },
  toes: { hi: [0, 0.06, 0.9, 0.1], hiScale: [1.9, 0.9, 0.9] },
  nails: { hi: [0, 0.085, 0.9, 0.07], hiScale: [2.6, 0.5, 1.1] },
  ankle: { hi: [0, 0.3, 0.25, 0.13], hiScale: [1.2, 0.9, 1] },
  achilles: { hi: [0, 0.3, 0.07, 0.085], hiScale: [0.8, 2, 0.9] },
  top: { hi: [0.02, 0.2, 0.52, 0.13], hiScale: [1, 0.8, 1.3] },
};

const still = { sweepOn: false, samples: 24, aperture: 0.014, ring: 1, fov: 24 };

/* Stage scenes without a foot: light columns standing on ring systems, or a contour field. */
const stage = { sweepOn: false, fov: 26, samples: 32, pulse: 0.35, haze: 1.3 };

/* ---------- finder bases ----------
 * Parallel projection, 2000 x 2000 px, 1400 px per foot length, the plain stage colour behind:
 * no ring, no room lights, no floor, no vignette, no grain. media/README.md documents the mapping
 * from model units to pixels; FINDER below is the single source of those numbers. */
export const FINDER = {
  size: 2000,
  pxPerUnit: 1400,
  stage: [5 / 255, 7 / 255, 11 / 255],
  /* model point at the centre of the frame, per view */
  centre: { inner: [0, 0.33, 0.5], outer: [0, 0.33, 0.5], back: [0, 0.33, 0.5], top: [0, 0.33, 0.5] },
};
const finder = {
  w: FINDER.size, h: FINDER.size, ortho: FINDER.size / 2 / FINDER.pxPerUnit, dist: 4,
  floor: false, bokeh: false, sky: 0, haze: 0, vignette: 0, grain: 0, ring: 0, stage: FINDER.stage,
  sweepOn: false, through: 0, aperture: 0, samples: 16, base: 0.8, fade0: 0.62, fade1: 0.9,
};

export const STILLS = {
  /* ---- the scan itself ---- */
  'scan-three-quarter': { bokehAt: [-0.95, 0.5], ...STILL, ...still, sweepOn: true, sweep: 0.62, az: 42, el: 14, dist: 2.9, target: [0, 0.27, 0.47], shift: [0, 0.05], focus: 2.8, aperture: 0.012, through: 0 },
  'scan-three-quarter-portrait': { bokehAt: [-0.3, 0.72], ...TALL, ...still, sweepOn: true, sweep: 0.62, az: 34, el: 11, dist: 3.25, fov: 30, target: [0, 0.3, 0.46], shift: [0.02, 0.08], focus: 3.15, aperture: 0.012, through: 0 },
  'scan-inner-side': { bokehAt: [-0.75, 0.45], ...STILL, ...still, ...Z.arch, hiGain: 2.2, az: 90, el: 2.5, dist: 2.6, target: [0, 0.24, 0.5], shift: [0, 0.04], focus: 2.45 },
  'scan-heel-back': { bokehAt: [0.95, 0.35], ...STILL, ...still, ...Z.achilles, az: 172, el: 9, dist: 1.9, target: [0, 0.27, 0.1], shift: [0, 0.02], focus: 1.8 },
  'scan-top': { bokehAt: [-1.0, 0.4], ...STILL, ...still, ...Z.top, az: -24, el: 52, dist: 2.5, target: [0, 0.1, 0.55], focus: 2.4 },
  'scan-forefoot': { bokehAt: [1.05, 0.6], ...STILL, ...still, ...Z.toes, hiGain: 2.1, az: 16, el: 20, dist: 1.55, target: [0, 0.07, 0.8], focus: 1.42, aperture: 0.022 },
  'scan-ankle': { bokehAt: [1.0, 0.55], ...STILL, ...still, ...Z.ankle, az: -104, el: 9, dist: 1.7, target: [0, 0.28, 0.3], focus: 1.6 },
  'scan-sole': { bokehAt: [0.95, -0.5], ...STILL, ...still, az: 20, el: -62, dist: 2.05, target: [0, 0.05, 0.5], up: [0, 0, 1], roll: 62, floor: false, cutY: 0.5, fade0: 0.3, fade1: 0.5, base: 0.75, bokeh: false, aperture: 0.008 },
  'scan-big-toe-joint': { bokehAt: [-0.9, 0.65], ...STILL, ...still, ...Z.joint, az: 70, el: 14, dist: 1.25, target: [0.1, 0.07, 0.74], focus: 1.18, aperture: 0.02, ring: 0.6 },
  'scan-nails': { bokehAt: [1.05, 0.2], ...STILL, ...still, ...Z.nails, hiGain: 2.4, az: 34, el: 62, dist: 0.95, target: [0.045, 0.07, 0.9], focus: 0.93, aperture: 0.016, ring: 0.5 },

  /* ---- stage scenes, no foot ---- */
  'abstract-office-1': { bokehAt: [-0.6, 0.5], ...STILL, ...stage, beacons: [[0, 0, 1.2], [-1.3, -1.7, 0.6], [1.1, -2.4, 0.5]], az: 0, el: 7, dist: 2.3, target: [0, 0.3, 0], focus: 2.3, aperture: 0.05 },
  'abstract-office-2': { bokehAt: [1.05, -0.55], ...STILL, ...stage, beacons: [[-0.38, 0.02, 1], [0.42, 0.26, 0.9], [0.08, -0.5, 0.8]], beam: 0, az: 24, el: 40, dist: 2.5, target: [0, 0, 0], focus: 2.45, aperture: 0.03 },
  'abstract-office-3': { bokehAt: [-1.0, 0.62], ...STILL, ...stage, field: true, az: -32, el: 24, dist: 2.5, target: [0, 0, 0.1], focus: 2.4, aperture: 0.035 },

  /* ---- finder bases ---- */
  'finder-inner': { ...finder, az: 90, el: 0, target: FINDER.centre.inner },
  'finder-outer': { ...finder, az: -90, el: 0, target: FINDER.centre.outer },
  'finder-back': { ...finder, az: 180, el: 0, target: FINDER.centre.back },
  'finder-top': { ...finder, az: 0, el: 90, up: [0, 0, 1], target: FINDER.centre.top, cutY: 0.42, fade0: 5, fade1: 6, capRim: 0.5, capRings: 0.55 },

  /* ---- hero chapter 1 on a phone ---- */
  'hero-scan-portrait': { bokehAt: [0.2, 0.72], ...PHONE, ...still, sweepOn: true, sweep: 0.62, az: 34, el: 11, dist: 3.6, fov: 30, target: [0, 0.3, 0.46], shift: [0.02, 0.34], focus: 3.5, aperture: 0.012, through: 0 },
};

/* ---------- loops ---------- */

/* Hero chapter 1. t is the loop phase 0..1; every term is periodic, so the loop is seamless. */
const heroScan = (t) => {
  const ph = t * Math.PI * 2;
  return {
    // the subject and its ring keep to the right of 0.5 of the frame: the left 45% stays dark for text
    ...WIDE, fov: 24, dist: 3.25, target: [0, 0.27, 0.48], shift: [-0.84, 0.12], ringR: 0.53, aperture: 0.012, focus: 3.15, through: 0,
    bokehAt: [0.75 - 0.01 * 30 * Math.sin(ph), 0.55], // the lamps stay put in the room while the camera travels
    az: 70 + 30 * Math.sin(ph),
    el: 8 + 2.5 * Math.sin(ph * 2 + 0.6),
    sweep: 0.5 + 0.5 * Math.sin(ph * 2 + 0.2),
  };
};

export const LOOPS = {
  'hero-scan': { seconds: 12, fps: 30, samples: 10, posterAt: 0, frame: heroScan },
};

export const frameOf = (id, t = 0) => (LOOPS[id] ? LOOPS[id].frame(t) : STILLS[id]);
