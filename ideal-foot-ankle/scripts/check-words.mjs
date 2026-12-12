#!/usr/bin/env node
/**
 * Words check for the service pages. Every word a service page shows below its head must be the page's
 * own: from its Markdown, from its explainer diagram, or one of a short list of labels. And every word
 * of the page's Markdown must still be on the page.
 *
 * For every built service page (/conditions/<slug>/, /treatments/<slug>/, /wound-care/ and
 * /wound-care/<slug>/), against src/content/services/<slug>.md:
 *
 *   1. Nothing removed. Every word of the page's Markdown body, summary, At a glance, sections (headings,
 *      paragraphs, items, steps) and questions appears in the rendered <main>, and each item, step,
 *      question, answer and section paragraph appears there whole, word for word.
 *   2. Nothing added. Every word in the section blocks (the article below the Markdown body: lists,
 *      steps, urgent panel, questions, pictures, band) comes from the page's Markdown, from the page's
 *      explainer scene (src/explain/scenes/<slug>.ts: state names, labels, notes, view name, alt text),
 *      or from the label allowlist below. Chips must read exactly as another page's title or short
 *      title; pin letters are single capitals; numerals are allowed.
 *   3. Honesty lines. Every figure that draws the page's diagram or the body-area map carries the diagram
 *      line (or its short form on a small crop); every self-check carries the educational line and the
 *      urgent-care line; every urgent block ends with the urgent-care line.
 *   4. MRI and CT. Every sentence of the Markdown that mentions MRI or CT is on the page unchanged.
 *
 * With --base, also compares each page's <main> words with the same page in a baseline build and lists
 * the words added and removed (the baseline is not needed for checks 1 to 4).
 *
 * Usage
 *   node scripts/check-words.mjs [dist]
 *   node scripts/check-words.mjs --base <baseline-dist> [dist]
 *   dist defaults to IFA_DIST, else dist/. Exits 1 when any check fails.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parse as parseYaml } from 'yaml';

const root = resolve(new URL('..', import.meta.url).pathname);
const args = process.argv.slice(2);
const baseAt = args.indexOf('--base');
const baseDir = baseAt >= 0 ? resolve(args[baseAt + 1] ?? '') : null;
const rest = args.filter((_, i) => baseAt < 0 || (i !== baseAt && i !== baseAt + 1));
const distDir = resolve(rest[0] ?? process.env.IFA_DIST ?? join(root, 'dist'));

/* ------------------------------------------------------------------ fixed lines and labels */

/** The honesty lines, word for word. */
const DIAGRAM_NOTE = 'Diagram: simplified and not to scale. Not a picture of your foot.';
const DIAGRAM_SHORT = 'Diagram, not to scale.';
const EDUCATIONAL = 'Educational, not a diagnosis.';
const URGENT = 'Severe pain, an open wound, signs of infection, or diabetes with a foot wound: call an office now. For an emergency, call 911.';

/* The lines above must be the ones the components print. */
const sourceOf = (path) => readFileSync(join(root, path), 'utf8');
for (const [line, path] of [
  [DIAGRAM_NOTE, 'src/explain/render.ts'],
  [DIAGRAM_SHORT, 'src/components/services/teach.ts'],
  [EDUCATIONAL, 'src/components/ui/SafetyNote.astro'],
  [URGENT, 'src/components/ui/SafetyNote.astro'],
]) {
  if (!sourceOf(path).includes(line)) {
    console.error(`check-words: "${line}" is no longer in ${path}; update this script with the new line.`);
    process.exit(1);
  }
}

/**
 * Words a block may add: labels that name what the items already say, the self-check's prompts and
 * controls, the load picture's lead, the questions' title, the map's view names. Phrases, matched whole.
 */
const LABELS = [
  // Group labels (archetypes.ts: SIGN_RULES, CAUSE_RULES, NOTE_RULES, whereLook, notes)
  'Pain',
  'What you may see',
  'What else you may feel',
  'Shoes and socks',
  'Skin and germs',
  'Health and injury',
  'Your feet and body',
  'Activity and load',
  'Results and research',
  'Risks and side effects',
  'Who it may not suit',
  'Where it forms',
  'How it looks',
  'When to call',
  // Urgent tiers
  'Emergency care',
  // Self-check
  'Self-check',
  'Tick what you notice.',
  'Each letter matches a spot on the diagram.',
  'None ticked yet.',
  'Clear ticks',
  'See the whole diagram',
  // Load picture
  'Each line is one item below, pointing at the problem.',
  // Questions (as before the change)
  'Common questions',
  // Body-area map: view names (ZoneMap.astro)
  'Sole',
  'Top of the foot',
  'Inner side',
  'Back of the heel',
];
/** Patterned labels: the self-check's count. */
const LABEL_PATTERNS = [/\b\d+ of \d+ ticked\./g];

