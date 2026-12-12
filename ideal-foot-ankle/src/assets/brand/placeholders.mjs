/**
 * Draws the neutral, text-only placeholders for the browser icon and the social image:
 *
 *   public/favicon.svg          the initials as outlines on the stage colour (needs no font)
 *   public/favicon.ico          16, 32 and 48 px renders of favicon.svg
 *   public/apple-touch-icon.png 180 px, full-bleed square (the device rounds the corners)
 *   public/og.png               1200 by 630: the practice name, what it does and its offices
 *
 * Run from the project root:   node src/assets/brand/placeholders.mjs
 *
 * Sources: the practice name and offices from src/data/practice.ts, the colours from
 * src/styles/tokens.css, the typeface from src/assets/fonts/albert-sans-latin-wght-normal.woff2.
 * The PNG files are rendered with the project's own Chromium (Playwright). The letter outlines in
 * favicon.svg come from fontTools, the same tool the font recipe uses: set PYTHON to an interpreter
 * that has `fonttools` and `brotli` installed (`pip install fonttools brotli`) if `python3` has not.
 *
 * Once the practice's logo arrives, replace the four files with ones made from it; this script is then
 * no longer needed.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const at = (path) => resolve(root, path);

const { practice, offices } = await import(at('src/data/practice.ts'));

/* ---- colours from tokens.css (the raw palette) ---- */
const tokens = readFileSync(at('src/styles/tokens.css'), 'utf8');
const colour = (name) => {
  const match = tokens.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{3,8})\\s*;`));
  if (!match) throw new Error(`tokens.css has no --${name} hex value`);
  return match[1];
};
const stage = colour('c-stage');
const white = colour('c-white');
const soft = colour('c-stage-soft');
const mute = colour('c-stage-mute');

/* ---- the initials: one capital per word of the short name, skipping symbols ("IFA") ---- */
const initials = practice.shortName
  .split(/\s+/)
  .filter((word) => /^[A-Za-z]/.test(word))
  .map((word) => word[0].toUpperCase())
  .join('');

const fontFile = at('src/assets/fonts/albert-sans-latin-wght-normal.woff2');

/* ---- letter outlines at weight 700, via fontTools ---- */
const outline = JSON.parse(
  execFileSync(
    process.env.PYTHON || 'python3',
    [
      '-c',
      `
import json, sys
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
font = instantiateVariableFont(TTFont(sys.argv[1]), {"wght": 700})
cmap = font.getBestCmap()
glyphs = font.getGlyphSet()
upm = font["head"].unitsPerEm
cap = getattr(font["OS/2"], "sCapHeight", 0) or int(upm * 0.7)
pen = SVGPathPen(glyphs, ntos=lambda n: ("%.1f" % n).rstrip("0").rstrip("."))
x = 0
for ch in sys.argv[2]:
    name = cmap[ord(ch)]
    # y grows downwards in SVG: flip, with the baseline at y = cap height
    glyphs[name].draw(TransformPen(pen, (1, 0, 0, -1, x, cap)))
    x += glyphs[name].width
print(json.dumps({"d": pen.getCommands(), "width": x, "cap": cap, "upm": upm}))
`,
      fontFile,
      initials,
    ],
    { encoding: 'utf8' },
  ),
);

/* ---- favicon.svg: a 64-unit rounded square, the initials centred on their cap height ---- */
const box = 64;
const inner = 46; // widest the letters may run
const scale = Math.min(inner / outline.width, 26 / outline.cap);
const tx = (box - outline.width * scale) / 2;
const ty = (box - outline.cap * scale) / 2;
const round = (n) => Math.round(n * 1000) / 1000;
const markSvg = (radius) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${box} ${box}">` +
  `<rect width="${box}" height="${box}" rx="${radius}" fill="${stage}"/>` +
  `<path transform="translate(${round(tx)} ${round(ty)}) scale(${round(scale)})" fill="${white}" d="${outline.d}"/>` +
  `</svg>\n`;

const faviconSvg = markSvg(14);
writeFileSync(at('public/favicon.svg'), faviconSvg);

/* ---- renders ---- */
const browser = await chromium.launch(process.env.PLAYWRIGHT_CHROMIUM ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM } : {});
const page = await browser.newPage({ deviceScaleFactor: 1 });

async function renderSvg(svg, size) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<html><body style="margin:0;background:transparent">${svg.replace('<svg ', `<svg width="${size}" height="${size}" `)}</body></html>`);
  return page.locator('svg').screenshot({ omitBackground: true });
}

const icoSizes = [16, 32, 48];
const icoPngs = [];
for (const size of icoSizes) icoPngs.push(await renderSvg(faviconSvg, size));
writeFileSync(at('public/favicon.ico'), packIco(icoSizes.map((size, i) => ({ size, png: icoPngs[i] }))));

// The touch icon is full bleed: the device rounds the corners itself.
writeFileSync(at('public/apple-touch-icon.png'), await renderSvg(markSvg(0), 180));

/* ---- og.png ---- */
const fontData = readFileSync(fontFile).toString('base64');
const officeLine = (() => {
  const names = offices.map((o) => o.name);
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0];
})();
const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
await page.setViewportSize({ width: 1200, height: 630 });
await page.setContent(`<!doctype html>
<html><head><style>
  @font-face { font-family: 'Albert Sans'; font-weight: 100 900; src: url(data:font/woff2;base64,${fontData}) format('woff2'); }
  html, body { margin: 0; }
  body { width: 1200px; height: 630px; box-sizing: border-box; padding: 88px 96px; background: ${stage};
         font-family: 'Albert Sans'; display: flex; flex-direction: column; justify-content: space-between; }
  h1 { margin: 0; color: ${white}; font-size: 92px; font-weight: 700; line-height: 1.04; letter-spacing: -0.022em; max-width: 9.5em; }
  p { margin: 0; }
  .what { margin-top: 28px; color: ${soft}; font-size: 38px; font-weight: 400; line-height: 1.3; }
  .where { color: ${mute}; font-size: 30px; font-weight: 500; line-height: 1.3; }
</style></head><body>
  <div><h1>${escape(practice.name)}</h1><p class="what">${escape(practice.descriptor)}</p></div>
  <p class="where">${escape(officeLine)}</p>
</body></html>`);
await page.evaluate(() => document.fonts.ready);
writeFileSync(at('public/og.png'), await page.screenshot({ type: 'png' }));

await browser.close();
console.log(`Wrote favicon.svg (${initials}), favicon.ico (${icoSizes.join(', ')} px), apple-touch-icon.png and og.png.`);

/** An ICO file whose images are PNGs (supported by every current browser and by Windows since Vista). */
function packIco(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  const entries = [];
  let offset = 6 + 16 * images.length;
  for (const { size, png } of images) {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size >= 256 ? 0 : size, 0);
    entry.writeUInt8(size >= 256 ? 0 : size, 1);
    entry.writeUInt8(0, 2);
    entry.writeUInt8(0, 3);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(png.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += png.length;
    entries.push(entry);
  }
  return Buffer.concat([header, ...entries, ...images.map((i) => i.png)]);
}
