// Colour maths for the design tokens, and a command-line contrast check.
//
//   node src/styles/contrast.mjs        prints every checked pair in both schemes; exits 1 on a failure
//
// Pages import `parseTokens`, `contrast` and `PAIRS` and pass the stylesheet text in
// (`import css from './tokens.css?raw'`), so measured figures are printed at build time.
// tokens.css is the only source: role tokens are written as `--name: light-dark(oklch(L C H), oklch(L C H));`

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const TOKENS_FILE = fileURLToPath(new URL('./tokens.css', import.meta.url));

/**
 * oklch (L 0..1, C, H degrees) to gamma-encoded sRGB, each channel clamped to 0..1.
 * @param {number} L
 * @param {number} C
 * @param {number} H
 * @returns {{ rgb: number[], inGamut: boolean }}
 */
export function oklchToSrgb(L, C, H) {
  const h = (H * Math.PI) / 180;
  const a = C * Math.cos(h);
  const b = C * Math.sin(h);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const lin = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  const inGamut = lin.every((v) => v >= -0.0005 && v <= 1.0005);
  const rgb = lin.map((v) => {
    const c = Math.min(1, Math.max(0, v));
    return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
  });
  return { rgb, inGamut };
}

/** @param {number[]} rgb */
export function luminance(rgb) {
  const [r = 0, g = 0, b = 0] = rgb.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * WCAG contrast ratio of two sRGB colours.
 * @param {number[]} a
 * @param {number[]} b
 */
export function contrast(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** @param {number[]} rgb */
export function toHex(rgb) {
  return '#' + rgb.map((c) => Math.round(c * 255).toString(16).padStart(2, '0')).join('');
}

/**
 * @typedef {{ rgb: number[], css: string, inGamut: boolean }} Token
 * @typedef {{ light: Record<string, Token>, dark: Record<string, Token>, problems: string[] }} Tokens
 * @typedef {{ scheme: 'light' | 'dark', fg: string, bg: string, min: number, use: string, ratio: number, pass: boolean, missing?: boolean }} Row
 */

const OKLCH = /oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\)/;

/**
 * Parses the text of tokens.css. Returns { light, dark, problems } where light and dark map a token
 * name (without the leading dashes) to { rgb, css, inGamut }.
 * @param {string} css
 * @returns {Tokens}
 */
export function parseTokens(css) {
  /** @type {Record<string, Token>} */
  const light = {};
  /** @type {Record<string, Token>} */
  const dark = {};
  /** @type {string[]} */
  const problems = [];
  const pair = /--([\w-]+):\s*light-dark\(\s*(oklch\([^)]*\))\s*,\s*(oklch\([^)]*\))\s*\)\s*;/g;
  for (const m of css.matchAll(pair)) {
    const [, name = '', l = '', d = ''] = m;
    for (const [target, value] of /** @type {[Record<string, Token>, string][]} */ ([[light, l], [dark, d]])) {
      const parts = value.match(OKLCH);
      if (!parts) continue; // values with alpha are not text or boundary colours
      const { rgb, inGamut } = oklchToSrgb(Number(parts[1]), Number(parts[2]), Number(parts[3]));
      target[name] = { rgb, css: value, inGamut };
      if (!inGamut) problems.push(`--${name}: ${value} is outside sRGB`);
    }
  }
  // The fallback block (browsers without light-dark()) must repeat the light values exactly.
  const fallback = /--([\w-]+):\s*(oklch\(\s*[\d.]+\s+[\d.]+\s+[\d.]+\s*\))\s*;/g;
  for (const m of css.matchAll(fallback)) {
    const [, name = '', value = ''] = m;
    const known = light[name];
    if (known && known.css.replace(/\s+/g, ' ') !== value.replace(/\s+/g, ' ')) {
      problems.push(`--${name}: fallback ${value} differs from the light value ${known.css}`);
    }
  }
  return { light, dark, problems };
}

/**
 * Reads and parses tokens.css from disk (command-line use).
 * @param {string} [file]
 * @returns {Tokens}
 */
export function readTokens(file = TOKENS_FILE) {
  return parseTokens(readFileSync(file, 'utf8'));
}

