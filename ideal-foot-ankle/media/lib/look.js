/* The shared look, resolved from media/look.json into the numbers the shaders use.
 * Plain ES module: the renderer pages and Node both import it. */

export const hexToSrgb = (hex) => {
  const n = parseInt(hex.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => v / 255);
};
/** sRGB hex to linear light (display gamma 2.2, the curve both renderers finish with). */
export const hexToLinear = (hex) => hexToSrgb(hex).map((v) => Math.pow(v, 2.2));

/** Linear light that the tone curve maps onto an sRGB colour: black lands exactly on the stage. */
export const underTone = (srgb, exposure) => srgb.map((v) => -Math.log(1 - Math.pow(v, 2.2)) / exposure);

function mulberry32(a) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Room lights seen out of focus: a few large, faint discs in the accent. Offsets and radius are
 * view angles in degrees from the centre of the cluster; `gain` is linear light; `core` marks the
 * paler discs. The same list feeds both renderers, so both rooms have the same lamps. */
export function bokehDiscs(look, seed = 7) {
  const rnd = mulberry32(seed);
  const b = look.bokeh;
  const out = [];
  for (let i = 0; i < b.count; i++) {
    const a = (i / b.count) * Math.PI * 2 + rnd() * 0.9;
    const r = Math.sqrt(0.2 + 0.8 * rnd());
    out.push({
      dx: Math.cos(a) * r * b.spread,
      dy: Math.sin(a) * r * b.spread * 0.45,
      radius: b.size * (0.65 + 0.7 * rnd()),
      gain: b.intensity * (0.55 + 0.8 * rnd()),
      core: rnd() < b.coreShare,
    });
  }
  return out;
}

/** Everything a renderer needs, as numbers. */
export function resolveLook(json) {
  return {
    ...json,
    stageSrgb: hexToSrgb(json.stage),
    deep: hexToLinear(json.accent.deep),
    glow: hexToLinear(json.accent.glow),
    core: hexToLinear(json.accent.core),
  };
}
