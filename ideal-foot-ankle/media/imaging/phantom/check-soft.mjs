#!/usr/bin/env node
/* Checks of the soft-tissue layer (spec 3.1, 7, 11.2).
 *
 *   node media/imaging/phantom/check-soft.mjs [--out DIR]
 *
 * Per structure: presence (own volume and the volume it wins after precedence), path length, the
 * fraction of it inside bone, the minimum depth under the skin. Tendons: distance from the tendon
 * end to its insertion landmark and from its course to each pulley landmark. Measurements at
 * reference points: Achilles AP thickness 4 cm above its insertion, plantar fascia thickness at the
 * calcaneal attachment, heel pad and forefoot pad thickness, skin thickness, soft tissue over the
 * dorsum of the midfoot, minimum skin cover of every bone. Each lesion kind is built once and checked where it should appear.
 * Writes report.json and coverage.json; exits non-zero on failure.
 */

import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { makePhantom, TISSUES, TISSUE_LIST, BONE_IDS, MM } from './index.mjs';

const arg = (k, d) => {
  const i = process.argv.indexOf(`--${k}`);
  return i > 0 ? process.argv[i + 1] : d;
};
const OUT = arg('out', '/tmp/claude-0/s/884931219025/scratchpad/imaging/out/soft');
mkdirSync(OUT, { recursive: true });
const t0 = Date.now();
const T = TISSUES;
const ph = makePhantom({});
const L = ph.landmarks;
const mm = (v) => v / MM;
const r1 = (v) => Math.round(v * 10) / 10;
const BONE_T = new Set([T.cortical, T.cancellous, T.marrow, T.cartilage, T.jointFluid]);
const failures = [];
const fail = (what) => failures.push(what);
const out = { tissue: 0, bone: -1, tex: 0, structure: null };
const q = (x, y, z) => { out.structure = null; return ph.query(x, y, z, out); };

