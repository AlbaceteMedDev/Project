/* Pressure relief: camera, lens and layer gains for every still and loop.
 *
 * Foot space (relief/foot.js): a RIGHT sole seen from above. y runs from the back of the heel (0)
 * to the tip of the big toe (1); x is across the foot, big toe and arch at negative x. z is the
 * height of the relief above the plate.
 *
 * Camera: az / el in degrees orbit `target` at `dist`. az 0 stands behind the heel looking toward
 * the toes, az 90 stands on the inner (big-toe) side, az 180 in front of the toes, az -90 on the
 * outer side. el 90 looks straight down. `shift` is a lens shift in frame halves.
 * `ortho` switches to a parallel projection: the value is half the frame height in foot units.
 *
 * Loops are functions of the phase t (0..1) and must be periodic in t, so every moving value is
 * built from sin/cos of whole multiples of 2*pi*t.
 */
const TAU = Math.PI * 2;
const sin = (x) => Math.sin(TAU * x);
const cos = (x) => Math.cos(TAU * x);

const STILL = { w: 2400, h: 1600 }; // 3:2
const TALL = { w: 1920, h: 2400 }; // 4:5
const WIDE = { w: 1600, h: 900 }; // hero posters and loops
const PHONE = { w: 1200, h: 1800 }; // hero stills for phones, 2:3

/* Layer gains. The out-of-focus room lights and the stage colour come from media/look.json, shared
 * with the scan; `lights` and `dust` (the relief's own lamps and floating specks) stay off so the two
 * media share one room. */
const GAIN = { contour: 0.31, stipple: 0.34, edge: 1, sole: 1.6, floor: 0.4, dust: 0, lights: 0, bar: 1, slices: 0, major: 2.2, rim: 1.2, floorRadius: 0.30 };

const BASE = {
  target: [0, 0.5, 0.04], az: 0, el: 40, dist: 1.7, fov: 30, shift: [0, 0],
  focusAt: [0, 0.5, 0.05], aperture: 0.014, height: 0.082,
  weights: [1, 1, 1, 1], scan: [-9, 1, 0.1, 0], ghost: 0.10, mirror: 0.22,
  gain: GAIN, bloom: 0.5,
  bokehAt: [-0.6, 0.45],
};
const make = (size, o) => ({ ...BASE, ...size, ...o, gain: { ...GAIN, ...(o.gain ?? {}) } });

/* weight rolling gently from heel to forefoot and back, as in quiet standing */
const sway = (t, amt = 1) => [1 + 0.10 * amt * cos(t), 1 + 0.25 * amt * cos(t + 0.25), 1 - 0.10 * amt * cos(t), 1 - 0.12 * amt * cos(t - 0.08)];

const NO_SCAN = [-9, 1, 0.1, 0];

/* ---------- finder base ----------
 * Parallel projection, 2000 x 2000 px, 1400 px per foot length, toes up, the plain stage colour
 * behind: no lattice glow, no dust, no room lights, no bar, no vignette, no grain. */
export const FINDER = {
  size: 2000,
  pxPerUnit: 1400,
  stage: [5 / 255, 7 / 255, 11 / 255],
  centre: { sole: [0, 0.5] },
};

