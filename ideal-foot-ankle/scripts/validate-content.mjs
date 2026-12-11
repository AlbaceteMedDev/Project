// Validates src/content/services/*.md.
//   node scripts/validate-content.mjs            -> all files
//   node scripts/validate-content.mjs bunions    -> named slugs only
// Exit code 1 on any ERROR. WARN lines need a human look but do not fail.
//
// Five jobs:
//  1. The service list is a contract with the practice. Slugs, titles, groups, zones and related
//     links must match scripts/service-taxonomy.json exactly.
//  2. Every page must carry the editorial fields the templates render.
//  3. Health copy must not overclaim. Promotional or unverifiable language is rejected.
//  4. Planned services (source 'planned') are not yet offered. Their copy describes the care in general
//     terms and must not speak for the practice. The only code gate is by group: src/lib/services.ts
//     leaves out group 'wound' pages unless practice.preview is true or practice.offers.woundCare is
//     'yes'. So a planned page must be in group 'wound', must list its sources and must carry a clinical
//     sign-off, and woundCare may be 'yes' only once every wound page's sign-off is approved.
//  5. Care journeys (src/data/journeys/*.ts) appear on the service pages they list, and a treatment
//     page shows the plan paths that list it. A journey with requiresOffer may list only pages in its
//     offer's group, so its pictures never reach a live page outside that group. A journey that lists
//     such a page must set requiresOffer. An offer may be 'yes' only once every journey that requires
//     it is signed off. (Journey content is checked by scripts/validate-journeys.mjs.)
import { readFileSync, readdirSync } from 'node:fs';
import { parse } from 'yaml';

const dir = new URL('../src/content/services/', import.meta.url);
const taxonomy = JSON.parse(readFileSync(new URL('./service-taxonomy.json', import.meta.url), 'utf8'));
const only = process.argv.slice(2);
const files = readdirSync(dir).filter((f) => f.endsWith('.md'));
const slugsOnDisk = new Set(files.map((f) => f.replace(/\.md$/, '')));

let errors = 0;
let warns = 0;
const err = (slug, msg) => { errors++; console.log(`ERROR ${slug}: ${msg}`); };
const warn = (slug, msg) => { warns++; console.log(`WARN  ${slug}: ${msg}`); };

for (const slug of Object.keys(taxonomy)) if (!slugsOnDisk.has(slug)) err(slug, 'file is missing (a service was dropped)');
for (const slug of slugsOnDisk) if (!taxonomy[slug]) err(slug, 'not in the service list (a service was added)');

// Must match the enums in src/content.config.ts.
const GROUPS = ['condition', 'surgical', 'nonsurgical', 'diagnostic', 'wound'];
const SOURCES = ['current-site', 'legacy-domain', 'planned'];
for (const [slug, lock] of Object.entries(taxonomy)) {
  if (!GROUPS.includes(lock.group)) err(slug, `taxonomy group "${lock.group}" is not one of ${GROUPS.join(', ')}`);
  if (!SOURCES.includes(lock.source)) err(slug, `taxonomy source "${lock.source}" is not one of ${SOURCES.join(', ')}`);
  if (lock.group === 'wound' && lock.source !== 'planned') warn(slug, 'wound page is not marked planned; confirm practice.offers.woundCare is "yes"');
  if (lock.source === 'planned' && lock.group !== 'wound')
    err(slug, `planned page is in group "${lock.group}", which no code gate covers; it would go live. Add a gate in src/lib/services.ts first`);
}

