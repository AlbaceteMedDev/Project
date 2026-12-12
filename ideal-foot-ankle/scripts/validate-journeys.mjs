// Validates src/data/journeys/*.ts (see src/data/journeys/types.ts for the rules).
//   node scripts/validate-journeys.mjs            -> all journeys
//   node scripts/validate-journeys.mjs bunion     -> named ids only
// Exit code 1 on any ERROR. WARN lines need a human look but do not fail.
import { readdirSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const dir = new URL('../src/data/journeys/', import.meta.url);
const taxonomy = JSON.parse(readFileSync(new URL('./service-taxonomy.json', import.meta.url), 'utf8'));
const only = process.argv.slice(2);
const files = readdirSync(dir).filter((f) => f.endsWith('.ts') && f !== 'types.ts' && f !== 'index.ts');

let errors = 0;
let warns = 0;
const err = (id, msg) => { errors++; console.log(`ERROR ${id}: ${msg}`); };
const warn = (id, msg) => { warns++; console.log(`WARN  ${id}: ${msg}`); };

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

function texts(obj, path = '') {
  const out = [];
  if (typeof obj === 'string') out.push([path, obj]);
  else if (Array.isArray(obj)) obj.forEach((v, i) => out.push(...texts(v, `${path}[${i}]`)));
  else if (obj && typeof obj === 'object')
    for (const [k, v] of Object.entries(obj)) {
      if (['sources', 'sourceIds', 'id', 'url', 'pmid', 'doi', 'services', 'tasks'].includes(k)) continue;
      out.push(...texts(v, path ? `${path}.${k}` : k));
    }
  return out;
}

const atKey = (s) => (s.at ? `${s.at.value}${s.at.unit}` : null);

for (const file of files) {
  const fileId = file.replace(/\.ts$/, '');
  if (only.length && !only.includes(fileId)) continue;
  let j;
  try {
    j = (await import(pathToFileURL(new URL(file, dir).pathname).href)).default;
  } catch (e) {
    err(fileId, `cannot import: ${e.message}`);
    continue;
  }
  if (!j || typeof j !== 'object') { err(fileId, 'no default export'); continue; }
  const id = j.id;
  if (id !== fileId) err(fileId, `id "${id}" does not match the file name`);

  for (const s of j.services || []) if (!taxonomy[s]) err(id, `service "${s}" is not in scripts/service-taxonomy.json`);
  if (!j.services?.length) err(id, 'services is empty');

  const sources = new Map();
  for (const s of j.sources || []) {
    if (sources.has(s.id)) err(id, `duplicate source id ${s.id}`);
    sources.set(s.id, s);
    if (!s.url && !s.pmid && !s.doi) err(id, `source ${s.id} has no url, pmid or doi`);
    if (!s.supports) err(id, `source ${s.id} does not say what it supports`);
  }
  const used = new Set();
  const ref = (where, ids) => {
    for (const sid of ids || []) {
      used.add(sid);
      if (!sources.has(sid)) err(id, `${where}: unknown source "${sid}"`);
    }
  };

  const tasks = new Map((j.plan?.tasks || []).map((t) => [t.id, t]));
  if (!tasks.size) err(id, 'plan has no tasks');
  for (const t of tasks.values()) {
    ref(`task ${t.id}`, t.sourceIds);
    for (const k of ['what', 'when', 'why']) if (!t[k]) err(id, `task ${t.id} has no "${k}"`);
  }

  const paths = j.paths || [];
  const left = paths.find((p) => p.id === 'left-alone');
  const followed = paths.find((p) => p.id === 'plan-followed');
  if (!left) err(id, 'no left-alone path');
  if (!followed) err(id, 'no plan-followed path');

  for (const p of paths) {
    if (p.kind === 'natural-history' && p.services?.length) err(id, `path ${p.id}: natural history must not list services`);
    if (p.kind === 'treatment') {
      if (!p.services?.length) warn(id, `path ${p.id}: treatment path lists no services`);
      for (const s of p.services || []) {
        if (!taxonomy[s]) err(id, `path ${p.id}: service "${s}" is not in the taxonomy`);
        else if (!j.services.includes(s) && !j.services.some((js) => taxonomy[js]?.related?.includes(s)))
          warn(id, `path ${p.id}: service "${s}" is not one of the journey's services or their related services`);
      }
    }
    if (!p.stages?.length) err(id, `path ${p.id} has no stages`);
    const seen = new Set();
    for (const st of p.stages || []) {
      const where = `${p.id}/${st.id}`;
      if (seen.has(st.id)) err(id, `${where}: duplicate stage id`);
      seen.add(st.id);
      if (!st.imaging?.length) err(id, `${where}: no imaging instructions`);
      if (!st.anatomy) err(id, `${where}: no anatomy list`);
      ref(where, st.sourceIds);
      if (p.kind === 'natural-history' || p.adherence === 'partial')
        if (!st.likelihood) err(id, `${where}: left-alone and partly-followed stages need a likelihood`);
      for (const t of st.tasks || []) if (!tasks.has(t)) err(id, `${where}: unknown task "${t}"`);
      for (const m of st.measures || []) {
        ref(`${where} measure ${m.id}`, m.sourceIds);
        if (!m.sourceIds?.length) err(id, `${where}: measure ${m.id} has no source`);
        if (m.range && (m.value < m.range[0] || m.value > m.range[1])) err(id, `${where}: measure ${m.id} value ${m.value} is outside its range`);
      }
      const stageText = [st.title, st.seeing, st.means, st.feels || ''].join(' ');
      if (/\d/.test(stageText.replace(/\b(1st|2nd|3rd|[4-5]th)\b/g, '')) && !st.sourceIds?.length)
        err(id, `${where}: text has a number but the stage cites no source`);
    }
  }

  if (left && followed) {
    const a = new Set(left.stages.map(atKey).filter(Boolean));
    const shared = followed.stages.map(atKey).filter((k) => k && a.has(k));
    if (shared.length < 3) warn(id, `left-alone and plan-followed share only ${shared.length} time points; the viewer compares them week by week`);
  }

  for (const [where, t] of texts({ title: j.title, problemArea: j.problemArea, plan: j.plan, paths: j.paths, caveat: j.caveat })) {
    for (const [re, name] of BANNED) if (re.test(t)) err(id, `${where}: banned phrase (${name}): "${t.slice(0, 90)}"`);
    if (FEAR.test(t)) err(id, `${where}: states a severe outcome as certain: "${t.slice(0, 90)}"`);
    if (/\d+\s*(%|percent)/i.test(t) && !/sourceIds/.test(where)) {
      // percentages are allowed only where the enclosing stage or task cites sources; the stage check above covers stage text
    }
  }

  if (!j.caveat || !/own/i.test(j.caveat)) err(id, 'caveat must tell the reader their podiatrist sets their own plan and timeline');
  if (!j.signoff || j.signoff.status !== 'pending') warn(id, 'signoff.status is not pending');
  if ((j.signoff?.checklist || []).length < 3) err(id, 'signoff checklist has fewer than 3 items');
  for (const s of sources.keys()) if (!used.has(s)) warn(id, `source ${s} is never cited`);
  console.log(`ok    ${id}: ${paths.length} paths, ${paths.reduce((n, p) => n + (p.stages?.length || 0), 0)} stages, ${sources.size} sources`);
}

console.log(`\n${errors} errors, ${warns} warnings`);
process.exit(errors ? 1 : 0);
