import { readFileSync, existsSync } from 'node:fs';
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { insurancePlans, offices, practice, telHref } from '../src/data/practice';
import { distDir, notFoundRoute, routeFile, routes } from './routes';
import type { SearchIndex } from '../src/components/global/search-engine';

// The global features (src/components/global, src/pages/search.json.ts, 404, robots.txt): the search
// dialog, the phone dock, the text and colour preferences, the organisation JSON-LD, the not-found page
// and robots.txt.

type AxePage = ConstructorParameters<typeof AxeBuilder>[0]['page'];
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

const index = JSON.parse(readFileSync(`${distDir}/search.json`, 'utf8')) as SearchIndex;
const woundShown = practice.preview || practice.offers.woundCare === 'yes';

async function axe(page: Page) {
  const results = await new AxeBuilder({ page: page as unknown as AxePage }).withTags(AXE_TAGS).analyze();
  const summary = results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
  expect(summary).toEqual([]);
}

/**
 * The control that opens the preferences sits at the foot of the page, so opening it scrolls to the end,
 * where the sticky header covers whichever footer link is at the top of the window. Axe reads a link
 * half under the header as a small target, though a visitor can scroll it clear (WCAG 2.5.8 measures the
 * target, not the moment). So before axe runs, scroll back until no link or button is cut by the header's
 * edge; everything is still checked, from a scroll position where nothing is half hidden.
 */
async function clearOfHeader(page: Page) {
  await page.evaluate(() => {
    const header = document.querySelector('.site-header');
    if (!header) return;
    for (let i = 0; i < 40; i++) {
      const edge = header.getBoundingClientRect().bottom;
      const cut = [...document.querySelectorAll('a[href], button')]
        .map((el) => el.getBoundingClientRect())
        .filter((r) => r.height > 0 && r.top < edge && r.bottom > edge);
      if (cut.length === 0 || scrollY === 0) return;
      window.scrollBy({ top: Math.min(...cut.map((r) => r.top)) - edge - 1, behavior: 'instant' });
    }
  });
}

async function searchReady(page: Page) {
  await page.waitForFunction(() => customElements.get('ifa-search') !== undefined);
}

const dialog = (page: Page) => page.locator('#site-search');
const input = (page: Page) => page.locator('#site-search-input');
const options = (page: Page) => page.locator('#site-search-results [role="option"]');

/**
 * Waits until the dialog and everything in it have finished moving (the opening fade, a colour change on
 * the field), so axe reads the colours a visitor sees and not a frame half-way through the fade.
 */
async function settled(page: Page) {
  await dialog(page).evaluate(async (el) => {
    await Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished.catch(() => undefined)));
  });
  await expect.poll(() => dialog(page).evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
}

/** Opens search the way a pointer would: the visible search control. */
async function openByPointer(page: Page) {
  await searchReady(page);
  await page.locator('[data-search-open]:visible').first().click();
  await expect(dialog(page)).toHaveJSProperty('open', true);
}

/* ------------------------------------------------------------------ search: the index ------------------- */

test.describe('search index', () => {
  test('groups come in the set order and every result leads to a page that exists', () => {
    const ids = index.groups.map((g) => g.id);
    expect(ids).toEqual(['conditions', 'treatments', ...(woundShown ? ['wound'] : []), 'offices', 'areas', 'pages']);
    for (const item of index.items) {
      const [path, fragment] = item.u.split('#') as [string, string | undefined];
      const file = routeFile(path!);
      expect(existsSync(file), `${item.u} has no page`).toBe(true);
      if (fragment) expect(readFileSync(file, 'utf8'), `${item.u} has no #${fragment}`).toContain(`id="${fragment}"`);
    }
  });

  test('wound care appears only while it may, and says it is being planned', () => {
    const wound = index.items.filter((i) => i.g === 'wound');
    if (!woundShown) expect(wound).toEqual([]);
    else if (practice.offers.woundCare !== 'yes') for (const w of wound) expect(w.d).toMatch(/^Being planned by the practice/);
  });

  test('offices: in order, with numbers, no hours, and no street for an unconfirmed address', () => {
    const found = index.items.filter((i) => i.g === 'offices');
    expect(found.map((o) => o.u)).toEqual(offices.map((o) => `/locations/${o.id}/`));
    for (const office of offices) {
      const item = found.find((o) => o.u === `/locations/${office.id}/`)!;
      expect(item.d).toContain(office.phone);
      expect(item.d).toContain("Call for today's hours.");
      if (office.status.address !== 'listed') expect(item.d).not.toContain(office.street);
    }
  });
});

