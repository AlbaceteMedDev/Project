// Colour maths for the design tokens, and a command-line contrast check.
//
//   node src/styles/contrast.mjs        (npm run contrast) prints every checked pair; exits 1 on a failure
//
// tokens.css is the only source. It is read as text, so pages can import the same functions and pass
// the stylesheet in (`import css from './tokens.css?raw'`) to print measured figures at build time.
//
// What is read from tokens.css
//   palette   --c-* in the top-level :root, as hex
//   fallback  the role tokens in the top-level :root (browsers without light-dark(); they are the light values)
//   light     the first value of each `--role: light-dark(a, b)` in the @supports block
//   dark      the second value
//   stage     the role tokens of the `.stage` rule (dark in both schemes)
//   stage2    the stage with the `.stage--2` overrides on top
// Values may be hex, `var(--c-*)` or `rgb(r g b / a)`. A value with alpha is a layer, not a text or
// boundary colour, and is only used where a check composites it over a background.

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const TOKENS_FILE = fileURLToPath(new URL('./tokens.css', import.meta.url));

/** @param {number[]} rgb sRGB channels 0..1 */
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
 * `top` at `alpha` over the opaque `bottom`, in gamma-encoded sRGB (how browsers blend).
 * @param {number[]} top
 * @param {number} alpha
 * @param {number[]} bottom
 */
export function over(top, alpha, bottom) {
  return top.map((c, i) => c * alpha + (bottom[i] ?? 0) * (1 - alpha));
}

/**
 * @typedef {{ rgb: number[], alpha: number, css: string }} Token
 * @typedef {Record<string, Token>} Scheme
 * @typedef {{ fallback: Scheme, light: Scheme, dark: Scheme }} RegionHue
 * @typedef {{ palette: Scheme, fallback: Scheme, light: Scheme, dark: Scheme, stage: Scheme, stage2: Scheme, regions: Record<string, RegionHue>, problems: string[] }} Tokens
 * @typedef {'light' | 'dark' | 'stage' | 'stage2'} SchemeName
 * @typedef {{ scheme: SchemeName, fg: string, bg: string, min: number, use: string, ratio: number, pass: boolean, missing?: boolean }} Row
 */

/**
 * Splits a stylesheet into declarations with the chain of rule preludes around each one.
 * @param {string} css
 * @returns {{ context: string[], name: string, value: string }[]}
 */
function declarations(css) {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, '');
  /** @type {{ context: string[], name: string, value: string }[]} */
  const out = [];
  /** @type {string[]} */
  const stack = [];
  let buffer = '';
  let depth = 0; // parentheses, so `light-dark(a, b)` and `@supports (x)` stay whole
  for (const ch of text) {
    if (ch === '(') depth += 1;
    if (ch === ')') depth -= 1;
    if (depth > 0) {
      buffer += ch;
      continue;
    }
    if (ch === '{') {
      stack.push(buffer.trim().replace(/\s+/g, ' '));
      buffer = '';
    } else if (ch === '}' || ch === ';') {
      const decl = /^\s*--([\w-]+)\s*:\s*([\s\S]+?)\s*$/.exec(buffer);
      if (decl) out.push({ context: [...stack], name: decl[1] ?? '', value: decl[2] ?? '' });
      buffer = '';
      if (ch === '}') stack.pop();
    } else {
      buffer += ch;
    }
  }
  return out;
}

/**
 * One colour value to a token, or null when it is not a colour this script reads.
 * @param {string} value
 * @param {Scheme} palette
 * @returns {Token | null}
 */
