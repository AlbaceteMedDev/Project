import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { routes, redirectRoutes } from './routes';

// Checks that apply to every page in the build. Routes are read from dist/, so a new page is
// covered the moment it exists.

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

      expect(external, 'no third-party requests at runtime').toEqual([]);
      expect(problems, 'no console errors or failed requests').toEqual([]);
    });

    test(`${route} has no serious accessibility violations`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(route, { waitUntil: 'networkidle' });
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
      expect(
        serious.map((v) => `${v.id}: ${v.help} (${v.nodes.length} node(s)) e.g. ${v.nodes[0]?.target.join(' ')}`),
        'serious or critical axe violations',
      ).toEqual([]);
    });
  }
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
