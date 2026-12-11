import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, join } from 'node:path';
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { primaryNav } from '../src/components/site/nav';
import { distDir, notFoundFile, notFoundRoute, routeFile, routes, redirectRoutes } from './routes';

// Checks that apply to every page in the build. Routes are read from the build directory (IFA_DIST, or
// dist/), so a new page is covered the moment it exists.

// @axe-core/playwright is typed against a newer playwright-core than @playwright/test ships; the page
// object is the same at runtime.
type AxePage = ConstructorParameters<typeof AxeBuilder>[0]['page'];

/** Every real page, plus an unknown path: the not-found page is a page a visitor can land on. */
const pageRoutes: string[] = notFoundFile ? [...routes, notFoundRoute] : routes;

/** Nothing informational may render below this size. */
const MIN_FONT_PX = 13;

/**
 * No line of running text may be longer than this many characters: the ceiling WCAG 1.4.8 sets.
 * The measure is 33em of Albert Sans. Measured across the build at 1440px, at the 17px body size and
 * the 19px article size, full lines run to a median of 68 characters and a longest of 78.
 */
const MAX_LINE_CHARS = 80;

/** The one type family. Its local fallbacks (fonts.css) stand in until it arrives. */
const FONT_FAMILY = 'Albert Sans';

/** Every web font file in the build, together. */
const FONT_BYTES_BUDGET = 120 * 1024;

/**
 * Cumulative layout shift allowed while the web fonts arrive late. 0.1 is the limit for a "good" page.
 * With the Albert Sans fallbacks on the build machine, at 1440px and 390px, the worst page measures
 * 0.013; the figure depends on the local fallback faces, so the budget is the published limit and not
 * the measured one.
 */
const CLS_BUDGET = 0.1;

interface LayoutShiftEntry extends PerformanceEntry {
  value: number;
  hadRecentInput: boolean;
}

declare global {
  interface Window {
    __layoutShift?: number;
  }
}

/**
 * Text that renders smaller than MIN_FONT_PX. Skips text that is not rendered or is visually hidden for
 * assistive technology only. SVG text is measured after the drawing's own scale.
 */
async function smallText(page: Page): Promise<string[]> {
  return page.evaluate((min) => {
    const found = new Map<string, number>();
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = (node.textContent ?? '').trim();
      const el = node.parentElement;
      if (!text || !el) continue;
      if (el.closest('script, style, noscript, template, title, option, .visually-hidden')) continue;
      if (!el.checkVisibility({ checkOpacity: false, checkVisibilityCSS: true })) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 1 || rect.height <= 1) continue;
      let size = parseFloat(getComputedStyle(el).fontSize);
      if (el instanceof SVGGraphicsElement) {
        const ctm = el.getScreenCTM();
        if (ctm) size *= Math.hypot(ctm.a, ctm.b);
      }
      if (size < min - 0.01) {
        const where = `${el.tagName.toLowerCase()}${el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).join('.') : ''}`;
        found.set(`${where} "${text.slice(0, 40)}"`, Math.round(size * 100) / 100);
      }
    }
    return [...found].map(([what, size]) => `${size}px ${what}`);
  }, MIN_FONT_PX);
}

/**
 * The longest rendered line of running text, in characters. Each character is placed by its own box, so
 * the count follows the real line breaks at the current width and fonts.
 */
async function longestLine(page: Page, selector: string): Promise<{ chars: number; text: string }> {
  return page.evaluate((sel) => {
    let worst = { chars: 0, text: '' };
    const range = document.createRange();
    for (const el of document.querySelectorAll<HTMLElement>(sel)) {
      if (!el.checkVisibility()) continue;
      const tolerance = parseFloat(getComputedStyle(el).fontSize) * 0.5;
      const lines: { bottom: number; text: string }[] = [];
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const text = node.textContent ?? '';
        for (let i = 0; i < text.length; i += 1) {
          range.setStart(node, i);
          range.setEnd(node, i + 1);
          const rect = range.getClientRects()[0];
          if (!rect || rect.width === 0) continue;
          let line = lines.find((l) => Math.abs(l.bottom - rect.bottom) <= tolerance);
          if (!line) {
            line = { bottom: rect.bottom, text: '' };
            lines.push(line);
          }
          line.text += text[i];
        }
      }
      for (const line of lines) if (line.text.length > worst.chars) worst = { chars: line.text.length, text: line.text };
    }
    return worst;
  }, selector);
}