export const STILLS = {
  /* The whole footprint, toes nearest, the bar passing under the arch. */
  'relief-three-quarter': make(STILL, { bokehAt: [-1.0, 0.55],
    target: [0.0, 0.5, 0.03], az: 151, el: 36, dist: 1.55, fov: 31, shift: [0, 0.04],
    focusAt: [-0.04, 0.8, 0.08], aperture: 0.020, scan: [0.42, 1, 0.10, 1],
  }),
  'relief-three-quarter-portrait': make(TALL, { bokehAt: [-0.5, 0.75],
    target: [0.0, 0.52, 0.03], az: 163, el: 44, dist: 1.8, fov: 31, shift: [0.04, 0.1],
    focusAt: [-0.04, 0.62, 0.08], aperture: 0.018, scan: [0.34, 1, 0.10, 1],
  }),
  /* The heel dome, low and close, with the bar on it. */
  'relief-heel-peak': make(STILL, { bokehAt: [-1.1, 0.7],
    target: [0.0, 0.17, 0.035], az: -42, el: 22, dist: 0.50, fov: 32, shift: [0.0, 0.10],
    focusAt: [0.02, 0.13, 0.09], aperture: 0.018, scan: [0.150, 1, 0.05, 1.2],
    spot: [0.006, 0.142, 0.045, 0.8],
  }),
  /* The ball of the foot and the toes, from the front. */
  'relief-forefoot-peaks': make(STILL, { bokehAt: [1.1, 0.75],
    target: [-0.01, 0.74, 0.03], az: 172, el: 20, dist: 0.62, fov: 34, shift: [0.0, 0.14],
    focusAt: [-0.03, 0.75, 0.08], aperture: 0.018, scan: [0.70, -1, 0.05, 0.8],
  }),
  /* Across the arch from the inner side: the valley between the heel dome and the forefoot ridge. */
  'relief-arch-valley': make(STILL, { bokehAt: [-1.0, -0.65],
    target: [-0.02, 0.43, 0.02], az: 58, el: 33, dist: 0.9, fov: 32, shift: [0, 0.04],
    focusAt: [0.0, 0.42, 0.03], aperture: 0.022, scan: NO_SCAN, spot: [0.06, 0.43, 0.10, 1.1], gain: { bar: 0, sole: 2.6 },
  }),
  /* Plan view, lines only: the read-out of a pressure scan. Toes to the right. */
  'relief-plan': make(STILL, {
    target: [0.0, 0.50, 0.0], az: -90, el: 90, dist: 1.75, fov: 30,
    focusAt: [0, 0.5, 0.03], aperture: 0.0, scan: [0.60, 1, 0.12, 0.9], bokeh: false,
    gain: { stipple: 0.0, contour: 0.42, dust: 0, lights: 0, floorRadius: 0.5 }, bloom: 0.4,
  }),
  /* Low raking view from the outer side: the peaks in profile, heel at the left. */
  'relief-raking-side': make(STILL, { bokehAt: [-0.6, 0.75],
    target: [0.0, 0.5, 0.035], az: -90, el: 8, dist: 1.25, fov: 30, shift: [0, 0.1],
    focusAt: [0.1, 0.5, 0.06], aperture: 0.030, scan: NO_SCAN, gain: { bar: 0 },
  }),
  /* Two footprints mid-stride, the near one landing on its heel, the far one leaving on its toes. */
  'relief-stride': make(STILL, { bokehAt: [-1.05, -0.6],
    target: [0.05, 0.75, 0.03], az: 30, el: 30, dist: 2.1, fov: 32, shift: [0, 0.02], exposure: 1.6,
    focusAt: [0.19, 0.25, 0.05], aperture: 0.030, falloff: 1.7, zref: 1.9,
    feet: [
      { x: 0.19, y: 0.0, rot: -6, weights: [1.25, 0.9, 0.7, 0.6] },
      { x: -0.19, y: 1.28, rot: 6, mirror: true, weights: [0.6, 0.8, 1.2, 1.25] },
    ],
    scan: NO_SCAN, gain: { floorRadius: 0.8, floor: 0.8, bar: 0 }, glowAt: [0, 0.5, 0],
  }),

  /* Stage scene, no foot: the sensor lattice running to the horizon, the bar of light crossing it. */
  'abstract-band': make({ bokehAt: [0.9, 0.5], w: 2400, h: 900 }, {
    bare: true, target: [0.0, 0.6, 0.0], az: 28, el: 11, dist: 1.2, fov: 30, shift: [0.4, 0.3],
    focusAt: [0.0, 0.55, 0.0], aperture: 0.04, scan: [0.55, 1, 0.1, 1],
    gain: { floor: 5, floorRadius: 2.5, bar: 4 }, zref: 1.2, glowAt: [0.3, 0.9, 0],
  }),

  /* Closing stage: one footprint from low in front, wide, the subject at the right. */
  closing: make({ bokehAt: [0.6, 0.6], w: 2000, h: 900 }, {
    target: [0.0, 0.50, 0.03], az: 196, el: 17, dist: 1.45, fov: 30, shift: [0.46, -0.02],
    focusAt: [0.0, 0.88, 0.05], aperture: 0.026,
    feet: [{ x: 0, y: 0, rot: -4 }],
    scan: [0.80, -1, 0.10, 1], gain: { floorRadius: 0.7 },
  }),

  /* Finder base: the sole in plan, evenly lit, toes up. The page lays the zones over it. */
  'finder-sole': make({ w: FINDER.size, h: FINDER.size }, {
    target: [FINDER.centre.sole[0], FINDER.centre.sole[1], 0.0], az: 0, el: 90, dist: 5, ortho: FINDER.size / 2 / FINDER.pxPerUnit,
    focusAt: [0, 0.5, 0], aperture: 0.0, scan: NO_SCAN,
    gain: { dust: 0, lights: 0, bar: 0, floor: 0, sole: 2.2, contour: 0.40 },
    bloom: 0.45, vignette: 0, grain: 0, stage: FINDER.stage, pool: 0, haze: 0, floorMirror: 0, mirror: 0,
  }),

  /* Hero stills for phones. */
  'hero-relief-portrait': make(PHONE, { bokehAt: [0.4, 0.7],
    target: [0.0, 0.52, 0.03], az: 163, el: 44, dist: 2.05, fov: 31, shift: [0.04, 0.40],
    focusAt: [-0.04, 0.62, 0.08], aperture: 0.018, scan: [0.34, 1, 0.10, 1],
  }),
  'hero-forefoot-portrait': make(PHONE, { bokehAt: [-0.4, -0.7],
    target: [-0.075, 0.82, 0.035], az: 135, el: 38, dist: 0.95, fov: 31, shift: [0.0, 0.36],
    focusAt: [-0.118, 0.744, 0.07], aperture: 0.014,
    spot: [-0.118, 0.744, 0.055, 1.4], scan: [0.744, 1, 0.04, 0.8],
  }),
};

