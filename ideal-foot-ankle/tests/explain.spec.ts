import { readFileSync } from 'node:fs';
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { routeFile, routes } from './routes';

// The explainer diagram at the top of a service page (src/components/explain/Explainer.astro, <ifa-explain>):
// the state switch, the play-through from the first state to the second once the diagram is in view,
// the compact phone view with markers that never touch, the size of its drawing on a phone, the no-script
// state, forced colours and axe.

type AxePage = ConstructorParameters<typeof AxeBuilder>[0]['page'];
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

const CONDITION = '/conditions/plantar-fasciitis/';
const TREATMENT = '/treatments/bunion-surgery/';
const CROWDED = ['/conditions/ankle-sprains/', '/conditions/bunions/', '/conditions/stiff-big-toe-joint/', '/treatments/ankle-arthroscopy/'];

async function axe(page: Page) {
  const results = await new AxeBuilder({ page: page as unknown as AxePage }).include('.xp').withTags(AXE_TAGS).analyze();
  const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
}

/** Every page in the build with an explainer diagram. */
const EXPLAINED = routes.filter((route) => readFileSync(routeFile(route), 'utf8').includes('xp--feature'));

/**
 * The phone diagram in the state on show: the closest two markers or keys, ring to ring (CSS px), and the
 * height of its drawing (rows of pixels with the markers and keys hidden, from the first row that differs
 * from the stage to the last; a row counts when at least two of its pixels differ by more than 18 in a
 * colour channel, so a stray antialiased pixel does not).
 */
async function phoneDiagram(page: Page): Promise<{ closest: number; pair: string; art: number; tall: number }> {
  const svg = page.locator('.xp__tall svg');
  await page.waitForFunction(() =>
    document
      .querySelector('.xp__tall svg')!
      .getAnimations({ subtree: true })
      .every((a) => a.playState !== 'running'),
  );
  const { closest, pair, bg } = await page.evaluate(() => {
    const fig = document.querySelector<HTMLElement>('.xp--feature')!;
    const other = fig.dataset.state === 'a' ? 'only-b' : 'only-a';
    const discs = [...fig.querySelectorAll<SVGGElement>('.xp__tall :is(.x-mark, .x-key)')]
      .filter((g) => !g.classList.contains(other))
      .map((g) => {
        const circle = g.querySelector<SVGCircleElement>('circle:not(.x-anchor)')!;
        const box = circle.getBoundingClientRect();
        const r = Number(circle.getAttribute('r'));
        const ring = parseFloat(getComputedStyle(circle).strokeWidth) || 0;
        return { name: g.textContent?.trim() ?? '', x: box.x + box.width / 2, y: box.y + box.height / 2, r: ((box.width / 2) * (r + ring / 2)) / r };
      });
    let [closest, pair] = [Infinity, ''];
    for (let i = 0; i < discs.length; i++)
      for (let j = i + 1; j < discs.length; j++) {
        const [a, b] = [discs[i], discs[j]];
        const gap = Math.hypot(a.x - b.x, a.y - b.y) - a.r - b.r;
        if (gap < closest) [closest, pair] = [gap, `${a.name}/${b.name}`];
      }
    return { closest, pair, bg: (getComputedStyle(fig).backgroundColor.match(/[\d.]+/g) ?? []).map(Number) };
  });
  await page.addStyleTag({ content: '.xp__tall .x-marks { display: none !important; }' });
  const png = (await svg.screenshot()).toString('base64');
  await page.evaluate(() => document.querySelectorAll('style').forEach((s) => s.textContent?.includes('.xp__tall .x-marks {') && s.remove()));
  const { art, tall } = await page.evaluate(
    async ({ png, bg }) => {
      const img = new Image();
      img.src = `data:image/png;base64,${png}`;
      await img.decode();
      const canvas = document.createElement('canvas');
      [canvas.width, canvas.height] = [img.width, img.height];
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0);
      const { data } = ctx.getImageData(0, 0, img.width, img.height);
      const rows: number[] = [];
      for (let y = 0; y < img.height; y++) {
        let n = 0;
        for (let x = 0; x < img.width; x++) {
          const i = (y * img.width + x) * 4;
          if (Math.max(Math.abs(data[i] - bg[0]), Math.abs(data[i + 1] - bg[1]), Math.abs(data[i + 2] - bg[2])) > 18) n++;
        }
        if (n >= 2) rows.push(y);
      }
      return { art: rows.length ? rows[rows.length - 1] - rows[0] + 1 : 0, tall: img.height };
    },
    { png, bg },
  );
  return { closest, pair, art, tall };
}