function colour(value, palette) {
  const v = value.trim();
  const ref = /^var\(--(c-[\w-]+)\)$/.exec(v);
  if (ref) {
    const known = palette[ref[1] ?? ''];
    return known ? { ...known, css: v } : null;
  }
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(v);
  if (hex) {
    let h = hex[1] ?? '';
    if (h.length === 3) h = [...h].map((c) => c + c).join('');
    const rgb = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
    return { rgb, alpha: 1, css: v };
  }
  const rgbFn = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)\s*(?:[/,]\s*([\d.]+%?))?\s*\)$/.exec(v);
  if (rgbFn) {
    const rgb = [rgbFn[1], rgbFn[2], rgbFn[3]].map((c) => Number(c) / 255);
    const a = rgbFn[4];
    const alpha = a === undefined ? 1 : a.endsWith('%') ? Number(a.slice(0, -1)) / 100 : Number(a);
    return { rgb, alpha, css: v };
  }
  if (v === 'white') return { rgb: [1, 1, 1], alpha: 1, css: v };
  if (v === 'black') return { rgb: [0, 0, 0], alpha: 1, css: v };
  return null;
}

/**
 * Splits `light-dark(a, b)` into its two values.
 * @param {string} value
 */
function lightDark(value) {
  const m = /^light-dark\(([\s\S]*)\)$/.exec(value.trim());
  if (!m) return null;
  const inner = m[1] ?? '';
  let depth = 0;
  for (let i = 0; i < inner.length; i += 1) {
    if (inner[i] === '(') depth += 1;
    if (inner[i] === ')') depth -= 1;
    if (inner[i] === ',' && depth === 0) return [inner.slice(0, i), inner.slice(i + 1)];
  }
  return null;
}

/**
 * Parses the text of tokens.css.
 * @param {string} css
 * @returns {Tokens}
 */
export function parseTokens(css) {
  /** @type {Tokens} */
  const t = { palette: {}, fallback: {}, light: {}, dark: {}, stage: {}, stage2: {}, regions: {}, problems: [] };
  const all = declarations(css);
  const isRoot = (/** @type {string[]} */ c) => c.length === 1 && c[0] === ':root';
  const inSupports = (/** @type {string[]} */ c) => c.length === 2 && /^@supports\b.*light-dark/.test(c[0] ?? '') && c[1] === ':root';
  const selectorHas = (/** @type {string[]} */ c, /** @type {string} */ sel) => c.length === 1 && (c[0] ?? '').split(',').some((s) => s.trim() === sel);

  for (const d of all) if (isRoot(d.context) && d.name.startsWith('c-')) {
    const tok = colour(d.value, t.palette);
    if (tok) t.palette[d.name] = tok;
  }
  for (const d of all) {
    if (isRoot(d.context) && !d.name.startsWith('c-')) {
      const tok = colour(d.value, t.palette);
      if (tok) t.fallback[d.name] = tok;
    } else if (inSupports(d.context)) {
      const parts = lightDark(d.value);
      if (!parts) continue;
      const [l, dk] = parts.map((p) => colour(p, t.palette));
      if (l) t.light[d.name] = l;
      if (dk) t.dark[d.name] = dk;
      if (!l || !dk) t.problems.push(`--${d.name}: cannot read ${d.value}`);
    } else if (selectorHas(d.context, '.stage')) {
      const tok = colour(d.value, t.palette);
      if (tok) t.stage[d.name] = tok;
    }
  }
  Object.assign(t.stage2, t.stage);
  for (const d of all) if (selectorHas(d.context, '.stage--2')) {
    const tok = colour(d.value, t.palette);
    if (tok) t.stage2[d.name] = tok;
  }

  // Region hues: `[data-region='x']` rules, a fallback at the top level and light / dark pairs in the
  // @supports block. Kept apart from the schemes above; checkRegions() reads them.
  const regionOf = (/** @type {string} */ sel) => /^\[data-region='([\w-]+)'\]$/.exec(sel.trim())?.[1];
  for (const d of all) {
    const top = d.context.length === 1 ? regionOf(d.context[0] ?? '') : undefined;
    const sup = d.context.length === 2 && /^@supports\b.*light-dark/.test(d.context[0] ?? '') ? regionOf(d.context[1] ?? '') : undefined;
    const name = top ?? sup;
    if (!name) continue;
    const r = (t.regions[name] ??= { fallback: {}, light: {}, dark: {} });
    if (top) {
      const tok = colour(d.value, t.palette);
      if (tok) r.fallback[d.name] = tok;
    } else {
      const parts = lightDark(d.value);
      const [l, dk] = parts ? parts.map((p) => colour(p, t.palette)) : [null, null];
      if (l) r.light[d.name] = l;
      if (dk) r.dark[d.name] = dk;
      if (!l || !dk) t.problems.push(`region ${name} --${d.name}: cannot read ${d.value}`);
    }
  }
  for (const [name, r] of Object.entries(t.regions)) {
    for (const [prop, light] of Object.entries(r.light)) {
      const fb = r.fallback[prop];
      if (!fb) t.problems.push(`region ${name} --${prop}: no fallback value`);
      else if (toHex(fb.rgb) !== toHex(light.rgb)) t.problems.push(`region ${name} --${prop}: fallback ${fb.css} differs from the light value ${light.css}`);
    }
  }

  // The fallback (browsers without light-dark()) must repeat the light values, and every role that
  // follows the scheme must be remapped on a stage, or a stage would inherit a light-scheme colour.
  for (const [name, light] of Object.entries(t.light)) {
    const fb = t.fallback[name];
    if (!fb) t.problems.push(`--${name}: no fallback value in the top-level :root`);
    else if (toHex(fb.rgb) !== toHex(light.rgb) || fb.alpha !== light.alpha) {
      t.problems.push(`--${name}: fallback ${fb.css} differs from the light value ${light.css}`);
    }
    if (light.alpha === 1 && !t.stage[name]) t.problems.push(`--${name}: not remapped in the .stage rule`);
  }
  return t;
}

