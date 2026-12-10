#!/usr/bin/env node
/* Imaging library build.
 *
 *   node media/imaging/build.mjs [--case atlas] [--series <id>[,<id>...]] [--draft]
 *                                [--out <dir>] [--voxel <mm>] [--threads <n>] [--format webp|avif]
 *                                [--no-export] [--no-sheets]
 *
 * For now it builds the atlas (normal anatomy) only. For each series it writes grayscale PNG
 * masters (slice stacks as 000.png, 001.png, ...), a series.json with geometry and overlays in
 * image pixel coordinates, then exports web images with a byte report, contact sheets per
 * modality and an overlay check picture. --draft bakes at 1 mm without supersampling and uses
 * coarser simulation grids, for fast previews.
 *
 * Output: <out>/<case>/, where <out> is --out, else $IMAGING_OUT, else media/imaging/.cache/out
 * (ignored by git).
 */
import { mkdirSync, writeFileSync, existsSync, rmSync, readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { loadPhantom, writeGray, writeRGB, pad3, MM, L_MM, v3, ROOT, makePlane } from './modalities/common.mjs';
import { bakeVolume } from './volume.mjs';
import { renderXray, viewProjector, VIEWS, muVolume } from './modalities/xray.mjs';
import { renderCtStack, applyWindow, WINDOWS } from './modalities/ct.mjs';
import { renderMriStack, SEQUENCES } from './modalities/mri.mjs';
import { renderUS, PROBES } from './modalities/us.mjs';
import { renderSection, SECTIONS } from './modalities/section.mjs';
import { seriesPlanes } from './modalities/slices.mjs';
import {
  surveyStructures, projectionLabels, sliceLabels, usLabels, VISIBLE, hvAngle, imAngle, mearyAngle, calcanealPitch,
  tnCoverage, thicknessAcross, regionOverlay, tissueExtent,
} from './overlays.mjs';
import { exportAll } from './export.mjs';
import { contactSheet, overlayCheck } from './sheets.mjs';

const NOTICE = "Illustration: computer-generated anatomy, not a patient's scan.";
const DEFAULT_OUT = process.env.IMAGING_OUT || join(ROOT, '.cache', 'out');

function args() {
  const a = process.argv.slice(2);
  const get = (k, d) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : d; };
  return {
    case: get('--case', 'atlas'),
    series: get('--series', null)?.split(',') ?? null,
    draft: a.includes('--draft'),
    out: get('--out', DEFAULT_OUT),
    voxel: get('--voxel', null),
    threads: Number(get('--threads', 3)),
    format: get('--format', 'webp'),
    export: !a.includes('--no-export'),
    sheets: !a.includes('--no-sheets'),
  };
}

const t = () => performance.now();
const secs = (ms) => (ms / 1000).toFixed(1) + ' s';

