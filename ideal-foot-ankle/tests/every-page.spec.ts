import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { distDir, routeFile, routes, redirectRoutes } from './routes';

// Checks that apply to every page in the build. Routes are read from the build directory (IFA_DIST, or
// dist/), so a new page is covered the moment it exists.

// @axe-core/playwright is typed against a newer playwright-core than @playwright/test ships; the page
// object is the same at runtime.
type AxePage = ConstructorParameters<typeof AxeBuilder>[0]['page'];

/** Nothing informational may render below this size. */
const MIN_FONT_PX = 13;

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

test.describe('every page', () => {
  for (const route of routes) {
    test(`${route} loads cleanly`, async ({ page }) => {
      const problems: string[] = [];
      page.on('console', (m) => { if (m.type() === 'error') problems.push(`console: ${m.text()}`); });
      page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
      page.on('requestfailed', (r) => problems.push(`failed: ${r.url()}`));
      const external: string[] = [];
      page.on('request', (r) => {
        const u = new URL(r.url());
        if (!['127.0.0.1', 'localhost'].includes(u.hostname) && !['data:', 'blob:'].includes(u.protocol)) external.push(r.url());
      });

      const res = await page.goto(route, { waitUntil: 'networkidle' });
      expect(res?.status(), 'HTTP status').toBe(route === '/404/' ? 200 : 200);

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

  for (const route of routes) {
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
            return { name: (el.innerText || el.getAttribute('aria-label') || '').trim(), left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height };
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
    });
  }
});

// With JavaScript off, the header still takes a visitor to every primary section.
test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  const destinations = [
    { label: 'Where does it hurt?', path: '/where-does-it-hurt/' },
    { label: 'Conditions', path: '/conditions/' },
    { label: 'Treatments', path: '/treatments/' },
    { label: 'Doctors', path: '/doctors/' },
    { label: 'Locations', path: '/locations/' },
    { label: 'New patients', path: '/new-patients/' },
  ];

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

    for (const route of routes) {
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

test.describe('old URLs still resolve', () => {
  for (const route of redirectRoutes) {
    test(`${route} redirects to a real page`, async ({ page }) => {
      await page.goto(route, { waitUntil: 'networkidle' });
      const path = new URL(page.url()).pathname;
      expect(routes, `${route} landed on ${path}`).toContain(path);
    });
  }
});