/**
 * Reads and parses tokens.css from disk (command-line use).
 * @param {string} [file]
 */
export function readTokens(file = TOKENS_FILE) {
  return parseTokens(readFileSync(file, 'utf8'));
}

/*
  The checks. Each is [foreground, background, minimum ratio, what the pair is used for].
  A name is a token of the scheme being checked (a role token, or a --c-* palette colour).
  Two kinds of computed background:
    'mix:<fg>:<pct>:<bg>'   <fg> laid at <pct>% over <bg> (the tag fill: the heading at 7%)
    'scrim:<token>'          the scrim token over a white picture frame: the lightest thing a
                             picture or a film can put under words that sit on that scrim
*/

/** @typedef {[string, string, number, string]} Pair */

const FRAME_SURFACES = ['bg', 'bg-soft'];

/** Pairs checked in the light and the dark scheme of the frame. @type {Pair[]} */
export const FRAME_PAIRS = [
  ...FRAME_SURFACES.flatMap((bg) => /** @type {Pair[]} */ ([
    ['heading', bg, 4.5, 'headings'],
    ['text', bg, 4.5, 'running text'],
    ['muted', bg, 4.5, 'secondary text, hints, captions, breadcrumbs'],
    ['link', bg, 4.5, 'links'],
    ['accent', bg, 4.5, 'category labels (13px bold), accent text'],
    ['alert', bg, 4.5, 'form errors'],
    ['heading-soft', bg, 3, 'the quiet half of a statement (large bold text only)'],
    ['line-strong', bg, 3, 'field and control boundaries'],
    ['focus', bg, 3, 'focus outline'],
    ['btn-bg', bg, 3, 'primary button fill against the surface'],
    ['btn-hover-bg', bg, 3, 'primary button fill against the surface, hover'],
    ['accent', bg, 3, 'tag markers, list markers'],
  ])),
  ['heading', 'bg-sunk', 4.5, 'pressed and selected controls, step numbers'],
  ['muted', 'bg-sunk', 4.5, 'disabled labels'],
  ['line-strong', 'bg-sunk', 3, 'boundaries on a sunk surface'],
  ['heading', 'accent-soft', 4.5, 'urgent callout text'],
  ['text', 'accent-soft', 4.5, 'tint panel text'],
  ['link', 'accent-soft', 4.5, 'links on a tint panel'],
  ['accent', 'accent-soft', 3, 'callout icon on a tint panel'],
  ['focus', 'accent-soft', 3, 'focus outline on a tint panel'],
  ['btn-fg', 'btn-bg', 4.5, 'primary button label, chosen chip'],
  ['btn-hover-fg', 'btn-hover-bg', 4.5, 'primary button label, hover'],
  ['bg', 'heading', 4.5, 'pressed toggle label (text size, colour scheme)'],
  ['selection-fg', 'selection-bg', 4.5, 'selected text'],
  ['heading', 'mix:heading:7:bg', 4.5, 'tag label on its fill'],
  ['text', 'mix:heading:7:bg', 4.5, 'tag label on its fill'],
  ['heading', 'mix:heading:7:bg-soft', 4.5, 'tag label on its fill, soft band'],
  ['text', 'mix:heading:7:bg-soft', 4.5, 'tag label on its fill, soft band'],
];