async function main() {
  const opt = args();
  const T0 = t();
  const caseMod = await import(pathToFileURL(join(ROOT, 'cases', `${opt.case}.mjs`)).href);
  const C = caseMod.default;
  const out = join(opt.out, C.id);
  mkdirSync(out, { recursive: true });
  const timings = {};
  const ctx = await loadPhantom(C.state || {});
  console.log(`phantom: ${ctx.path.replace(ROOT + '/', '')}; ${Object.keys(ctx.phantom.sdf || {}).length} structures`);
  let t1 = t();
  const survey = surveyStructures(ctx, C.state || {});
  timings.survey = t() - t1;
  console.log(`structure survey: ${Object.keys(survey).length} structures in ${secs(timings.survey)}`);
  const voxelMm = Number(opt.voxel ?? (opt.draft ? 1.0 : 0.5));
  t1 = t();
  const vol = await bakeVolume(C.state || {}, { voxelMm, supersample: opt.draft ? 0 : 2, threads: opt.threads, log: (m) => console.log(m) });
  timings.bake = t() - t1;
  timings.bakeDetail = vol.stats;
  console.log(`volume: ${vol.dims.join('x')} at ${voxelMm} mm ${vol.stats.cached ? '(cache, baked in ' + secs(vol.stats.ms) + ')' : ''}`);

  const want = (id) => !opt.series || opt.series.some((s) => id === s || id.startsWith(s));
  const manifest = { id: C.id, title: C.title, notice: NOTICE, draft: opt.draft, voxelMm, series: [] };
  const checks = [];
  for (const S of C.series) {
    if (!want(S.id)) continue;
    const ts = t();
    let entries = [];
    if (S.modality === 'xray') entries = [await buildXray(S, vol, ctx, survey, out, opt)];
    else if (S.modality === 'ct') entries = await buildCt(S, vol, ctx, survey, out, opt);
    else if (S.modality === 'mri') entries = await buildMri(S, vol, ctx, survey, out, opt);
    else if (S.modality === 'us') entries = [await buildUs(S, ctx, survey, out, opt)];
    else if (S.modality === 'section') entries = [await buildSection(S, ctx, survey, out, opt)];
    const ms = t() - ts;
    timings[S.id] = ms;
    for (const e of entries) {
      e.renderMs = Math.round(ms / entries.length);
      manifest.series.push(e);
      writeFileSync(join(out, e.id, 'series.json'), JSON.stringify(e, null, 1));
      console.log(`${e.id.padEnd(30)} ${String(e.slices).padStart(3)} image(s) ${e.width}x${e.height}  ${secs(ms / entries.length)}`);
    }
  }
  // drop the big attenuation volume
  delete vol._mu;
  // a partial run (--series) keeps the other series of an earlier run in the manifest
  const mPath = join(out, 'manifest.json');
  if (opt.series && existsSync(mPath)) {
    try {
      const old = JSON.parse(readFileSync(mPath, 'utf8'));
      const fresh = new Map(manifest.series.map((e) => [e.id, e]));
      const merged = [];
      for (const e of old.series || []) merged.push(fresh.get(e.id) || e);
      for (const e of manifest.series) if (!merged.some((q) => q.id === e.id)) merged.push(e);
      manifest.series = merged;
    } catch { /* unreadable: start a new manifest */ }
  }
  writeFileSync(mPath, JSON.stringify(manifest, null, 1));

  if (opt.export) {
    t1 = t();
    const rep = await exportAll(out, join(out, 'web'), {
      format: opt.format,
      modalityOf: (d) => manifest.series.find((s) => s.id === d)?.modality,
      log: (m) => console.log('  ' + m),
    });
    timings.export = t() - t1;
    writeFileSync(join(out, `export-report-${opt.format}.json`), JSON.stringify(rep, null, 1));
  }
  if (opt.sheets) {
    t1 = t();
    await makeSheets(out, manifest);
    await makeOverlayCheck(out, manifest, opt);
    timings.sheets = t() - t1;
  }
  timings.total = t() - T0;
  if (!opt.series) writeFileSync(join(out, 'summary.json'), JSON.stringify(summarise(manifest, timings, out, opt), null, 1));
  const tj = {};
  for (const [k, v] of Object.entries(timings)) tj[k] = typeof v === 'number' ? Math.round(v) : v;
  writeFileSync(join(out, opt.series ? 'timings-partial.json' : 'timings.json'), JSON.stringify(tj, null, 1));
  console.log(`total ${secs(timings.total)}`);
}

/* ---------- summary ---------- */

/** Normal ranges the atlas measurements are checked against (spec 7 and the usual clinical cut-offs). */
const TARGETS = {
  hva: { max: 12, text: 'under 12 deg (normal)' },
  ima: { max: 9, text: 'under 9 deg (normal)' },
  'tn-coverage': { max: 7, text: 'under 7 deg (normal talonavicular coverage)' },
  'calcaneal-pitch': { min: 18, max: 30, text: '18-30 deg' },
  meary: { min: -6, max: 6, text: 'within 6 deg of a straight line' },
  'plantar-fascia-thickness': { max: 4, text: 'under 4 mm at the insertion' },
  'achilles-thickness': { max: 6, text: 'under 6 mm anteroposterior' },
};

/** summary.json: series list, image sizes, exported bytes per image and per series, build time per
 * modality, measured values against their targets, and the labelled structures. */