/* ---------- loops ---------- */

/* Hero chapter 2: the whole terrain, toes nearest, the bar passing under it and back. */
const heroRelief = (t) => {
  const scanY = 0.5 - 0.58 * cos(t);
  const dir = sin(t) >= 0 ? 1 : -1;
  return make(WIDE, {
    target: [0.0, 0.57, 0.03],
    az: 151 + 8 * sin(t), el: 36 + 3 * sin(t + 0.25), dist: 1.50 - 0.04 * cos(t), fov: 31,
    shift: [0.46, 0.09],
    focusAt: [-0.04, 0.5 + 0.30 * cos(t), 0.08],
    aperture: 0.020,
    weights: sway(t),
    bokehAt: [1.15 - 0.03 * 8 * sin(t), 0.62],
    scan: [scanY, dir, 0.03 + 0.16 * Math.abs(sin(t)), 1],
    // the bar stays near the foot: at full length it reaches into the dark left side of the frame,
    // where the hero's text sits
    scanFall: 0.07,
    t,
  });
};

/* Hero chapter 3: the big-toe joint, where a bunion forms. Light breathes on the first metatarsal head. */
const heroForefoot = (t) => make(WIDE, {
  target: [-0.085, 0.80, 0.035],
  az: 118 + 7 * sin(t), el: 29 + 2 * sin(t + 0.25), dist: 0.74, fov: 31, shift: [0.6, 0.02],
  focusAt: [-0.118, 0.744, 0.07], aperture: 0.016,
  bokehAt: [1.2 - 0.03 * 7 * sin(t), 0.66],
  weights: sway(t, 0.6), spot: [-0.118, 0.744, 0.055, 1.1 + 0.5 * cos(2 * t)],
  scan: [0.744 + 0.13 * sin(t), cos(t) >= 0 ? 1 : -1, 0.02 + 0.05 * Math.abs(cos(t)), 0.8],
  t,
});

export const LOOPS = {
  'hero-relief': { seconds: 12, fps: 30, posterAt: 0.8, frame: heroRelief },
  'hero-forefoot': { seconds: 10, fps: 30, posterAt: 0.1, frame: heroForefoot },
};

export const frameOf = (id, t = 0) => (LOOPS[id] ? LOOPS[id].frame(t) : STILLS[id]);
