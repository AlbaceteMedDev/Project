import { test, expect } from '@playwright/test';

// Weight and page-to-page transitions.
//   Transfer budget  the home page on a desktop, through the hero's first auto-advance: everything the
//                    browser fetches, film included, stays under the budget, and the film is one loop.
//   View transitions each page names a view-transition element at most once, so the cross-fade from one
//                    page to the next is never skipped for a duplicate name; and a chain of link-follows
//                    (and one step back) runs each transition to its end with no console errors.

const BUDGET = 1600 * 1024;
const FILM = /\.(webm|mp4)(\?|$)/i;

test.describe('transfer budget', () => {
  test('the home page on a desktop fetches less than 1.6 MB, and one film loop at most', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'The film and its budget apply from 62rem.');
    test.setTimeout(45_000);
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Network.enable');
    const urls = new Map<string, string>();
    const sizes = new Map<string, number>();
    cdp.on('Network.responseReceived', (e) => urls.set(e.requestId, e.response.url));
    cdp.on('Network.loadingFinished', (e) => sizes.set(e.requestId, e.encodedDataLength));
    await page.goto('/', { waitUntil: 'load' });
    await page.mouse.move(1, 1);
    // Past the first chapter change (about 9s): the auto-advance must not start another download.
    await page.waitForTimeout(11_000);
    const total = [...sizes.values()].reduce((a, b) => a + b, 0);
    const films = [...urls.entries()].filter(([, url]) => FILM.test(url));
    const filmBytes = films.reduce((sum, [id]) => sum + (sizes.get(id) ?? 0), 0);
    expect(total, `${Math.round(total / 1024)} KB`).toBeLessThan(BUDGET);
    expect(new Set(films.map(([, url]) => url.replace(/\.(webm|mp4).*/, ''))).size, 'film loops fetched').toBeLessThanOrEqual(1);
    expect(filmBytes, 'film bytes').toBeLessThan(800 * 1024);
  });
});

test.describe('view transitions', () => {
  for (const path of ['/', '/where-does-it-hurt/', '/conditions/plantar-fasciitis/', '/treatments/', '/locations/', '/doctors/']) {
    test(`${path} names each view-transition element once`, async ({ page }) => {
      await page.goto(path);
      const names = await page.evaluate(() =>
        [...document.querySelectorAll('body *')]
          .filter((el) => el.getClientRects().length > 0)
          .map((el) => getComputedStyle(el).viewTransitionName)
          .filter((n) => n && n !== 'none'),
      );
      expect(names.filter((n, i) => names.indexOf(n) !== i)).toEqual([]);
    });
  }

  test('a chain of page-to-page transitions runs to its end each time, with no console errors', async ({ page }) => {
    test.setTimeout(45_000);
    const errors: string[] = [];
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript(() => {
      const log: Record<string, unknown> = { revealed: false, transition: false };
      (window as unknown as { __vt: typeof log }).__vt = log;
      addEventListener('pagereveal', (event) => {
        const vt = (event as Event & { viewTransition: ViewTransition | null }).viewTransition;
        log.revealed = true;
        log.transition = Boolean(vt);
        if (!vt) return;
        vt.ready.then(
          () => (log.ready = true),
          (err: unknown) => (log.ready = String(err)),
        );
        vt.finished.then(
          () => (log.finished = true),
          (err: unknown) => (log.finished = String(err)),
        );
      });
    });
    const state = () => page.evaluate(() => (window as unknown as { __vt: Record<string, unknown> }).__vt);
    /** Follows a link the way a visitor does (a same-origin navigation the page starts) and waits for the transition to end. */
    async function follow(how: () => Promise<unknown>, path: string) {
      await how();
      await page.waitForURL((url) => url.pathname === path);
      await expect.poll(async () => (await state()).finished, { message: `transition into ${path}` }).toBe(true);
      const s = await state();
      expect(s.transition, `${path}: a transition ran`).toBe(true);
      expect(s.ready, `${path}: the transition was not skipped`).toBe(true);
    }
    await page.goto('/');
    const link = (href: string) => () => page.evaluate((h) => document.querySelector<HTMLAnchorElement>(`a[href="${h}"]`)!.click(), href);
    await follow(link('/where-does-it-hurt/'), '/where-does-it-hurt/');
    await follow(link('/conditions/plantar-fasciitis/'), '/conditions/plantar-fasciitis/');
    await follow(link('/locations/'), '/locations/');
    await follow(() => page.evaluate(() => history.back()), '/conditions/plantar-fasciitis/');
    expect(errors).toEqual([]);
  });
});