function summarise(manifest, timings, out, opt) {
  let rep = null;
  try { rep = JSON.parse(readFileSync(join(out, `export-report-${opt.format}.json`), 'utf8')); } catch { /* no export */ }
  const exp = new Map((rep?.series || []).map((r) => [r.series, r]));
  const byMod = {};
  const labelled = new Map();
  const measures = [];
  const series = manifest.series.map((s) => {
    const st = s.stages['normal/normal'];
    const ids = new Set();
    for (const l of st.overlays.labels || []) ids.add(l.id);
    for (const sl of st.overlays.slices || []) for (const l of sl.labels) ids.add(l.id);
    for (const sl of st.overlays.slices || []) for (const l of sl.labels) if (!labelled.has(l.id)) labelled.set(l.id, l.text);
    for (const l of st.overlays.labels || []) if (!labelled.has(l.id)) labelled.set(l.id, l.text);
    for (const m of st.overlays.measures || []) {
      const key = m.id || m.kind;
      const tg = TARGETS[key] || null;
      const v = typeof m.value === 'number' ? m.value : null;
      measures.push({
        series: s.id, id: key, label: m.label, value: v, unit: m.unit || null, text: m.text || null,
        target: tg ? tg.text : null, ok: tg && v !== null ? (tg.min === undefined || v >= tg.min) && (tg.max === undefined || v <= tg.max) : null,
      });
    }
    byMod[s.modality] = (byMod[s.modality] || 0) + (s.renderMs || 0) * (s.slices > 0 ? 1 : 1);
    const e = exp.get(s.id);
    return {
      id: s.id, modality: s.modality, view: s.view || null, plane: s.plane || null,
      sequence: s.sequence ? s.sequence.label : null, window: s.window ? s.window.name : null,
      width: s.width, height: s.height, pixelSpacingMm: s.pixelSpacingMm, slices: s.slices, keySlice: s.keySlice,
      labelledStructures: ids.size,
      export: e ? {
        format: e.format, quality: e.quality, firstImageBytes: e.firstBytes, seriesBytes: e.bytes,
        perImageBytes: e.files.map((f) => f.bytes),
        withinBudget: e.firstBytes <= 70 * 1024 && e.bytes <= 700 * 1024,
      } : null,
      renderMs: s.renderMs,
    };
  });
  // build time per modality: series render times (each multi-window or multi-sequence series counted once)
  const modMs = {};
  for (const S of Object.keys(timings)) {
    const e = manifest.series.find((q) => q.id === S || q.id.startsWith(S + '-'));
    if (e && typeof timings[S] === 'number') modMs[e.modality] = (modMs[e.modality] || 0) + timings[S];
  }
  const r = (v) => Math.round(v);
  return {
    case: manifest.id, draft: manifest.draft, voxelMm: manifest.voxelMm, notice: manifest.notice,
    seriesCount: series.length,
    images: series.reduce((a, s) => a + s.slices, 0),
    series,
    bytes: rep ? { total: rep.bytes, withinLibraryBudget: rep.withinLibraryBudget, allSeriesWithinBudget: series.every((s) => !s.export || s.export.withinBudget) } : null,
    timingsMs: {
      byModality: Object.fromEntries(Object.entries(modMs).map(([k, v]) => [k, r(v)])),
      survey: r(timings.survey || 0), bake: r(timings.bake || 0), export: r(timings.export || 0), sheets: r(timings.sheets || 0), total: r(timings.total || 0),
    },
    measurements: measures,
    labelledStructures: { count: labelled.size, list: [...labelled.entries()].map(([id, text]) => ({ id, text })).sort((a, b) => a.id.localeCompare(b.id)) },
  };
}

/* ---------- per modality ---------- */

function seriesDir(out, id) {
  const d = join(out, id);
  if (existsSync(d)) for (const f of readdirSync(d)) if (/\.png$|series\.json$/.test(f)) rmSync(join(d, f));
  mkdirSync(d, { recursive: true });
  return d;
}

function altText(modality, what, labels) {
  const names = labels.slice(0, 6).map((l) => l.text.toLowerCase());
  return `${NOTICE} ${what} of a normal right foot and ankle${names.length ? ', showing the ' + names.join(', ') : ''}.`;
}