/** Pairs checked on a stage and on the second stage tone (the same in both schemes). @type {Pair[]} */
export const STAGE_PAIRS = [
  ...['bg', 'bg-soft', 'bg-sunk'].flatMap((bg) => /** @type {Pair[]} */ ([
    ['heading', bg, 4.5, 'headings and titles on a stage'],
    ['text', bg, 4.5, 'running text on a stage'],
    ['muted', bg, 4.5, 'secondary text on a stage'],
    ['link', bg, 4.5, 'links on a stage'],
    ['accent', bg, 4.5, 'category labels and accent text on a stage'],
    ['alert', bg, 4.5, 'form errors on a stage'],
    ['line-strong', bg, 3, 'field and control boundaries on a stage'],
    ['focus', bg, 3, 'focus outline on a stage'],
  ])),
  ['heading-soft', 'bg', 3, 'the quiet half of a statement on a stage (large text only)'],
  ['btn-bg', 'bg', 3, 'white button fill against the stage'],
  ['btn-fg', 'btn-bg', 4.5, 'white button label'],
  ['btn-hover-fg', 'btn-hover-bg', 4.5, 'white button label, hover'],
  ['bg', 'heading', 4.5, 'pressed toggle label on a stage'],
  ['selection-fg', 'selection-bg', 4.5, 'selected text on a stage'],
  ['c-stage-bright', 'bg', 4.5, 'lead text on a stage'],
  ['heading', 'mix:heading:7:bg', 4.5, 'tag label on its fill, on a stage'],
  ['text', 'mix:heading:7:bg', 4.5, 'tag label on its fill, on a stage'],
];

/**
 * Pairs over pictures and films: words sit on a scrim of the stage colour, and the check assumes the
 * worst frame, a white one, under the scrim. Checked once (they do not follow the scheme).
 * @type {Pair[]}
 */
export const MEDIA_PAIRS = [
  ...['scrim:scrim', 'scrim:scrim-strong'].flatMap((bg) => /** @type {Pair[]} */ ([
    ['c-stage-text', bg, 4.5, 'titles and labels over a picture'],
    ['c-stage-bright', bg, 4.5, 'lead and tile lines over a picture'],
    ['c-stage-soft', bg, 4.5, 'secondary text over a picture'],
    ['c-azure-300', bg, 4.5, 'link and "Learn more" hover over a picture'],
    ['c-stage-border', bg, 3, 'outline button boundary over a picture'],
    ['line-strong', bg, 3, 'secondary button boundary inside a stage with a picture'],
    ['c-azure-300', bg, 3, 'focus outline over a picture'],
    ['c-stage-text', bg, 3, 'white button fill over a picture'],
  ])),
  ['c-ink', 'c-stage-text', 4.5, 'white button label over a picture'],
  ['c-ink', 'c-azure-300', 4.5, 'white button label over a picture, hover'],
];

/** Everything, for pages that print the table (the styleguide). */
export const PAIRS = { frame: FRAME_PAIRS, stage: STAGE_PAIRS, media: MEDIA_PAIRS };

