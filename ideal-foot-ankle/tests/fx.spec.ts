import { test, expect, type Page } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// The effects layer (src/fx/fx.ts, src/styles/motion.css and the effects in the frame, the home page and
// the practice pages). What is proved here: rest is the default (reduced motion, no script, a failed
// script), nothing is left in a start state, every entrance plays once and ends, the first screen never
// waits for a script, and the numbers and titles that move arrive as the markup has them.

const PAGES = ['/', '/doctors/', '/new-patients/', '/contact/', '/pay/', '/privacy/', '/accessibility/', '/request-appointment/', '/locations/', '/locations/astoria/', '/areas/bellerose/'];

/** Pages that carry entrances below their first screen. */
const WITH_ENTRANCES = ['/', '/doctors/', '/new-patients/', '/contact/', '/request-appointment/', '/locations/', '/locations/astoria/', '/areas/bellerose/'];

/**
 * Every `data-fx` element that is not drawn as it rests: moved, scaled, clipped or dimmed, itself or,
 * for a scanned frame, what it holds and its beam. Runs in the page.
 */
const OFF_REST = `(() => {
  const out = [];
  const name = (el) => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + '.' + String(el.getAttribute('class') || '').split(' ')[0] + '[data-fx=' + el.getAttribute('data-fx') + ']';
  for (const el of document.querySelectorAll('body [data-fx]')) {
    const cs = getComputedStyle(el);
    if (cs.translate !== 'none' || cs.scale !== 'none' || cs.clipPath !== 'none' || cs.opacity !== '1') out.push(name(el) + ' translate:' + cs.translate + ' scale:' + cs.scale + ' clip:' + cs.clipPath + ' opacity:' + cs.opacity);
    if (el.getAttribute('data-fx') !== 'scan') continue;
    for (const child of el.children) if (getComputedStyle(child).clipPath !== 'none') out.push(name(el) + ' > ' + child.tagName.toLowerCase());
    const beam = getComputedStyle(el, '::after');
    if (beam.content !== 'none' && beam.display !== 'none' && beam.opacity !== '0') out.push(name(el) + '::after');
  }
  return out;
})()`;

const offRest = (page: Page): Promise<string[]> => page.evaluate(OFF_REST) as Promise<string[]>;

const waiting = (page: Page): Promise<number> => page.evaluate(() => document.querySelectorAll('body [data-fx]:not([data-fx-seen])').length);

/** Samples the page on every frame of its first three seconds and keeps anything found off rest. */
async function watchFromFirstFrame(page: Page) {
  await page.addInitScript(`(() => {
    window.__offRest = [];
    const look = () => {
      if (document.documentElement) for (const hit of ${OFF_REST}) if (!window.__offRest.includes(hit)) window.__offRest.push(hit);
      if (performance.now() < 3000) requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
  })()`);
}

/** Wheels down the page a little under a window at a time, the way a reader does, to the very end. */
async function scrollThrough(page: Page, pause = 120) {
  const step = Math.round((page.viewportSize()?.height ?? 800) * 0.6);
  for (let i = 0; i < 200; i += 1) {
    const done = await page.evaluate((by) => {
      window.scrollBy(0, by);
      return Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight;
    }, step);
    await page.waitForTimeout(pause);
    if (done) break;
  }
  await page.waitForTimeout(300);
}

/** The built script that holds the effects (it is the only one that writes data-fx-seen). */
function fxChunks(): string[] {
  const dir = join(process.env.IFA_DIST || 'dist', '_astro');
  return readdirSync(dir).filter((file) => file.endsWith('.js') && readFileSync(join(dir, file), 'utf8').includes('data-fx-seen'));
}