/* ---------- per structure ---------- */
const soft = ph.soft.structs.filter((s) => s.box);
const structs = [];
for (const s of soft) {
  const f = ph.sdf[s.id];
  const b = s.box;
  const ext = [b[3] - b[0], b[4] - b[1], b[5] - b[2]];
  const vol = ext[0] * ext[1] * ext[2];
  const step = Math.min(1.0 * MM, Math.max(0.25 * MM, Math.cbrt(vol / 40000)));
  let own = 0, wins = 0, inBone = 0, inBoneMid = 0, minDepth = Infinity, outside = 0;
  // a tendon may run into bone only where it inserts: in-bone samples further than 6 mm from the end
  // of any of its branches count against it
  const branches = s.group === 'tendon' ? (s.branches || (s.path ? [s.path] : [])) : [];
  const fromEnd = (x, y, z) => {
    let best = Infinity, rest = 0;
    for (const B of branches) {
      const end = B[B.length - 1].s;
      for (const q of B) {
        const d = (q.p[0] - x) ** 2 + (q.p[1] - y) ** 2 + (q.p[2] - z) ** 2;
        if (d < best) { best = d; rest = end - q.s; }
      }
    }
    return rest;
  };
  for (let z = b[2] + step / 2; z < b[5]; z += step) for (let y = b[1] + step / 2; y < b[4]; y += step) for (let x = b[0] + step / 2; x < b[3]; x += step) {
    if (f(x, y, z) >= 0) continue;
    own++;
    const t = q(x, y, z);
    if (out.structure === s.id) wins++;
    if (BONE_T.has(t)) { inBone++; if (branches.length && fromEnd(x, y, z) > 6 * MM) inBoneMid++; }
    const depth = -ph.soft.skinMemo(x, y, z);
    if (depth < minDepth) minDepth = depth;
    if (depth < 0) outside++;
  }
  const v3 = step ** 3 / MM ** 3;
  const rec = {
    id: s.id, name: s.name, group: s.group, kind: s.kind, tissue: TISSUE_LIST[s.tissueId].key,
    volumeMm3: r1(own * v3), visibleMm3: r1(wins * v3), visibleFraction: own ? r1((wins / own) * 100) / 100 : 0,
    inBoneFraction: own ? Math.round((inBone / own) * 1000) / 1000 : 0,
    ...(branches.length ? { inBoneAwayFromInsertionFraction: own ? Math.round((inBoneMid / own) * 1000) / 1000 : 0 } : {}),
    pathMm: s.path && s.path.length_ ? r1(mm(s.path.length_)) : null,
    minDepthMm: own ? r1(mm(minDepth)) : null, outsideSkinFraction: own ? Math.round((outside / own) * 1000) / 1000 : 0,
  };
  const problems = [];
  if (!own) problems.push('no volume');
  else if (!wins) problems.push('never visible (overridden everywhere)');
  const isTL = ['tendon', 'ligament'].includes(s.group);
  // tendons may overlap bone only at their insertions; ligaments at both attachments; ligaments that
  // fill the narrow gap between two bones (interosseous, deep deltoid) are judged by their visible volume
  const between = /interosseous|deep-posterior-tibiotalar|cervical/.test(s.id);
  if (s.group === 'tendon') {
    if (rec.inBoneAwayFromInsertionFraction > 0.03) problems.push(`inside bone away from its insertion ${Math.round(rec.inBoneAwayFromInsertionFraction * 1000) / 10}% (max 3%)`);
  } else if (isTL && !between && rec.inBoneFraction > 0.4) problems.push(`inside bone ${Math.round(rec.inBoneFraction * 100)}% (max 40%)`);
  if (between && rec.visibleMm3 < 8) problems.push(`only ${rec.visibleMm3} mm3 visible between the bones`);
  const outMax = s.group === 'fat' ? 1 : s.group === 'muscle' ? 0.03 : ['fascia', 'retinaculum'].includes(s.group) ? 0.03 : 0.01;
  if (!s.overSkin && rec.outsideSkinFraction > outMax) problems.push(`outside the skin ${Math.round(rec.outsideSkinFraction * 100)}%`);
  rec.ok = problems.length === 0;
  if (problems.length) { rec.problems = problems; fail(`${s.id}: ${problems.join('; ')}`); }
  structs.push(rec);
}

/* ---------- tendons: pulleys and insertions ---------- */
const tendons = [];
for (const [id, m] of Object.entries(ph.soft.tendonMeta)) {
  const s = ph.soft.structs.find((x) => x.id === id);
  if (!s || m.network) continue;
  const S = s.path;
  const end = S[S.length - 1].p;
  const rec = { id, pathMm: r1(mm(S.length_)) };
  if (m.insertion) {
    const d = mm(Math.hypot(...end.map((v, i) => v - L[m.insertion][i])));
    const maxD = m.insertionMaxMm ?? 7;
    rec.insertion = { landmark: m.insertion, endToLandmarkMm: r1(d), maxMm: maxD, ok: d <= maxD };
    if (d > maxD) fail(`${id}: ends ${r1(d)} mm from its insertion ${m.insertion}`);
  }
  rec.pulleys = (m.pulleys || []).map((p) => {
    let best = Infinity;
    for (const qq of S) best = Math.min(best, mm(Math.hypot(...qq.p.map((v, i) => v - L[p.lm][i]))));
    const ok = best <= p.maxMm;
    if (!ok) fail(`${id}: passes ${r1(best)} mm from pulley ${p.lm} (max ${p.maxMm})`);
    return { landmark: p.lm, note: p.note, distanceMm: r1(best), maxMm: p.maxMm, ok };
  });
  tendons.push(rec);
}