/* ------------------------------------------------------------------ search: the dialog ------------------ */

test.describe('search dialog', () => {
  test('the index is fetched on the first open only', async ({ page }) => {
    const fetched: string[] = [];
    page.on('request', (request) => {
      if (new URL(request.url()).pathname === '/search.json') fetched.push(request.url());
    });
    await page.goto('/conditions/');
    await page.waitForLoadState('networkidle');
    expect(fetched).toHaveLength(0);

    await openByPointer(page);
    await input(page).fill('heel');
    await expect(options(page).first()).toBeVisible();
    expect(fetched).toHaveLength(1);

    await page.keyboard.press('Escape'); // clears
    await page.keyboard.press('Escape'); // closes
    await expect(dialog(page)).toHaveJSProperty('open', false);
    await openByPointer(page);
    await input(page).fill('bunion');
    await expect(options(page).first()).toBeVisible();
    expect(fetched).toHaveLength(1);
  });

  test('by keyboard: shortcuts, arrow keys through grouped results, Enter opens one', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'a hardware keyboard');
    await page.goto('/');
    await searchReady(page);

    await page.keyboard.press('/');
    await expect(dialog(page)).toHaveJSProperty('open', true);
    await expect(input(page)).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(dialog(page)).toHaveJSProperty('open', false);

    await page.keyboard.press('Control+k');
    await expect(dialog(page)).toHaveJSProperty('open', true);
    await page.keyboard.press('Escape');
    await page.keyboard.press('Meta+k');
    await expect(dialog(page)).toHaveJSProperty('open', true);

    await page.keyboard.type('heel');
    await expect(input(page)).toHaveAttribute('aria-expanded', 'true');
    await expect(options(page).first()).toBeVisible();

    // Groups appear in the index's order, each named by its label.
    const labels = await page.locator('#site-search-results [role="group"]').evaluateAll((groups) =>
      groups.map((g) => document.getElementById(g.getAttribute('aria-labelledby')!)?.textContent),
    );
    const order = index.groups.map((g) => g.label);
    expect(labels.map((l) => order.indexOf(l!))).toEqual([...labels.map((l) => order.indexOf(l!))].sort((a, b) => a - b));
    expect(labels).toContain('Conditions');

    // Focus stays in the field; the arrow keys move the active option.
    await page.keyboard.press('ArrowDown');
    const first = options(page).nth(0);
    const second = options(page).nth(1);
    await expect(first).toHaveAttribute('aria-selected', 'true');
    await expect(input(page)).toHaveAttribute('aria-activedescendant', (await first.getAttribute('id'))!);
    await expect(input(page)).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(second).toHaveAttribute('aria-selected', 'true');
    await expect(first).toHaveAttribute('aria-selected', 'false');
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('ArrowUp');
    await expect(input(page)).not.toHaveAttribute('aria-activedescendant', /.+/);

    await page.keyboard.press('ArrowDown');
    const href = await first.getAttribute('href');
    await page.keyboard.press('Enter');
    await page.waitForURL((url) => url.pathname + url.hash === href);
    await expect(page.locator('h1')).toBeVisible();
  });

  test('by pointer: a result is a link', async ({ page }) => {
    await page.goto('/locations/');
    await openByPointer(page);
    await input(page).fill('bunion');
    const bunions = options(page).filter({ hasText: /^Bunions/ }).first();
    await expect(bunions).toBeVisible();
    await bunions.click();
    await page.waitForURL('**/conditions/bunions/');
  });

  test('a suggestion fills the field; a typo still finds the page', async ({ page }) => {
    await page.goto('/');
    await openByPointer(page);
    await page.locator('#site-search [data-q="Heel pain"]').click();
    await expect(input(page)).toHaveValue('Heel pain');
    await expect(options(page).first()).toContainText('Heel pain');
    await input(page).fill('plantar fascitis');
    await expect(options(page).first()).toContainText('Plantar fasciitis');
  });

  test('a plan name answers with the insurance wording', async ({ page }) => {
    await page.goto('/');
    await openByPointer(page);
    const plan = insurancePlans[0]!;
    await input(page).fill(plan);
    const result = options(page).filter({ hasText: 'Insurance plans' }).first();
    await expect(result).toContainText(`${plan} is one of the plans the practice lists. Confirm your plan with the office before your visit.`);
  });

  test('no results offers the finder and the three office numbers, in office order', async ({ page }) => {
    await page.goto('/');
    await openByPointer(page);
    await input(page).fill('qwxzv');
    const none = page.locator('#site-search [data-view="none"]');
    await expect(none).toBeVisible();
    await expect(input(page)).toHaveAttribute('aria-expanded', 'false');
    await expect(none.getByRole('link', { name: 'Where does it hurt?' })).toHaveAttribute('href', '/where-does-it-hurt/');
    const tel = await none.locator('a[href^="tel:"]').evaluateAll((links) => links.map((a) => a.getAttribute('href')));
    expect(tel).toEqual(offices.map((o) => telHref(o.phone)));
    await expect(none).toContainText("Call for today's hours.");
    await expect(page.locator('#site-search [role="status"]')).toHaveText(/No results/);
  });

  test('Escape clears the words, then closes; focus returns to the control that opened it', async ({ page }) => {
    await page.goto('/conditions/');
    await openByPointer(page);
    await input(page).fill('ankle');
    await page.keyboard.press('Escape');
    await expect(input(page)).toHaveValue('');
    await expect(dialog(page)).toHaveJSProperty('open', true);
    await page.keyboard.press('Escape');
    await expect(dialog(page)).toHaveJSProperty('open', false);
    await expect(page.locator('[data-search-open]:visible').first()).toBeFocused();
  });

  test('shortcut keys do not fire while typing in a field', async ({ page }) => {
    await page.goto('/');
    await searchReady(page);
    await page.evaluate(() => {
      const main = document.getElementById('main')!;
      main.insertAdjacentHTML(
        'afterbegin',
        '<label>Field <input id="t-input"></label><label>Area <textarea id="t-area"></textarea></label><div id="t-edit" contenteditable="true">x</div><label>Box <input id="t-box" type="checkbox"></label>',
      );
    });
    for (const id of ['#t-input', '#t-area', '#t-edit']) {
      await page.locator(id).focus();
      await page.keyboard.type('a/b');
      await page.keyboard.press('Control+k');
      await page.keyboard.press('Meta+k');
      await expect(dialog(page)).toHaveJSProperty('open', false);
      const text = await page.locator(id).evaluate((el) => (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement ? el.value : el.textContent));
      expect(text).toContain('a/b');
    }
    // A checkbox is not a place to type: "/" opens search there.
    await page.locator('#t-box').focus();
    await page.keyboard.press('/');
    await expect(dialog(page)).toHaveJSProperty('open', true);
  });

  test('axe: the dialog open, with results, with one active, and with no results', async ({ page }) => {
    await page.goto('/conditions/');
    await openByPointer(page);
    await settled(page);
    await axe(page);
    await input(page).fill('heel');
    await expect(options(page).first()).toBeVisible();
    await page.keyboard.press('ArrowDown');
    await settled(page);
    await axe(page);
    await input(page).fill('qwxzv');
    await expect(page.locator('#site-search [data-view="none"]')).toBeVisible();
    await settled(page);
    await axe(page);
  });

  test('reduced motion: the dialog appears without a transition', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto('/');
    await openByPointer(page);
    const durations = await dialog(page).evaluate((el) => getComputedStyle(el).transitionDuration);
    // Under reduced motion every duration is 0 (the base styles may leave 0.01ms, which is not seen).
    expect(durations.split(',').every((d) => parseFloat(d) < 0.001)).toBe(true);
    await context.close();
  });
});

