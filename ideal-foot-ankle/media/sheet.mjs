#!/usr/bin/env node
/* Contact sheets, for looking at many pictures at once.
 *
 *   node media/sheet.mjs <out.png> [--cols 4] [--cell 480x320] <picture>...
 *   node media/sheet.mjs <out.png> --loop public/media/hero-scan.mp4      four frames of a loop
 *
 * Each picture is fitted inside its cell on the stage colour and labelled with its file name and
 * pixel size. Nothing here is shipped; sheets belong outside the repository.
 */
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
const sharp = createRequire(import.meta.url)('sharp');

const args = process.argv.slice(2);
const out = args.shift();
let cols = 4;
let cell = [480, 320];
let files = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--cols') cols = Number(args[++i]);
  else if (args[i] === '--cell') cell = args[++i].split('x').map(Number);
  else if (args[i] === '--loop') {
    const dir = mkdtempSync(join(tmpdir(), 'sheet-'));
    const src = args[++i];
    const seconds = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src]).toString());
    [0, 0.25, 0.5, 0.75].forEach((t, k) => {
      execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(seconds * t), '-i', src, '-frames:v', '1', join(dir, `${basename(src)}-${k}.png`)]);
    });
    files.push(...readdirSync(dir).sort().map((f) => join(dir, f)));
  } else files.push(args[i]);
}
if (!out || !files.length) { console.error('usage: node media/sheet.mjs <out.png> [--cols n] [--cell WxH] <picture>...'); process.exit(2); }

const [cw, ch] = cell;
const label = 22;
const rows = Math.ceil(files.length / cols);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const layers = [];
for (const [i, file] of files.entries()) {
  const meta = await sharp(file).metadata();
  const img = await sharp(file).resize(cw, ch, { fit: 'contain', background: '#05070b' }).png().toBuffer();
  const x = (i % cols) * cw;
  const y = Math.floor(i / cols) * (ch + label);
  layers.push({ input: img, left: x, top: y });
  const text = `<svg xmlns="http://www.w3.org/2000/svg" width="${cw}" height="${label}"><rect width="100%" height="100%" fill="#1b2130"/><text x="6" y="16" font-family="sans-serif" font-size="13" fill="#d7dde8">${esc(basename(file))}  ${meta.width}x${meta.height}</text></svg>`;
  layers.push({ input: Buffer.from(text), left: x, top: y + ch });
}
mkdirSync(dirname(out), { recursive: true });
await sharp({ create: { width: cols * cw, height: rows * (ch + label), channels: 3, background: '#000000' } }).composite(layers).png().toFile(out);
console.log(out, `${cols * cw}x${rows * (ch + label)}`);
