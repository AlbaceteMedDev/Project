import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { doctors, offices, practice, telHref } from '../src/data/practice';
import { routeFile, routes } from './routes';

// The home page and the doctors page (package H): the order of the home sections and their grounds,
// the figures against the data, every tile and card leading to a page in the build, the phone strip,
// one h1, pictures (none twice, neighbours differ in subject, scale and tone), 320px reflow and axe.

type AxePage = ConstructorParameters<typeof AxeBuilder>[0]['page'];
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

/** Service groups, read from the content files (the same source the pages are built from). */
const servicesDir = new URL('../src/content/services/', import.meta.url).pathname;
const groups = readdirSync(servicesDir)
  .filter((f) => f.endsWith('.md'))
  .map((f) => /^group:\s*(\S+)/m.exec(readFileSync(join(servicesDir, f), 'utf8'))?.[1] ?? '');
const count = (...gs: string[]) => groups.filter((g) => gs.includes(g)).length;
const woundShown = practice.preview === true || (practice.offers.woundCare as string) === 'yes';

const SECTION_ORDER = ['hero', 'phones', 'products', 'statement', 'guides', 'care', 'see-inside', 'read-up', 'band', 'people', 'offices'];
const DARK = new Set(['hero', 'guides', 'see-inside']);

/** The top-level parts of <main>, named by data-home-section (the hero by its own element). */
async function sections(page: Page): Promise<string[]> {
  return page.evaluate(() =>
    [...document.querySelectorAll('main > :not(script, style, template)')].map((el) => (el.matches('[data-hero]') ? 'hero' : ((el as HTMLElement).dataset.homeSection ?? `?${el.tagName.toLowerCase()}`))),
  );
}

/** Internal links that do not lead to a built page, or to a fragment that page does not have. */
function brokenLinks(hrefs: string[]): string[] {
  const problems: string[] = [];
  for (const href of hrefs) {
    if (/^https:\/\//.test(href)) continue; // directions to an office, on a map site
    if (!href.startsWith('/')) {
      problems.push(`${href}: not an internal link`);
      continue;
    }
    const [path = '', fragment = ''] = href.split('#');
    if (!path.endsWith('/')) problems.push(`${href}: no trailing slash`);
    if (!routes.includes(path)) {
      problems.push(`${href}: no page`);
      continue;
    }
    if (fragment && !new RegExp(`id="${fragment}"`).test(readFileSync(routeFile(path), 'utf8'))) problems.push(`${href}: no #${fragment} on the page`);
  }
  return problems;
}

/**
 * In every picture grid on the page, as laid out on screen: pairs of items that touch (side by side
 * in a row, or one above the other with overlapping columns) whose pictures share an id, a subject, a
 * scale or a tone. A diagram's tone is "stage", so two diagrams are never allowed to touch.
 */
async function neighbourClashes(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const problems: string[] = [];
    for (const grid of document.querySelectorAll<HTMLElement>('main [data-pic-grid]')) {
      const items = [...grid.querySelectorAll<HTMLElement>(':scope > [data-pic]')].map((el) => ({ el, r: el.getBoundingClientRect() }));
      const gap = 120; // the widest gap between tiles in any of these grids, with room to spare
      for (let i = 0; i < items.length; i += 1) {
        for (let j = i + 1; j < items.length; j += 1) {
          const a = items[i]!;
          const b = items[j]!;
          const overlapX = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
          const overlapY = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
          const sideBySide = overlapY > 1 && Math.abs(Math.max(a.r.left, b.r.left) - Math.min(a.r.right, b.r.right)) <= gap;
          const stacked = overlapX > 1 && Math.abs(Math.max(a.r.top, b.r.top) - Math.min(a.r.bottom, b.r.bottom)) <= gap;
          if (!sideBySide && !stacked) continue;
          for (const key of ['pic', 'picSubject', 'picScale', 'picTone'] as const) {
            if (a.el.dataset[key] === b.el.dataset[key]) problems.push(`${grid.dataset.picGrid}: ${a.el.dataset.pic} / ${b.el.dataset.pic} share ${key} "${a.el.dataset[key]}"`);
          }
        }
      }
    }
    return problems;
  });
}