/* ------------------------------------------------------------------ dock -------------------------------- */

test.describe('dock (phones)', () => {
  test.beforeEach(({}, info) => {
    test.skip(info.project.name !== 'phone', 'the dock is for narrow screens');
  });

  const HIDERS = '[data-request-action], [data-closing-band], #site-footer, [data-hero] .hero__actions, [data-hero] [data-controls], [data-dock-hide]';

  /** Scrolls through the page; at each stop the dock is aside exactly while something it yields to is on screen. */
  async function checkHideRules(page: Page) {
    const dock = page.locator('[data-dock]');
    const height = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    for (const f of [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1]) {
      await page.evaluate((y) => window.scrollTo(0, y), Math.round(height * f));
      const seen = await page.evaluate((selector) => {
        return [...document.querySelectorAll(selector)].some((el) => {
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight;
        });
      }, HIDERS);
      await expect(dock, `at ${Math.round(f * 100)}% of the page`).toHaveAttribute('data-state', seen ? 'aside' : 'shown');
      if (seen) expect(await dock.evaluate((el) => (el as HTMLElement).inert)).toBe(true);
    }
  }

  test('a service page: aside while its request control or the footer is in view', async ({ page }) => {
    await page.goto('/conditions/heel-pain/');
    await page.waitForFunction(() => customElements.get('ifa-dock') !== undefined);
    await checkHideRules(page);
    await page.evaluate(() => document.querySelector('[data-request-action]')!.scrollIntoView({ block: 'center' }));
    await expect(page.locator('[data-dock]')).toHaveAttribute('data-state', 'aside');
    await page.evaluate(() => document.getElementById('site-footer')!.scrollIntoView({ block: 'end' }));
    await expect(page.locator('[data-dock]')).toHaveAttribute('data-state', 'aside');
  });

  test('home: aside while the stage buttons are in view, and never over the Pause control', async ({ page }) => {
    await page.goto('/');
    await page.waitForFunction(() => customElements.get('ifa-dock') !== undefined);
    await expect(page.locator('[data-dock]')).toHaveAttribute('data-state', 'aside');
    await checkHideRules(page);
    const height = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    for (let y = 0; y <= Math.min(height, 2400); y += 120) {
      await page.evaluate((top) => window.scrollTo(0, top), y);
      const overlap = await page.evaluate(() => {
        const dock = document.querySelector<HTMLElement>('[data-dock]')!;
        const pause = document.querySelector<HTMLElement>('[data-hero] [data-toggle]');
        if (!pause || dock.dataset.state !== 'shown') return false;
        const a = dock.getBoundingClientRect();
        const b = pause.getBoundingClientRect();
        return b.bottom > a.top && b.top < a.bottom && b.right > a.left && b.left < a.right;
      });
      expect(overlap, `dock over Pause at ${y}px`).toBe(false);
    }
  });

  test('the page ends clear of the dock', async ({ page }) => {
    await page.goto('/conditions/');
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    const { lastBottom, dockTop } = await page.evaluate(() => {
      const texts = [...document.querySelectorAll('#site-footer p, #site-footer a, #site-footer li')].filter((el) => el.getClientRects().length > 0);
      const lastBottom = Math.max(...texts.map((el) => el.getBoundingClientRect().bottom));
      const dock = document.querySelector<HTMLElement>('[data-dock]')!;
      return { lastBottom, dockTop: innerHeight - dock.offsetHeight };
    });
    expect(lastBottom).toBeLessThanOrEqual(dockTop + 1);
  });

  test('Call opens the call sheet when no office is remembered', async ({ page }) => {
    await page.goto('/conditions/');
    await page.waitForFunction(() => customElements.get('ifa-dock') !== undefined);
    const call = page.locator('[data-dock] [data-call-open]');
    await expect(call).toBeVisible();
    await expect(page.locator('[data-dock] [data-dock-office]:visible')).toHaveCount(0);
    await call.click();
    await expect(page.locator('#call-sheet')).toBeVisible();
  });

  test('Call dials the remembered office directly', async ({ page }) => {
    const office = offices[1]!;
    await page.addInitScript((id) => localStorage.setItem('ifa:office', id), office.id);
    await page.goto('/conditions/');
    await page.waitForFunction(() => customElements.get('ifa-dock') !== undefined);
    const direct = page.locator('[data-dock] [data-dock-office]:visible');
    await expect(direct).toHaveCount(1);
    await expect(direct).toHaveAttribute('href', telHref(office.phone));
    await expect(direct).toHaveAccessibleName(new RegExp(`Call ${office.name}`));
    await expect(page.locator('[data-dock] [data-call-open]')).toBeHidden();
    // Nothing in the row is cut off, at the largest text size too.
    for (const size of ['default', 'large', 'larger']) {
      await page.evaluate((s) => (s === 'default' ? delete document.documentElement.dataset.text : (document.documentElement.dataset.text = s)), size);
      await page.waitForTimeout(100);
      const clipped = await page.locator('[data-dock] .btn:visible').evaluateAll((buttons) =>
        buttons.some((b) => {
          const style = getComputedStyle(b);
          const room = b.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
          const used = [...b.children].reduce((sum, c) => sum + c.getBoundingClientRect().width, 0) + parseFloat(style.columnGap || '0') * Math.max(0, b.children.length - 1);
          return used > room + 0.5;
        }),
      );
      expect(clipped, `text size ${size}`).toBe(false);
    }
  });
});