test.describe('every page', () => {
  for (const route of pageRoutes) {
    test(`${route} loads cleanly`, async ({ page }, testInfo) => {
      const problems: string[] = [];
      page.on('console', (m) => {
        if (m.type() !== 'error') return;
        // The browser reports the not-found document itself as a failed resource. That status is the point.
        if (route === notFoundRoute && /status of 404/.test(m.text()) && new URL(m.location().url).pathname === route) return;
        problems.push(`console: ${m.text()}`);
      });
      page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
      page.on('requestfailed', (r) => problems.push(`failed: ${r.url()}`));
      const external: string[] = [];
      page.on('request', (r) => {
        const u = new URL(r.url());
        if (!['127.0.0.1', 'localhost'].includes(u.hostname) && !['data:', 'blob:'].includes(u.protocol)) external.push(r.url());
      });

      const res = await page.goto(route, { waitUntil: 'networkidle' });
      expect(res?.status(), 'HTTP status').toBe(route === notFoundRoute ? 404 : 200);

      await expect(page.locator('h1'), 'exactly one h1').toHaveCount(1);
      expect((await page.title()).length, 'title length').toBeGreaterThan(10);
      const desc = await page.locator('meta[name="description"]').getAttribute('content');
      expect(desc?.length ?? 0, 'meta description').toBeGreaterThan(40);
      await expect(page.locator('html')).toHaveAttribute('lang', 'en');
      await expect(page.locator('main')).toHaveCount(1);
      await expect(page.locator('header').first()).toBeVisible();
      await expect(page.locator('footer').first()).toBeAttached();

      // The page must never be wider than the screen.
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, 'horizontal overflow in px').toBeLessThanOrEqual(1);

      expect(await smallText(page), `text under ${MIN_FONT_PX}px`).toEqual([]);

      // One family: text is set in Albert Sans, and no other web font is loaded.
      const fonts = await page.evaluate(async () => {
        await document.fonts.ready;
        return {
          body: getComputedStyle(document.body).fontFamily.split(',')[0]!.replace(/["']/g, '').trim(),
          loaded: [...new Set([...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/["']/g, '')))],
        };
      });
      expect(fonts.body, 'first family of the body text').toBe(FONT_FAMILY);
      expect(fonts.loaded, 'the web font has loaded').toContain(FONT_FAMILY);
      expect(fonts.loaded.filter((family) => !family.startsWith(FONT_FAMILY)), 'other font families loaded').toEqual([]);

      // Line length, where the screen is wide enough for a line to run long.
      if (testInfo.project.name === 'desktop') {
        const longest = await longestLine(page, 'main :is(p, dd, blockquote), main :is(ul, ol):not([class]) > li');
        expect(longest.chars, `longest line of running text: "${longest.text}"`).toBeLessThanOrEqual(MAX_LINE_CHARS);
      }

      expect(external, 'no third-party requests at runtime').toEqual([]);
      expect(problems, 'no console errors or failed requests').toEqual([]);
    });

    test(`${route} has no serious accessibility violations`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(route, { waitUntil: 'networkidle' });
      const results = await new AxeBuilder({ page: page as unknown as AxePage }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
      expect(
        serious.map((v) => `${v.id}: ${v.help} (${v.nodes.length} node(s)) e.g. ${v.nodes[0]?.target.join(' ')}`),
        'serious or critical axe violations',
      ).toEqual([]);
    });
  }
});

// Reflow: at 320 CSS px wide nothing scrolls sideways, the header controls stay labelled, inside the
// screen and clear of each other, and text keeps its minimum size. Runs once, in the phone project.
test.describe('reflow at 320 CSS px', () => {
  test.use({ viewport: { width: 320, height: 568 } });
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== 'phone', 'runs once, in the phone project');
  });

  for (const route of pageRoutes) {
    test(`${route} reflows at 320px`, async ({ page }) => {
      await page.goto(route, { waitUntil: 'networkidle' });

      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, 'horizontal overflow in px').toBeLessThanOrEqual(1);

      // Every visible control in the header bar: inside the screen, at least 44px tall, not overlapping.
      const boxes = await page.evaluate(() => {
        const header = document.querySelector('header');
        if (!header) return [];
        return [...header.querySelectorAll<HTMLElement>('a, button')]
          .filter((el) => el.checkVisibility())
          .map((el) => {
            const r = el.getBoundingClientRect();
            // A link that holds only the logo file takes its name from the image's alt text.
            const alt = [...el.querySelectorAll('img')].map((img) => img.alt).join(' ');
            return { name: (el.innerText || el.getAttribute('aria-label') || alt).trim(), left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height };
          });
      });
      expect(boxes.length, 'visible header controls').toBeGreaterThanOrEqual(3);
      for (const box of boxes) {
        expect(box.name.length, 'header control has a visible label or a name').toBeGreaterThan(0);
        expect(box.left, `"${box.name}" starts inside the screen`).toBeGreaterThanOrEqual(0);
        expect(box.right, `"${box.name}" ends inside the screen`).toBeLessThanOrEqual(320);
        expect(box.height, `"${box.name}" is at least 44px tall`).toBeGreaterThanOrEqual(43.5);
      }
      for (let i = 0; i < boxes.length; i += 1) {
        for (let j = i + 1; j < boxes.length; j += 1) {
          const a = boxes[i]!;
          const b = boxes[j]!;
          const apart = a.right <= b.left + 0.5 || b.right <= a.left + 0.5 || a.bottom <= b.top + 0.5 || b.bottom <= a.top + 0.5;
          expect(apart, `"${a.name}" and "${b.name}" do not overlap`).toBe(true);
        }
      }
      await expect(page.locator('header').getByText('Call', { exact: true }).locator('visible=true'), 'the Call control keeps its text label').toHaveCount(1);

      expect(await smallText(page), `text under ${MIN_FONT_PX}px`).toEqual([]);

      // At each of the site's text sizes: no button label is cut off, and the page still fits the screen.
      for (const size of ['default', 'large', 'larger']) {
        await page.evaluate((value) => {
          document.documentElement.dataset.text = value;
        }, size);
        const clipped = await page.evaluate(() =>
          [...document.querySelectorAll<HTMLElement>('.btn')]
            .filter((el) => el.checkVisibility() && el.getBoundingClientRect().width > 0 && el.scrollWidth > el.clientWidth + 1)
            .map((el) => `"${el.innerText.trim()}" needs ${el.scrollWidth}px, has ${el.clientWidth}px`),
        );
        expect(clipped, `button labels that do not fit at text size "${size}"`).toEqual([]);
        const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(wide, `horizontal overflow in px at text size "${size}"`).toBeLessThanOrEqual(1);
      }
    });
  }
});

// The header is sticky and anchors are padded clear of it. Moving focus to a header control must not
// scroll the page: the control is already in view.
test.describe('sticky header', () => {
  const deepPage = routes.find((route) => /^\/conditions\/[^/]+\/$/.test(route));

  for (const route of deepPage ? ['/', deepPage] : ['/']) {
    test(`${route}: focusing a header control does not move the page`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(route, { waitUntil: 'networkidle' });
      const controls = page.locator('.site-header :is(a, button)').locator('visible=true');
      const count = await controls.count();
      expect(count, 'visible header controls').toBeGreaterThanOrEqual(3);
      for (let i = 0; i < count; i += 1) {
        await page.evaluate(() => window.scrollTo({ top: 900, behavior: 'instant' }));
        const before = await page.evaluate(() => Math.round(window.scrollY));
        expect(before, 'the page is long enough to scroll').toBeGreaterThan(400);
        const control = controls.nth(i);
        const name = ((await control.innerText()) || (await control.getAttribute('aria-label')) || '').trim();
        await control.focus();
        await page.waitForTimeout(100);
        const after = await page.evaluate(() => Math.round(window.scrollY));
        expect(after, `scroll position after focusing "${name}"`).toBe(before);
      }
    });
  }
});