test.describe('rest is the default', () => {
  test('with reduced motion nothing is ever in a start state, and no entrance plays', async ({ page }) => {
    test.setTimeout(120_000);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await watchFromFirstFrame(page);
    for (const path of PAGES) {
      await page.goto(path, { waitUntil: 'load' });
      expect(await offRest(page), `${path} at load`).toEqual([]);
      await scrollThrough(page, 40);
      expect(await offRest(page), `${path} after scrolling`).toEqual([]);
      expect(await page.evaluate(() => (window as unknown as { __offRest: string[] }).__offRest), `${path} at any frame`).toEqual([]);
      expect(await waiting(page), `${path}: everything is marked seen`).toBe(0);
      // Nothing of the effects layer is running or scroll-linked either.
      const running = await page.evaluate(() =>
        document
          .getAnimations()
          .map((a) => (a as CSSAnimation).animationName)
          .filter((n) => /^(fx-|hero-(media|copy)-part|header-|nav-draw|band-drift|pick-tick|vt-)/.test(n || '')),
      );
      expect(running, `${path}: effects animations under reduced motion`).toEqual([]);
    }
  });

  test('the start states are screen only: nothing is mid-flight in print', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
    await page.emulateMedia({ media: 'print' });
    // At once: a printout is made from the first frame after the switch.
    expect(await offRest(page)).toEqual([]);
  });

  test('when the effects script never arrives, everything is at rest four seconds after the page is parsed', async ({ page }) => {
    test.setTimeout(90_000);
    const chunks = fxChunks();
    expect(chunks.length, 'the effects script is in the build').toBeGreaterThan(0);
    await page.route(
      (url) => chunks.some((file) => url.pathname.endsWith(file)),
      (route) => route.abort(),
    );
    for (const path of ['/', '/doctors/', '/areas/bellerose/']) {
      await page.goto(path, { waitUntil: 'domcontentloaded' });
      // Without its script the page does hold start states at first (this is what the watchdog is for).
      expect(await page.evaluate(() => document.documentElement.dataset.fx), `${path} before the watchdog`).not.toBe('off');
      await page.waitForTimeout(4300);
      expect(await page.evaluate(() => document.documentElement.dataset.fx), `${path} after the watchdog`).toBe('off');
      expect(await offRest(page), `${path} at rest`).toEqual([]);
      await scrollThrough(page, 30);
      expect(await offRest(page), `${path} at rest all the way down`).toEqual([]);
    }
  });

  test('a script that throws while starting turns the effects off', async ({ page }) => {
    // No IntersectionObserver constructor: the script's start fails, and the page must still be whole.
    await page.addInitScript(() => {
      Object.defineProperty(window, 'IntersectionObserver', {
        configurable: true,
        get() {
          throw new Error('no observer');
        },
      });
    });
    await page.goto('/doctors/', { waitUntil: 'load' });
    await page.waitForTimeout(300);
    expect(await offRest(page)).toEqual([]);
  });
});

test.describe('rest is the default, without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('nothing is in a start state', async ({ page }) => {
    test.setTimeout(90_000);
    for (const path of PAGES) {
      await page.goto(path, { waitUntil: 'load' });
      expect(await offRest(page), `${path} at load`).toEqual([]);
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      expect(await offRest(page), `${path} at the end`).toEqual([]);
    }
  });
});

