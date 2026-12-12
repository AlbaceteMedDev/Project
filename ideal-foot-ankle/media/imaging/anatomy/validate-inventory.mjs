#!/usr/bin/env node
/* Checks the soft-tissue anatomy inventory: region files in ./regions/*.json and, when present,
 * the merged ./inventory.json. Exits non-zero on any error.
 *
 *   node media/imaging/anatomy/validate-inventory.mjs            all region files (+ inventory.json)
 *   node media/imaging/anatomy/validate-inventory.mjs veins      one region file
 *
 * What it enforces
 * - Shape of every structure (see FIELDS below) and enum values.
 * - Unique structure ids across all files; every id referenced in relations, branches,
 *   tributaries, parent, accompanies or path anchors resolves to a structure, a bone landmark
 *   exported by ../phantom/bones.mjs, a newLandmarks entry, or a bone id.
 * - Every numeric size has a range and sources; every source cited exists in the file's sources
 *   with a url, pmid or doi and a 'supports' sentence.
 * - Path geometry has at least two points for tubes and bands; offsets are in mm and plausible.
 * - Services named in clinical notes exist in ../../../scripts/service-taxonomy.json.
 * - Plain-language fields avoid banned claims.
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = join(HERE, '..', '..', '..');
const only = process.argv[2];

const SYSTEMS = ['vein', 'artery', 'nerve', 'lymphatic', 'muscle', 'tendon', 'tendonSheath', 'ligament', 'retinaculum', 'fascia', 'aponeurosis', 'septum', 'fat', 'bursa', 'capsule', 'synovialRecess', 'cartilage', 'fibrocartilage', 'skin', 'nail', 'other'];
const KINDS = ['tube', 'band', 'sheet', 'volume', 'pad', 'sac', 'network'];
const LAYERS = [1, 2, 3, 4, 5, 6, 7];
const REL = ['superficial-to', 'deep-to', 'medial-to', 'lateral-to', 'anterior-to', 'posterior-to', 'dorsal-to', 'plantar-to', 'proximal-to', 'distal-to', 'accompanies', 'passes-through', 'passes-under', 'passes-over', 'between', 'crosses', 'inserts-on', 'arises-from', 'drains-into', 'branches-from', 'pierces', 'contained-in', 'wraps'];
const BANNED = /\b(guarantee|cure[sd]?|painless|pain-free|miracle|best|world-class|cutting-edge)\b/i;

let errors = 0;
let warnings = 0;
const err = (f, m) => { errors++; console.log(`ERROR ${f}: ${m}`); };
const warn = (f, m) => { warnings++; console.log(`warn  ${f}: ${m}`); };

const bones = await import(join(HERE, '..', 'phantom', 'bones.mjs'));
const landmarkNames = new Set((bones.REST_LANDMARKS || []).map((l) => l.name));
const boneIds = new Set(bones.BONE_IDS || []);
let services = new Set();
try {
  const tax = JSON.parse(readFileSync(join(REPO, 'scripts', 'service-taxonomy.json'), 'utf8'));
  if (Array.isArray(tax)) for (const s of tax) services.add(typeof s === 'string' ? s : s.slug || s.id);
  else for (const k of Object.keys(tax)) services.add(k);
} catch (e) {
  warn('taxonomy', `could not read service-taxonomy.json (${e.message}); service links not checked`);
}

const dir = join(HERE, 'regions');
const files = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.json') && (!only || f === `${only}.json`)) : [];
if (!files.length) console.log('no region files yet');

const all = new Map(); // id -> { file, s }
const newLm = new Set();
const perFile = [];
for (const f of files) {
  let doc;
  try {
    doc = JSON.parse(readFileSync(join(dir, f), 'utf8'));
  } catch (e) {
    err(f, `invalid JSON: ${e.message}`);
    continue;
  }
  perFile.push([f, doc]);
  for (const lm of doc.newLandmarks || []) {
    if (!lm.id || !lm.bone || !lm.description) err(f, `newLandmark needs id, bone, description: ${JSON.stringify(lm).slice(0, 120)}`);
    else if (!boneIds.has(lm.bone)) err(f, `newLandmark ${lm.id}: unknown bone ${lm.bone}`);
    if (!Array.isArray(lm.approx) || lm.approx.length !== 3) err(f, `newLandmark ${lm.id}: approx [x,y,z] in L units required`);
    newLm.add(lm.id);
  }
  for (const s of doc.structures || []) {
    if (!s.id) { err(f, 'structure without id'); continue; }
    if (all.has(s.id)) err(f, `duplicate id ${s.id} (also in ${all.get(s.id).file})`);
    all.set(s.id, { file: f, s });
  }
}

const resolves = (ref) => all.has(ref) || landmarkNames.has(ref) || newLm.has(ref) || boneIds.has(ref);

for (const [f, doc] of perFile) {
  if (!doc.region) err(f, 'missing region');
  const srcIds = new Set();
  for (const src of doc.sources || []) {
    if (!src.id) { err(f, 'source without id'); continue; }
    if (srcIds.has(src.id)) err(f, `duplicate source ${src.id}`);
    srcIds.add(src.id);
    if (!src.url && !src.pmid && !src.doi) err(f, `source ${src.id} needs url, pmid or doi`);
    if (!src.supports) err(f, `source ${src.id} needs a 'supports' sentence`);
  }
  const cite = (where, ids) => {
    if (!Array.isArray(ids) || !ids.length) { err(f, `${where}: sourceIds required`); return; }
    for (const id of ids) if (!srcIds.has(id)) err(f, `${where}: unknown source ${id}`);
  };
  for (const s of doc.structures || []) {
    const w = s.id;
    for (const k of ['name', 'plainName', 'system', 'layer', 'geometry', 'function', 'sourceIds']) if (s[k] === undefined) err(f, `${w}: missing ${k}`);
    if (s.system && !SYSTEMS.includes(s.system)) err(f, `${w}: system ${s.system} not in ${SYSTEMS.join('|')}`);
    if (s.layer !== undefined && !LAYERS.includes(s.layer)) err(f, `${w}: layer must be 1..7`);
    cite(w, s.sourceIds);
    const g = s.geometry || {};
    if (g.kind && !KINDS.includes(g.kind)) err(f, `${w}: geometry.kind ${g.kind} not in ${KINDS.join('|')}`);
    if (!g.kind) err(f, `${w}: geometry.kind required`);
    const path = g.path || [];
    if (['tube', 'band'].includes(g.kind) && path.length < 2) err(f, `${w}: ${g.kind} needs a path of >= 2 points`);
    if (['sheet', 'volume', 'pad', 'sac', 'network'].includes(g.kind) && path.length < 1 && !(g.anchors && g.anchors.length)) err(f, `${w}: ${g.kind} needs path or anchors`);
    for (const p of [...path, ...(g.anchors || [])]) {
      if (!p.anchor) { err(f, `${w}: path point without anchor`); continue; }
      if (!resolves(p.anchor)) err(f, `${w}: anchor ${p.anchor} is not a landmark, newLandmark, bone or structure id`);
      if (p.offsetMm) {
        if (!Array.isArray(p.offsetMm) || p.offsetMm.length !== 3) err(f, `${w}: offsetMm must be [x,y,z] mm`);
        else if (p.offsetMm.some((v) => Math.abs(v) > 60)) warn(f, `${w}: offset over 60 mm from ${p.anchor}; anchor to a nearer landmark`);
      }
    }
    for (const sizeKey of ['diameterMm', 'thicknessMm', 'widthMm', 'lengthMm']) {
      const v = g[sizeKey];
      if (v === undefined) continue;
      if (typeof v.value !== 'number' || !Array.isArray(v.range) || v.range.length !== 2) err(f, `${w}: geometry.${sizeKey} needs { value, range: [lo, hi], sourceIds }`);
      else {
        if (v.value < v.range[0] || v.value > v.range[1]) err(f, `${w}: ${sizeKey} value outside its range`);
        cite(`${w}.${sizeKey}`, v.sourceIds);
      }
    }
    if (['tube', 'band'].includes(g.kind) && !g.diameterMm && !g.thicknessMm) err(f, `${w}: ${g.kind} needs diameterMm or thicknessMm`);
    if (g.count !== undefined && !(Number.isInteger(g.count) && g.count >= 1)) err(f, `${w}: geometry.count must be a positive integer (2 for paired venae comitantes)`);
    for (const r of s.relations || []) {
      if (!REL.includes(r.type)) err(f, `${w}: relation type ${r.type} not in ${REL.join('|')}`);
      if (!r.target) err(f, `${w}: relation without target`);
      else if (!resolves(r.target)) err(f, `${w}: relation target ${r.target} unresolved`);
    }
    for (const k of ['branches', 'tributaries', 'accompanies', 'parent', 'drainsInto', 'origin', 'insertion']) {
      const v = s[k];
      if (v === undefined) continue;
      for (const ref of (Array.isArray(v) ? v : [v]).flatMap((x) => (typeof x === 'string' ? [x] : x && x.anchor ? [x.anchor] : []))) {
        if (!resolves(ref)) err(f, `${w}: ${k} ${ref} unresolved`);
      }
    }
    for (const c of s.clinical || []) {
      if (!c.note) err(f, `${w}: clinical entry needs a note`);
      for (const sv of c.services || []) if (services.size && !services.has(sv)) err(f, `${w}: service ${sv} not in the taxonomy`);
      if (c.sourceIds) cite(`${w}.clinical`, c.sourceIds);
    }
    for (const k of ['plainName', 'function', 'whatYouSee']) if (typeof s[k] === 'string' && BANNED.test(s[k])) err(f, `${w}: banned wording in ${k}`);
    if (typeof s.function === 'string' && s.function.length > 280) warn(f, `${w}: function text over 280 characters`);
    if (!s.modalities) warn(f, `${w}: no modalities appearance (mri/ct/us/xray)`);
    if (s.variation === undefined) warn(f, `${w}: no variation note`);
  }
}

const inv = join(HERE, 'inventory.json');
if (!only && existsSync(inv)) {
  try {
    const doc = JSON.parse(readFileSync(inv, 'utf8'));
    const n = (doc.structures || []).length;
    if (n !== all.size) err('inventory.json', `has ${n} structures, region files have ${all.size}`);
  } catch (e) {
    err('inventory.json', `invalid JSON: ${e.message}`);
  }
}

const bySystem = {};
for (const { s } of all.values()) bySystem[s.system] = (bySystem[s.system] || 0) + 1;
console.log(`${files.length} region file(s), ${all.size} structures, ${newLm.size} new landmarks; by system ${JSON.stringify(bySystem)}`);
console.log(`${errors} errors, ${warnings} warnings`);
process.exit(errors ? 1 : 0);