// Web fonts arrive after first paint on a slow connection. The local fallbacks are metric-matched so the
// swap does not move the page; this holds each page to the limit with the fonts held back.
test.describe('layout stability', () => {
  for (const route of pageRoutes) {
    test(`${route} holds still while fonts load`, async ({ page }) => {
      await page.route('**/*.woff2', async (request) => {
        await new Promise((done) => setTimeout(done, 400));
        await request.continue();
      });
      await page.addInitScript(() => {
        window.__layoutShift = 0;
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries() as LayoutShiftEntry[]) {
            if (!entry.hadRecentInput) window.__layoutShift = (window.__layoutShift ?? 0) + entry.value;
          }
        }).observe({ type: 'layout-shift', buffered: true });
      });
      await page.goto(route, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(300);
      const shift = await page.evaluate(() => window.__layoutShift ?? 0);
      expect(shift, 'cumulative layout shift with web fonts arriving late').toBeLessThan(CLS_BUDGET);
    });
  }
});

// With JavaScript off, the header still takes a visitor to every primary section.
test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  // The header's own list, so a renamed section is followed here rather than missed.
  const destinations = primaryNav.map(({ label, href }) => ({ label, path: href }));
  if (destinations.length < 4) throw new Error('the primary navigation lost its sections');

  test('header navigation links work', async ({ page }) => {
    for (const { label, path } of destinations) {
      await page.goto('/');
      const menu = page.locator('header [data-menu-open]');
      if (await menu.isVisible()) {
        // Narrow screens: Menu is a plain link to the footer navigation, which lists the same pages.
        await expect(menu).toHaveAttribute('href', '#footer-nav');
        await menu.click();
        await expect(page).toHaveURL(/#footer-nav$/);
        const link = page.locator('#footer-nav').getByRole('link', { name: label, exact: true });
        await expect(link).toBeInViewport();
        await link.click();
      } else {
        await page.locator('header nav').getByRole('link', { name: label, exact: true }).click();
      }
      await expect(page).toHaveURL(new RegExp(`${path}$`));
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('h1')).toBeVisible();
    }
  });

  test('the Call control still reaches the office numbers', async ({ page }) => {
    await page.goto('/');
    // Where the Popover API exists the button opens the sheet without any script.
    const button = page.locator('header button[data-call-open]');
    const link = page.locator('header a[data-call-fallback]');
    if (await button.isVisible()) {
      await button.click();
      await expect(page.locator('#call-sheet a[href^="tel:"]:visible')).toHaveCount(3);
    } else {
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute('href', '/locations/');
    }
  });

  test('the home page shows its content', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('main a[href^="tel:"]').first()).toBeVisible();
    await expect(page.locator('html')).not.toHaveClass(/\bjs\b/);
  });
});

