// Prints every practice fact that still needs confirmation. Run: npm run facts
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../src/data/practice.ts', import.meta.url), 'utf8');
const items = [...src.matchAll(/^\s{6}'(.+)',$/gm)].map((m) => m[1]);
const lists = [...src.matchAll(/export const (\w+OpenItems) = \[([\s\S]*?)\];/g)].flatMap((m) =>
  [...m[2].matchAll(/'((?:[^'\\]|\\.)+)'/g)].map((x) => x[1]),
);
const nulls = [...src.matchAll(/^\s{2}(\w+): null as string \| null,/gm)].map((m) => `${m[1]} is not set (site falls back to phone calls)`);
const all = [...items, ...lists, ...nulls];
console.log(`${all.length} open items before launch:\n`);
for (const i of all) console.log(` - ${i}`);