/* ------------------------------------------------------------------ preferences ------------------------- */

test.describe('preferences', () => {
  test('by keyboard: open, choose, close; the choice applies at once', async ({ page }) => {
    await page.goto('/contact/');
    await page.waitForFunction(() => customElements.get('ifa-preferences') !== undefined);
    const trigger = page.locator('[data-prefs-trigger]');
    await trigger.focus();
    await page.keyboard.press('Enter');
    const panel = page.locator('#site-prefs');
    await expect(panel).toBeVisible();
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#site-prefs input[name="ifa-text"][value="default"]')).toBeFocused();

    await page.keyboard.press('ArrowRight');
    await expect(page.locator('html')).toHaveAttribute('data-text', 'large');
    await page.keyboard.press('Tab');
    await expect(page.locator('#site-prefs input[name="ifa-scheme"][value="auto"]')).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('html')).toHaveAttribute('data-scheme', 'dark');

    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
    await expect(trigger).toBeFocused();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('[data-prefs-now]')).toHaveText('Large text, dark colours.');
  });

  test('persist across pages and apply before first paint', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => {
      localStorage.setItem('ifa:text', 'larger');
      localStorage.setItem('ifa:scheme', 'dark');
    });
    // A script at the very start of <body> records what <html> carried before anything was painted.
    await page.route('**/conditions/', async (route) => {
      const response = await route.fetch();
      const html = (await response.text()).replace(
        /<body([^>]*)>/,
        '<body$1><script>window.__early = { text: document.documentElement.dataset.text, scheme: document.documentElement.dataset.scheme, scale: getComputedStyle(document.documentElement).getPropertyValue("--text-scale").trim(), bg: getComputedStyle(document.documentElement).colorScheme };</script>',
      );
      await route.fulfill({ response, body: html });
    });
    await page.goto('/conditions/');
    const early = await page.evaluate(() => (window as unknown as { __early: Record<string, string> }).__early);
    expect(early.text).toBe('larger');
    expect(early.scheme).toBe('dark');
    expect(early.scale).toBe('1.25');

    await page.waitForFunction(() => customElements.get('ifa-preferences') !== undefined);
    await page.locator('[data-prefs-trigger]').click();
    await expect(page.locator('#site-prefs input[name="ifa-text"][value="larger"]')).toBeChecked();
    await expect(page.locator('#site-prefs input[name="ifa-scheme"][value="dark"]')).toBeChecked();
    await page.locator('#site-prefs label', { hasText: 'Default' }).click();
    await page.locator('#site-prefs label', { hasText: 'Match device' }).click();
    await expect(page.locator('html')).not.toHaveAttribute('data-text', /.+/);
    await expect(page.locator('html')).not.toHaveAttribute('data-scheme', /.+/);
    expect(await page.evaluate(() => [localStorage.getItem('ifa:text'), localStorage.getItem('ifa:scheme')])).toEqual([null, null]);
  });

  test('without the Popover API the panel is display: none until opened', async ({ page }) => {
    await page.addInitScript(() => {
      delete (HTMLElement.prototype as Partial<HTMLElement>).showPopover;
    });
    await page.goto('/contact/');
    await page.waitForFunction(() => customElements.get('ifa-preferences') !== undefined);
    const panel = page.locator('#site-prefs');
    expect(await panel.evaluate((el) => getComputedStyle(el).display)).toBe('none');
    await page.locator('[data-prefs-trigger]').click();
    await expect(panel).toBeVisible();
    await page.locator('#site-prefs label', { hasText: 'Large' }).first().click();
    await expect(page.locator('html')).toHaveAttribute('data-text', 'large');
    await page.keyboard.press('Escape');
    await expect.poll(() => panel.evaluate((el) => getComputedStyle(el).display)).toBe('none');
    await expect(page.locator('[data-prefs-trigger]')).toBeFocused();
  });

  test('axe: the panel open', async ({ page }) => {
    await page.goto('/contact/');
    await page.waitForFunction(() => customElements.get('ifa-preferences') !== undefined);
    await page.locator('[data-prefs-trigger]').click();
    await expect(page.locator('#site-prefs')).toBeVisible();
    await clearOfHeader(page);
    await expect(page.locator('#site-prefs')).toBeVisible();
    await axe(page);
  });
});