/** Markers and keys on show in the visible diagram that overlap another one: pairs of labels. */
async function touching(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const fig = document.querySelector<HTMLElement>('.xp--feature')!;
    const state = fig.dataset.state;
    const svg = [...fig.querySelectorAll<SVGSVGElement>('.xp-svg')].find((s) => s.getBoundingClientRect().width > 0)!;
    const marks = [...svg.querySelectorAll<SVGGElement>('.x-mark, .x-key')].filter((g) => !g.classList.contains(state === 'a' ? 'only-b' : 'only-a'));
    const discs = marks.map((g) => {
      const r = g.querySelector('circle:not(.x-anchor)')!.getBoundingClientRect();
      return { name: g.textContent?.trim() ?? '', x: r.x + r.width / 2, y: r.y + r.height / 2, r: r.width / 2 };
    });
    const out: string[] = [];
    for (let i = 0; i < discs.length; i++)
      for (let j = i + 1; j < discs.length; j++) {
        const a = discs[i];
        const b = discs[j];
        if (Math.hypot(a.x - b.x, a.y - b.y) < a.r + b.r - 0.5) out.push(`${a.name}/${b.name}`);
      }
    return out;
  });
}

test.describe('explainer', () => {
  test('the switch changes the state, its pressed button and the notes on show', async ({ page }) => {
    await page.goto(CONDITION);
    const fig = page.locator('.xp--feature');
    await fig.scrollIntoViewIfNeeded();
    const [first, second] = [page.locator('.xp__opt[data-set="a"]'), page.locator('.xp__opt[data-set="b"]')];
    await expect(fig).toHaveAttribute('data-state', 'b', { timeout: 5000 });
    await first.click();
    await expect(fig).toHaveAttribute('data-state', 'a');
    await expect(first).toHaveAttribute('aria-pressed', 'true');
    await expect(second).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('.xp__state[data-for="a"]')).toBeVisible();
    await expect(page.locator('.xp__state[data-for="b"]')).toBeHidden();
    // A press makes the notes a polite live region; the play-through never does.
    await expect(page.locator('.xp__notes')).toHaveAttribute('aria-live', 'polite');
    await second.click();
    await expect(fig).toHaveAttribute('data-state', 'b');
    await expect(page.locator('.xp__state[data-for="b"]')).toBeVisible();
    await expect(page.locator('.xp__state[data-for="a"]')).toBeHidden();
    await axe(page);
  });

  test('the notes box keeps its height when the state changes', async ({ page }) => {
    await page.goto(TREATMENT);
    const notes = page.locator('.xp__notes');
    await notes.scrollIntoViewIfNeeded();
    await expect(page.locator('.xp--feature')).toHaveAttribute('data-state', 'b', { timeout: 5000 });
    const tall = (await notes.boundingBox())!.height;
    await page.locator('.xp__opt[data-set="a"]').click();
    expect(Math.abs((await notes.boundingBox())!.height - tall)).toBeLessThan(1);
  });

  test('without scripting there is no switch, both lists show and the first carries no marker numbers', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    for (const path of [CONDITION, TREATMENT]) {
      await page.goto(path);
      await expect(page.locator('.xp__opt:visible')).toHaveCount(0);
      await expect(page.locator('.xp__state[data-for="a"]')).toBeVisible();
      await expect(page.locator('.xp__state[data-for="b"]')).toBeVisible();
      await expect(page.locator('.xp__state[data-for="a"] .xp__n:visible')).toHaveCount(0);
      await expect(page.locator('.xp--feature')).toHaveAttribute('data-state', 'b');
    }
    await context.close();
  });

  for (const colorScheme of ['light', 'dark'] as const) {
    test(`in forced colours (${colorScheme}) the pressed option is drawn in the highlight colour and the diagram keeps its own`, async ({ page }) => {
      await page.emulateMedia({ forcedColors: 'active', colorScheme });
      await page.goto(CONDITION);
      await page.locator('.xp--feature').scrollIntoViewIfNeeded();
      const look = await page.evaluate(() => {
        const rgb = (s: string) => (s.match(/[\d.]+/g) ?? []).map(Number);
        const lum = (s: string) => {
          const [r, g, b] = rgb(s).map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        const probe = document.createElement('div');
        probe.style.cssText = 'position:absolute;forced-color-adjust:none;background:Highlight;color:Canvas';
        document.body.append(probe);
        const highlight = getComputedStyle(probe).backgroundColor;
        const canvas = getComputedStyle(probe).color;
        probe.remove();
        const fig = document.querySelector<HTMLElement>('.xp--feature')!;
        const on = fig.querySelector('.xp__opt[aria-pressed="true"]')!;
        const off = fig.querySelector('.xp__opt[aria-pressed="false"]')!;
        const svg = [...fig.querySelectorAll<SVGSVGElement>('.xp-svg')].find((s) => s.getBoundingClientRect().width > 0)!;
        const ground = getComputedStyle(svg).backgroundColor;
        // A label in the wide view, a lettered key in the compact one.
        const label = getComputedStyle(svg.querySelector('.x-label text') ?? svg.querySelector('.x-key text')!).fill;
        const [a, b] = [lum(label), lum(ground)].sort((x, y) => y - x);
        return {
          highlight,
          canvas,
          on: getComputedStyle(on).backgroundColor,
          off: getComputedStyle(off).backgroundColor,
          adjust: getComputedStyle(svg).forcedColorAdjust,
          ground,
          contrast: (a + 0.05) / (b + 0.05),
        };
      });
      expect(look.on, 'the pressed option').toBe(look.highlight);
      expect(look.off, 'the option not pressed').not.toBe(look.highlight);
      expect(look.adjust).toBe('none');
      // The diagram is drawn for a dark ground: it carries that ground with it, whatever the system canvas is.
      expect(look.ground).not.toBe('rgba(0, 0, 0, 0)');
      if (colorScheme === 'light') expect(look.ground).not.toBe(look.canvas);
      expect(look.contrast, 'label against the diagram ground').toBeGreaterThanOrEqual(4.5);
    });
  }
});

