/* Converts PNG masters to web images (WebP or AVIF) at the spec sizes and reports bytes.
 *
 *   node media/imaging/export.mjs <masters dir> <web dir> [--format webp|avif]
 *
 * Sizes (spec 3.5): CT and MRI slices 448 x 448; radiographs long edge at most 1200 px;
 * ultrasound 640 x 480; sections at most 1200 px. Budgets: first image of a series at most 70 KB,
 * all slices of one series stage at most 700 KB, whole library at most 60 MB. When a series is
 * over budget the quality steps down until it fits (deterministic: same input, same output).
 */
import { readdirSync, statSync, mkdirSync, existsSync, writeFileSync } from 'node:fs';
import { join, basename, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sharp } from './modalities/common.mjs';

export const BUDGET = { first: 70 * 1024, series: 700 * 1024, library: 60 * 1024 * 1024 };

export const SIZES = {
  ct: { w: 448, h: 448 },
  mri: { w: 448, h: 448 },
  us: { w: 640, h: 480 },
  xray: { long: 1200 },
  section: { long: 1200 },
};

async function encode(src, { modality, format, quality }) {
  let img = sharp(src);
  const meta = await img.metadata();
  const s = SIZES[modality] || { long: 1200 };
  if (s.w && (meta.width !== s.w || meta.height !== s.h)) img = img.resize(s.w, s.h, { fit: 'fill', kernel: 'lanczos3' });
  else if (s.long && Math.max(meta.width, meta.height) > s.long) img = img.resize({ width: meta.width >= meta.height ? s.long : null, height: meta.height > meta.width ? s.long : null, kernel: 'lanczos3' });
  const gray = meta.channels === 1 || modality !== 'section';
  if (gray) img = img.toColourspace('b-w');
  if (format === 'avif') return img.avif({ quality, effort: 4, chromaSubsampling: gray ? '4:0:0' : '4:2:0' }).toBuffer();
  return img.webp({ quality, effort: 6, smartSubsample: !gray }).toBuffer();
}

/**
 * Export one series folder of numbered PNG masters (000.png, 001.png ...).
 * Returns { series, files: [{ file, bytes }], bytes, firstBytes, quality, withinBudget }.
 */
export async function exportSeries(srcDir, dstDir, { modality, format = 'webp', quality = null, series = basename(srcDir) } = {}) {
  const files = readdirSync(srcDir).filter((f) => /^\d{3}\.png$/.test(f)).sort();
  let q = quality ?? (modality === 'section' ? 82 : modality === 'xray' ? 80 : 74);
  let out;
  for (;;) {
    out = [];
    for (const f of files) out.push({ file: f.replace(/\.png$/, '.' + format), buf: await encode(join(srcDir, f), { modality, format, quality: q }) });
    const total = out.reduce((s, o) => s + o.buf.length, 0);
    const first = out.length ? out[0].buf.length : 0;
    if ((total <= BUDGET.series && first <= BUDGET.first) || q <= 40) break;
    q -= 6;
  }
  mkdirSync(dstDir, { recursive: true });
  for (const o of out) writeFileSync(join(dstDir, o.file), o.buf);
  const bytes = out.reduce((s, o) => s + o.buf.length, 0);
  const firstBytes = out.length ? out[0].buf.length : 0;
  return {
    series, modality, format, quality: q, count: out.length,
    files: out.map((o) => ({ file: o.file, bytes: o.buf.length })),
    bytes, firstBytes, withinBudget: bytes <= BUDGET.series && firstBytes <= BUDGET.first,
  };
}

/** Export every series folder under a masters dir; modality from series.json when present. */
export async function exportAll(mastersDir, webDir, { format = 'webp', modalityOf = () => null, log = () => {} } = {}) {
  const report = { format, series: [], bytes: 0 };
  for (const d of readdirSync(mastersDir).sort()) {
    const p = join(mastersDir, d);
    if (!statSync(p).isDirectory() || !existsSync(join(p, '000.png'))) continue;
    const modality = modalityOf(d) || d.split('-')[0];
    const r = await exportSeries(p, join(webDir, d), { modality, format });
    report.series.push(r);
    report.bytes += r.bytes;
    log(`${d.padEnd(34)} ${String(r.count).padStart(3)} x  first ${(r.firstBytes / 1024).toFixed(1).padStart(6)} KB  series ${(r.bytes / 1024).toFixed(1).padStart(7)} KB  q${r.quality}${r.withinBudget ? '' : '  OVER BUDGET'}`);
  }
  report.withinLibraryBudget = report.bytes <= BUDGET.library;
  log(`library ${(report.bytes / 1024 / 1024).toFixed(2)} MB (${report.series.length} series)`);
  return report;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const [src, dst] = process.argv.slice(2);
  const fi = process.argv.indexOf('--format');
  const format = fi > 0 ? process.argv[fi + 1] : 'webp';
  const r = await exportAll(src, dst, { format, log: console.log });
  writeFileSync(join(dst, `export-report-${format}.json`), JSON.stringify(r, null, 1));
}

export { extname };
