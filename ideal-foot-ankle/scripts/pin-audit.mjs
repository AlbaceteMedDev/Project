#!/usr/bin/env node
/**
 * Pin audit: for review by a person. For every service page with a self-check, prints each sign and the
 * spot on the diagram its letter points at, from the build's /service-plan.json (the same signPins call
 * SelfCheck makes), and checks the built page draws the same pins.
 *
 *   how   name     the sign says the label's full name (without its bracketed term)
 *         word     the sign says the distinctive word the label's name ends on
 *         none     the sign names no labelled part, so it takes no letter
 *
 * A sign pinned by name or word makes a claim about that part; read those lines against the sign.
 * Bone labels are flagged when the sign does not name the bone, and a letter on a sign that names no
 * part, or a lettered pin on the problem, is flagged too (the tests fail on all of these).
 *
 * Usage: node scripts/pin-audit.mjs [dist]    (dist defaults to IFA_DIST, else dist/)
 */
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname);
const distDir = resolve(process.argv[2] ?? process.env.IFA_DIST ?? join(root, 'dist'));
const planFile = join(distDir, 'service-plan.json');
if (!existsSync(planFile)) {
  console.error(`pin-audit: no ${planFile}; build the site first.`);
  process.exit(1);
}
const plan = JSON.parse(readFileSync(planFile, 'utf8'));

/** Same tests as tests/services.spec.ts: a label names a bone; a sign names it. */
const BONE = /\b(bones?|calcaneus|talus|tibia|fibula|metatarsals?|phalanx|phalanges|sesamoids?|navicular|cuboid|cuneiforms?)\b/i;
const DENY = new Set(['toe', 'toes', 'foot', 'feet', 'heel', 'bone', 'bones', 'joint', 'skin']);
const plain = (t) => t.replace(/\s*\([^)]*\)/g, ' ').replace(/^\s*(the|a|an)\s+/i, '').replace(/\s+/g, ' ').trim().toLowerCase();
const wordsOf = (t) => t.toLowerCase().replace(/[’']/g, '').split(/[^a-z0-9]+/).filter(Boolean);
/** True when the sign names the label: its full plain name, its bracketed term, or a word of 4+ letters not in the deny list. */
function signNames(sign, label) {
  const s = ` ${wordsOf(sign).join(' ')} `;
  const name = wordsOf(plain(label)).join(' ');
  if (name && s.includes(` ${name} `)) return true;
  const paren = /\(([^)]+)\)/.exec(label)?.[1];
  if (paren && s.includes(` ${wordsOf(paren).join(' ')} `)) return true;
  const same = (a, b) => a === b || a === `${b}s` || a === `${b}es` || b === `${a}s` || b === `${a}es`;
  return wordsOf(plain(label)).some((w) => w.length >= 4 && !DENY.has(w) && wordsOf(sign).some((x) => same(x, w)));
}

/** The pins the built page draws: legend letter and name, and the letter beside each sign. */
function builtPins(path) {
  const file = join(distDir, path, 'index.html');
  if (!existsSync(file)) return null;
  const html = readFileSync(file, 'utf8');
  const decode = (t) => t.replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d))).replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&quot;/g, '"').replace(/&amp;/g, '&');
  const legend = [...html.matchAll(/<li data-pin="([A-Z])"[^>]*><span class="arc-key[^"]*"[^>]*>[A-Z]?<\/span>([^<]*)<\/li>/g)].map((m) => [m[1], decode(m[2]).trim()]);
  return { legend: Object.fromEntries(legend) };
}

const out = [];
let pinned = 0;
let flagged = 0;
let mismatch = 0;
for (const page of plan.pages) {
  if (!page.checks.length) continue;
  for (const check of page.checks) {
    out.push(`\n${page.path}  [${page.archetype}]  "${check.heading}"  form: ${check.form}`);
    if (!check.pinned) {
      out.push('  no picture in this form: no pins drawn');
      continue;
    }
    if (check.one) {
      out.push(`  one lit marker, no letters: every sign points at the problem ("${check.pins[0].name}")`);
      for (const s of check.signs) out.push(`    - ${s.sign}`);
      continue;
    }
    const built = builtPins(page.path);
    for (const p of check.pins) {
      const shown = built?.legend[p.key];
      if (shown !== undefined && shown !== p.name) {
        mismatch += 1;
        out.push(`  !! legend ${p.key} on the built page reads "${shown}", the plan says "${p.name}"`);
      }
    }
    out.push(`  pins: ${check.pins.map((p) => `${p.key} = ${p.name}${p.problem ? ' (problem)' : ''}`).join('; ')}`);
    for (const p of check.pins.filter((x) => x.problem)) {
      flagged += 1;
      out.push(`  !! lettered pin ${p.key} on the problem: a letter must mean the sign names that spot`);
    }
    for (const s of check.signs) {
      const pin = check.pins.find((p) => p.key === s.key);
      let flag = '';
      if (s.how === 'none') {
        if (s.key) {
          flag = '   << LETTER ON A SIGN THAT NAMES NO PART';
          flagged += 1;
        }
      } else {
        pinned += 1;
        if (BONE.test(s.pin) && !signNames(s.sign, s.pin)) {
          flag = '   << BONE LABEL THE SIGN DOES NOT NAME';
          flagged += 1;
        }
      }
      out.push(`    ${(s.key || '-').padEnd(1)}  ${s.how.padEnd(7)}  ${s.sign}${s.key ? `  ->  ${pin?.name ?? s.pin}` : ''}${flag}`);
    }
  }
}
out.push(`\nSelf-checks: ${plan.pages.reduce((n, p) => n + p.checks.length, 0)} on ${plan.pages.filter((p) => p.checks.length).length} pages; with pins: ${plan.pages.reduce((n, p) => n + p.checks.filter((c) => c.pinned && !c.one).length, 0)}; one marker: ${plan.pages.reduce((n, p) => n + p.checks.filter((c) => c.pinned && c.one).length, 0)}.`);
out.push(`Signs pinned to a named part (name or word): ${pinned}. Flagged (bone labels a sign does not name, letters on signs that name no part): ${flagged}. Legend mismatches with the built pages: ${mismatch}.`);
console.log(out.join('\n'));
if (flagged || mismatch) process.exit(1);