test.describe('explainer on small screens', () => {
  for (const width of [320, 412]) {
    test(`markers never touch at ${width}px wide`, async ({ browser }) => {
      const context = await browser.newContext({ viewport: { width, height: 800 }, deviceScaleFactor: 1 });
      const page = await context.newPage();
      await page.emulateMedia({ reducedMotion: 'reduce' });
      for (const path of [CONDITION, TREATMENT, ...CROWDED]) {
        await page.goto(path);
        const fig = page.locator('.xp--feature');
        await fig.scrollIntoViewIfNeeded();
        for (const state of ['b', 'a']) {
          await page.locator(`.xp__opt[data-set="${state}"]`).click();
          await expect(fig).toHaveAttribute('data-state', state);
          expect(await touching(page), `${path} state ${state}`).toEqual([]);
        }
        // The phone view is the compact crop, with its parts listed under it.
        await expect(page.locator('.xp__tall svg')).toBeVisible();
        await expect(page.locator('.xp__wide svg')).toBeHidden();
        await expect(page.locator('.xp__parts')).toBeVisible();
      }
      await context.close();
    });
  }

  // On a 390px phone the crop frames the drawing tightly enough that it is at least 140px tall in both
  // states, and the markers and keys keep at least 12px apart.
  test('every service page has an explainer diagram', () => {
    expect(EXPLAINED.length).toBeGreaterThanOrEqual(40);
  });
  for (const path of EXPLAINED) {
    test(`at 390px the phone diagram on ${path} is at least 140px tall in both states, markers 12px apart`, async ({ browser }, testInfo) => {
      test.skip(testInfo.project.name !== 'phone', 'runs once, in the phone project');
      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
      const page = await context.newPage();
      await page.goto(path);
      const fig = page.locator('.xp--feature');
      await fig.scrollIntoViewIfNeeded();
      for (const state of ['a', 'b']) {
        await page.locator(`.xp__opt[data-set="${state}"]`).click();
        await expect(fig).toHaveAttribute('data-state', state);
        const got = await phoneDiagram(page);
        expect(got.art, `${path} state ${state}: drawing height in a ${got.tall}px picture`).toBeGreaterThanOrEqual(140);
        expect(got.closest, `${path} state ${state}: ${got.pair} ring to ring`).toBeGreaterThanOrEqual(12);
      }
      await context.close();
    });
  }

  for (const [label, viewport, text] of [
    ['320x568 with larger text', { width: 320, height: 568 }, 'larger'],
    ['915x412 landscape', { width: 915, height: 412 }, null],
  ] as const) {
    test(`the diagram plays through to its second state at ${label}`, async ({ browser }) => {
      const context = await browser.newContext({ viewport, deviceScaleFactor: 1 });
      const page = await context.newPage();
      if (text) await page.addInitScript((t) => localStorage.setItem('ifa:text', t), text);
      await page.goto(CONDITION);
      const fig = page.locator('.xp--feature');
      await expect(fig).toHaveAttribute('data-live', 'true');
      await fig.evaluate((el) => el.scrollIntoView({ block: 'start' }));
      await expect(fig).toHaveAttribute('data-state', 'b', { timeout: 6000 });
      await context.close();
    });
  }
});

test.describe('motion', () => {
  test('no infinite animation runs off screen, on the home page or a service page', async ({ page }) => {
    for (const path of ['/', CONDITION]) {
      await page.goto(path, { waitUntil: 'load' });
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForTimeout(800);
      const offscreen = await page.evaluate(() =>
        document
          .getAnimations()
          .filter((a) => a.playState === 'running' && a.effect?.getTiming().iterations === Infinity)
          .map((a) => (a.effect as KeyframeEffect).target as Element | null)
          .filter((el): el is Element => el !== null)
          .filter((el) => {
            const r = el.getBoundingClientRect();
            return r.bottom < 0 || r.top > innerHeight;
          })
          .map((el) => `${el.tagName.toLowerCase()}.${el.getAttribute('class') ?? ''}`),
      );
      expect(offscreen, path).toEqual([]);
    }
  });
});
