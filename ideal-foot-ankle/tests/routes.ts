import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const dist = new URL('../dist/', import.meta.url).pathname;

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : name === 'index.html' ? [full] : [];
  });
}

/** True for the tiny pages Astro emits for entries in src/data/redirects.mjs. */
function isRedirectStub(file: string): boolean {
  return /http-equiv="refresh"/i.test(readFileSync(file, 'utf8').slice(0, 600));
}

const pages = walk(dist).map((file) => ({ file, route: '/' + relative(dist, file).replace(/index\.html$/, '') }));

/** Every real page in the build, as a site path with a trailing slash. */
export const routes: string[] = pages.filter((p) => !isRedirectStub(p.file)).map((p) => p.route).sort();

/** Old URLs that must keep working. */
export const redirectRoutes: string[] = pages.filter((p) => isRedirectStub(p.file)).map((p) => p.route).sort();
