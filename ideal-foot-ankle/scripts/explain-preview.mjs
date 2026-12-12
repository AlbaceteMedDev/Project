// Preview explainer diagrams without a site build.
//   node scripts/explain-preview.mjs [slug,slug|all] [out-dir]
// Writes <out-dir>/explain.html (each scene in both states, labels and markers, plus its card crop)
// and <out-dir>/<slug>.jpg screenshots taken with the pre-installed Playwright Chromium.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'src');
const { sceneSvg, pointsOf, eyebrow } = await import(join(src, 'explain/render.ts'));
const css = readFileSync(join(src, 'styles/explain.css'), 'utf8');
const arg = process.argv[2] ?? 'all';
const out = resolve(process.argv[3] ?? join(root, '.explain-preview'));
mkdirSync(out, { recursive: true });
const slugs = arg === 'all' ? readdirSync(join(src, 'explain/scenes')).filter((f) => f.endsWith('.ts')).map((f) => f.slice(0, -3)) : arg.split(',');

const page = (body) => `<!doctype html><meta charset=utf-8><style>
body{margin:0;background:#05070b;color:#c5cad3;font:16px system-ui;padding:24px}
.xp{margin:0 0 20px;border:1px solid #2a303c;border-radius:16px;padding:16px;max-width:1100px}
.eb{color:#7cc4ff;margin:0 0 8px} ol{margin:8px 0 0;font-size:15px;line-height:1.5}
.tile{width:420px;aspect-ratio:3/2;padding:0;overflow:hidden}.tile svg{height:100%}
${css}</style>${body}`;

const require = createRequire(join(root, 'package.json'));
const { chromium } = require('playwright');
const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1180, height: 900 }, deviceScaleFactor: 1 });
let all = '';
for (const slug of slugs) {
  const scene = (await import(join(src, `explain/scenes/${slug}.ts`))).default;
  if (scene.slug !== slug) throw new Error(`${slug}.ts exports slug "${scene.slug}"`);
  let body = `<h2>${slug}</h2>`;
  for (const st of ['a', 'b']) {
    body += `<section class="xp" data-state="${st}"><p class="eb">${eyebrow[scene.kind]} · ${scene.states[st]}</p>${sceneSvg(scene, { uid: `${slug}-${st}`, variant: 'feature' })}<ol>${pointsOf(scene, st).map((p) => `<li>${p.text}</li>`).join('')}</ol></section>`;
  }
  body += `<div class="xp tile" data-state="b">${sceneSvg(scene, { uid: `${slug}-t`, variant: 'tile' })}</div>`;
  all += body;
  const file = join(out, `${slug}.html`);
  writeFileSync(file, page(body));
  await tab.goto('file://' + file);
  await tab.waitForTimeout(700);
  await tab.screenshot({ path: join(out, `${slug}.jpg`), fullPage: true, type: 'jpeg', quality: 80 });
  console.log(join(out, `${slug}.jpg`));
}
writeFileSync(join(out, 'explain.html'), page(all));
await browser.close();