async function buildXray(S, vol, ctx, survey, out, opt) {
  const r = await renderXray(vol, ctx, S.view, { draft: opt.draft, threads: opt.threads });
  const dir = seriesDir(out, S.id);
  await writeGray(join(dir, '000.png'), r.img, r.w, r.h);
  const geom = { kind: 'projection', w: r.w, h: r.h, project: r.proj.project, pixelMm: r.proj.pixelMm, magnification: r.proj.magnification, slab: r.proj.slab };
  const labels = projectionLabels(ctx, survey, geom, { visible: VISIBLE.xray, exclude: S.labelExclude || [], image: { img: r.img, w: r.w, h: r.h } });
  const measures = [];
  for (const m of S.measures || []) {
    const fn = { hva: hvAngle, ima: imAngle, meary: mearyAngle, 'calcaneal-pitch': calcanealPitch, 'tn-coverage': tnCoverage, 'fracture-gap': fractureGap }[m];
    const v = fn && fn(ctx, survey, geom);
    if (v) measures.push(v);
  }
  return {
    id: S.id, modality: 'xray', view: S.view, viewLabel: VIEWS[S.view].label, plane: null, sequence: null, window: null,
    width: r.w, height: r.h, pixelSpacingMm: r.proj.pixelMm, sliceSpacingMm: null, slices: 1, keySlice: 0,
    geometry: { source: r.proj.source, sidMm: 1000 },
    stages: { 'normal/normal': { src: `${S.id}/000.png`, overlays: { pain: null, treated: null, labels, measures }, alt: altText('xray', VIEWS[S.view].label + ' radiograph', labels) } },
  };
}

/** Labels for every slice of a stack, from the key slice outwards: a structure already named on
 * several slices of the stack gives way a little to one not yet named (the key slice is ranked as
 * if alone), so scrolling the stack names more of the anatomy. */
function stackLabels(ctx, survey, planes, key, opts) {
  const seen = new Map(), labels = new Array(planes.length);
  const order = planes.map((_, i) => i).sort((a, b) => Math.abs(a - key) - Math.abs(b - key) || a - b);
  for (const i of order) {
    labels[i] = sliceLabels(ctx, survey, planes[i], { ...opts, seen, repeatPenalty: 2, repeatCap: 6 });
    for (const l of labels[i]) seen.set(l.id, (seen.get(l.id) || 0) + 1);
  }
  return planes.map((p, i) => ({ index: i, positionMm: Math.round(p.positionMm * 10) / 10, labels: labels[i] }));
}

function keyIndex(planes, key) {
  if (!key) return Math.floor(planes.length / 2);
  let best = 0, bd = 1e9;
  planes.forEach((p, i) => { const d = Math.abs(v3.dot(v3.sub(key, p.center), p.n)); if (d < bd) { bd = d; best = i; } });
  return best;
}

async function buildCt(S, vol, ctx, survey, out, opt) {
  const g = S.geometry(ctx.phantom, survey);
  let planes = seriesPlanes({ plane: S.plane, fovMm: S.fovMm, centre: g.centre, range: g.range, spacingMm: S.spacingMm, size: 448, u: g.u, v: g.v });
  const hu = renderCtStack(vol, ctx, planes, { draft: opt.draft, seedSalt: S.id });
  const key = keyIndex(planes, g.key);
  const res = [];
  for (const win of S.windows) {
    const id = `${S.id}-${win}`;
    const dir = seriesDir(out, id);
    for (let i = 0; i < planes.length; i++) {
      const p = planes[i];
      await writeGray(join(dir, pad3(i) + '.png'), applyWindow(hu[i], p.w, p.h, WINDOWS[win], p.pixelMm, win), p.w, p.h);
    }
    const sl = stackLabels(ctx, survey, planes, key, { visible: VISIBLE[`ct-${win}`], max: win === 'bone' ? 10 : 12 });
    res.push({
      id, modality: 'ct', view: null, plane: S.plane, sequence: null, window: { name: win, ...WINDOWS[win] },
      width: 448, height: 448, pixelSpacingMm: planes[0].pixelMm, sliceThicknessMm: 1, sliceSpacingMm: S.spacingMm, slices: planes.length, keySlice: key,
      planeGeometry: { normal: planes[0].n, u: planes[0].u, v: planes[0].v, fovMm: S.fovMm, centres: planes.map((p) => p.center) },
      stages: { 'normal/normal': { src: `${id}/{NNN}.png`, overlays: { pain: null, treated: null, labels: sl[key].labels, measures: sliceMeasures(S, ctx, survey, planes[key]), slices: sl }, alt: altText('ct', `CT, ${S.plane}, ${win} window`, sl[key].labels) } },
    });
  }
  return res;
}