/**
 * Resolves a name in one scheme to an opaque sRGB colour, or null.
 * @param {Tokens} tokens
 * @param {SchemeName} scheme
 * @param {string} name
 * @returns {number[] | null}
 */
function resolve(tokens, scheme, name) {
  const mix = /^mix:([\w-]+):(\d+):([\w-]+)$/.exec(name);
  if (mix) {
    const top = resolve(tokens, scheme, mix[1] ?? '');
    const bottom = resolve(tokens, scheme, mix[3] ?? '');
    return top && bottom ? over(top, Number(mix[2]) / 100, bottom) : null;
  }
  const scrim = /^scrim:([\w-]+)$/.exec(name);
  if (scrim) {
    const layer = tokens.fallback[scrim[1] ?? ''];
    return layer ? over(layer.rgb, layer.alpha, [1, 1, 1]) : null;
  }
  const tok = tokens[scheme][name] ?? tokens.palette[name];
  if (!tok || tok.alpha !== 1) return null;
  return tok.rgb;
}

/**
 * @param {Tokens} tokens
 * @returns {Row[]}
 */
export function checkAll(tokens) {
  /** @type {Row[]} */
  const rows = [];
  /** @type {[SchemeName, Pair[]][]} */
  const plan = [
    ['light', FRAME_PAIRS],
    ['dark', FRAME_PAIRS],
    ['stage', STAGE_PAIRS],
    ['stage2', STAGE_PAIRS],
    ['stage', MEDIA_PAIRS],
  ];
  for (const [scheme, pairs] of plan) {
    for (const [fg, bg, min, use] of pairs) {
      const a = resolve(tokens, scheme, fg);
      const b = resolve(tokens, scheme, bg);
      if (!a || !b) {
        rows.push({ scheme, fg, bg, min, use, ratio: 0, pass: false, missing: true });
        continue;
      }
      const ratio = contrast(a, b);
      rows.push({ scheme, fg, bg, min, use, ratio, pass: ratio >= min });
    }
  }
  return rows;
}

/**
 * Region hue pairs: [foreground, background, minimum, use]. A name starting `region` is the region's
 * own token; any other name is a role token of the scheme. Checked in the light and dark scheme of the
 * frame, and with the dark values on a stage and on the second stage tone.
 * @type {Pair[]}
 */
export const REGION_PAIRS = ['bg', 'bg-soft', 'bg-sunk'].flatMap((bg) => /** @type {Pair[]} */ ([
  ['region-ink', bg, 4.5, 'numerals, group labels and chips in the region hue'],
  ['region', bg, 3, 'list markers, step treads, rings, lit zones'],
]));

/**
 * Every region hue against the frame (both schemes) and stages (dark values).
 * @param {Tokens} tokens
 * @returns {(Row & { region: string })[]}
 */
export function checkRegions(tokens) {
  /** @type {(Row & { region: string })[]} */
  const rows = [];
  /** @type {[SchemeName, 'light' | 'dark'][]} */
  const plan = [['light', 'light'], ['dark', 'dark'], ['stage', 'dark'], ['stage2', 'dark']];
  for (const [region, hue] of Object.entries(tokens.regions)) {
    for (const [scheme, side] of plan) {
      const pick = (/** @type {string} */ n) => (n.startsWith('region') ? (hue[side][n]?.rgb ?? null) : resolve(tokens, scheme, n));
      for (const [fg, bg, min, use] of REGION_PAIRS) {
        const a = pick(fg);
        const b = pick(bg);
        if (!a || !b) {
          rows.push({ region, scheme, fg, bg, min, use, ratio: 0, pass: false, missing: true });
          continue;
        }
        const ratio = contrast(a, b);
        rows.push({ region, scheme, fg, bg, min, use, ratio, pass: ratio >= min });
      }
    }
  }
  return rows;
}

/**
 * Region hues that are the link or accent colour, in either scheme: a numeral, chip or group label in
 * such a hue reads as a link. Each problem names the region, the token and the colour it shares.
 * @param {Tokens} tokens
 * @returns {string[]}
 */