test.describe('nothing stays hidden', () => {
  test('the first screen never waits for the script: no entrance element starts inside the first window', async ({ page }) => {
    test.setTimeout(90_000);
    for (const path of PAGES) {
      await page.goto(path, { waitUntil: 'load' });
      const inFirstWindow = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('body [data-fx]')]
          .filter((el) => {
            const box = el.getBoundingClientRect();
            return box.height > 0 && box.top + window.scrollY < window.innerHeight && box.left < window.innerWidth && box.right > 0;
          })
          .map((el) => `${el.tagName.toLowerCase()}.${el.className}`),
      );
      expect(inFirstWindow, path).toEqual([]);
    }
  });

  test('the title and the hero copy arrive by a CSS animation that is over within 0.6s', async ({ page }) => {
    for (const path of ['/', '/doctors/']) {
      await page.goto(path, { waitUntil: 'commit' });
      await page.waitForSelector('h1');
      const timings = await page.evaluate(() =>
        document
          .getAnimations()
          .filter((a) => /^(fx-unveil|fx-rise|nav-draw)$/.test((a as CSSAnimation).animationName || ''))
          .map((a) => {
            const t = a.effect!.getComputedTiming();
            return { name: (a as CSSAnimation).animationName, end: Number(t.endTime), iterations: t.iterations };
          }),
      );
      for (const t of timings) {
        expect(t.end, `${path} ${t.name}`).toBeLessThanOrEqual(600);
        expect(t.iterations, `${path} ${t.name}`).toBe(1);
      }
      await page.waitForTimeout(700);
      const h1 = await page.locator('h1').first().evaluate((el) => {
        const cs = getComputedStyle(el);
        return { translate: cs.translate, clip: cs.clipPath, opacity: cs.opacity, running: el.getAnimations().filter((a) => a.playState === 'running' && a.timeline === document.timeline).length };
      });
      expect(h1, `${path} title at rest`).toEqual({ translate: 'none', clip: 'none', opacity: '1', running: 0 });
    }
  });

  for (const path of WITH_ENTRANCES) {
    test(`${path}: after scrolling to the end, every entrance has played and is over`, async ({ page }) => {
      await page.goto(path, { waitUntil: 'load' });
      expect(await page.locator('body [data-fx]').count(), 'the page has entrances').toBeGreaterThan(0);
      await scrollThrough(page);
      expect(
        await page.evaluate(() => [...document.querySelectorAll('body [data-fx]:not([data-fx-seen])')].map((el) => `${el.tagName.toLowerCase()}.${el.className}`)),
        'still waiting',
      ).toEqual([]);
      // Entrances take at most two seconds; after that each element is its own again and drawn at rest.
      await expect.poll(() => page.locator('body [data-fx]:not([data-fx-seen="done"])').count(), { timeout: 6000 }).toBe(0);
      expect(await offRest(page)).toEqual([]);
    });
  }

  test('a card that keyboard focus reaches before it was seen is at rest before the ring is drawn', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
    // The last link before the first waiting card that holds a link, then one Tab.
    const found = await page.evaluate(() => {
      const card = [...document.querySelectorAll<HTMLElement>('[data-fx="rise"]:not([data-fx-seen])')].find((el) => el.querySelector('a[href]') && el.getBoundingClientRect().top > window.innerHeight);
      if (!card) return false;
      card.setAttribute('data-test-card', '');
      const links = [...document.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')].filter((el) => el.checkVisibility() && !el.closest('[inert]'));
      const first = links.findIndex((el) => card.contains(el));
      links[first - 1]?.focus({ preventScroll: true });
      return first > 0;
    });
    expect(found, 'a waiting card with a link below the first window').toBe(true);
    await page.keyboard.press('Tab');
    const state = await page.evaluate(() => {
      const card = document.querySelector<HTMLElement>('[data-test-card]')!;
      const cs = getComputedStyle(card);
      return { focusInside: card.contains(document.activeElement), seen: card.hasAttribute('data-fx-seen'), translate: cs.translate };
    });
    expect(state).toEqual({ focusInside: true, seen: true, translate: 'none' });
  });

  test('a jump to the end of the page, a return from the back/forward cache and a resize leave nothing waiting', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
    expect(await waiting(page)).toBeGreaterThan(0);
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect.poll(() => waiting(page), { timeout: 3000 }).toBe(0);

    await page.goto('/doctors/', { waitUntil: 'load' });
    expect(await waiting(page)).toBeGreaterThan(0);
    await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })));
    expect(await waiting(page)).toBe(0);
    expect(await offRest(page)).toEqual([]);

    await page.goto('/areas/bellerose/', { waitUntil: 'load' });
    const size = page.viewportSize()!;
    await page.setViewportSize({ width: size.width, height: 6000 });
    await expect.poll(() => waiting(page), { timeout: 3000 }).toBe(0);
  });

  test('turning motion off while the page is open puts everything at rest', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
    expect(await waiting(page)).toBeGreaterThan(0);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect.poll(() => waiting(page), { timeout: 2000 }).toBe(0);
    // The switch itself is a style change. With motion reduced every change on the site is given a
    // duration of a hundred-thousandth of a second, so it is over as soon as the browser has started
    // it, which for a move or a zoom takes a round trip to its drawing thread: a few frames at most.
    await expect.poll(() => offRest(page), { timeout: 1000, intervals: [50, 100, 100, 250] }).toEqual([]);
  });
});

