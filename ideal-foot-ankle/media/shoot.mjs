#!/usr/bin/env node
/* Re-shoots the site's rendered pictures and hero loops.
 *
 *   node media/shoot.mjs                      everything: stills, finder bases, loops, posters
 *   node media/shoot.mjs --stills-only        stills and finder bases, no loops
 *   node media/shoot.mjs --loops-only         the hero loops and their posters
 *   node media/shoot.mjs --medium scan        one medium: scan | relief | abstract
 *   node media/shoot.mjs --shot scan-sole     one shot by id; repeat the flag or use a * wildcard
 *   node media/shoot.mjs --list               print the shot list and exit
 *   node media/shoot.mjs --draft              quick small previews into media/.cache/draft/, nothing shipped
 *   node media/shoot.mjs --draft --draft-size 1600   drafts at another long edge (default 800)
 *   node media/shoot.mjs --jobs 4             renderer pages working at once (default 3), each in its own browser
 *   node media/shoot.mjs --keep-frames        reuse loop frames already in media/.cache/frames/
 *
 * Stills go to src/assets/media/<id>.webp, loops to public/media/<id>.mp4 and .webm with a poster
 * in src/assets/media/<id>-poster.webp. See media/README.md for the shot list and the look.
 *
 * Needs: Node 22, playwright and sharp (both resolve from the site's node_modules), and ffmpeg with
 * libx264 and libvpx-vp9 on the PATH for the loops. Software WebGL is slow and correct.
 */
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { createReadStream, existsSync, mkdirSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, extname, join, normalize, relative, sep } from 'node:path';
import { SHOTS } from './shots.mjs';
import { bake } from './scan/bake.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const require = createRequire(import.meta.url);
const STILL_DIR = join(root, 'src', 'assets', 'media');
const LOOP_DIR = join(root, 'public', 'media');
const CACHE = join(here, '.cache');

/* ---------- arguments ---------- */
const argv = process.argv.slice(2);
const flag = (name) => argv.includes(`--${name}`);
const values = (name) => argv.flatMap((a, i) => (a === `--${name}` && argv[i + 1] ? argv[i + 1].split(',') : []));
const opt = {
  stillsOnly: flag('stills-only'),
  loopsOnly: flag('loops-only'),
  list: flag('list'),
  draft: flag('draft'),
  keepFrames: flag('keep-frames'),
  mediums: values('medium'),
  shots: values('shot'),
  jobs: Number(values('jobs')[0] ?? 3),
  draftSize: Number(values('draft-size')[0] ?? 800),
};
const known = ['stills-only', 'loops-only', 'list', 'draft', 'draft-size', 'keep-frames', 'medium', 'shot', 'jobs'];
for (const a of argv) if (a.startsWith('--') && !known.includes(a.slice(2))) { console.error(`unknown flag ${a}`); process.exit(2); }

const escape = (text) => text.replace(/[.+?^$()|[\]{}\\]/g, '\\$&');
const glob = (pattern) => new RegExp('^' + pattern.split('*').map(escape).join('.*') + '$');
const selected = SHOTS.filter((s) => {
  if (opt.stillsOnly && s.kind !== 'still') return false;
  if (opt.loopsOnly && s.kind !== 'loop') return false;
  if (opt.mediums.length && !opt.mediums.includes(s.medium)) return false;
  if (opt.shots.length && !opt.shots.some((p) => glob(p).test(s.id))) return false;
  return true;
});

if (opt.list) {
  for (const s of SHOTS) {
    const f = s.frame(0);
    console.log(`${s.id.padEnd(30)} ${s.kind.padEnd(5)} ${s.medium.padEnd(8)} ${s.renderer.padEnd(6)} ${String(f.w).padStart(4)}x${String(f.h).padEnd(4)} ${s.kind === 'loop' ? `${s.seconds}s @ ${s.fps}fps` : ''}`);
  }
  process.exit(0);
}
if (!selected.length) { console.error('no shot matches'); process.exit(2); }

/* ---------- a static server for the renderer pages ---------- */
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.bin': 'application/octet-stream' };
const server = createServer((req, res) => {
  const path = normalize(join(here, decodeURIComponent(new URL(req.url, 'http://x').pathname)));
  if (!path.startsWith(here + sep) || !existsSync(path) || !statSync(path).isFile()) { res.writeHead(404).end('not found'); return; }
  res.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
  createReadStream(path).pipe(res);
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const base = `http://127.0.0.1:${server.address().port}`;

/* ---------- renderer pages ---------- */
const { chromium } = require('playwright');
const sharp = require('sharp');
if (selected.some((s) => s.renderer === 'scan')) await bake();

/* One browser per renderer page: software WebGL runs in the browser's single GPU process, so pages
 * sharing a browser render one after another. Separate browsers render side by side. */
const browsers = [];
const PAGES = { scan: 'scan/render.html', relief: 'relief/render.html' };
async function openPage(renderer) {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  browsers.push(browser);
  const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
  page.on('console', (m) => { if (m.type() === 'error' && !/look\.json/.test(m.text())) console.error(`[${renderer}]`, m.text()); });
  page.on('pageerror', (e) => console.error(`[${renderer}] page error:`, e.message));
  await page.goto(`${base}/${PAGES[renderer]}`);
  await page.waitForFunction('window.ready === true', null, { timeout: 300000 });
  const err = await page.evaluate('window.renderError');
  if (err) throw new Error(`${renderer} renderer: ${err}`);
  return page;
}
const pool = { scan: [], relief: [] };
async function withPage(renderer, fn) {
  const page = pool[renderer].pop() ?? (await openPage(renderer));
  try { return await fn(page); } finally { pool[renderer].push(page); }
}
async function renderPng(renderer, frame) {
  return withPage(renderer, async (page) => {
    const url = await page.evaluate((f) => { window.render(f); return window.grab(); }, frame);
    return Buffer.from(url.split(',')[1], 'base64');
  });
}

/* Run tasks with at most `n` in flight. */
async function parallel(items, n, fn) {
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => {
    while (next < items.length) { const i = next++; await fn(items[i], i); }
  }));
}