async function buildMri(S, vol, ctx, survey, out, opt) {
  const g = S.geometry(ctx.phantom, survey);
  const planes = seriesPlanes({ plane: S.plane, fovMm: S.fovMm, centre: g.centre, range: g.range, spacingMm: S.spacingMm, size: 448, u: g.u, v: g.v });
  const imgs = renderMriStack(vol, ctx, planes, S.sequences, { draft: opt.draft, seedSalt: S.id });
  const key = keyIndex(planes, g.key);
  const res = [];
  const sl = stackLabels(ctx, survey, planes, key, { visible: VISIBLE.mri, max: 14 });
  for (const seq of S.sequences) {
    const id = `${S.id}-${seq}`;
    const dir = seriesDir(out, id);
    for (let i = 0; i < planes.length; i++) await writeGray(join(dir, pad3(i) + '.png'), imgs[seq][i], 448, 448);
    const measures = sliceMeasures(S, ctx, survey, planes[key]);
    res.push({
      id, modality: 'mri', view: S.label || null, plane: S.plane, sequence: { id: seq, label: SEQUENCES[seq].label, TR: SEQUENCES[seq].TR, TE: SEQUENCES[seq].TE, TI: SEQUENCES[seq].TI ?? null },
      window: null, width: 448, height: 448, pixelSpacingMm: planes[0].pixelMm, sliceThicknessMm: 3, sliceSpacingMm: S.spacingMm,
      slices: planes.length, keySlice: key,
      planeGeometry: { normal: planes[0].n, u: planes[0].u, v: planes[0].v, fovMm: S.fovMm, centres: planes.map((p) => p.center) },
      stages: { 'normal/normal': { src: `${id}/{NNN}.png`, overlays: { pain: null, treated: null, labels: sl[key].labels, measures, slices: sl }, alt: altText('mri', `MRI, ${SEQUENCES[seq].label}, ${S.label || S.plane}`, sl[key].labels) } },
    });
  }
  return res;
}

async function buildUs(S, ctx, survey, out, opt) {
  const r = renderUS(ctx, S.probe, { draft: opt.draft });
  const dir = seriesDir(out, S.id);
  await writeGray(join(dir, '000.png'), r.img, r.w, r.h);
  const geom = { kind: 'us', w: r.w, h: r.h, project: r.project, unproject: r.unproject, layout: r.layout };
  const labels = usLabels(ctx, survey, r, PROBES[S.probe].labels || {});
  const measures = [];
  for (const m of S.measures || []) {
    const v = usMeasure(m, ctx, survey, geom, r);
    if (v) measures.push(v);
  }
  return {
    id: S.id, modality: 'us', view: PROBES[S.probe].label, plane: null, sequence: null, window: null,
    width: r.w, height: r.h, pixelSpacingMm: 1 / r.layout.scale, sliceSpacingMm: null, slices: 1, keySlice: 0,
    probe: { frequencyMHz: 15, footprintMm: r.layout.widthMm, depthMm: r.layout.depthMm, origin: r.frame.origin, beam: r.frame.beam, lateral: r.frame.lat },
    imageArea: { x: r.layout.x0, y: r.layout.y0, w: r.layout.iw, h: r.layout.ih },
    stages: { 'normal/normal': { src: `${S.id}/000.png`, overlays: { pain: null, treated: null, labels, measures }, alt: altText('us', 'Ultrasound, ' + PROBES[S.probe].label, labels) } },
  };
}

/** Lesion measurements shared by every modality (geometry from the posed phantom). */
function fractureGap(ctx, survey, geom) {
  return tissueExtent(ctx, ['fractureLine', 'fracture'], geom, { id: 'fracture-gap', label: 'Fracture gap', kind: 'gap' });
}
function neuromaSize(ctx, survey, geom) {
  return tissueExtent(ctx, ['neuroma'], geom, { id: 'neuroma-size', label: 'Neuroma size', kind: 'size' });
}
const LESION_MEASURES = { 'fracture-gap': fractureGap, 'neuroma-size': neuromaSize };

/** Measurements on the key slice of a CT or MRI series. */
function sliceMeasures(S, ctx, survey, plane) {
  const geom = { kind: 'slice', w: plane.w, h: plane.h, plane };
  return (S.measures || []).map((m) => LESION_MEASURES[m] && LESION_MEASURES[m](ctx, survey, geom)).filter(Boolean);
}

function findId(survey, re) {
  const s = Object.values(survey).find((q) => re.test(q.id)) || Object.values(survey).find((q) => re.test(q.name));
  return s ? s.id : null;
}