test.describe('one shot', () => {
  test('nothing in the effects layer repeats, and six seconds after the last input nothing of it moves', async ({ page }) => {
    test.setTimeout(180_000);
    for (const path of PAGES) {
      await page.goto(path, { waitUntil: 'load' });
      await scrollThrough(page, 60);
      // Every animation on the page, running or not, declared on an element or a pseudo-element.
      const endless = await page.evaluate(() => {
        const out: string[] = [];
        for (const el of document.querySelectorAll('*')) {
          for (const pseudo of [undefined, '::before', '::after']) {
            const cs = getComputedStyle(el, pseudo);
            if (cs.animationName !== 'none' && cs.animationIterationCount.includes('infinite')) out.push(`${el.tagName.toLowerCase()}.${el.getAttribute('class') ?? ''}${pseudo ?? ''}: ${cs.animationName}`);
          }
        }
        return out;
      });
      expect(endless, `${path}: endless animations`).toEqual([]);
      await page.mouse.move(2, 2);
      await page.waitForTimeout(6000);
      // The home stage's own film and timer are the baseline's; everything else must be still.
      const moving = await page.evaluate(() =>
        document
          .getAnimations()
          .filter((a) => a.playState === 'running' && a.timeline === document.timeline)
          .filter((a) => {
            const target = (a.effect as KeyframeEffect | null)?.target;
            return !(target instanceof Element && target.closest('ifa-hero'));
          })
          .map((a) => (a as CSSAnimation).animationName || (a as CSSTransition).transitionProperty || 'animation'),
      );
      expect(moving, `${path}: still moving after six seconds`).toEqual([]);
    }
  });

  test('a counted figure ends at exactly the number in the markup', async ({ page, request }) => {
    const html = await (await request.get('/')).text();
    const inMarkup = [...html.matchAll(/<[^>]*\bdata-fx-count\b[^>]*>\s*([^<]*?)\s*</g)].map((m) => m[1]);
    expect(inMarkup.length, 'the home page counts figures').toBeGreaterThan(0);
    for (const text of inMarkup) expect(text, 'a counted figure is a whole number').toMatch(/^\d+$/);

    await page.goto('/', { waitUntil: 'load' });
    const figures = page.locator('[data-fx-count]');
    expect(await figures.allTextContents().then((all) => all.map((t) => t.trim()))).toEqual(inMarkup);
    await figures.first().scrollIntoViewIfNeeded();
    // While it counts, what is shown is always a whole number no larger than the real one.
    const seen: string[] = [];
    for (let i = 0; i < 12; i += 1) {
      seen.push(...(await figures.allTextContents()).map((t) => t.trim()));
      await page.waitForTimeout(60);
    }
    for (const text of seen) expect(text).toMatch(/^\d+$/);
    await expect.poll(() => figures.allTextContents().then((all) => all.map((t) => t.trim())), { timeout: 4000 }).toEqual(inMarkup);
    await page.waitForTimeout(1200);
    expect((await figures.allTextContents()).map((t) => t.trim())).toEqual(inMarkup);
  });

  test('with reduced motion a counted figure never changes', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/', { waitUntil: 'load' });
    const figures = page.locator('[data-fx-count]');
    const before = await figures.allTextContents();
    await page.evaluate(() => {
      const node = document.querySelector('[data-fx-count]')!;
      (window as unknown as { __changes: number }).__changes = 0;
      new MutationObserver((list) => ((window as unknown as { __changes: number }).__changes += list.length)).observe(node, { childList: true, characterData: true, subtree: true });
    });
    await figures.first().scrollIntoViewIfNeeded();
    await page.waitForTimeout(1200);
    expect(await figures.allTextContents()).toEqual(before);
    expect(await page.evaluate(() => (window as unknown as { __changes: number }).__changes)).toBe(0);
  });
});

test.describe('words are never dimmed', () => {
  test('while entrances play, no element that holds text has opacity below 1 or a filter', async ({ page }) => {
    test.setTimeout(90_000);
    for (const path of ['/', '/doctors/', '/areas/bellerose/']) {
      await page.goto(path, { waitUntil: 'load' });
      const dimmed = new Set<string>();
      const step = Math.round((page.viewportSize()?.height ?? 800) * 0.6);
      for (let i = 0; i < 120; i += 1) {
        const result = await page.evaluate((by) => {
          window.scrollBy(0, by);
          const out: string[] = [];
          for (const el of document.querySelectorAll<HTMLElement>('main [data-fx], main [data-fx] *')) {
            if (!el.textContent?.trim() || el.closest('[aria-hidden="true"], svg, picture, video')) continue;
            const cs = getComputedStyle(el);
            if (Number(cs.opacity) < 1 || cs.filter !== 'none') out.push(`${el.tagName.toLowerCase()}.${el.getAttribute('class') ?? ''}`);
          }
          return { out, end: Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight };
        }, step);
        for (const hit of result.out) dimmed.add(hit);
        await page.waitForTimeout(70);
        if (result.end) break;
      }
      expect([...dimmed], path).toEqual([]);
    }
  });
});