// Every internal link in every built page leads to a page or file in the build, and every fragment
// to an element with that id. Read from the built HTML, so it runs once (desktop project).
test.describe('internal links', () => {
  test('resolve to built routes, files and fragment targets', ({}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'static check: runs once, in the desktop project');

    const html = new Map<string, string>();
    const read = (file: string): string => {
      if (!html.has(file)) html.set(file, readFileSync(file, 'utf8'));
      return html.get(file)!;
    };
    const hasId = (file: string, id: string): boolean => new RegExp(`\\sid=(["'])${id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\1`).test(read(file));
    const isFile = (path: string): boolean => existsSync(path) && statSync(path).isFile();

    const problems: string[] = [];
    let checked = 0;

    for (const route of pageRoutes) {
      const file = routeFile(route);
      const hrefs = new Set([...read(file).matchAll(/<a\b[^>]*?\shref=(["'])(.*?)\1/gi)].map((m) => m[2]!.replace(/&amp;/g, '&')));
      for (const href of hrefs) {
        if (/^(tel:|mailto:|sms:)/i.test(href)) continue;
        if (/^(https?:)?\/\//i.test(href)) continue;
        checked += 1;
        const [beforeHash = '', fragment = ''] = href.split('#');
        const path = beforeHash.split('?')[0]!;

        if (path === '') {
          if (fragment && !hasId(file, fragment)) problems.push(`${route}: "${href}" has no element with id "${fragment}"`);
          continue;
        }
        if (!path.startsWith('/')) {
          problems.push(`${route}: "${href}" is a relative link; use a path from the site root`);
          continue;
        }

        const isAsset = /\.[a-z0-9]+$/i.test(path);
        if (!isAsset && !path.endsWith('/')) {
          problems.push(`${route}: "${href}" must end with "/"`);
          continue;
        }
        const target = isAsset ? join(distDir, path) : join(distDir, path, 'index.html');
        if (!isFile(target)) {
          problems.push(`${route}: "${href}" does not lead to a built page or file`);
          continue;
        }
        if (fragment && !isAsset && !hasId(target, fragment)) problems.push(`${route}: "${href}" target has no element with id "${fragment}"`);
      }
    }

    expect(checked, 'internal links found').toBeGreaterThan(routes.length);
    expect(problems, 'broken internal links').toEqual([]);
  });
});

// Albert Sans is under the SIL Open Font License, which asks that the licence travels with the font. The
// subset binary carries only its URL, so the text file is published beside the site.
test.describe('web fonts', () => {
  const fontFiles = (dir: string): string[] =>
    readdirSync(dir).flatMap((name) => {
      const full = join(dir, name);
      return statSync(full).isDirectory() ? fontFiles(full) : /\.(woff2?|ttf|otf)$/i.test(name) ? [full] : [];
    });

  test('the build ships one family, under the byte budget, with its licence', ({}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'static check: runs once, in the desktop project');
    const files = fontFiles(distDir);
    expect(files.length, 'web font files in the build').toBeGreaterThan(0);
    const others = files.map((file) => basename(file)).filter((name) => !name.startsWith('albert-sans-'));
    expect(others, 'font files of another family').toEqual([]);
    const bytes = files.reduce((sum, file) => sum + statSync(file).size, 0);
    expect(bytes, 'bytes of web fonts in the build').toBeLessThan(FONT_BYTES_BUDGET);

    const licences = readdirSync(join(distDir, 'fonts')).filter((name) => name.startsWith('OFL-'));
    expect(licences, 'licence files beside the fonts').toEqual(['OFL-Albert-Sans.txt']);
    const text = readFileSync(join(distDir, 'fonts', 'OFL-Albert-Sans.txt'), 'utf8');
    expect(text, 'the licence holds the copyright notice').toMatch(/^Copyright \d{4}/);
    expect(text, 'the licence holds the licence').toContain('SIL Open Font License');
  });
});

test.describe('old URLs still resolve', () => {
  for (const route of redirectRoutes) {
    test(`${route} redirects to a real page`, async ({ page }) => {
      await page.goto(route, { waitUntil: 'networkidle' });
      const path = new URL(page.url()).pathname;
      expect(routes, `${route} landed on ${path}`).toContain(path);
    });
  }
});