/** Ultrasound measurements: thickness across the structure along the beam (image vertical). */
function usMeasure(kind, ctx, survey, geom, r) {
  const L = r.layout;
  if (kind === 'plantar-fascia-thickness') {
    const id = findId(survey, /^plantar-aponeurosis(-central-part)?$/i) || findId(survey, /plantar.?fascia|aponeurosis/i);
    if (!id) return null;
    // at the insertion: 5 mm distal to where the fascia leaves the calcaneus; scan columns for the
    // most proximal column with fascia, then step 5 mm distally
    const f = ctx.phantom.sdf[id];
    let first = null;
    for (let x = L.x0; x < L.x0 + L.iw; x += 1) {
      let hit = false;
      for (let y = L.y0; y < L.y0 + L.ih; y += 1) { const p = r.unproject(x, y); if (f(p[0], p[1], p[2]) < 0) { hit = true; break; } }
      if (hit) { first = x; break; }
    }
    if (first === null) return null;
    const x = first + 5 * L.scale;
    let y0 = null;
    for (let y = L.y0; y < L.y0 + L.ih; y++) { const p = r.unproject(x, y); if (f(p[0], p[1], p[2]) < 0) { y0 = y; break; } }
    if (y0 === null) return null;
    return thicknessAcross(ctx, id, geom, [x, y0 + 1], [0, 1], { id: 'plantar-fascia-thickness', label: 'Plantar fascia thickness' });
  }
  if (kind === 'achilles-thickness') {
    // the tendon itself, not the Achilles part of Kager's fat pad
    const id = findId(survey, /^(calcaneal|achilles)-tendon$/i) || findId(survey, /calcaneal tendon|achilles tendon/i);
    if (!id) return null;
    const x = L.x0 + L.iw / 2;
    const f = ctx.phantom.sdf[id];
    let y0 = null;
    for (let y = L.y0; y < L.y0 + L.ih; y++) { const p = r.unproject(x, y); if (f(p[0], p[1], p[2]) < 0) { y0 = y; break; } }
    if (y0 === null) return null;
    return thicknessAcross(ctx, id, geom, [x, y0 + 1], [0, 1], { id: 'achilles-thickness', label: 'Achilles AP thickness' });
  }
  if (LESION_MEASURES[kind]) return LESION_MEASURES[kind](ctx, survey, geom);
  return null;
}

async function buildSection(S, ctx, survey, out, opt) {
  const r = renderSection(ctx, S.section, { draft: opt.draft });
  const dir = seriesDir(out, S.id);
  await writeRGB(join(dir, '000.png'), r.rgb, r.w, r.h);
  const geom = { kind: 'slice', w: r.w, h: r.h, plane: r.plane };
  const structs = sliceLabels(ctx, survey, r.plane, { visible: VISIBLE.section, max: 6, minAreaMm2: 1 });
  // structure labels only where no layer label already names the tissue (the bone is a layer)
  const boneLayer0 = r.layers.some((l) => l.id === 'cortical');
  // (the bone layers already carry the name of the bone each sample belongs to)
  const boneLayer = boneLayer0 || r.layers.some((l) => l.bone);
  const labels = [...r.layers.map((l) => ({ id: 'layer-' + l.id.replace('@', '-'), text: l.text, x: l.x, y: l.y })), ...structs.filter((s) => !/nail|skin/i.test(s.id) && !(boneLayer && /phalanx|metatarsal|sesamoid/i.test(s.text)))];
  return {
    id: S.id, modality: 'section', view: SECTIONS[S.section].label, plane: null, sequence: null, window: null,
    width: r.w, height: r.h, pixelSpacingMm: r.plane.pixelMm, sliceSpacingMm: null, slices: 1, keySlice: 0,
    stages: { 'normal/normal': { src: `${S.id}/000.png`, overlays: { pain: null, treated: null, labels, measures: [] }, alt: `${NOTICE} ${SECTIONS[S.section].label}, a labelled illustration.` } },
  };
}

/* ---------- review pictures ---------- */