/* ------------------------------------------------------------------ JSON-LD, 404, robots ---------------- */

test.describe('structured data', () => {
  const FORBIDDEN = /^(openingHours|openingHoursSpecification|specialOpeningHoursSpecification|aggregateRating|review|reviews|ratingValue)$/;

  function keys(value: unknown, found: string[] = []): string[] {
    if (Array.isArray(value)) value.forEach((v) => keys(v, found));
    else if (value && typeof value === 'object') {
      for (const [k, v] of Object.entries(value)) {
        found.push(k);
        keys(v, found);
      }
    }
    return found;
  }

  test('every page: JSON-LD parses, names the practice, and holds no hours or ratings', () => {
    for (const route of [...routes, notFoundRoute]) {
      const html = readFileSync(routeFile(route), 'utf8');
      const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]!) as Record<string, unknown>);
      const org = blocks.find((b) => b['@id'] === 'https://idealpodiatry.com/#practice');
      expect(org, `${route} has the organisation`).toBeTruthy();
      expect(org!['@type']).toBe('MedicalClinic');
      expect(org!.medicalSpecialty).toBe('Podiatric');
      expect(org!.name).toBe(practice.name);
      const departments = org!.department as { telephone: string; url: string; address: Record<string, string> }[];
      expect(departments.map((d) => d.url)).toEqual(offices.map((o) => `${practice.url}/locations/${o.id}/`));
      expect(departments.map((d) => d.telephone)).toEqual(offices.map((o) => o.phone));
      offices.forEach((o, k) => {
        if (o.status.address !== 'listed') expect(departments[k]!.address.streetAddress).toBeUndefined();
      });
      for (const block of blocks) expect(keys(block).filter((k) => FORBIDDEN.test(k)), route).toEqual([]);
    }
  });
});