test.describe('controls stay usable', () => {
  test('a card that is still rising takes a click at once', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
    const link = page.locator('[data-home-section="read-up"] a[href]').first();
    await link.scrollIntoViewIfNeeded();
    const href = await link.getAttribute('href');
    await link.click();
    await expect(page).toHaveURL(new RegExp(`${href}$`));
  });

  test('a control pressed inside a card that has not come in yet takes the click where it was pressed', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('ifa:office', 'astoria'));
    await page.goto('/areas/glen-oaks/', { waitUntil: 'load' });
    const button = page.getByRole('button', { name: 'Make this my office (Manhattan)' });
    // Brought into the window and pressed at once, where it is drawn at that moment.
    const at = await button.evaluate((el) => {
      el.scrollIntoView({ block: 'center', behavior: 'instant' });
      const box = el.getBoundingClientRect();
      return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    });
    await page.mouse.click(at.x, at.y);
    expect(await page.evaluate(() => localStorage.getItem('ifa:office'))).toBe('manhattan');
    // The card then comes in and comes to rest like any other. (The button has a new name by now.)
    const card = page.locator('[data-office-card="manhattan"]');
    await expect(card).toHaveAttribute('data-fx-seen', 'done', { timeout: 5000 });
    expect(['none', '0px']).toContain(await card.evaluate((el) => getComputedStyle(el).translate));
  });

  test('the header keeps its controls whole and focusable once it has tightened', async ({ page }, info) => {
    await page.goto('/doctors/', { waitUntil: 'load' });
    await page.evaluate(() => window.scrollTo(0, 600));
    await page.waitForTimeout(200);
    const controls = page.locator('.site-header :is(a[href], button):visible');
    const count = await controls.count();
    expect(count).toBeGreaterThan(1);
    const header = (await page.locator('.site-header').boundingBox())!;
    expect(header.y, `${info.project.name} the header has come up by half a rem`).toBeCloseTo(-8, 0);
    for (let i = 0; i < count; i += 1) {
      const box = (await controls.nth(i).boundingBox())!;
      // Each control, with room for a 3px ring, lies inside what the tightened bar still shows: from
      // the top of the window down to the header's lower edge.
      expect(box.y - 3, `${info.project.name} control ${i} top`).toBeGreaterThanOrEqual(Math.max(0, header.y) - 0.5);
      expect(box.y + box.height + 3, `${info.project.name} control ${i} bottom`).toBeLessThanOrEqual(header.y + header.height + 0.5);
    }
  });
});

test.describe('card to page', () => {
  test('a followed card hands its title to the next page and nothing is left behind on either page', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
    const link = page.locator('[data-home-section="read-up"] a[data-vt-title]').first();
    await link.scrollIntoViewIfNeeded();
    await page.waitForTimeout(900);
    const href = (await link.getAttribute('href'))!;
    await link.click();
    await expect(page).toHaveURL(new RegExp(`${href}$`));
    await page.waitForLoadState('load');
    await page.waitForTimeout(900);
    const named = () =>
      page.evaluate(() => [...document.querySelectorAll<HTMLElement>('main *')].filter((el) => getComputedStyle(el).viewTransitionName === 'page-title').map((el) => el.tagName.toLowerCase()));
    expect(await named(), 'the new page names its h1 and nothing else').toEqual(['h1']);

    await page.goBack();
    await page.waitForLoadState('load');
    await page.waitForTimeout(900);
    expect(await named(), 'the home page is as it was').toEqual(['h1']);
    expect(await page.locator('[data-vt-carried]').count()).toBe(0);
    expect(await page.locator('h1').first().evaluate((el) => (el as HTMLElement).style.viewTransitionName)).toBe('');
    await expect.poll(() => waiting(page), { timeout: 3000 }).toBeLessThanOrEqual(await page.locator('body [data-fx]').count());
  });
});