test.describe('home page', () => {
  test('sections come in order, and no two dark sections meet', async ({ page }) => {
    await page.goto('/');
    const order = await sections(page);
    expect(order).toEqual(SECTION_ORDER);
    for (let i = 1; i < order.length; i += 1) expect(DARK.has(order[i - 1]!) && DARK.has(order[i]!), `${order[i - 1]} then ${order[i]}`).toBe(false);
    // The grounds the sections are built on.
    await expect(page.locator('[data-home-section="care"]')).toHaveClass(/\bband-soft\b/);
    await expect(page.locator('[data-home-section="people"]')).toHaveClass(/\bband-soft\b/);
    await expect(page.locator('[data-home-section="see-inside"]')).toHaveClass(/\bstage\b/);
    // Each region is named once: no section wraps another with the same heading.
    const labels = await page.locator('main section[aria-labelledby], main [role="region"][aria-labelledby]').evaluateAll((els) => els.map((el) => el.getAttribute('aria-labelledby')));
    expect(labels.filter((label, i) => labels.indexOf(label) !== i)).toEqual([]);
    for (const light of ['phones', 'products', 'statement', 'read-up', 'offices']) {
      await expect(page.locator(`[data-home-section="${light}"]`)).not.toHaveClass(/\b(stage|band-soft)\b/);
    }
  });

  test('there is one h1: the first chapter of the hero', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('[data-hero] h1')).toHaveCount(1);
  });

  test('the phone strip has the three offices, in order, as tel: links', async ({ page }) => {
    await page.goto('/');
    const strip = page.locator('[data-home-section="phones"]');
    const hrefs = await strip.locator('a[href^="tel:"]').evaluateAll((links) => links.map((a) => a.getAttribute('href')));
    expect(hrefs).toEqual(offices.map((o) => telHref(o.phone)));
    const text = (await strip.innerText()).replace(/\s+/g, ' ');
    const positions = offices.map((o) => text.indexOf(o.name));
    expect(positions.every((p) => p >= 0)).toBe(true);
    expect([...positions].sort((x, y) => x - y)).toEqual(positions);
    await expect(strip).toContainText("Call for today's hours.");
  });

  test('the figures equal the data', async ({ page }) => {
    await page.goto('/');
    const figures = page.locator('[data-home-section="statement"] .figure');
    // No head count of the doctors: offices, conditions, treatments and tests.
    await expect(figures).toHaveCount(3);
    const values = await figures.locator('.figure__num').allInnerTexts();
    expect(values.map(Number)).toEqual([offices.length, count('condition'), count('surgical', 'nonsurgical', 'diagnostic')]);
    expect(await figures.locator('.figure__label').allInnerTexts()).toEqual(['Offices', 'Conditions', 'Treatments and tests']);
    const details = await figures.locator('.figure__detail').evaluateAll((dds) => dds.map((dd) => [...dd.querySelectorAll('span')].map((s) => s.textContent?.trim())));
    expect(details[0]).toEqual(offices.map((o) => `${o.name}, ${o.region}`));
    expect(details[2]).toEqual([`${count('surgical')} surgical procedures`, `${count('nonsurgical')} non-surgical treatments`, `${count('diagnostic')} imaging tests`]);
    // The two "see all" buttons carry the same counts.
    await expect(page.getByRole('link', { name: `See all ${count('condition')} conditions` })).toHaveAttribute('href', '/conditions/');
    await expect(page.getByRole('link', { name: `See all ${count('surgical', 'nonsurgical', 'diagnostic')} treatments` })).toHaveAttribute('href', '/treatments/');
  });

  test('every tile, card and list link leads to a page in the build', async ({ page }) => {
    await page.goto('/');
    const hrefs = await page.locator('main [data-home-section]:not([data-home-section="guides"]) a[href]:not([href^="tel:"])').evaluateAll((links) => links.map((a) => a.getAttribute('href') ?? ''));
    expect(hrefs.length).toBeGreaterThan(20);
    expect(brokenLinks(hrefs)).toEqual([]);
    // Four products, six care tiles, four story cards: each one link.
    for (const [grid, n] of [['products', 4], ['care', 6], ['read-up', 4]] as const) {
      await expect(page.locator(`[data-pic-grid="${grid}"] > [data-pic]`)).toHaveCount(n);
      for (const item of await page.locator(`[data-pic-grid="${grid}"] > [data-pic]`).all()) await expect(item.locator('a[href]')).toHaveCount(1);
    }
    // Doctors: each name with DPM, linking to /doctors/.
    const people = page.locator('[data-home-section="people"]');
    for (const d of doctors) await expect(people.getByRole('link', { name: `${d.name}, DPM` })).toHaveAttribute('href', '/doctors/');
    await expect(people).toContainText('Confirm your plan with the office before your visit.');
    // Wound care is linked only while its pages are shown.
    await expect(page.locator('[data-home-section="care"] a[href="/wound-care/"]')).toHaveCount(woundShown ? 1 : 0);
    // The imaging section is about imaging only.
    await expect(page.locator('[data-home-section="see-inside"] a[href="/wound-care/"]')).toHaveCount(0);
  });

  test('no picture repeats on the page, and neighbours in each grid differ', async ({ page }) => {
    await page.goto('/');
    const ids = await page.locator('main [data-pic]').evaluateAll((els) => els.map((el) => (el as HTMLElement).dataset.pic!));
    expect(ids.length).toBe(15);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
    expect(await neighbourClashes(page)).toEqual([]);
    // No rendered scan or relief foot in the tiles and cards: only lifestyle pictures and diagrams.
    const kinds = await page.locator('main [data-pic-grid] > [data-pic]').evaluateAll((els) => els.map((el) => (el as HTMLElement).dataset.picKind));
    expect(kinds.every((k) => k === 'lifestyle' || k === 'diagram')).toBe(true);
    // Each diagram tile or card says it is a diagram.
    for (const item of await page.locator('main [data-pic-grid] > [data-pic-kind="diagram"]').all()) await expect(item).toContainText('Diagram, not to scale.');
  });

  test('neighbours differ at tablet width too', async ({ page }) => {
    await page.setViewportSize({ width: 820, height: 1000 });
    await page.goto('/');
    expect(await neighbourClashes(page)).toEqual([]);
  });

  test('"See inside the foot" shows its still with the line that says what it is', async ({ page }) => {
    await page.goto('/');
    const inside = page.locator('[data-home-section="see-inside"]');
    await expect(inside.getByRole('heading', { level: 2, name: 'See inside the foot.' })).toBeVisible();
    await expect(inside.locator('figure figcaption')).toHaveText(/^(Diagram: simplified and not to scale\. Not a picture of your foot\.|Illustration, not patient data\.)$/);
    await expect(inside.locator('figure').getByRole('img')).toHaveCount(1);
    const hasSeeInside = routes.includes('/see-inside/');
    await expect(inside.locator('a[href="/see-inside/"]')).toHaveCount(hasSeeInside ? 1 : 0);
  });

  test('reflows at 320px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto('/', { waitUntil: 'networkidle' });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(1);
    expect(await neighbourClashes(page)).toEqual([]);
  });

  test('has no accessibility violations', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/', { waitUntil: 'networkidle' });
    const results = await new AxeBuilder({ page: page as unknown as AxePage }).withTags(AXE_TAGS).analyze();
    expect(results.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.length} node(s), e.g. ${v.nodes[0]?.target.join(' ')}`)).toEqual([]);
  });

  test('with reduced motion, hovering a tile neither zooms the picture nor moves the arrow', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'hover needs a pointer');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    for (const tile of ['[data-pic-grid="products"] > [data-pic]', '[data-pic-grid="care"] > [data-pic]']) {
      const item = page.locator(tile).first();
      await item.hover();
      await page.waitForTimeout(700);
      const moved = await item.evaluate((el) => [...el.querySelectorAll('img, svg')].map((n) => `${getComputedStyle(n).scale} ${getComputedStyle(n).translate}`));
      expect(moved.every((m) => m === 'none none'), `${tile}: ${moved.join(', ')}`).toBe(true);
    }
  });

  test('works without JavaScript: the sections, tiles and figures are all there', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/');
    expect(await sections(page)).toEqual(SECTION_ORDER);
    await expect(page.locator('[data-pic-grid] > [data-pic]')).toHaveCount(14);
    await expect(page.locator('[data-home-section="statement"] .figure')).toHaveCount(3);
    await context.close();
  });
});

test.describe('doctors page', () => {
  test('lists the doctors with DPM, and nothing about any one of them beyond that', async ({ page }) => {
    await page.goto('/doctors/');
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toHaveText('Doctors');
    const names = await page.locator('main .docs__name').evaluateAll((items) => items.map((li) => li.textContent?.replace(/\s+/g, ' ').trim()));
    expect(names).toEqual(doctors.map((d) => `${d.name}, ${d.degree}`));
    // No portrait and no person at all: the head is typographic, so the page has no picture.
    await expect(page.locator('main img')).toHaveCount(0);
    // No head count of the doctors in the copy.
    await expect(page.locator('main')).not.toContainText(/\b(two|three|four|five|six) (podiatrists|doctors)\b/i);
  });

  test('explains a first visit and links to new patients and to the request page', async ({ page }) => {
    await page.goto('/doctors/');
    await expect(page.getByRole('heading', { level: 2, name: 'What a first visit with a podiatrist involves.' })).toBeVisible();
    await expect(page.locator('main a[href="/new-patients/"]')).toHaveCount(1);
    await expect(page.locator('main a[href="/request-appointment/"]')).toHaveCount(1);
    const hrefs = await page.locator('main a[href^="/"]').evaluateAll((links) => links.map((a) => a.getAttribute('href') ?? ''));
    expect(brokenLinks(hrefs)).toEqual([]);
  });

  test('reflows at 320px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto('/doctors/', { waitUntil: 'networkidle' });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(1);
  });

  test('has no accessibility violations', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/doctors/', { waitUntil: 'networkidle' });
    const results = await new AxeBuilder({ page: page as unknown as AxePage }).withTags(AXE_TAGS).analyze();
    expect(results.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.length} node(s), e.g. ${v.nodes[0]?.target.join(' ')}`)).toEqual([]);
  });
});

test('the build has both pages', () => {
  for (const route of ['/', '/doctors/']) expect(existsSync(routeFile(route)), route).toBe(true);
});