test.describe('not-found page', () => {
  test('status 404, the sentence, search, the finder and the three numbers once', async ({ page }) => {
    const response = await page.goto(notFoundRoute);
    expect(response?.status()).toBe(404);
    await expect(page.locator('h1')).toHaveText('This page is not here.');
    await expect(page.locator('main a[href="/where-does-it-hurt/"]').first()).toBeVisible();
    const tel = await page.locator('main a[href^="tel:"]').evaluateAll((links) => links.map((a) => a.getAttribute('href')));
    expect(tel).toEqual(offices.map((o) => telHref(o.phone)));
    await expect(page.locator('main')).toContainText("Call for today's hours.");
    await expect(page.locator('[data-closing-band]')).toHaveCount(0);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    await expect(page.locator('#nf-q')).toBeVisible();
  });

  test('the words of the broken address are ready to search', async ({ page }) => {
    const response = await page.goto('/bunion-surgery.html');
    expect(response?.status()).toBe(404);
    await expect(page.locator('#nf-q')).toHaveValue('bunion surgery');
    await page.locator('#nf-q').press('Enter');
    await expect(dialog(page)).toHaveJSProperty('open', true);
    await expect(input(page)).toHaveValue('bunion surgery');
    await expect(options(page).filter({ hasText: 'Minimally invasive bunion surgery' })).toHaveCount(1);
  });

  test('axe', async ({ page }) => {
    await page.goto(notFoundRoute);
    await axe(page);
  });
});