/* ---------- measurements ---------- */
const meas = {};
const extentAlong = (f, p, dir, maxMm = 30) => {
  // length of the run of f < 0 through p along dir (mm)
  let a = 0, b = 0;
  const st = 0.05;
  while (a < maxMm && f(p[0] - dir[0] * a * MM, p[1] - dir[1] * a * MM, p[2] - dir[2] * a * MM) < 0) a += st;
  while (b < maxMm && f(p[0] + dir[0] * b * MM, p[1] + dir[1] * b * MM, p[2] + dir[2] * b * MM) < 0) b += st;
  return a + b;
};
const pathPointAtY = (S, y) => S.reduce((best, qq) => (Math.abs(qq.p[1] - y) < Math.abs(best.p[1] - y) ? qq : best), S[0]);
{
  const s = ph.soft.structs.find((x) => x.id === 'calcaneal-tendon');
  const ins = L.calcanealTuberosityMiddle;
  const qq = pathPointAtY(s.path, ins[1] + 40 * MM);
  const ap = extentAlong(ph.sdf['calcaneal-tendon'], qq.p, [0, 0, 1]);
  const wd = extentAlong(ph.sdf['calcaneal-tendon'], qq.p, [1, 0, 0], 40);
  const cover = mm(-ph.soft.skinMemo(...qq.p)) - ap / 2;
  meas.achilles4cm = { atMm: qq.p.map((v) => r1(mm(v))), apThicknessMm: r1(ap), widthMm: r1(wd), skinCoverMm: r1(cover), normalApMm: '4-6 (under 6)', ok: ap >= 4 && ap <= 6.5 };
  if (!meas.achilles4cm.ok) fail(`Achilles AP ${r1(ap)} mm`);
}
{
  const s = ph.soft.structs.find((x) => x.id === 'plantar-aponeurosis-central-part');
  const tub = L.medialCalcanealTubercle;
  const qq = s.path.reduce((best, x) => (Math.abs(x.p[2] - (tub[2] + 5 * MM)) < Math.abs(best.p[2] - (tub[2] + 5 * MM)) ? x : best), s.path[0]);
  const th = extentAlong(ph.sdf['plantar-aponeurosis-central-part'], qq.p, qq.up, 10);
  const wd = extentAlong(ph.sdf['plantar-aponeurosis-central-part'], qq.p, [1, 0, 0], 30);
  meas.plantarFasciaAttachment = { atMm: qq.p.map((v) => r1(mm(v))), thicknessMm: r1(th), widthMm: r1(wd), normalMm: '2-4 (under 4)', ok: th >= 2 && th <= 4 };
  if (!meas.plantarFasciaAttachment.ok) fail(`plantar fascia ${r1(th)} mm at the attachment`);
}
const firstBoneBelow = (x, y0, z, y1) => {
  for (let y = y0; y > y1; y -= 0.05 * MM) { const t = q(x, y, z); if (BONE_T.has(t)) return y; }
  return null;
};
const skinBelow = (x, y0, z) => {
  for (let y = y0; y > -0.01; y -= 0.05 * MM) if (ph.soft.skinMemo(x, y, z) > 0) return y;
  return 0;
};
{
  const ci = BONE_IDS.indexOf('calcaneus');
  // lowest point of the calcaneus under the tuberosity
  let low = null;
  for (let z = 5 * MM; z < 40 * MM; z += 0.5 * MM) for (let x = -20 * MM; x < 15 * MM; x += 0.5 * MM) {
    for (let y = 8 * MM; y < 30 * MM; y += 0.25 * MM) if (ph.sdf.calcaneus(x, y, z) < 0) { if (!low || y < low[1]) low = [x, y, z]; break; }
  }
  const sb = skinBelow(low[0], low[1], low[2]);
  const pad = mm(low[1] - sb);
  meas.heelPad = { underMm: low.map((v) => r1(mm(v))), thicknessMm: r1(pad), thicknessL: Math.round((pad / 260) * 1000) / 1000, targetL: '0.05-0.08', ok: pad >= 13 && pad <= 21 };
  if (!meas.heelPad.ok) fail(`heel pad ${r1(pad)} mm`);
  void ci;
}
meas.underMetatarsalHeads = [1, 2, 3, 4, 5].map((n) => {
  const p = n === 1 ? L.sesamoidMedial : L[`metatarsalHeadPlantar${n}`];
  const yb = firstBoneBelow(p[0], p[1] + 2 * MM, p[2], p[1] - 6 * MM) ?? p[1];
  let ylow = yb;
  for (let y = yb; y > 0; y -= 0.05 * MM) { if (!BONE_T.has(q(p[0], y, p[2]))) { ylow = y; break; } }
  const sb = skinBelow(p[0], ylow, p[2]);
  const th = mm(ylow - sb);
  const ok = th >= 0.03 * 260 * 0.85 && th <= 0.05 * 260;
  if (!ok) fail(`soft tissue under head ${n}: ${r1(th)} mm`);
  return { ray: n, thicknessMm: r1(th), thicknessL: Math.round((th / 260) * 1000) / 1000, targetL: '0.03-0.05', ok };
});
// dorsum of the midfoot: soft tissue from the skin down to the navicular, cuneiforms and bases of
// the metatarsals (skin, a thin fat layer, the extensor tendons): median 6-10 mm (target 6-9)
{
  const covers = [];
  for (const xm of [-5, 0, 5, 10, 15, 20]) for (const zm of [105, 115, 125, 135]) {
    let ys = null;
    for (let y = 140 * MM; y > 0; y -= 0.1 * MM) if (ph.soft.skinMemo(xm * MM, y, zm * MM) < 0) { ys = y; break; }
    if (ys === null) continue;
    const yb = firstBoneBelow(xm * MM, ys, zm * MM, ys - 30 * MM);
    if (yb !== null) covers.push(mm(ys - yb));
  }
  covers.sort((a, b) => a - b);
  const med = covers.length ? covers[Math.floor(covers.length / 2)] : NaN;
  meas.dorsalMidfootCover = { medianMm: r1(med), minMm: r1(covers[0]), maxMm: r1(covers[covers.length - 1]), n: covers.length, targetMm: '6-9 (median 6-10 passes)', ok: med >= 6 && med <= 10 };
  if (!meas.dorsalMidfootCover.ok) fail(`dorsal midfoot cover ${r1(med)} mm`);
}
meas.skinThicknessMm = Object.fromEntries([['heel', [0, 0.5, 20]], ['ball', [10, 0.5, 190]], ['dorsum', [5, 40, 130]], ['leg', [30, 120, 64]], ['toePulp', [30, 3, 240]]].map(([k, p]) => [k, r1(mm(ph.soft.dermisAt(...p.map((v) => v * MM))))]));