export function regionClashes(tokens) {
  /** @type {string[]} */
  const out = [];
  /** @type {[SchemeName, 'light' | 'dark'][]} */
  const plan = [['light', 'light'], ['dark', 'dark']];
  for (const [region, hue] of Object.entries(tokens.regions)) {
    for (const [scheme, side] of plan) {
      for (const name of ['region', 'region-ink']) {
        const own = hue[side][name]?.rgb;
        if (!own) continue;
        for (const role of ['link', 'accent']) {
          const other = resolve(tokens, scheme, role);
          if (other && toHex(own) === toHex(other)) out.push(`region ${region} --${name} (${scheme}) is the ${role} colour ${toHex(own)}`);
        }
      }
    }
  }
  return out;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const tokens = readTokens();
  const rows = checkAll(tokens);
  const regionRows = checkRegions(tokens);
  const clashes = regionClashes(tokens);
  let failed = tokens.problems.length + clashes.length;
  for (const p of tokens.problems) console.log('PROBLEM  ' + p);
  for (const p of clashes) console.log('CLASH    ' + p);
  const titles = { light: 'Frame, light scheme', dark: 'Frame, dark scheme', stage: 'Stage (both schemes) and words over pictures', stage2: 'Second stage tone (both schemes)' };
  for (const scheme of /** @type {SchemeName[]} */ (['light', 'dark', 'stage', 'stage2'])) {
    console.log(`\n${titles[scheme]}`);
    const list = rows.filter((r) => r.scheme === scheme);
    for (const r of list) {
      if (!r.pass) failed += 1;
      const mark = r.missing ? 'MISSING' : r.pass ? 'ok     ' : 'FAIL   ';
      console.log(`${mark} ${r.ratio.toFixed(2).padStart(6)} (min ${r.min})  ${r.fg} on ${r.bg}  [${r.use}]`);
    }
    const text = list.filter((r) => r.min === 4.5 && !r.missing).sort((a, b) => a.ratio - b.ratio)[0];
    const ui = list.filter((r) => r.min === 3 && !r.missing).sort((a, b) => a.ratio - b.ratio)[0];
    if (text) console.log(`worst text pair: ${text.fg} on ${text.bg} ${text.ratio.toFixed(2)}:1`);
    if (ui) console.log(`worst 3:1 pair: ${ui.fg} on ${ui.bg} ${ui.ratio.toFixed(2)}:1`);
  }
  console.log('\nRegion hues (light and dark frame; dark values on a stage)');
  for (const region of Object.keys(tokens.regions)) {
    const list = regionRows.filter((r) => r.region === region);
    const bad = list.filter((r) => !r.pass);
    failed += bad.length;
    for (const r of bad) console.log(`${r.missing ? 'MISSING' : 'FAIL   '} ${r.ratio.toFixed(2).padStart(6)} (min ${r.min})  ${region} ${r.scheme}: ${r.fg} on ${r.bg}  [${r.use}]`);
    const worst = list.filter((r) => r.min === 4.5 && !r.missing).sort((a, b) => a.ratio - b.ratio)[0];
    const worstUi = list.filter((r) => r.min === 3 && !r.missing).sort((a, b) => a.ratio - b.ratio)[0];
    console.log(
      `${bad.length ? 'FAIL   ' : 'ok     '} ${region.padEnd(9)} ${list.length} pairs; worst text ${worst ? `${worst.fg} on ${worst.bg} (${worst.scheme}) ${worst.ratio.toFixed(2)}:1` : '-'}; worst mark ${worstUi ? `${worstUi.fg} on ${worstUi.bg} (${worstUi.scheme}) ${worstUi.ratio.toFixed(2)}:1` : '-'}`,
    );
  }
  console.log(`\n${rows.length + regionRows.length} pairs checked.`);
  console.log(failed ? `${failed} problem(s)` : 'All pairs pass in both schemes, on stages and over pictures.');
  process.exit(failed ? 1 : 0);
}