/* ------------------------------------------------------------------ footer ------------------------------ */

test.describe('footer folds', () => {
  const PANELS = ['#footer-offices-panel', '#footer-areas-panel', '#footer-plans-panel'];

  test('on a phone, offices, areas and plans each open from a heading button; wider, they are always open', async ({ page }, info) => {
    await page.goto('/conditions/');
    const toggles = page.locator('#site-footer [data-fold-toggle]');
    await expect(toggles).toHaveCount(PANELS.length);
    if (info.project.name !== 'phone') {
      await expect(page.locator('#site-footer [data-fold-toggle]:visible')).toHaveCount(0);
      for (const id of PANELS) await expect(page.locator(id)).toBeVisible();
      return;
    }
    for (const [i, id] of PANELS.entries()) {
      const toggle = toggles.nth(i);
      await expect(toggle).toBeVisible();
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
      await expect(toggle).toHaveAttribute('aria-controls', id.slice(1));
      expect((await toggle.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await expect(page.locator(id)).toBeHidden();
      await toggle.click();
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');
      await expect(page.locator(id)).toBeVisible();
    }
    await expect(page.locator('#footer-offices-panel a[href^="tel:"]')).toHaveCount(offices.length);
    await toggles.first().click();
    await expect(toggles.first()).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator(PANELS[0])).toBeHidden();
    // Care and Your visit (the no-script menu target) never fold.
    await expect(page.locator('#footer-nav .footer__links').first()).toBeVisible();
  });

  test('without scripting, or on paper, nothing folds', async ({ browser, page }, info) => {
    test.skip(info.project.name !== 'phone', 'the folds exist only on narrow screens');
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const bare = await context.newPage();
    await bare.goto('/conditions/');
    await expect(bare.locator('#site-footer [data-fold-toggle]:visible')).toHaveCount(0);
    for (const id of PANELS) await expect(bare.locator(id)).toBeVisible();
    await context.close();
    await page.goto('/conditions/');
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('#site-footer [data-fold-toggle]:visible')).toHaveCount(0);
    await expect(page.locator(PANELS[0])).toBeVisible();
  });
});

/* ------------------------------------------------------------------ forced colours ---------------------- */

