import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

/** The build under test: IFA_DIST, or dist/ beside this folder. */
export const distDir: string = resolve(process.env.IFA_DIST || new URL('../dist/', import.meta.url).pathname);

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

const pages = walk(distDir).map((file) => ({ file, route: '/' + relative(distDir, file).replace(/index\.html$/, '') }));

/** Every real page in the build, as a site path with a trailing slash. */
export const routes: string[] = pages.filter((p) => !isRedirectStub(p.file)).map((p) => p.route).sort();

/** Old URLs that must keep working. */
export const redirectRoutes: string[] = pages.filter((p) => isRedirectStub(p.file)).map((p) => p.route).sort();

/**
 * A path no page has. The static server answers it with 404.html and status 404, as a host does.
 * The not-found page is a real page a visitor can land on, so the every-page checks run on it too.
 */
export const notFoundRoute = '/no-such-page/';

/** The built not-found page, or null when the build has none. */
export const notFoundFile: string | null = existsSync(join(distDir, '404.html')) ? join(distDir, '404.html') : null;

/** The built HTML file for a route such as "/conditions/bunions/". */
export function routeFile(route: string): string {
  if (route === notFoundRoute && notFoundFile) return notFoundFile;
  return join(distDir, route, 'index.html');
}
