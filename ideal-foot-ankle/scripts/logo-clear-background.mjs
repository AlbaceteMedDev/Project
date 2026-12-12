#!/usr/bin/env node
/**
 * Makes the site's logo file from the one the practice supplied, by removing the flat background the
 * supplied file is drawn on, so the logo sits straight on the page with no block around it.
 *
 *   node scripts/logo-clear-background.mjs [source] [output]
 *   defaults: src/assets/brand/supplied/logo-supplied.png  ->  src/assets/brand/logo-any.png
 *
 * Only the background goes. The background colour is read from the source's corner pixel and must
 * fill the whole border. A pixel well inside a stroke keeps its exact colour and is fully opaque.
 * An anti-aliased edge pixel, a blend of the stroke and the background, gets the share of the stroke
 * as its opacity and has the background taken back out of its colour, so no dark fringe is left on a
 * light page. The empty margin is trimmed to 2px. The script then lays the result back on the
 * background colour and stops with an error if any pixel differs from the source by more than
 * 6 levels, or if any opaque pixel changed colour at all.
 *
 * Colour: the work is done on the values stored in the file, never converted, and the source's own
 * colour chunks (iCCP, cICP, sRGB, gAMA, cHRM) are copied onto the output, so a browser shows the same
 * colours for both. The supplied file is Display P3.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { crc32 } from 'node:zlib';
import sharp from 'sharp';

const [source = 'src/assets/brand/supplied/logo-supplied.png', output = 'src/assets/brand/logo-any.png'] = process.argv.slice(2);

// keepIccProfile: read the stored values as they are, without converting them to sRGB.
const { data, info } = await sharp(source).keepIccProfile().removeAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = info;
const at = (x, y) => (y * W + x) * 3;
const bg = [data[0], data[1], data[2]];

for (let x = 0; x < W; x += 1) {
  for (const y of [0, H - 1]) {
    if (bg.some((v, i) => data[at(x, y) + i] !== v)) throw new Error(`The border is not one flat colour (pixel ${x},${y}).`);
  }
}

const dist = new Float64Array(W * H);
for (let p = 0; p < W * H; p += 1) {
  dist[p] = Math.hypot(data[p * 3] - bg[0], data[p * 3 + 1] - bg[1], data[p * 3 + 2] - bg[2]);
}

// A pixel at least 55% as far from the background as the farthest pixel within 3px (and at least 60
// levels away) is solid stroke. Nearer pixels are edges, opaque in proportion to their distance.
const R = 3;
const rgba = Buffer.alloc(W * H * 4);
for (let y = 0; y < H; y += 1) {
  for (let x = 0; x < W; x += 1) {
    const p = y * W + x;
    const d = dist[p];
    if (d < 6) continue;
    let local = 0;
    for (let j = Math.max(0, y - R); j <= Math.min(H - 1, y + R); j += 1) {
      for (let i = Math.max(0, x - R); i <= Math.min(W - 1, x + R); i += 1) local = Math.max(local, dist[j * W + i]);
    }
    const a = Math.min(1, d / Math.max(60, 0.55 * local));
    for (let c = 0; c < 3; c += 1) {
      const v = data[p * 3 + c];
      rgba[p * 4 + c] = a >= 1 ? v : Math.max(0, Math.min(255, Math.round(bg[c] + (v - bg[c]) / a)));
    }
    rgba[p * 4 + 3] = Math.round(a * 255);
  }
}

// Check against the source: laid back on the background, every pixel within 6 levels; opaque pixels exact.
let worst = 0;
for (let p = 0; p < W * H; p += 1) {
  const a = rgba[p * 4 + 3] / 255;
  for (let c = 0; c < 3; c += 1) {
    const back = Math.round(rgba[p * 4 + c] * a + bg[c] * (1 - a));
    worst = Math.max(worst, Math.abs(back - data[p * 3 + c]));
    if (rgba[p * 4 + 3] === 255 && rgba[p * 4 + c] !== data[p * 3 + c]) throw new Error(`Opaque pixel ${p % W},${Math.floor(p / W)} changed colour.`);
  }
}
if (worst > 6) throw new Error(`Laid back on the background, a pixel differs from the source by ${worst} levels.`);

// Trim the empty margin to 2px.
let [left, top, right, bottom] = [W, H, -1, -1];
for (let y = 0; y < H; y += 1) {
  for (let x = 0; x < W; x += 1) {
    if (rgba[(y * W + x) * 4 + 3] > 0) {
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  }
}
const pad = 2;
left = Math.max(0, left - pad);
top = Math.max(0, top - pad);
right = Math.min(W - 1, right + pad);
bottom = Math.min(H - 1, bottom + pad);

const png = await sharp(rgba, { raw: { width: W, height: H, channels: 4 } })
  .extract({ left, top, width: right - left + 1, height: bottom - top + 1 })
  .png({ compressionLevel: 9 })
  .toBuffer();

// Copy the source's colour chunks onto the output, right after its IHDR chunk.
const chunks = (buf) => {
  const list = [];
  for (let i = 8; i < buf.length; ) {
    const length = buf.readUInt32BE(i);
    list.push({ type: buf.toString('latin1', i + 4, i + 8), bytes: buf.subarray(i, i + 12 + length) });
    i += 12 + length;
  }
  return list;
};
const colour = chunks(readFileSync(source)).filter((c) => ['iCCP', 'cICP', 'sRGB', 'gAMA', 'cHRM'].includes(c.type));
const own = chunks(png).filter((c) => !['iCCP', 'cICP', 'sRGB', 'gAMA', 'cHRM'].includes(c.type));
for (const c of colour) {
  const body = c.bytes.subarray(4, c.bytes.length - 4);
  if (c.bytes.readUInt32BE(c.bytes.length - 4) !== crc32(body)) throw new Error(`The source's ${c.type} chunk is damaged.`);
}
writeFileSync(output, Buffer.concat([png.subarray(0, 8), own[0].bytes, ...colour.map((c) => c.bytes), ...own.slice(1).map((c) => c.bytes)]));

const hex = `#${bg.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
console.log(`${source} (${W} x ${H}, background ${hex}) -> ${output} (${right - left + 1} x ${bottom - top + 1}); colour chunks kept: ${colour.map((c) => c.type).join(', ') || 'none'}; worst difference laid back on ${hex}: ${worst} levels`);