test.describe('forced colours', () => {
  /** The system Highlight pair, and the colours of every toggle on show, pressed or not. */
  async function toggles(page: Page) {
    return page.evaluate(async () => {
      // A toggle eases between its states: read it once it has arrived.
      const all = [...document.querySelectorAll<HTMLElement>('[aria-pressed]')];
      await Promise.all(all.flatMap((el) => el.getAnimations()).map((a) => a.finished.catch(() => undefined)));
      const probe = document.createElement('div');
      probe.style.cssText = 'position:absolute;forced-color-adjust:none;background:Highlight;color:HighlightText';
      document.body.append(probe);
      const highlight = getComputedStyle(probe).backgroundColor;
      const highlightText = getComputedStyle(probe).color;
      probe.remove();
      const shown = all.filter((el) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden');
      return {
        highlight,
        highlightText,
        toggles: shown.map((el) => ({
          name: `${el.className.split(' ')[0]} "${el.textContent?.trim().slice(0, 24)}"`,
          pressed: el.getAttribute('aria-pressed') === 'true',
          bg: getComputedStyle(el).backgroundColor,
          color: getComputedStyle(el).color,
        })),
      };
    });
  }

  for (const colorScheme of ['light', 'dark'] as const) {
    test(`(${colorScheme}) every pressed toggle is drawn in the highlight colours, and no other toggle is`, async ({ page }) => {
      test.setTimeout(45_000);
      await page.emulateMedia({ forcedColors: 'active', colorScheme });
      const pages: [string, string | null][] = [
        ['/', null],
        ['/where-does-it-hurt/', 'button.finder__zone'],
        ['/locations/', 'button[data-area]'],
        ['/conditions/plantar-fasciitis/', null],
      ];
      for (const [path, press] of pages) {
        await page.goto(path);
        await expect(page.locator('[aria-pressed]:visible').first()).toBeVisible();
        if (press) {
          const target = page.locator(`${press}:visible`).first();
          await target.scrollIntoViewIfNeeded();
          await target.click();
          await expect(target).toHaveAttribute('aria-pressed', 'true');
        }
        const { highlight, highlightText, toggles: shown } = await toggles(page);
        expect(shown.filter((t) => t.pressed).length, `${path}: pressed toggles on show`).toBeGreaterThan(0);
        for (const t of shown) {
          if (t.pressed) {
            expect(t.bg, `${path} ${t.name}`).toBe(highlight);
            expect(t.color, `${path} ${t.name}`).toBe(highlightText);
          } else expect(t.bg, `${path} ${t.name}`).not.toBe(highlight);
        }
      }
    });
  }
});

test.describe('without JavaScript', () => {
  test('no visible button that does nothing, on the main pages', async ({ browser }, info) => {
    test.setTimeout(60_000);
    const context = await browser.newContext({ javaScriptEnabled: false, ...(info.project.name === 'phone' ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } : {}) });
    const page = await context.newPage();
    const paths = ['/', '/where-does-it-hurt/', '/conditions/bunions/', '/treatments/shockwave-therapy/', '/locations/', `/locations/${offices[0].id}/`, '/new-patients/', '/request-appointment/', '/doctors/', '/treatments/'];
    for (const path of paths) {
      await page.goto(path);
      // A button works without scripting only as a form's submit button, or as a popover or command invoker.
      const dead = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('button, [role="button"]')]
          .filter((el) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden')
          .filter((el) => !el.hasAttribute('popovertarget') && !el.hasAttribute('commandfor'))
          .filter((el) => !(el instanceof HTMLButtonElement && el.type === 'submit' && el.form))
          .map((el) => `${el.className.split(' ')[0]} "${el.textContent?.trim().slice(0, 30)}"`),
      );
      expect(dead, path).toEqual([]);
    }
    await context.close();
  });

  test('no dead controls; the dock and every number still work', async ({ browser }, info) => {
    const context = await browser.newContext({ javaScriptEnabled: false, ...(info.project.name === 'phone' ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } : {}) });
    const page = await context.newPage();
    await page.goto('/conditions/');
    await expect(page.locator('[data-search-open]:visible')).toHaveCount(0);
    await expect(page.locator('ifa-preferences')).toBeHidden();
    if (info.project.name === 'phone') {
      await expect(page.locator('[data-dock]')).toBeVisible();
      await expect(page.locator('[data-dock] .call-control:visible')).toHaveCount(1);
      await expect(page.locator('[data-dock] [data-dock-office]:visible')).toHaveCount(0);
    }
    await page.goto(notFoundRoute);
    await expect(page.locator('#nf-q')).toBeHidden();
    await expect(page.locator('main a[href^="tel:"]')).toHaveCount(offices.length);
    await context.close();
  });
});

test.describe('robots.txt', () => {
  test('asks every crawler to stay out while the site is a preview', async ({ request }) => {
    const response = await request.get('/robots.txt');
    expect(response.status()).toBe(200);
    const body = await response.text();
    if (practice.preview) expect(body).toBe('User-agent: *\nDisallow: /\n');
    else {
      expect(body).toContain('Allow: /');
      expect(body).toContain(`Sitemap: ${practice.url}/sitemap-index.xml`);
    }
  });
});