// practice.offers and its OfferState type, read from the TypeScript source (no TS loader here).
const practiceSrc = readFileSync(new URL('../src/data/practice.ts', import.meta.url), 'utf8');
const offerStates = [...(practiceSrc.match(/\bexport type OfferState\s*=\s*([^;]+);/)?.[1] ?? '').matchAll(/'([^']+)'/g)].map((x) => x[1]);
const offers = Object.fromEntries(
  [...(practiceSrc.match(/\boffers:\s*\{([^}]*)\}/)?.[1] ?? '').matchAll(/(\w+):\s*'([^']*)'/g)].map((x) => [x[1], x[2]]),
);
// The service group each offer covers. Only group 'wound' has a page gate (src/lib/services.ts).
const OFFER_GROUP = { woundCare: 'wound' };
const offerOfGroup = Object.fromEntries(Object.entries(OFFER_GROUP).map(([offer, group]) => [group, offer]));
if (!offerStates.length) warn('practice', 'could not read OfferState from src/data/practice.ts');
if (!Object.keys(offers).length) warn('practice', 'could not read practice.offers from src/data/practice.ts; offer gates not checked');
for (const [offer, state] of Object.entries(offers)) {
  if (offerStates.length && !offerStates.includes(state)) err('practice', `offers.${offer} is "${state}", not one of ${offerStates.join(', ')}`);
  if (!OFFER_GROUP[offer]) err('practice', `offers.${offer} covers no service group; add it to OFFER_GROUP in scripts/validate-content.mjs`);
}
// woundCareShown in src/lib/services.ts treats every value but 'yes' like 'planned' (shown in preview
// builds). Any other state needs that gate to use offerShown() from src/data/practice.ts first.
const servicesSrc = readFileSync(new URL('../src/lib/services.ts', import.meta.url), 'utf8');
const extraStates = offerStates.filter((s) => s !== 'planned' && s !== 'yes');
if (extraStates.length && !/\bofferShown\s*\(/.test(servicesSrc))
  err('practice', `OfferState allows ${extraStates.join(', ')}, but src/lib/services.ts does not gate pages with offerShown(); preview builds would still show them`);
// Imaging spec rule 1.9: the page shows its sources in a "Sources" disclosure. Before an offer goes
// live, the service template must render them.
let templateSrc = '';
try { templateSrc = readFileSync(new URL('../src/components/services/ServiceArticle.astro', import.meta.url), 'utf8'); } catch { /* reported below */ }
for (const [offer, state] of Object.entries(offers))
  if (state === 'yes' && !/\bdata\.sources\b|\{[^}]*\bsources\b[^}]*\}\s*=\s*(service\.)?data\b/.test(templateSrc))
    err('practice', `offers.${offer} is "yes" but src/components/services/ServiceArticle.astro does not render a page's sources in a "Sources" disclosure`);

// Planned services are not offered yet, so their copy must not say or imply that the practice provides them.
const PLANNED_BANNED = [
  [/\bIdeal (Foot|Podiatry)\b/i, 'the practice name'],
  [/\b(we|our|us)\b/i, 'first person ("we", "our", "us")'],
  [/\b(the|this) (office|practice|clinic) (offers|provides|performs|uses|treats)\b/i, 'a claim that the practice offers it'],
];