/* ------------------------------------------------------------------ a small HTML reader */

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const RAW = new Set(['script', 'style', 'template']);

function decode(s) {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&(quot|amp|lt|gt|nbsp|apos|rsquo|lsquo|ldquo|rdquo|ndash|mdash);/g, (_, n) => ({ quot: '"', amp: '&', lt: '<', gt: '>', nbsp: ' ', apos: "'", rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', ndash: '–', mdash: '—' })[n]);
}

/** Parses well-formed HTML into { tag, attrs, children, parent } nodes; text nodes are strings. */
function parseHtml(html) {
  const top = { tag: '#root', attrs: {}, children: [], parent: null };
  let cur = top;
  const re = /<!--[\s\S]*?-->|<!doctype[^>]*>|<\/([a-zA-Z][\w:-]*)\s*>|<([a-zA-Z][\w:-]*)((?:\s+[^\s=>/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*(\/?)>|[^<]+|</gi;
  let m;
  while ((m = re.exec(html))) {
    const [all, close, open, attrText, selfClose] = m;
    if (close) {
      let n = cur;
      while (n && n.tag !== close.toLowerCase()) n = n.parent;
      if (n && n.parent) cur = n.parent;
    } else if (open) {
      const tag = open.toLowerCase();
      const attrs = {};
      for (const a of (attrText ?? '').matchAll(/([^\s=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) attrs[a[1].toLowerCase()] = decode(a[2] ?? a[3] ?? a[4] ?? '');
      const node = { tag, attrs, children: [], parent: cur };
      cur.children.push(node);
      if (RAW.has(tag)) {
        const end = html.toLowerCase().indexOf(`</${tag}`, re.lastIndex);
        re.lastIndex = end < 0 ? html.length : end;
      } else if (!VOID.has(tag) && !selfClose) cur = node;
    } else if (!all.startsWith('<!')) {
      cur.children.push(decode(all));
    }
  }
  return top;
}

const classes = (n) => (typeof n === 'string' ? [] : (n.attrs.class ?? '').split(/\s+/).filter(Boolean));
const hasClass = (n, c) => classes(n).includes(c);

function* walk(n) {
  if (typeof n === 'string') return;
  yield n;
  for (const c of n.children) yield* walk(c);
}
const find = (n, test) => [...walk(n)].filter(test);
const first = (n, test) => find(n, test)[0];

/**
 * The text of a node, with a space at every element edge, skipping SVG, raw text and any node `skip`
 * says. Spaces before closing punctuation are dropped so a sentence reads as in the source.
 */
function textOf(n, skip = () => false) {
  const out = [];
  const go = (x) => {
    if (typeof x === 'string') return void out.push(x);
    if (x.tag === 'svg' || RAW.has(x.tag) || skip(x)) return;
    out.push(' ');
    for (const c of x.children) go(c);
    out.push(' ');
  };
  go(n);
  return tidy(out.join(''));
}

const tidy = (s) =>
  s
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.;:!?)])/g, '$1')
    .replace(/\(\s+/g, '(')
    .trim();

/** Words, lower case, apostrophes straightened; "it's" stays one word, "pain," is "pain". */
const wordsOf = (s) => (tidy(s).toLowerCase().match(/[a-z0-9][a-z0-9'-]*/g) ?? []).map((w) => w.replace(/['-]+$/, ''));

/* ------------------------------------------------------------------ sources: Markdown, scenes, other pages */

const contentDir = join(root, 'src/content/services');
const services = readdirSync(contentDir)
  .filter((f) => f.endsWith('.md'))
  .map((f) => {
    const text = readFileSync(join(contentDir, f), 'utf8');
    const m = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(text);
    return { slug: f.replace(/\.md$/, ''), data: parseYaml(m?.[1] ?? ''), body: (m?.[2] ?? '').trim(), raw: text };
  });
const pathOf = (s) =>
  s.data.group === 'condition' ? `conditions/${s.slug}` : s.data.group === 'wound' ? (s.slug === 'wound-care' ? 'wound-care' : `wound-care/${s.slug}`) : `treatments/${s.slug}`;

/** Every string in a value, depth first. */
const stringsIn = (v) => (typeof v === 'string' ? [v] : Array.isArray(v) ? v.flatMap(stringsIn) : v && typeof v === 'object' ? Object.values(v).flatMap(stringsIn) : []);

/** The Markdown body as text: paragraphs, with link targets and emphasis marks dropped. */
const bodyParagraphs = (body) =>
  body
    .split(/\n{2,}/)
    .map((p) =>
      p
        .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
        .replace(/[*_`]+/g, '')
        .replace(/^#+\s*/, '')
        .trim(),
    )
    .filter(Boolean);

/** The texts of a page that must be on the page whole, and their words. */
function shownTexts(s) {
  const d = s.data;
  const out = [];
  if (d.summary) out.push(d.summary);
  out.push(...(d.atAGlance ?? []));
  for (const sec of d.sections ?? []) {
    out.push(sec.heading);
    out.push(...bodyParagraphs(sec.body ?? ''));
    out.push(...(sec.items ?? []));
    for (const st of sec.steps ?? []) out.push(st.title, st.text);
  }
  for (const f of d.faqs ?? []) out.push(f.q, f.a);
  out.push(...bodyParagraphs(s.body));
  return out.filter(Boolean);
}

const scenes = new Map();
for (const f of readdirSync(join(root, 'src/explain/scenes')).filter((f) => f.endsWith('.ts'))) {
  const scene = (await import(join(root, 'src/explain/scenes', f))).default;
  scenes.set(scene.slug, scene);
}
/** A scene's words: its state names, labels, notes, view name and alt text. */
const sceneWords = (scene) =>
  new Set(wordsOf([scene.viewName, ...Object.values(scene.states), ...Object.values(scene.alt), ...scene.labels.map((l) => l.text), ...scene.points.map((p) => p.text)].join(' ')));

const zoneLabels = (await import(join(root, 'src/data/zones.ts'))).zones.map((z) => z.label);
const chipNames = new Set(services.flatMap((s) => [s.data.title, s.data.shortTitle].filter(Boolean).map(tidy)));

/* ------------------------------------------------------------------ the checks */

const failures = [];
const notes = [];
const fail = (page, why) => failures.push(`${page}: ${why}`);
const added = new Map();
let pagesChecked = 0;

/** The section blocks: the article without the Markdown body, sources, closing line and other packages' panels. */
const NOT_BLOCKS = ['svc-body', 'svc-sources', 'svc-edu', 'svc-edu-pair', 'svc-structures', 'svc-explore', 'svc-wound-link'];

for (const s of services) {
  const rel = pathOf(s);
  const file = join(distDir, rel, 'index.html');
  if (!existsSync(file)) {
    if (s.data.group !== 'wound') fail(rel, 'no built page');
    continue;
  }
  pagesChecked += 1;
  const doc = parseHtml(readFileSync(file, 'utf8'));
  const main = first(doc, (n) => n.tag === 'main');
  const article = main && first(main, (n) => n.tag === 'article' && hasClass(n, 'svc__article'));
  if (!main || !article) {
    fail(rel, 'no <main> or no article');
    continue;
  }
  const mainText = textOf(main);
  const mainWords = new Set(wordsOf(mainText));

  // 1. Nothing removed.
  const texts = shownTexts(s);
  const missingWords = [...new Set(texts.flatMap(wordsOf))].filter((w) => !mainWords.has(w));
  if (missingWords.length) fail(rel, `Markdown words missing from <main>: ${missingWords.join(' ')}`);
  for (const t of texts) if (!mainText.includes(tidy(t))) fail(rel, `not shown whole: "${t.slice(0, 90)}${t.length > 90 ? '…' : ''}"`);

  // 2. Nothing added.
  const own = new Set([...wordsOf(stringsIn(s.data).join(' ')), ...wordsOf(s.body)]);
  const scene = scenes.get(s.slug);
  const fromScene = scene ? sceneWords(scene) : new Set();
  const isBlockSkip = (n) => NOT_BLOCKS.some((c) => hasClass(n, c));
  const outside = new Set(find(article, isBlockSkip).flatMap((x) => [...walk(x)]));
  const inBlocks = (test) => find(article, (n) => !outside.has(n) && test(n));
  // Chips: exactly another page's title or short title. Pin letters: one capital.
  for (const c of inBlocks((n) => hasClass(n, 'arc-chip'))) if (!chipNames.has(textOf(c))) fail(rel, `chip that is not a page's title: "${textOf(c)}"`);
  // The ladder's blocks name the same pages as its chips, joined by a middle dot.
  for (const n of inBlocks((x) => hasClass(x, 'arc-stair__names'))) {
    for (const name of textOf(n).split(' · ')) if (!chipNames.has(name)) fail(rel, `ladder name that is not a page's title: "${name}"`);
  }
  for (const k of inBlocks((n) => hasClass(n, 'arc-key') || hasClass(n, 'arc-pin'))) if (!/^[A-Z]?$/.test(textOf(k))) fail(rel, `pin mark that is not one letter: "${textOf(k)}"`);
  const skip = (n) => isBlockSkip(n) || ['arc-chip', 'arc-stair__names', 'arc-key', 'arc-pin'].some((c) => hasClass(n, c));
  let blockText = textOf(article, skip);
  // Labels on elements a screen reader reads must pass the same test as the words on the page.
  for (const n of inBlocks((x) => x.attrs['aria-label'] !== undefined)) blockText += ` ${tidy(n.attrs['aria-label'])}`;
  let rest = ` ${blockText} `;
  const allowed = [DIAGRAM_NOTE, DIAGRAM_SHORT, EDUCATIONAL, URGENT, ...LABELS, ...zoneLabels].map(tidy).sort((a, b) => b.length - a.length);
  const whole = (p) => new RegExp(`(?<![A-Za-z0-9'-])${p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![A-Za-z0-9'-])`, 'g');
  for (const p of allowed) rest = rest.replace(whole(p), ' ');
  for (const re of LABEL_PATTERNS) rest = rest.replace(re, ' ');
  const unknown = [...new Set(wordsOf(rest))].filter((w) => !/^\d+$/.test(w) && !own.has(w) && !fromScene.has(w));
  if (unknown.length) fail(rel, `words in the blocks that are not the page's own: ${unknown.join(' ')}`);

  // 3. Honesty lines.
  const pictureSvgs = find(
    article,
    (n) => n.tag === 'svg' && (hasClass(n, 'zone-map__svg') || n.children.some((c) => typeof c !== 'string' && c.tag === 'use' && /^#scn-/.test(c.attrs.href ?? ''))),
  );
  for (const svg of pictureSvgs) {
    let fig = svg.parent;
    while (fig && fig.tag !== 'figure') fig = fig.parent;
    const cap = fig && first(fig, (n) => n.tag === 'figcaption');
    const line = cap ? textOf(cap) : '';
    const small = fig && hasClass(fig, 'scene-crop--short');
    if (!fig) fail(rel, 'a diagram outside a figure');
    else if (!(line === DIAGRAM_NOTE || (small && line === DIAGRAM_SHORT))) fail(rel, `a diagram whose caption is "${line}"`);
  }
  for (const check of find(article, (n) => hasClass(n, 'arc-check'))) {
    const t = textOf(check);
    if (!t.includes(EDUCATIONAL) || !t.includes(URGENT)) fail(rel, 'a self-check without the educational line and the urgent-care line');
  }
  for (const urgent of find(article, (n) => n.tag === 'section' && n.attrs['data-kind'] === 'urgent')) {
    if (!textOf(urgent).endsWith(URGENT)) fail(rel, 'an urgent block that does not end with the urgent-care line');
  }

  // 4. MRI and CT: each sentence that names them, unchanged.
  const sentences = texts.flatMap((t) => t.split(/(?<=[.?!])\s+/)).filter((x) => /\b(MRI|CT)\b/.test(x));
  for (const x of sentences) if (!mainText.includes(tidy(x))) fail(rel, `MRI/CT sentence changed or missing: "${x}"`);
  if (sentences.length) notes.push(`${rel}: ${sentences.length} MRI/CT sentence(s) unchanged`);

  // Baseline comparison.
  if (baseDir) {
    const baseFile = join(baseDir, rel, 'index.html');
    if (!existsSync(baseFile)) {
      notes.push(`${rel}: not in the baseline build`);
      continue;
    }
    const baseMain = first(parseHtml(readFileSync(baseFile, 'utf8')), (n) => n.tag === 'main');
    const before = new Set(wordsOf(textOf(baseMain)));
    const gone = [...before].filter((w) => !mainWords.has(w));
    const extra = [...mainWords].filter((w) => !before.has(w));
    for (const w of extra) added.set(w, (added.get(w) ?? 0) + 1);
    if (gone.length) fail(rel, `words in the baseline <main> that are gone: ${gone.join(' ')}`);
    console.log(`${rel}: +[${extra.join(' ')}] -[${gone.join(' ')}]`);
  }
}

console.log(`\nservice pages checked: ${pagesChecked} (dist: ${distDir})`);
if (baseDir) {
  console.log(`baseline: ${baseDir}`);
  console.log(`words added against the baseline (word: pages): ${[...added].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([w, n]) => `${w}:${n}`).join(' ') || 'none'}`);
}
for (const n of notes) console.log(n);
if (failures.length) {
  console.log(`\nFAILED (${failures.length}):`);
  for (const f of failures) console.log(`  ${f}`);
  process.exit(1);
}
console.log('\nAll checks passed: nothing removed, no words but the page\'s own and the labels, honesty lines in place, MRI and CT copy unchanged.');