// [foreground, background, minimum ratio, what the pair is used for]
const SURFACES = ['paper', 'paper-deep', 'card'];
/** @type {[string, string, number, string][]} */
export const PAIRS = [
  ...SURFACES.flatMap((bg) => /** @type {[string, string, number, string][]} */ ([
    ['ink', bg, 4.5, 'body text'],
    ['ink-2', bg, 4.5, 'secondary text'],
    ['ink-3', bg, 4.5, 'tertiary text, captions'],
    ['clay', bg, 4.5, 'accent text, links, emphasis'],
    ['clay-deep', bg, 4.5, 'accent text, hover'],
    ['border', bg, 3, 'control and field borders'],
    ['focus', bg, 3, 'focus outline'],
    ['clay-fill', bg, 3, 'filled button edge against the surface'],
  ])),
  ['on-clay', 'clay-fill', 4.5, 'filled button label'],
  ['on-clay', 'clay-fill-hover', 4.5, 'filled button label, hover'],
  ['focus-on-clay', 'clay-fill', 3, 'focus outline on a clay surface'],
  ['ink', 'clay-tint', 4.5, 'text on a tint panel'],
  ['ink-2', 'clay-tint', 4.5, 'secondary text on a tint panel'],
  ['clay-deep', 'clay-tint', 4.5, 'accent text on a tint panel'],
  ['border', 'clay-tint', 3, 'borders on a tint panel'],
  ['focus', 'clay-tint', 3, 'focus outline on a tint panel'],
  ['night-ink', 'night', 4.5, 'text on the night band'],
  ['night-ink-2', 'night', 4.5, 'secondary text on the night band'],
  ['night-clay', 'night', 4.5, 'accent text on the night band'],
  ['night-border', 'night', 3, 'control borders on the night band'],
  ['night-focus', 'night', 3, 'focus outline on the night band'],
  ['night-on-fill', 'night-fill', 4.5, 'filled button label on the night band'],
  ['night-on-fill', 'night-fill-hover', 4.5, 'filled button label on the night band, hover'],
  ['night-fill', 'night', 3, 'filled button edge against the night band'],
  ['night-ink', 'night-tint', 4.5, 'selected text and tint panels on the night band'],
  ['night-border', 'night-tint', 3, 'borders on a night tint panel'],
  ['plate-ink', 'plate', 4.5, 'plate labels and notes'],
  ['plate-line', 'plate', 3, 'plate frame and ticks'],
  ['scale-6', 'scale-1', 3, 'ends of the Light to Firm scale'],
];

/**
 * @param {Tokens} tokens
 * @returns {Row[]}
 */
export function checkAll(tokens) {
  /** @type {Row[]} */
  const rows = [];
  for (const scheme of /** @type {('light' | 'dark')[]} */ (['light', 'dark'])) {
    for (const [fg, bg, min, use] of PAIRS) {
      const a = tokens[scheme][fg];
      const b = tokens[scheme][bg];
      if (!a || !b) {
        rows.push({ scheme, fg, bg, min, use, ratio: 0, pass: false, missing: true });
        continue;
      }
      const ratio = contrast(a.rgb, b.rgb);
      rows.push({ scheme, fg, bg, min, use, ratio, pass: ratio >= min });
    }
  }
  return rows;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const tokens = readTokens();
  const rows = checkAll(tokens);
  let failed = tokens.problems.length;
  for (const p of tokens.problems) console.log('PROBLEM  ' + p);
  for (const scheme of ['light', 'dark']) {
    console.log(`\n${scheme} scheme`);
    const list = rows.filter((r) => r.scheme === scheme);
    for (const r of list) {
      if (!r.pass) failed += 1;
      const mark = r.missing ? 'MISSING' : r.pass ? 'ok     ' : 'FAIL   ';
      console.log(`${mark} ${r.ratio.toFixed(2).padStart(6)} (min ${r.min})  ${r.fg} on ${r.bg}  [${r.use}]`);
    }
    const text = list.filter((r) => r.min === 4.5 && !r.missing).sort((a, b) => a.ratio - b.ratio)[0];
    const ui = list.filter((r) => r.min === 3 && !r.missing).sort((a, b) => a.ratio - b.ratio)[0];
    if (text) console.log(`worst text pair: ${text.fg} on ${text.bg} ${text.ratio.toFixed(2)}:1`);
    if (ui) console.log(`worst boundary pair: ${ui.fg} on ${ui.bg} ${ui.ratio.toFixed(2)}:1`);
  }
  console.log(failed ? `\n${failed} problem(s)` : '\nAll pairs pass in both schemes.');
  process.exit(failed ? 1 : 0);
}
