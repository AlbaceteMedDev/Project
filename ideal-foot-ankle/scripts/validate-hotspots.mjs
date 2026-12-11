// Validates src/data/hotspots.ts and src/data/pressure-patterns.ts (rules in the header of each).
//   node scripts/validate-hotspots.mjs
// Exit code 1 on any ERROR. WARN lines need a human look but do not fail.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const root = new URL('../', import.meta.url);
const at = (p) => new URL(p, root);
const load = (p) => import(pathToFileURL(at(p).pathname).href);

const taxonomy = JSON.parse(readFileSync(new URL('./service-taxonomy.json', import.meta.url), 'utf8'));
const H = await load('src/data/hotspots.ts');
const P = await load('src/data/pressure-patterns.ts');
const { zoneIds } = await load('src/data/zones.ts');
const { makePhantom } = await load('media/imaging/phantom/index.mjs');
const skin = await load('media/imaging/phantom/skin.mjs');
const landmarks = makePhantom({}).landmarks;

let errors = 0;
let warns = 0;
const err = (id, msg) => { errors++; console.log(`ERROR ${id}: ${msg}`); };
const warn = (id, msg) => { warns++; console.log(`WARN  ${id}: ${msg}`); };

// Same list as scripts/validate-journeys.mjs.
const BANNED = [
  [/\bguarantee[ds]?\b/i, 'guarantee'],
  [/\bcure[sd]?\b/i, 'cure'],
  [/\bpain[- ]?less\b/i, 'painless'],
  [/\bpain[- ]free\b/i, 'pain-free'],
  [/\bour patients\b/i, 'our patients'],
  [/\bresults\b/i, 'results (say what the picture shows)'],
  [/\b(best|top|leading|premier|#1|number one)\s+(podiatrist|doctor|surgeon|practice|clinic|care)/i, 'superlative'],
  [/\bstate[- ]of[- ]the[- ]art|cutting[- ]edge|world[- ]class\b/i, 'promotional phrase'],
  [/\b(MRI|CT|CAT scan)\b[^.]*\b(in[- ]office|on[- ]site|we offer|we perform)\b/i, 'claims in-office MRI or CT'],
];
const FEAR = /\b(will|always)\b[^.]{0,40}\b(amputat|lose (your|the) (foot|leg|toe)|die|death)/i;
const FIRST_PERSON = /\b(we|our|ours|us)\b/i;
const DIAGNOSES = /\byou(?:'ve| have| are suffering from)\b/i;
const FILLER = /\b(very|really|just|simply|basically|actually|totally|extremely)\b/i;
// Words ending in -ly that are not adverbs, or that the rules allow.
const LY_OK = new Set(['only', 'early', 'daily', 'family', 'supply', 'apply', 'reply', 'rely', 'belly', 'anomaly', 'fly', 'ugly', 'july', 'italy', 'assembly']);

/** Practice names, read from src/data/practice.ts: data must not name the practice. */
const practiceText = readFileSync(at('src/data/practice.ts'), 'utf8');
const practiceNames = [...practiceText.matchAll(/^\s*(?:name|shortName):\s*'([^']+)'/gm)].map((m) => m[1]);

const SKIP = new Set(['sources', 'id', 'url', 'pmid', 'doi', 'slug', 'helps', 'checks', 'views', 'zone', 'landmark', 'at', 'radius', 'region', 'level', 'vsTypical', 'action', 'hotspots', 'slugs']);

function texts(obj, path = '') {
  const out = [];
  if (typeof obj === 'string') out.push([path, obj]);
  else if (Array.isArray(obj)) obj.forEach((v, i) => out.push(...texts(v, `${path}[${i}]`)));
  else if (obj && typeof obj === 'object')
    for (const [k, v] of Object.entries(obj)) {
      if (SKIP.has(k) || /sourceIds$/i.test(k)) continue;
      out.push(...texts(v, path ? `${path}.${k}` : k));
    }
  return out;
}

function checkCopy(id, obj) {
  for (const [where, t] of texts(obj)) {
    for (const [re, name] of BANNED) if (re.test(t)) err(id, `${where}: banned phrase (${name}): "${t.slice(0, 90)}"`);
    if (FEAR.test(t)) err(id, `${where}: states a severe outcome as certain: "${t.slice(0, 90)}"`);
    if (FIRST_PERSON.test(t)) err(id, `${where}: first person plural ("${t.match(FIRST_PERSON)[0]}")`);
    if (DIAGNOSES.test(t)) err(id, `${where}: tells the reader what they have: "${t.slice(0, 90)}"`);
    if (t.includes('—')) err(id, `${where}: em dash`);
    if (t.includes('–')) warn(id, `${where}: en dash`);
    for (const n of practiceNames) if (t.toLowerCase().includes(n.toLowerCase())) err(id, `${where}: names the practice`);
    if (FILLER.test(t)) warn(id, `${where}: filler word "${t.match(FILLER)[0]}"`);
    for (const w of t.match(/\b[a-z]+ly\b/gi) || []) if (!LY_OK.has(w.toLowerCase())) warn(id, `${where}: adverb "${w}"`);
  }
}

const words = (s) => s.trim().split(/\s+/).length;

// ---------- constants and helpers ----------

const woundInTaxonomy = Object.keys(taxonomy).filter((k) => taxonomy[k].group === 'wound').sort();
const woundExported = [...H.WOUND_SLUGS].sort();
if (woundInTaxonomy.join() !== woundExported.join())
  err('WOUND_SLUGS', `does not match the taxonomy wound group (${woundInTaxonomy.join(', ')})`);
if (H.shownSlugs([...H.WOUND_SLUGS, 'bunions'], false).join() !== 'bunions') err('shownSlugs', 'does not drop wound slugs when wound care is hidden');
if (H.shownSlugs([...H.WOUND_SLUGS], true).length !== H.WOUND_SLUGS.length) err('shownSlugs', 'drops wound slugs when wound care is shown');
if (H.linkSlug('wound-care', false) !== null || H.linkSlug('wound-care', true) !== 'wound-care' || H.linkSlug(null, true) !== null)
  err('linkSlug', 'does not gate wound slugs');
if (H.EDUCATIONAL_LINE !== 'Educational, not a diagnosis.') err('EDUCATIONAL_LINE', `is "${H.EDUCATIONAL_LINE}"`);
if (!/911|emergency/i.test(H.URGENT_LINE || '')) err('URGENT_LINE', 'has no urgent-care instruction');
if (H.ILLUSTRATION_LINE !== "Illustration: computer-generated anatomy, not a patient's scan.") err('ILLUSTRATION_LINE', `is "${H.ILLUSTRATION_LINE}"`);
checkCopy('lines', { e: H.EDUCATIONAL_LINE, u: H.URGENT_LINE, i: H.ILLUSTRATION_LINE });

// ---------- source catalogue ----------

const catalogue = new Map();
for (const s of H.footSources) {
  if (catalogue.has(s.id)) err('sources', `duplicate source id ${s.id}`);
  catalogue.set(s.id, s);
  if (!s.url && !s.pmid && !s.doi) err('sources', `${s.id} has no url, pmid or doi`);
  if (!s.title) err('sources', `${s.id} has no title`);
  if (!s.supports) err('sources', `${s.id} does not say what it supports`);
  if (s.pmid && !/^\d{6,9}$/.test(s.pmid)) err('sources', `${s.id} pmid "${s.pmid}" is not a PubMed id`);
  if (s.doi && !/^10\.\d{4,9}\//.test(s.doi)) err('sources', `${s.id} doi "${s.doi}" is not a DOI`);
  if (s.url && !/^https:\/\//.test(s.url)) err('sources', `${s.id} url is not https`);
}
const cited = new Set();

/** Every *sourceIds list on obj must be non-empty where `need` says so, and resolve in `sources`. */
function refs(id, what, ids, sources, need = true) {
  if (!Array.isArray(ids) || (need && !ids.length)) return err(id, `${what} cites no sources`);
  const have = new Set(sources.map((s) => s.id));
  for (const s of ids) {
    cited.add(s);
    if (!catalogue.has(s)) err(id, `${what} cites unknown source "${s}"`);
    else if (!have.has(s)) err(id, `${what} cites "${s}", which is not in its sources`);
  }
}

function slugOk(id, what, slug, groups) {
  if (!taxonomy[slug]) return err(id, `${what}: "${slug}" is not a taxonomy key`);
  if (groups && !groups.includes(taxonomy[slug].group)) warn(id, `${what}: "${slug}" is in group "${taxonomy[slug].group}"`);
}

// ---------- hotspots ----------

const VIEWS = { plantar: [1, -1], dorsal: [1, 1], medial: [0, 1], lateral: [0, -1], posterior: [2, -1] };
// zoneOf() ids that a declared zone may sit on. 'other' is skin outside every finder patch.
const ZONE_OK = { achilles: ['heel'], skin: null };

const hotspots = H.hotspots;
if (hotspots.length < 12 || hotspots.length > 24) warn('hotspots', `${hotspots.length} hotspots (expected about 16)`);
const hotspotIds = new Set();

for (const h of hotspots) {
  const id = h.id || '(no id)';
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) err(id, 'id is not kebab-case');
  if (hotspotIds.has(id)) err(id, 'duplicate id');
  hotspotIds.add(id);

  if (!h.label || words(h.label) > 4) err(id, `label "${h.label}" is empty or longer than four words`);
  if (!zoneIds.includes(h.zone)) err(id, `zone "${h.zone}" is not in src/data/zones.ts`);
  if (!h.views?.length) err(id, 'no views');
  for (const v of h.views || []) if (!VIEWS[v]) err(id, `view "${v}" is not one of ${Object.keys(VIEWS).join(', ')}`);

  // anchor
  const p = h.anchor?.at;
  if (!Array.isArray(p) || p.length !== 3 || !p.every(Number.isFinite)) err(id, 'anchor.at is not three numbers');
  else {
    const [x, y, z] = p;
    if (z < 0 || z > 1.05 || y < 0 || y > 0.6 || Math.abs(x) > 0.25) err(id, `anchor [${p}] is outside the foot box (0<=z<=1.05, 0<=y<=0.6, |x|<=0.25)`);
    const d = skin.skinSDF(x, y, z);
    if (d > 0.001) err(id, `anchor is ${(d * 260).toFixed(1)} mm outside the skin`);
    else if (d < -0.008) err(id, `anchor is ${(-d * 260).toFixed(1)} mm under the skin (keep it on or just under)`);
    const n = skin.footNormal(x, y, z);
    if (!h.views?.some((v) => n[VIEWS[v]?.[0]] * VIEWS[v]?.[1] > 0.1))
      warn(id, `no listed view faces the skin normal [${n.map((v) => v.toFixed(2))}]`);
    const zone = skin.ZONE_IDS[skin.zoneOf(x, y, z, n)];
    const ok = zone === h.zone || zone === 'other' || ZONE_OK[h.zone] === null || ZONE_OK[h.zone]?.includes(zone);
    if (!ok) warn(id, `declared zone "${h.zone}" but the phantom puts the anchor in "${zone}"`);
    if (h.anchor.landmark) {
      const l = landmarks[h.anchor.landmark];
      if (!l) err(id, `landmark "${h.anchor.landmark}" is not a makePhantom() landmark`);
      else {
        const dist = Math.hypot(l[0] - x, l[1] - y, l[2] - z);
        if (dist > 0.2) warn(id, `anchor is ${(dist * 260).toFixed(0)} mm from its landmark`);
      }
    }
  }
  if (!h.anchor?.basis) err(id, 'anchor has no basis');
  if (!(h.radius > 0 && h.radius <= 0.1)) err(id, `radius ${h.radius} is outside (0, 0.1]`);

  // copy fields without sources: no numbers
  for (const [k, list] of [['structures', h.structures], ['feels', h.feels]])
    for (const t of list || []) if (/\d/.test(t)) err(id, `${k}: "${t}" has a number but no source`);
  if (/\d/.test(h.label || '')) err(id, `label has a number`);
  if (!h.structures?.length) err(id, 'no structures');
  if (!h.feels || h.feels.length < 3 || h.feels.length > 5) err(id, `feels has ${h.feels?.length ?? 0} phrases (3 to 5)`);

  const sources = h.sources || [];
  if (!sources.length) err(id, 'no sources');
  for (const s of sources) if (!catalogue.has(s.id)) err(id, `source ${s.id} is not in footSources`);

  // may be
  if (!h.mayBe || h.mayBe.length < 2 || h.mayBe.length > 5) err(id, `mayBe has ${h.mayBe?.length ?? 0} entries (2 to 5)`);
  const names = new Set();
  for (const m of h.mayBe || []) {
    if (!m.name || !m.what || !m.tell) err(id, `mayBe "${m.name}" is missing name, what or tell`);
    if (names.has(m.name)) err(id, `mayBe "${m.name}" is listed twice`);
    names.add(m.name);
    if (m.slug !== null) slugOk(id, `mayBe "${m.name}"`, m.slug, ['condition', 'wound']);
    refs(id, `mayBe "${m.name}"`, m.sourceIds, sources);
  }

  // helps and checks
  if (new Set(h.helps).size !== (h.helps || []).length) err(id, 'helps lists a slug twice');
  for (const s of h.helps || []) slugOk(id, 'helps', s, ['surgical', 'nonsurgical', 'wound', 'condition']);
  for (const s of h.helps || []) if (taxonomy[s]?.group === 'diagnostic') err(id, `helps: "${s}" is a diagnostic; list it under checks`);
  refs(id, 'helps', h.helpsSourceIds, sources, (h.helps || []).length > 0);
  if (h.checks) {
    for (const s of h.checks) {
      slugOk(id, 'checks', s);
      if (taxonomy[s] && taxonomy[s].group !== 'diagnostic') err(id, `checks: "${s}" is not a diagnostic`);
    }
    refs(id, 'checks', h.checksSourceIds, sources, h.checks.length > 0);
  }

  // call now
  const c = h.callNow;
  if (!c?.sign) err(id, 'callNow has no sign');
  if (!['same-day', 'emergency'].includes(c?.action)) err(id, `callNow action "${c?.action}"`);
  refs(id, 'callNow', c?.sourceIds, sources);

  checkCopy(id, h);
  console.log(`ok    ${id}: ${h.mayBe?.length ?? 0} may-be, ${(h.helps || []).length} helps, ${sources.length} sources`);
}

for (const u of H.urgentSigns || []) {
  if (!['same-day', 'emergency'].includes(u.action)) err('urgentSigns', `action "${u.action}"`);
  refs('urgentSigns', `"${u.sign}"`, u.sourceIds, H.urgentSources);
  checkCopy('urgentSigns', u);
}
if (!(H.urgentSigns || []).some((u) => u.action === 'emergency')) err('urgentSigns', 'no emergency sign');

// ---------- pressure patterns ----------

const regions = [...P.pressureRegions];
const typical = P.pressurePatterns.find((p) => p.id === 'typical');
if (!typical) err('patterns', 'no typical pattern');
const patternIds = new Set();
const EPS = 0.005;

for (const pat of P.pressurePatterns) {
  const id = `pattern ${pat.id}`;
  if (patternIds.has(pat.id)) err(id, 'duplicate id');
  patternIds.add(pat.id);
  if (!pat.label || words(pat.label) > 4) err(id, `label "${pat.label}" is empty or longer than four words`);
  if (/\d/.test(pat.label || '')) err(id, 'label has a number');
  if (!pat.what) err(id, 'no what');
  const sources = pat.sources || [];
  refs(id, 'what', pat.whatSourceIds, sources);
  if (!pat.loadBasis) err(id, 'no loadBasis');

  const got = (pat.load || []).map((l) => l.region);
  if (got.join() !== regions.join()) err(id, `load regions are [${got.join(', ')}], expected [${regions.join(', ')}]`);
  for (const l of pat.load || []) {
    const t = P.typicalLevels[l.region];
    if (!(l.level >= 0 && l.level <= 1)) err(id, `${l.region}: level ${l.level} is outside 0 to 1`);
    const dir = l.vsTypical;
    if (dir === 'higher' && !(l.level > t + EPS)) err(id, `${l.region}: marked higher but ${l.level} is not above typical ${t}`);
    if (dir === 'lower' && !(l.level < t - EPS)) err(id, `${l.region}: marked lower but ${l.level} is not below typical ${t}`);
    if ((dir === 'same' || dir === 'not-reported') && Math.abs(l.level - t) > EPS) err(id, `${l.region}: marked ${dir} but ${l.level} differs from typical ${t}`);
    if (!['higher', 'lower', 'same', 'not-reported'].includes(dir)) err(id, `${l.region}: vsTypical "${dir}"`);
    refs(id, `load ${l.region}`, l.sourceIds, sources, dir !== 'not-reported');
  }

  for (const hs of pat.linkedTo?.hotspots || []) if (!hotspotIds.has(hs)) err(id, `linkedTo hotspot "${hs}" does not exist`);
  for (const s of pat.linkedTo?.slugs || []) slugOk(id, 'linkedTo', s);
  for (const s of pat.helps || []) slugOk(id, 'helps', s, ['surgical', 'nonsurgical', 'wound', 'condition']);
  refs(id, 'helps', pat.helpsSourceIds, sources, (pat.helps || []).length > 0);
  checkCopy(id, pat);
  console.log(`ok    ${id}: ${pat.load.filter((l) => l.vsTypical === 'higher' || l.vsTypical === 'lower').length} regions shifted, ${sources.length} sources`);
}
if (P.pressurePatterns.length < 4) warn('patterns', `${P.pressurePatterns.length} patterns (expected about 6)`);

for (const s of catalogue.keys()) if (!cited.has(s)) warn('sources', `${s} is never cited`);

console.log(`\n${hotspots.length} hotspots, ${P.pressurePatterns.length} pressure patterns, ${catalogue.size} sources`);
console.log(`${errors} errors, ${warns} warnings`);
process.exit(errors ? 1 : 0);