// Phrases that either cannot be substantiated or are claims about the practice nobody verified.
const BANNED = [
  [/\bguarantee[ds]?\b/i, 'guarantee'],
  [/\bcure[sd]?\b/i, 'cure (say "treat" or "clear")'],
  [/\bpain[- ]?less\b/i, 'painless'],
  [/\bpain[- ]free\b/i, 'pain-free'],
  [/\bstate[- ]of[- ]the[- ]art\b/i, 'state-of-the-art'],
  [/\bcutting[- ]edge\b/i, 'cutting-edge'],
  [/\bworld[- ]class\b/i, 'world-class'],
  [/\b(best|top|leading|premier|#1|number one)\s+(podiatrist|doctor|surgeon|practice|clinic|care)/i, 'superlative about the practice'],
  [/\bboard[- ]certified\b/i, 'board-certified (unverified credential)'],
  [/\b(same[- ]day|walk[- ]ins?)\b/i, 'same-day / walk-in (unverified availability)'],
  [/\b\d+\s*(%|percent)/i, 'a percentage (unsourced statistic)'],
  [/\b(years? of experience|thousands of patients|\d+\+?\s+patients)\b/i, 'unverified practice statistic'],
  [/\b(miracle|revolutionary|breakthrough|permanent(ly)? (fix|solution|relief)|no downtime|risk[- ]free)\b/i, 'promotional claim'],
  [/\bFDA[- ]approved\b/i, 'FDA-approved (regulatory claim; needs exact sourcing)'],
  [/\bregenerat(e|es|ing)\s+(tissue|cartilage|tendon)/i, 'regeneration claim'],
  [/\b(PinPointe|Cutera|Lunula|K-?Laser|MLS|Storz|Zimmer|Remy)\b/i, 'device brand name'],
  [/\$\s?\d/, 'a price'],
  [/\b(open|hours)\s+(monday|daily|7 days|\d)/i, 'office hours'],
  [/\b(lorem|ipsum|TODO|TBD)\b/i, 'placeholder text'],
];
const SOFT = [
  [/\b(always|never)\b/i, 'absolute wording'],
  [/\bwe (use|have|offer) the (latest|newest|most advanced)\b/i, 'equipment boast'],
  [/\bquick(ly)? (recovery|return)\b/i, 'recovery promise'],
];

const words = (s) => (s.trim().match(/\S+/g) ?? []).length;

for (const file of files) {
  const slug = file.replace(/\.md$/, '');
  if (only.length && !only.includes(slug)) continue;
  const raw = readFileSync(new URL(file, dir), 'utf8');
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) { err(slug, 'no frontmatter block'); continue; }
  let fm;
  try { fm = parse(m[1]); } catch (e) { err(slug, `frontmatter is not valid YAML: ${e.message.split('\n')[0]}`); continue; }
  const body = m[2].trim();
  const lock = taxonomy[slug];
  if (!lock) continue;

  for (const key of ['title', 'group', 'order', 'source']) {
    if (fm[key] !== lock[key]) err(slug, `locked field "${key}" changed: expected ${JSON.stringify(lock[key])}, got ${JSON.stringify(fm[key])}`);
  }
  if ((fm.shortTitle ?? null) !== (lock.shortTitle ?? null)) err(slug, 'locked field "shortTitle" changed');
  for (const key of ['zones', 'related']) {
    if (JSON.stringify(fm[key] ?? []) !== JSON.stringify(lock[key])) err(slug, `locked field "${key}" changed`);
  }

  // Wound pages describe a problem a reader may have, so they follow the condition rules.
  const isCondition = lock.group === 'condition' || lock.group === 'wound';
  if (typeof fm.summary !== 'string' || !fm.summary.trim()) err(slug, 'summary is missing');
  else {
    if (fm.summary.length > 170) err(slug, `summary is ${fm.summary.length} chars (max 170)`);
    if (fm.summary.length < 60) warn(slug, `summary is only ${fm.summary.length} chars`);
    if (!/[.!?]$/.test(fm.summary.trim())) warn(slug, 'summary should be a full sentence');
  }
  if (!Array.isArray(fm.atAGlance) || fm.atAGlance.length < 3 || fm.atAGlance.length > 5) err(slug, 'atAGlance needs 3 to 5 items');
  else for (const a of fm.atAGlance) if (typeof a !== 'string' || a.length > 110) err(slug, `atAGlance item too long or not text: ${String(a).slice(0, 40)}...`);

  if (!Array.isArray(fm.sections) || fm.sections.length < 3 || fm.sections.length > 5) err(slug, 'sections needs 3 to 5 entries');
  else {
    for (const s of fm.sections) {
      if (!s || typeof s.heading !== 'string') { err(slug, 'a section has no heading'); continue; }
      if (s.kind === 'list') {
        if (!Array.isArray(s.items) || s.items.length < 3 || s.items.length > 8) err(slug, `section "${s.heading}": list needs 3 to 8 items`);
      } else if (s.kind === 'steps') {
        if (!Array.isArray(s.steps) || s.steps.length < 3 || s.steps.length > 5) err(slug, `section "${s.heading}": steps needs 3 to 5 steps`);
        else for (const st of s.steps) if (!st?.title || !st?.text) err(slug, `section "${s.heading}": a step is missing title or text`);
      } else if (s.kind === 'prose') {
        if (typeof s.body !== 'string' || words(s.body) < 30) err(slug, `section "${s.heading}": prose body is missing or too short`);
      } else err(slug, `section "${s.heading}": kind must be list, steps or prose`);
    }
    const hasUrgent = fm.sections.some((s) => /prompt|urgent|right away|call|seen/i.test(s.heading ?? ''));
    if (isCondition && !hasUrgent) err(slug, 'conditions need a section that says when to be seen promptly');
  }
  if (!Array.isArray(fm.faqs) || fm.faqs.length < 3 || fm.faqs.length > 6) err(slug, 'faqs needs 3 to 6 entries');
  else for (const f of fm.faqs) {
    if (!f?.q || !f?.a) { err(slug, 'an FAQ is missing q or a'); continue; }
    if (!/\?$/.test(f.q.trim())) warn(slug, `FAQ should be a question: ${f.q}`);
    if (words(f.a) < 15) warn(slug, `FAQ answer is very short: ${f.q}`);
  }

  const bodyWords = words(body);
  if (bodyWords < 110) err(slug, `overview body is ${bodyWords} words (min 110)`);
  if (bodyWords > 260) err(slug, `overview body is ${bodyWords} words (max 260)`);
  if (/^#{1,6}\s/m.test(body)) err(slug, 'overview body must not contain headings (the template supplies them)');
  if (/\]\(/.test(body)) err(slug, 'overview body must not contain links (the template supplies related links)');

  // Scan editorial copy only. Locked fields (for example `order: 100`) are not prose.
  const editorial = { summary: fm.summary, atAGlance: fm.atAGlance, sections: fm.sections, faqs: fm.faqs };
  const all = `${JSON.stringify(editorial)}\n${body}`;
  for (const [re, label] of BANNED) { const hit = all.match(re); if (hit) err(slug, `banned wording: ${label} -> "${hit[0]}"`); }
  for (const [re, label] of SOFT) { const hit = all.match(re); if (hit) warn(slug, `${label}: "${hit[0]}"`); }
  if (lock.source === 'planned')
    for (const [re, label] of PLANNED_BANNED) { const hit = all.match(re); if (hit) err(slug, `planned service speaks for the practice: ${label} -> "${hit[0]}"`); }

  // Sources and clinical sign-off (src/content.config.ts). Required on planned pages.
  const planned = lock.source === 'planned';
  if (fm.sources !== undefined && !Array.isArray(fm.sources)) err(slug, 'sources must be a list');
  const sources = Array.isArray(fm.sources) ? fm.sources : [];
  if (planned && sources.length < 3) err(slug, `planned page lists ${sources.length} source(s); list the sources for its clinical claims (min 3)`);
  const sourceIds = new Set();
  for (const s of sources) {
    const sid = s?.id ?? '(no id)';
    if (!s?.id) err(slug, 'a source has no id');
    else if (sourceIds.has(s.id)) err(slug, `duplicate source id ${s.id}`);
    sourceIds.add(s?.id);
    if (!s?.label) err(slug, `source ${sid} has no label`);
    if (!s?.pmid && !s?.doi && !s?.url) err(slug, `source ${sid} has no pmid, doi or url`);
    if (s?.pmid && !/^\d{6,9}$/.test(String(s.pmid))) err(slug, `source ${sid}: pmid "${s.pmid}" is not a PubMed ID`);
    if (s?.url && !/^https:\/\//.test(s.url)) err(slug, `source ${sid}: url must start with https://`);
    if (!s?.supports || String(s.supports).trim().length < 20) err(slug, `source ${sid} does not say what it supports`);
  }
  if (planned || fm.signoff !== undefined) {
    const so = fm.signoff;
    if (!so || typeof so !== 'object') err(slug, 'planned page needs signoff: { status, checklist }');
    else {
      if (!['pending', 'approved'].includes(so.status)) err(slug, `signoff.status "${so.status}" is not pending or approved`);
      if (!Array.isArray(so.checklist) || so.checklist.length < 3) err(slug, 'signoff.checklist needs at least 3 claims for a clinician to confirm');
      const pageOffer = offerOfGroup[lock.group];
      if (pageOffer && offers[pageOffer] === 'yes' && so.status !== 'approved')
        err(slug, `practice.offers.${pageOffer} is "yes" but this page's clinical sign-off is not approved`);
      if (pageOffer && offers[pageOffer] !== 'yes' && so.status === 'approved' && planned)
        warn(slug, `sign-off approved; the page stays preview-only until practice.offers.${pageOffer} is "yes"`);
    }
  }
  if (/—/.test(all)) warn(slug, 'contains an em dash; prefer commas or full stops');
}

// Job 5: which service pages each care journey reaches. With named slugs, only the journeys that list
// one of them are checked.
const journeyDir = new URL('../src/data/journeys/', import.meta.url);
let journeyFiles = [];
try { journeyFiles = readdirSync(journeyDir).filter((f) => f.endsWith('.ts') && f !== 'types.ts' && f !== 'index.ts'); } catch { /* no journeys yet */ }
for (const file of journeyFiles) {
  const jid = `journey ${file.replace(/\.ts$/, '')}`;
  let j;
  try {
    j = (await import(new URL(file, journeyDir).href)).default;
  } catch (e) {
    err(jid, `cannot import: ${String(e?.message ?? e).split('\n')[0]}`);
    continue;
  }
  if (!j || typeof j !== 'object') continue; // scripts/validate-journeys.mjs reports it
  const lists = [
    ['services', j.services ?? []],
    ...(j.paths ?? []).map((p) => [`path ${p.id} services`, p.services ?? []]),
  ];
  if (only.length && !lists.some(([, l]) => l.some((s) => only.includes(s)))) continue;
  const offer = j.requiresOffer;
  if (offer !== undefined) {
    const group = OFFER_GROUP[offer];
    if (!(offer in offers) || !group) { err(jid, `requiresOffer "${offer}" is not a key of practice.offers`); continue; }
    for (const [where, l] of lists)
      for (const s of l)
        if (taxonomy[s] && taxonomy[s].group !== group)
          err(jid, `${where} lists "${s}", a ${taxonomy[s].group} page outside group "${group}"; this journey requires offers.${offer} and must not show there. List only "${group}" pages; name other care in the task text`);
    if (offers[offer] === 'yes' && j.signoff?.status !== 'approved')
      err(jid, `practice.offers.${offer} is "yes" but this journey's clinical sign-off is not approved`);
  } else {
    for (const [where, l] of lists)
      for (const s of l) {
        const gate = offerOfGroup[taxonomy[s]?.group];
        if (gate) err(jid, `${where} lists "${s}", a gated ${taxonomy[s].group} page; set requiresOffer: '${gate}'`);
      }
  }
}

console.log(`\n${errors} error(s), ${warns} warning(s)`);
process.exit(errors ? 1 : 0);