/* ---------- bone cover ---------- */
const boneCover = [];
// under a nail unit the cover of the distal phalanx is the nail bed and plate (about 2 mm), not the
// 0.012 L of the rest of the foot: a bone point whose way out (along the skin normal) passes through
// nail tissue is held to 1.5 mm instead
const NAIL_T = new Set([T.nailBed, T.nailPlate, T.nailMatrix, T.nailFold].filter((v) => v !== undefined));
function underNail(x, y, z) {
  const e = 0.3 * MM, f = ph.soft.skinMemo;
  const g = [f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)];
  const l = Math.hypot(...g) || 1;
  for (let k = 1; k <= 14; k++) {
    const p = [x + (g[0] / l) * k * 0.3 * MM, y + (g[1] / l) * k * 0.3 * MM, z + (g[2] / l) * k * 0.3 * MM];
    if (NAIL_T.has(q(...p))) return true;
  }
  return false;
}
for (const b of ph.bones) {
  const i = b.index;
  const bx = b.box;
  const st = 0.7 * MM;
  let min = Infinity, at = null, nailMin = Infinity;
  for (let z = bx[2]; z <= bx[5]; z += st) for (let y = bx[1]; y <= bx[4]; y += st) for (let x = bx[0]; x <= bx[3]; x += st) {
    const d = ph.sdf[`${b.id}.articular`](x, y, z);
    if (d > 0 || d < -st) continue;
    if (y > 0.55) continue; // the cut top of the leg
    let c = -ph.soft.skinMemo(x, y, z) + d;
    if (c < 0.012 && /^phalanxDistal/.test(b.id) && underNail(x, y, z)) { nailMin = Math.min(nailMin, c); continue; }
    if (c < min) { min = c; at = [x, y, z]; }
  }
  const ok = min >= 0.012 - 0.0004 && nailMin >= 1.5 * MM;
  if (!ok) fail(`${b.id}: skin cover ${r1(mm(min))} mm at ${at && at.map((v) => r1(mm(v)))}${nailMin < Infinity ? `, under the nail ${r1(mm(nailMin))} mm` : ''}`);
  boneCover.push({ bone: b.id, minCoverMm: r1(mm(min)), atMm: at && at.map((v) => r1(mm(v))), ...(nailMin < Infinity ? { underNailMinMm: r1(mm(nailMin)) } : {}), ok });
}