const draftOf = (frame) => {
  const k = opt.draftSize / Math.max(frame.w, frame.h);
  return { ...frame, w: Math.round(frame.w * k), h: Math.round(frame.h * k), samples: Math.min(frame.samples ?? 8, 6) };
};
const kb = (file) => `${(statSync(file).size / 1024).toFixed(0)} KB`;
const rel = (file) => relative(root, file);

/* ---------- stills ---------- */
async function saveStill(png, file, encode) {
  mkdirSync(dirname(file), { recursive: true });
  const img = sharp(png).removeAlpha();
  if (encode === 'lossless') await img.webp({ lossless: true, effort: 6 }).toFile(file);
  else await img.webp({ quality: encode.quality, effort: 6, smartSubsample: true }).toFile(file);
}

async function shootStill(s) {
  const t0 = Date.now();
  if (opt.draft) {
    const file = join(CACHE, 'draft', `${s.id}.png`);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, await renderPng(s.renderer, draftOf(s.frame(0))));
    console.log(`${s.id}: draft ${rel(file)} ${((Date.now() - t0) / 1000).toFixed(1)}s`);
    return;
  }
  const file = join(STILL_DIR, s.file);
  await saveStill(await renderPng(s.renderer, s.frame(0)), file, s.encode);
  const f = s.frame(0);
  console.log(`${s.id}: ${rel(file)} ${f.w}x${f.h} ${kb(file)} ${((Date.now() - t0) / 1000).toFixed(1)}s`);
}

/* ---------- loops ---------- */
async function shootLoop(s) {
  const total = Math.round(s.seconds * s.fps);
  if (opt.draft) {
    for (const [i, t] of [0, 0.25, 0.5, 0.75].entries()) {
      const file = join(CACHE, 'draft', `${s.id}-${i}.png`);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, await renderPng(s.renderer, draftOf(s.frame(t))));
    }
    console.log(`${s.id}: draft frames in ${rel(join(CACHE, 'draft'))}`);
    return;
  }
  const dir = join(CACHE, 'frames', s.id);
  if (!opt.keepFrames) rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const name = (i) => join(dir, `f${String(i).padStart(4, '0')}.png`);
  const todo = [];
  for (let i = 0; i < total; i++) if (!(existsSync(name(i)) && statSync(name(i)).size > 1000)) todo.push(i);
  const t0 = Date.now();
  let done = 0;
  await parallel(todo, opt.jobs, async (i) => {
    writeFileSync(name(i), await renderPng(s.renderer, s.frame(i / total)));
    if (++done % 20 === 0) console.log(`${s.id}: frame ${done}/${todo.length}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  });
  // rotate the loop so that it starts on the poster frame
  const first = Math.round((s.posterAt ?? 0) * total) % total;
  const rot = join(CACHE, 'frames', `${s.id}-rot`);
  rmSync(rot, { recursive: true, force: true });
  mkdirSync(rot, { recursive: true });
  for (let i = 0; i < total; i++) symlinkSync(name((i + first) % total), join(rot, `f${String(i).padStart(4, '0')}.png`));
  mkdirSync(LOOP_DIR, { recursive: true });
  const input = ['-hide_banner', '-loglevel', 'error', '-y', '-framerate', String(s.fps), '-i', join(rot, 'f%04d.png')];
  const mp4 = join(LOOP_DIR, `${s.id}.mp4`);
  const webm = join(LOOP_DIR, `${s.id}.webm`);
  // H.264: raise the quantiser until the file fits the budget
  let crf = s.crf ?? 23;
  for (;;) {
    execFileSync('ffmpeg', [...input, '-c:v', 'libx264', '-preset', 'veryslow', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-crf', String(crf), '-x264-params', 'aq-mode=3', '-movflags', '+faststart', '-an', mp4], { stdio: 'inherit' });
    if (statSync(mp4).size <= (s.maxBytes ?? 2.5e6) || crf >= 34) break;
    crf += 1;
  }
  // VP9: must come out smaller than the MP4
  let crf9 = s.crfVp9 ?? crf + 12;
  for (;;) {
    execFileSync('ffmpeg', [...input, '-c:v', 'libvpx-vp9', '-crf', String(crf9), '-b:v', '0', '-row-mt', '1', '-deadline', 'good', '-cpu-used', '1', '-pix_fmt', 'yuv420p', '-an', webm], { stdio: 'inherit' });
    if (statSync(webm).size < statSync(mp4).size || crf9 >= 50) break;
    crf9 += 2;
  }
  const poster = join(STILL_DIR, `${s.id}-poster.webp`);
  await saveStill(name(first), poster, { quality: 86 });
  console.log(`${s.id}: ${total} frames, ${rel(mp4)} ${kb(mp4)} (crf ${crf}), ${rel(webm)} ${kb(webm)} (crf ${crf9}), ${rel(poster)} ${kb(poster)}`);
}

/* ---------- run ---------- */
const t0 = Date.now();
try {
  const stills = selected.filter((s) => s.kind === 'still');
  await parallel(stills, opt.jobs, shootStill);
  for (const s of selected.filter((x) => x.kind === 'loop')) await shootLoop(s);
  console.log(`done: ${selected.length} shot${selected.length === 1 ? '' : 's'} in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
} finally {
  await Promise.all(browsers.map((b) => b.close()));
  server.close();
}
