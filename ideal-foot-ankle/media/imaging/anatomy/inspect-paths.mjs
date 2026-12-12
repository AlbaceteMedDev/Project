#!/usr/bin/env node
/* Resolves inventory paths into phantom coordinates and tests them against the current skeleton and
 * skin, so a reviewer can see whether a structure runs where its sources say.
 *
 *   node media/imaging/anatomy/inspect-paths.mjs <region> [structureId]   one region (or one structure)
 *   node media/imaging/anatomy/inspect-paths.mjs --all                     every region (summary only)
 *   add --json to print machine-readable output
 *
 * For every path point: world position in mm (x medial+, y up from the floor, z from the heel back),
 * depth under the skin in mm (negative = outside the skin), nearest bone and the signed distance to it
 * in mm (negative = inside bone). Straight segments between points are sampled too, so a path that
 * would cut through bone or leave the skin is flagged. Relations (superficial-to, medial-to, ...) are
 * tested heuristically: near the relation's `at` anchor when given, otherwise on path centroids.
 * Flags are review aids, not proof: a reviewer still checks against the sources.
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const asJson = args.includes('--json');
const all = args.includes('--all');
const pos = args.filter((a) => !a.startsWith('--'));
const [regionArg, onlyId] = pos;

const { makePhantom, MM, L_MM, BONE_IDS } = await import(join(HERE, '..', 'phantom', 'index.mjs'));
const ph = makePhantom({});
const LM = ph.landmarks;

const dir = join(HERE, 'regions');
const files = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.json')) : [];
const docs = files.map((f) => ({ f, doc: JSON.parse(readFileSync(join(dir, f), 'utf8')) }));
const byId = new Map();
const newLm = new Map();
for (const { doc } of docs) {
  for (const s of doc.structures || []) byId.set(s.id, s);
  for (const l of doc.newLandmarks || []) newLm.set(l.id, l.approx);
}

const boneCentroid = {};
for (const id of BONE_IDS) {
  const pts = Object.entries(LM).filter(([k]) => k.startsWith(id + '.') || k === id).map(([, p]) => p);
  if (pts.length) boneCentroid[id] = pts.reduce((a, p) => [a[0] + p[0] / pts.length, a[1] + p[1] / pts.length, a[2] + p[2] / pts.length], [0, 0, 0]);
}

const resolving = new Set();
function anchorPos(a) {
  if (LM[a]) return LM[a];
  if (newLm.has(a)) return newLm.get(a);
  if (boneCentroid[a]) return boneCentroid[a];
  if (byId.has(a) && !resolving.has(a)) {
    resolving.add(a);
    const pts = resolvePath(byId.get(a));
    resolving.delete(a);
    if (pts.length) return pts[Math.floor(pts.length / 2)];
  }
  return null;
}
function resolvePath(s) {
  const g = s.geometry || {};
  const out = [];
  for (const p of [...(g.path || []), ...(g.anchors || [])]) {
    const base = anchorPos(p.anchor);
    if (!base) continue;
    const o = p.offsetMm || [0, 0, 0];
    out.push([base[0] + o[0] * MM, base[1] + o[1] * MM, base[2] + o[2] * MM]);
  }
  return out;
}

function probe(p) {
  const depth = -ph.sdf.skin(p[0], p[1], p[2]) * L_MM;
  let best = Infinity;
  let bone = null;
  for (const id of BONE_IDS) {
    const d = ph.sdf[id](p[0], p[1], p[2]);
    if (d < best) { best = d; bone = id; }
  }
  return { depth, bone, boneDist: best * L_MM };
}

const mm = (p) => p.map((v) => +(v * L_MM).toFixed(1));
const centroid = (pts) => pts.reduce((a, p) => [a[0] + p[0] / pts.length, a[1] + p[1] / pts.length, a[2] + p[2] / pts.length], [0, 0, 0]);
const nearestTo = (pts, q) => pts.reduce((b, p) => (Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < Math.hypot(b[0] - q[0], b[1] - q[1], b[2] - q[2]) ? p : b), pts[0]);

function checkRelation(s, pts, r) {
  const t = byId.get(r.target);
  let tp = t ? resolvePath(t) : null;
  if (!tp || !tp.length) {
    const a = anchorPos(r.target);
    if (!a) return { ok: null, why: 'target not resolvable' };
    tp = [a];
  }
  const at = r.at ? anchorPos(r.at) : null;
  const a = at ? nearestTo(pts, at) : centroid(pts);
  const b = at ? nearestTo(tp, at) : centroid(tp);
  const d = [(a[0] - b[0]) * L_MM, (a[1] - b[1]) * L_MM, (a[2] - b[2]) * L_MM];
  const cmp = {
    'medial-to': d[0] > 0, 'lateral-to': d[0] < 0, 'dorsal-to': d[1] > 0, 'plantar-to': d[1] < 0,
    'anterior-to': d[2] > 0, 'posterior-to': d[2] < 0,
    'superficial-to': probe(a).depth < probe(b).depth, 'deep-to': probe(a).depth > probe(b).depth,
  }[r.type];
  if (cmp === undefined) return { ok: null, why: 'not testable geometrically' };
  return { ok: cmp, why: `delta mm [x ${d[0].toFixed(1)}, y ${d[1].toFixed(1)}, z ${d[2].toFixed(1)}]${at ? ' near ' + r.at : ' (centroids)'}` };
}

function inspect(s) {
  const pts = resolvePath(s);
  const g = s.geometry || {};
  const unresolved = [...(g.path || []), ...(g.anchors || [])].filter((p) => !anchorPos(p.anchor)).map((p) => p.anchor);
  const points = pts.map((p) => ({ mm: mm(p), ...probe(p) }));
  const flags = [];
  const radius = ((g.diameterMm && g.diameterMm.value) || (g.thicknessMm && g.thicknessMm.value) || 1) / 2;
  const boneOK = ['tendon', 'ligament', 'capsule', 'fibrocartilage', 'synovialRecess', 'cartilage'].includes(s.system) ? -0.5 : radius * 0.5;
  points.forEach((q, i) => {
    if (q.depth < 0) flags.push(`point ${i} is ${(-q.depth).toFixed(1)} mm outside the skin`);
    if (q.boneDist < -0.5) flags.push(`point ${i} is ${(-q.boneDist).toFixed(1)} mm inside ${q.bone}`);
    else if (q.boneDist < boneOK && !['ligament', 'capsule', 'tendon', 'fibrocartilage', 'synovialRecess', 'cartilage'].includes(s.system)) flags.push(`point ${i} only ${q.boneDist.toFixed(1)} mm from ${q.bone}`);
  });
  let length = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    length += Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * L_MM;
    for (let k = 1; k < 8; k++) {
      const t = k / 8;
      const p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
      const q = probe(p);
      if (q.boneDist < -1) { flags.push(`segment ${i - 1}-${i} cuts ${(-q.boneDist).toFixed(1)} mm into ${q.bone}; add a path point`); break; }
      if (q.depth < -0.5) { flags.push(`segment ${i - 1}-${i} leaves the skin by ${(-q.depth).toFixed(1)} mm; add a path point`); break; }
    }
  }
  const relations = (s.relations || []).map((r) => ({ type: r.type, target: r.target, at: r.at, ...checkRelation(s, pts, r) }));
  for (const r of relations) if (r.ok === false) flags.push(`relation ${r.type} ${r.target} fails: ${r.why}`);
  if (unresolved.length) flags.push(`unresolved anchors: ${unresolved.join(', ')}`);
  return { id: s.id, system: s.system, lengthMm: +length.toFixed(1), points, relations, flags };
}

const targets = all ? docs : docs.filter((d) => d.f === `${regionArg}.json`);
if (!targets.length) {
  console.log(`usage: inspect-paths.mjs <region> [id] | --all  (regions: ${files.map((f) => f.replace('.json', '')).join(', ') || 'none yet'})`);
  process.exit(1);
}
const results = [];
for (const { f, doc } of targets) {
  for (const s of doc.structures || []) {
    if (onlyId && s.id !== onlyId) continue;
    results.push({ region: f.replace('.json', ''), ...inspect(s) });
  }
}
if (asJson) {
  console.log(JSON.stringify(results, null, 1));
} else {
  for (const r of results) {
    if (all && !r.flags.length) continue;
    console.log(`\n${r.region} / ${r.id} (${r.system}) length ${r.lengthMm} mm`);
    if (!all || onlyId) {
      r.points.forEach((p, i) => console.log(`  p${i} [${p.mm.join(', ')}] depth ${p.depth.toFixed(1)} mm, nearest bone ${p.bone} ${p.boneDist.toFixed(1)} mm`));
      for (const rel of r.relations) console.log(`  ${rel.ok === null ? '?' : rel.ok ? 'ok' : 'FAIL'} ${rel.type} ${rel.target}: ${rel.why}`);
    }
    for (const fl of r.flags) console.log(`  ! ${fl}`);
  }
  const flagged = results.filter((r) => r.flags.length).length;
  console.log(`\n${results.length} structures, ${flagged} with flags`);
}