async function makeSheets(out, manifest) {
  const by = (m) => manifest.series.filter((s) => s.modality === m);
  const caption = (s, extra = '') => `${s.id}${extra}`;
  const xr = by('xray').map((s) => ({ file: join(out, s.id, '000.png'), caption: caption(s) }));
  if (xr.length) await contactSheet(join(out, 'sheet-xray.jpg'), xr, { cols: 4, title: 'Radiographs (atlas, normal)' });
  for (const [mod, file, title] of [['ct', 'sheet-ct.jpg', 'CT (atlas, normal): key slice and neighbours'], ['mri', 'sheet-mri.jpg', 'MRI (atlas, normal): key slice and neighbours']]) {
    const tiles = [];
    for (const s of by(mod)) {
      const n = s.slices, k = s.keySlice;
      const picks = [Math.max(0, k - Math.round(n * 0.25)), k, Math.min(n - 1, k + Math.round(n * 0.25))];
      for (const i of picks) tiles.push({ file: join(out, s.id, pad3(i) + '.png'), caption: `${s.id} #${i}${i === k ? ' (key)' : ''}` });
    }
    if (tiles.length) await contactSheet(join(out, file), tiles, { cols: 6, title });
  }
  const us = by('us').map((s) => ({ file: join(out, s.id, '000.png'), caption: caption(s) }));
  if (us.length) await contactSheet(join(out, 'sheet-us.jpg'), us, { cols: 2, title: 'Ultrasound (atlas, normal)' });
  const se = by('section').map((s) => ({ file: join(out, s.id, '000.png'), caption: caption(s) }));
  if (se.length) await contactSheet(join(out, 'sheet-section.jpg'), se, { cols: 3, title: 'Anatomical sections (atlas)' });
}

async function makeOverlayCheck(out, manifest, opt = {}) {
  const pick = (id) => manifest.series.find((s) => s.id === id);
  const items = [];
  const ctxP = await loadPhantom({});
  const L = ctxP.phantom.landmarks || {};
  // demonstration regions, described as a case would describe them: a painful plantar heel
  // around the fascia origin, and a treated (shockwave) zone along the proximal fascia
  const heelPain = { landmark: L.medialCalcanealTubercle ? 'medialCalcanealTubercle' : null, center: L.medialCalcanealTubercle ? null : [0.02, 0.035, 0.09], radiusMm: 14, featherMm: 4 };
  const mct = L.medialCalcanealTubercle || [0.02, 0.035, 0.09];
  const treated = { shape: 'capsule', a: v3.add(mct, [0, -4 * MM, 4 * MM]), b: v3.add(mct, [0, -4 * MM, 26 * MM]), radiusMm: 7, featherMm: 3 };
  const geomOf = (s) => {
    if (s.modality === 'xray') {
      const pr = viewProjector(ctxP.phantom, s.view, { draft: opt.draft });
      return { kind: 'projection', w: pr.w, h: pr.h, project: pr.project, pixelMm: pr.pixelMm };
    }
    if (s.modality === 'us') {
      const r = renderUS(ctxP, s.id.replace(/^us-/, ''), { draft: true });
      return { kind: 'us', w: r.w, h: r.h, project: r.project, unproject: r.unproject, layout: r.layout };
    }
    const g = s.planeGeometry;
    const plane = makePlane({ center: g.centres[s.keySlice], u: g.u, v: g.v, widthMm: g.fovMm, heightMm: g.fovMm, w: s.width, h: s.height });
    return { kind: 'slice', w: s.width, h: s.height, plane };
  };
  const add = (id, caption, regions = {}) => {
    const s = pick(id);
    if (!s) return;
    const st = s.stages['normal/normal'];
    const file = join(out, s.id, pad3(s.keySlice) + '.png');
    const extra = {};
    for (const [k, region] of Object.entries(regions)) extra[k] = regionOverlay(ctxP, region, geomOf(s));
    items.push({ file, caption, overlays: { ...st.overlays, ...extra } });
  };
  add('xray-foot-dp', 'DP: bone labels, HVA, IMA, TN coverage');
  add('xray-foot-lat', 'Lateral: labels, calcaneal pitch, Meary, heel pain area', { pain: heelPain });
  add('xray-ankle-mortise', 'Mortise: labels');
  add('mri-sag-pdfs', 'MRI sagittal PD-FS: labels, heel pain area', { pain: heelPain });
  add('ct-cor-bone', 'CT coronal bone: key-slice labels');
  add('us-plantar-fascia-long', 'US plantar heel: labels, pain and treated areas', { pain: heelPain, treated });
  add('mri-ax-t1', 'MRI axial T1: key-slice labels');
  add('us-interspace3-short', 'US 3rd interspace short axis: labels');
  add('section-nail-transverse', 'Nail transverse section: layer labels');
  if (items.length) await overlayCheck(join(out, 'overlay-check.jpg'), items, { cols: 3 });
}

main().catch((e) => { console.error(e); process.exit(1); });