/* ---------- lesions: build each kind once ---------- */
function countIn(phx, c, halfMm, tissues, step = 0.5) {
  const o = { tissue: 0, bone: -1, tex: 0, structure: null };
  const n = {};
  for (const t of tissues) n[t] = 0;
  for (let z = -halfMm; z <= halfMm; z += step) for (let y = -halfMm; y <= halfMm; y += step) for (let x = -halfMm; x <= halfMm; x += step) {
    const t = phx.query(c[0] + x * MM, c[1] + y * MM, c[2] + z * MM, o);
    if (t in n) n[t]++;
  }
  return n;
}
const LESIONS = [
  { name: 'edema', state: { kind: 'edema', at: ['medialCalcanealTubercle', [0, -6, 6]], rMm: [9, 5, 12] }, c: ['medialCalcanealTubercle', [0, -6, 6]], tissue: 'edema', half: 8 },
  { name: 'tendinosis', state: { kind: 'tendinosis', structure: 'calcaneal-tendon', from: 0.62, to: 0.8, factor: 1.8 }, tissue: 'tendinosis', c: 'calcaneal-tendon@0.71', half: 8,
    extra: (phx) => { const s = phx.soft.structs.find((x) => x.id === 'calcaneal-tendon'); const qq = s.path.reduce((b, x) => (Math.abs(x.t - 0.71) < Math.abs(b.t - 0.71) ? x : b)); return { apMm: r1(extentAlong(phx.sdf['calcaneal-tendon'], qq.p, [0, 0, 1])) }; } },
  { name: 'neuroma', state: { kind: 'neuroma', structure: 'common-plantar-digital-nerve-3', at: 0.86, lengthMm: 10, diameterMm: 5 }, tissue: 'neuroma', c: 'common-plantar-digital-nerve-3@0.86', half: 7 },
  { name: 'bursal fluid', state: { kind: 'bursitis', structure: 'retrocalcaneal-bursa', radiiMm: [7, 6, 2.6] }, tissue: 'bursalFluid', c: ['calcanealTuberosityUpper', [3, -3, -1.0]], half: 8 },
  { name: 'osteophyte', state: { kind: 'osteophyte', at: { probe: 'talus', from: ['talarNeckLateral', [8, 0, 4]], dir: [0, 1, 0.3], out: 0.5 }, rMm: [3, 2, 3] }, tissue: 'osteophyte', c: { probe: 'talus', from: ['talarNeckLateral', [8, 0, 4]], dir: [0, 1, 0.3], out: 0.5 }, half: 5 },
  { name: 'fracture line', state: { kind: 'fracture', at: ['fifthMetatarsalStyloid', [5, 1, 8]], normal: [0.3, 0, 1], extentMm: 30, widthMm: 0.8 }, tissue: 'fractureLine', c: ['fifthMetatarsalStyloid', [5, 1, 8]], half: 6 },
  { name: 'callus', state: { kind: 'callus', at: 'metatarsal5.axisDistal', rMm: [7, 6, 9] }, tissue: 'callusImmature', c: 'metatarsal5.axisDistal', half: 9 },
  { name: 'plantar callus (hyperkeratosis)', state: { kind: 'hyperkeratosis', at: ['metatarsalHeadPlantar2', [0, -8, 0]], rMm: 7, thickMm: 1.4 }, tissue: 'hyperkeratosis', c: { skin: ['metatarsalHeadPlantar2', [0, -8, 0]], depth: 0.4 }, half: 6 },
  { name: 'scar', state: { kind: 'scar', path: [['metatarsalBase1', [0, 12, -4]], ['metatarsal1.axisDistal', [0, 12, 0]]], depthMm: 3 }, tissue: 'scar', c: { skin: ['metatarsal1.axisProximal', [0, 12, 0]], depth: 1.5 }, half: 6 },
  { name: 'tear gap', state: { kind: 'tear', structure: 'tibialis-posterior-tendon', at: 0.62, gapMm: 8 }, tissue: 'edema', c: 'tibialis-posterior-tendon@0.62', half: 6, gone: 'tendon' },
];
const lesions = [];
for (const Ls of LESIONS) {
  const phx = makePhantom({ lesions: [Ls.state] });
  const anchor = (phy) => {
    if (typeof Ls.c === 'string' && Ls.c.includes('@')) {
      const [id, t] = Ls.c.split('@');
      const s = phy.soft.structs.find((x) => x.id === id);
      return s.path.reduce((b, x) => (Math.abs(x.t - +t) < Math.abs(b.t - +t) ? x : b)).p;
    }
    return phy.soft.anchors.resolve(Ls.c);
  };
  const tId = T[Ls.tissue];
  const watch = [tId, T.tendon];
  const nL = countIn(phx, anchor(phx), Ls.half, watch);
  const n0 = countIn(ph, anchor(ph), Ls.half, watch);
  let ok = nL[tId] > 20 && nL[tId] > n0[tId] * 2 + 10;
  const rec = { lesion: Ls.name, state: Ls.state, voxelsWith: nL[tId], voxelsWithout: n0[tId] };
  if (Ls.gone === 'tendon') {
    // the tendon itself must be interrupted along its course at the gap
    const s = phx.soft.structs.find((x) => x.id === Ls.state.structure);
    const qq = s.path.reduce((b, x) => (Math.abs(x.t - 0.62) < Math.abs(b.t - 0.62) ? x : b));
    const o = { tissue: 0, bone: -1, tex: 0, structure: null };
    phx.query(...qq.p, o);
    rec.atGapCentre = o.structure;
    ok = ok && o.structure !== Ls.state.structure;
  }
  if (Ls.extra) { rec.normal = Ls.extra(ph); rec.lesion_ = Ls.extra(phx); ok = ok && rec.lesion_.apMm > rec.normal.apMm * 1.3; }
  rec.ok = ok;
  if (!ok) fail(`lesion ${Ls.name} not found where expected`);
  lesions.push(rec);
}

/* ---------- report ---------- */
const coverage = {};
for (const s of structs) coverage[s.id] = s.ok ? 'pass' : 'fail';
for (const id of ph.soft.emptySoft) coverage[id] = 'fail';
for (const id of ph.soft.emptySoft) fail(`${id}: no geometry`);
const report = {
  ok: failures.length === 0,
  seconds: Math.round((Date.now() - t0) / 100) / 10,
  counts: { structures: structs.length, byGroup: structs.reduce((a, s) => ((a[s.group] = (a[s.group] || 0) + 1), a), {}), passing: structs.filter((s) => s.ok).length },
  failures,
  measurements: meas,
  boneCover,
  tendons,
  lesions,
  structures: structs,
};
writeFileSync(join(OUT, 'report.json'), JSON.stringify(report, null, 1));
writeFileSync(join(OUT, 'coverage.json'), JSON.stringify(coverage, null, 1));
console.log(`check-soft: ${structs.length} structures, ${failures.length} failures, ${report.seconds} s`);
console.log(JSON.stringify(meas, null, 0));
for (const f of failures.slice(0, 60)) console.log('  FAIL', f);
process.exit(failures.length ? 1 : 0);
