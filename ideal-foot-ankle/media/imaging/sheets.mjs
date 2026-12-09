/* Review pictures: contact sheets per modality and an overlay check that draws labels,
 * measurements and regions onto images to prove their coordinates line up. Text appears only on
 * these review pictures, never in the image masters. */
import { readFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { sharp } from './modalities/common.mjs';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * Contact sheet: tiles = [{ file, caption }], at most `width` px wide, `cols` columns.
 */
export async function contactSheet(out, tiles, { width = 2400, cols = 4, title = '', bg = '#0b0d12', tileH = null } = {}) {
  const gap = 10, capH = 34, headH = title ? 46 : 0;
  const tileW = Math.floor((width - gap * (cols + 1)) / cols);
  const metas = await Promise.all(tiles.map(async (t) => sharp(t.file).metadata()));
  const th = tileH ?? Math.round(Math.max(...metas.map((m) => (m.height / m.width) * tileW)));
  const rows = Math.ceil(tiles.length / cols);
  const H = headH + rows * (th + capH + gap) + gap;
  const comps = [];
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${H}">`;
  if (title) svg += `<text x="${gap}" y="32" font-family="sans-serif" font-size="24" fill="#e6e9ee">${esc(title)}</text>`;
  for (let i = 0; i < tiles.length; i++) {
    const r = Math.floor(i / cols), c = i % cols;
    const x = gap + c * (tileW + gap), y = headH + gap + r * (th + capH + gap);
    const m = metas[i];
    const s = Math.min(tileW / m.width, th / m.height);
    const w = Math.round(m.width * s), h = Math.round(m.height * s);
    const buf = await sharp(tiles[i].file).resize(w, h).toColourspace('srgb').png().toBuffer();
    comps.push({ input: buf, left: x + Math.round((tileW - w) / 2), top: y + Math.round((th - h) / 2) });
    svg += `<text x="${x + 4}" y="${y + th + 22}" font-family="sans-serif" font-size="16" fill="#c5cad3">${esc(tiles[i].caption)}</text>`;
  }
  svg += '</svg>';
  comps.push({ input: Buffer.from(svg), left: 0, top: 0 });
  mkdirSync(dirname(out), { recursive: true });
  await sharp({ create: { width, height: H, channels: 3, background: bg } }).composite(comps).jpeg({ quality: 86 }).toFile(out);
}

/**
 * Draw overlays on an image: { labels, measures, pain, treated } in the image's pixel space.
 * Returns a PNG buffer at the image's size (scaled by `scale`).
 */
export async function drawOverlays(file, ov, { scale = 1 } = {}) {
  const m = await sharp(file).metadata();
  const W = Math.round(m.width * scale), H = Math.round(m.height * scale);
  const k = scale;
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">`;
  const fs = Math.max(11, Math.round(Math.min(W, H) / 48));
  const poly = (pts) => pts.map(([x, y]) => `${(x * k).toFixed(1)},${(y * k).toFixed(1)}`).join(' ');
  for (const [key, col] of [['pain', '#ffb347'], ['treated', '#7cc4ff']]) {
    const r = ov[key];
    if (!r) continue;
    for (const p of r.polygons) svg += `<polygon points="${poly(p)}" fill="${col}" fill-opacity="0.18" stroke="${col}" stroke-width="2" stroke-dasharray="${key === 'treated' ? '6 4' : ''}"/>`;
  }
  // label placement: greedy, collision-free boxes; texts that cannot be placed are dropped
  const tw = (t) => t.length * fs * 0.56 + 4, th = fs + 4;
  const boxes = [];
  const hit = (b) => b.x < 2 || b.y < 2 || b.x + b.w > W - 2 || b.y + b.h > H - 2 ||
    boxes.some((o) => b.x < o.x + o.w && o.x < b.x + b.w && b.y < o.y + o.h && o.y < b.y + b.h);
  const place = (x, y, w) => {
    const offs = [[6, -th - 2], [6, 2], [-w - 6, -th - 2], [-w - 6, 2]];
    for (let s = 1; s <= 6; s++) offs.push([6, -th - 2 - s * th], [6, 2 + s * th], [-w - 6, -th - 2 - s * th], [-w - 6, 2 + s * th]);
    for (const [dx, dy] of offs) {
      const b = { x: x + dx, y: y + dy, w, h: th };
      if (!hit(b)) { boxes.push(b); return b; }
    }
    return null;
  };
  const txt = (b, t, col) => `<text x="${(b.x + 2).toFixed(1)}" y="${(b.y + th - 4).toFixed(1)}" font-family="sans-serif" font-size="${fs}" fill="${col}" stroke="#05070b" stroke-width="3" paint-order="stroke">${esc(t)}</text>`;
  // measurements: lines with a numbered tag; the values go in a legend box in the top-left corner
  const ms = ov.measures || [];
  if (ms.length) {
    const lines = ms.map((m, i) => `${i + 1}  ${m.label}: ${m.value}${m.unit === 'deg' ? '°' : ' ' + m.unit}`);
    const lw = Math.max(...lines.map(tw)) + 8, lh = th * lines.length + 8;
    boxes.push({ x: 4, y: 4, w: lw, h: lh });
    svg += `<rect x="4" y="4" width="${lw.toFixed(1)}" height="${lh}" rx="4" fill="#05070b" fill-opacity="0.72"/>`;
    lines.forEach((t, i) => { svg += txt({ x: 8, y: 8 + i * th }, t, '#b9deff'); });
  }
  ms.forEach((m, i) => {
    for (const l of m.lines) svg += `<line x1="${l[0] * k}" y1="${l[1] * k}" x2="${l[2] * k}" y2="${l[3] * k}" stroke="#3ba4ff" stroke-width="2"/>`;
  });
  ms.forEach((m, i) => {
    const l = m.lines[0];
    const b = place((l[0] + l[2]) / 2 * k, (l[1] + l[3]) / 2 * k, tw(String(i + 1)));
    if (b) svg += txt(b, String(i + 1), '#b9deff');
  });
  for (const lb of ov.labels || []) {
    const x = lb.x * k, y = lb.y * k;
    const b = place(x, y, tw(lb.text));
    if (!b) continue;
    svg += `<circle cx="${x}" cy="${y}" r="3.5" fill="#ffffff" stroke="#05070b" stroke-width="1.5"/>`;
    const ly = b.y + th / 2, lx = b.x < x ? b.x + b.w : b.x;
    if (Math.abs(ly - y) > th) svg += `<line x1="${x}" y1="${y}" x2="${lx.toFixed(1)}" y2="${ly.toFixed(1)}" stroke="#ffffff" stroke-opacity="0.7" stroke-width="1"/>`;
    svg += txt(b, lb.text, '#ffffff');
  }
  svg += '</svg>';
  return sharp(file).resize(W, H).toColourspace('srgb').composite([{ input: Buffer.from(svg), left: 0, top: 0 }]).png().toBuffer();
}

export async function overlayCheck(out, items, { width = 2400, cols = 3 } = {}) {
  const tiles = [];
  const tmp = [];
  for (const it of items) {
    const buf = await drawOverlays(it.file, it.overlays, { scale: it.scale || 1 });
    tmp.push({ buf, caption: it.caption });
  }
  const gap = 10, capH = 34;
  const tileW = Math.floor((width - gap * (cols + 1)) / cols);
  const metas = await Promise.all(tmp.map((t) => sharp(t.buf).metadata()));
  const rows = Math.ceil(tmp.length / cols);
  const rowH = [];
  for (let r = 0; r < rows; r++) {
    let mh = 0;
    for (let c = 0; c < cols; c++) { const i = r * cols + c; if (i < tmp.length) mh = Math.max(mh, Math.round(metas[i].height * Math.min(1, tileW / metas[i].width))); }
    rowH.push(mh);
  }
  const H = rowH.reduce((s, h) => s + h + capH + gap, gap);
  const comps = [];
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${H}">`;
  let y = gap;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      if (i >= tmp.length) continue;
      const s = Math.min(1, tileW / metas[i].width);
      const w = Math.round(metas[i].width * s), h = Math.round(metas[i].height * s);
      const x = gap + c * (tileW + gap);
      comps.push({ input: await sharp(tmp[i].buf).resize(w, h).png().toBuffer(), left: x + Math.round((tileW - w) / 2), top: y });
      svg += `<text x="${x + 4}" y="${y + rowH[r] + 22}" font-family="sans-serif" font-size="16" fill="#c5cad3">${esc(tmp[i].caption)}</text>`;
    }
    y += rowH[r] + capH + gap;
  }
  svg += '</svg>';
  comps.push({ input: Buffer.from(svg), left: 0, top: 0 });
  mkdirSync(dirname(out), { recursive: true });
  await sharp({ create: { width, height: H, channels: 3, background: '#0b0d12' } }).composite(comps).jpeg({ quality: 88 }).toFile(out);
}

export { existsSync, join, readFileSync };
