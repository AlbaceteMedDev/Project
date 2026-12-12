import { test, expect, type Locator, type Page } from '@playwright/test';

// The home stage (src/components/site/HeroStage.astro, <ifa-hero>): Pause, the film in every chapter and
// at every width, reduced motion, Save-Data, inert chapters, the state without JavaScript, and the
// contrast of the words over the pictures, measured from rendered pixels.

const VIDEO = /\.(webm|mp4)(\?|$)/i;

/**
 * The timer runs for --hero-interval (9s) per chapter; tests run it at 1s (or the interval given). The
 * stage reads the value when it starts a chapter, so the rule goes in before the page's own scripts run.
 */
async function fastTimer(page: Page, interval = '1s') {
  await page.addInitScript((value) => {
    const apply = () => {
      const style = document.createElement('style');
      style.textContent = `ifa-hero { --hero-interval: ${value} !important; }`;
      document.head.append(style);
    };
    if (document.head) apply();
    else
      new MutationObserver((_, observer) => {
        if (!document.head) return;
        observer.disconnect();
        apply();
      }).observe(document, { childList: true, subtree: true });
  }, interval);
}

const LOOPS = ['hero-scan', 'hero-relief', 'hero-forefoot'];

/** For each chapter's frame: 'none' (no film made yet), 'paused', or 'playing' (running, shown, and its own loop). */
async function filmStates(page: Page): Promise<string[]> {
  return page.evaluate(
    (loops) =>
      [...document.querySelectorAll<HTMLElement>('ifa-hero [data-frame]')].map((frame, k) => {
        const video = frame.querySelector('video');
        if (!video) return 'none';
        if (video.paused) return 'paused';
        const own = new RegExp(`/${loops[k]}\\.(webm|mp4)$`).test(video.currentSrc);
        const shown = video.classList.contains('is-playing') && getComputedStyle(video).opacity === '1';
        return own && shown && video.readyState >= 2 ? 'playing' : 'starting';
      }),
    LOOPS,
  );
}

async function ready(page: Page) {
  await page.waitForFunction(() => customElements.get('ifa-hero') !== undefined && document.querySelector('ifa-hero.is-enhanced') !== null);
}

/** Index of the active chapter, from the pager and from the chapters themselves (they must agree). */
async function activeChapter(page: Page): Promise<number> {
  return page.evaluate(() => {
    const chapters = [...document.querySelectorAll('[data-chapter]')];
    const tabs = [...document.querySelectorAll('[data-tab]')];
    const byChapter = chapters.findIndex((c) => c.classList.contains('is-active'));
    const byTab = tabs.findIndex((t) => t.getAttribute('aria-current') === 'true');
    return byChapter === byTab ? byChapter : -100;
  });
}

/** Keep the pointer and keyboard focus off the stage, so nothing holds the timer. */
async function handsOff(page: Page) {
  await page.mouse.move(1, 1);
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
}

test.describe('home stage, with JavaScript', () => {
  test('Pause is a labelled button that the keyboard reaches right after the chapter buttons, and it stops the auto-advance', async ({ page }) => {
    await fastTimer(page);
    await page.goto('/', { waitUntil: 'networkidle' });
    await ready(page);

    const toggle = page.locator('[data-toggle]');
    await expect(toggle).toBeVisible();
    await expect(toggle).toHaveAccessibleName('Pause highlights');
    await expect(toggle).not.toHaveAttribute('aria-pressed', /.*/);

    // Running: it moves on by itself.
    await handsOff(page);
    const start = await activeChapter(page);
    expect(start, 'pager and chapters agree').toBeGreaterThanOrEqual(0);
    await expect.poll(() => activeChapter(page), { timeout: 4000 }).not.toBe(start);

    // Keyboard order: Tab from the last control of the active chapter lands on Pause.
    const lastAction = page.locator('[data-chapter].is-active .hero__actions :is(a, button)').locator('visible=true').last();
    await lastAction.focus();
    await page.keyboard.press('Tab');
    await expect(toggle).toBeFocused();

    // Press it from the keyboard.
    await page.keyboard.press('Enter');
    await expect(toggle).toHaveAccessibleName('Play highlights');
    await expect(toggle).toHaveAttribute('data-state', 'paused');

    // Nothing holds it any more, and still it does not move.
    const pausedAt = await activeChapter(page);
    await handsOff(page);
    await page.waitForTimeout(3000);
    expect(await activeChapter(page), 'chapter after 3s paused (timer at 1s)').toBe(pausedAt);
    const playing = await page.evaluate(() => [...document.querySelectorAll('video')].filter((v) => !v.paused).length);
    expect(playing, 'films playing while paused').toBe(0);

    // Play starts it again.
    await toggle.click();
    await handsOff(page);
    await expect(toggle).toHaveAccessibleName('Pause highlights');
    await expect.poll(() => activeChapter(page), { timeout: 4000 }).not.toBe(pausedAt);
  });

  test('each chapter plays its own film as it comes up, one film at a time, and Pause stops it', async ({ page }) => {
    const requested: string[] = [];
    page.on('request', (r) => {
      const name = LOOPS.find((loop) => VIDEO.test(r.url()) && r.url().includes(`/${loop}.`));
      if (name && !requested.includes(name)) requested.push(name);
    });
    await fastTimer(page, '3s');
    await page.goto('/', { waitUntil: 'load' });
    await ready(page);
    await handsOff(page);
    await expect(page.locator('[data-toggle]')).toHaveAccessibleName('Pause highlights');

    for (let k = 0; k < LOOPS.length; k += 1) {
      await expect.poll(() => activeChapter(page), { timeout: 8000, message: `chapter ${k + 1} comes up` }).toBe(k);
      // A loop is fetched only once its chapter is up.
      expect(requested.length, `loops requested when chapter ${k + 1} comes up`).toBeLessThanOrEqual(k + 1);
      // Its film plays; the films of the chapters before it have stopped; later chapters have none yet.
      const expected = LOOPS.map((_, i) => (i === k ? 'playing' : i < k ? 'paused' : 'none'));
      await expect.poll(() => filmStates(page), { timeout: 2500, intervals: [100], message: `films during chapter ${k + 1}` }).toEqual(expected);
    }
    expect(requested, 'loops requested, in chapter order').toEqual(LOOPS);

    await page.locator('[data-toggle]').click();
    await expect(page.locator('[data-toggle]')).toHaveAccessibleName('Play highlights');
    await expect.poll(() => page.evaluate(() => [...document.querySelectorAll('video')].filter((v) => !v.paused).length), { message: 'films playing after Pause' }).toBe(0);
  });

  test('with Save-Data nothing advances and no film is fetched, not even after Play', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'connection', { configurable: true, get: () => ({ saveData: true }) });
    });
    const films: string[] = [];
    page.on('request', (r) => VIDEO.test(r.url()) && films.push(r.url()));
    await fastTimer(page);
    await page.goto('/', { waitUntil: 'networkidle' });
    await ready(page);
    await handsOff(page);

    await expect(page.locator('[data-toggle]')).toHaveAccessibleName('Play highlights');
    await page.waitForTimeout(3000);
    expect(await activeChapter(page)).toBe(0);

    // Play moves through the still frames only.
    await page.locator('[data-toggle]').click();
    await handsOff(page);
    await expect.poll(() => activeChapter(page), { timeout: 4000 }).toBe(1);
    await page.waitForTimeout(1500);
    expect(films, 'film requests with Save-Data').toEqual([]);
    expect(await page.locator('video').count(), 'video elements with Save-Data').toBe(0);
  });

  test('with reduced motion nothing advances and no film plays', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const films: string[] = [];
    page.on('request', (r) => VIDEO.test(r.url()) && films.push(r.url()));
    await fastTimer(page);
    await page.goto('/', { waitUntil: 'networkidle' });
    await ready(page);
    await handsOff(page);

    await expect(page.locator('[data-toggle]')).toHaveAccessibleName('Play highlights');
    await page.waitForTimeout(3000);
    expect(await activeChapter(page)).toBe(0);
    const videos = await page.evaluate(() => [...document.querySelectorAll('video')].map((v) => ({ paused: v.paused, src: v.currentSrc })));
    expect(videos.filter((v) => !v.paused), 'films playing').toEqual([]);

    // Even after Play, the film stays off: Play moves through the still frames only.
    await page.locator('[data-toggle]').click();
    await handsOff(page);
    await expect.poll(() => activeChapter(page), { timeout: 4000 }).toBe(1);
    expect(await page.evaluate(() => [...document.querySelectorAll('video')].filter((v) => !v.paused).length)).toBe(0);
    expect(films, 'film requests').toEqual([]);
  });

  test('inactive chapters are inert and their controls cannot be reached', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/', { waitUntil: 'networkidle' });
    await ready(page);

    const state = () => page.evaluate(() => [...document.querySelectorAll<HTMLElement>('[data-chapter]')].map((c) => c.inert));
    expect(await state()).toEqual([false, true, true]);

    // Tab through the whole stage: focus never lands inside an inactive chapter.
    await page.locator('[data-chapter].is-active a').first().focus();
    for (let i = 0; i < 12; i += 1) {
      const inInactive = await page.evaluate(() => document.activeElement?.closest('[data-chapter]:not(.is-active)') !== null && document.activeElement?.closest('[data-chapter]') !== null);
      expect(inInactive, `focus stop ${i} is inside an inactive chapter`).toBe(false);
      await page.keyboard.press('Tab');
    }

    await page.locator('[data-next]').click();
    expect(await state()).toEqual([true, false, true]);
    await expect(page.locator('[data-chapter]').nth(1).getByRole('heading')).toBeVisible();
    await expect(page.locator('[data-chapter]').nth(0).getByRole('heading')).toBeHidden();
    await expect(page.locator('ifa-hero [data-status]')).toHaveText(/^Chapter 2 of 3: /);
  });
});

test.describe('home stage on a phone-sized screen', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('at 390px wide the film plays in the picture window, held to the right-hand side of its frame, and Pause stops it', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
    await ready(page);
    await handsOff(page);
    await expect(page.locator('[data-toggle]')).toHaveAccessibleName('Pause highlights');
    await expect.poll(() => filmStates(page), { timeout: 8000, message: 'the first chapter plays its film' }).toEqual(['playing', 'none', 'none']);

    const box = await page.evaluate(() => {
      const rect = (el: Element) => {
        const r = el.getBoundingClientRect();
        return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
      };
      const frame = document.querySelector('ifa-hero [data-frame].is-active')!;
      const video = frame.querySelector('video')!;
      const style = getComputedStyle(video);
      return { video: rect(video), frame: rect(frame), stage: rect(document.querySelector('ifa-hero')!), fit: style.objectFit, position: style.objectPosition, muted: video.muted, inline: video.playsInline, controls: video.controls };
    });
    // It fills the chapter's picture window, which spans the screen and ends above the foot of the stage.
    for (const side of ['left', 'top', 'right', 'bottom'] as const) expect(Math.abs(box.video[side] - box.frame[side]), `film ${side} edge against the window`).toBeLessThan(1);
    expect(box.video.left).toBeLessThanOrEqual(0.5);
    expect(box.video.right).toBeGreaterThanOrEqual(389.5);
    expect(box.video.bottom, 'the window ends above the foot of the stage').toBeLessThan(box.stage.bottom - 100);
    expect(box.fit).toBe('cover');
    expect(box.position, 'the right-hand side of the 16:9 frame').toBe('100% 50%');
    expect([box.muted, box.inline, box.controls], 'muted, in the page, no controls').toEqual([true, true, false]);

    await page.locator('[data-toggle]').click();
    await expect.poll(() => filmStates(page), { message: 'Pause stops the film' }).toEqual(['paused', 'none', 'none']);
  });
});

test.describe('home stage without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('chapter 1 shows its headline, its text, both buttons and the illustration line', async ({ page }) => {
    const films: string[] = [];
    page.on('request', (r) => VIDEO.test(r.url()) && films.push(r.url()));
    await page.goto('/', { waitUntil: 'networkidle' });

    const first = page.locator('[data-chapter]').first();
    await expect(first.getByRole('heading', { level: 1, name: 'Show us where it hurts.' })).toBeVisible();
    await expect(first.locator('.hero__text')).toBeVisible();
    await expect(first.getByRole('link', { name: 'Where does it hurt?' })).toBeVisible();
    // The call control: the popover button where the Popover API exists, else the link to the offices.
    await expect(first.locator('[data-call-open], [data-call-fallback]').locator('visible=true')).toHaveCount(1);
    await expect(first.getByText('Illustration, not patient data.')).toBeVisible();

    // The other chapters and the controls are not shown, and nothing else is in the way.
    await expect(page.locator('[data-chapter]').nth(1).getByRole('heading')).toBeHidden();
    await expect(page.locator('[data-chapter]').nth(2).getByRole('heading')).toBeHidden();
    await expect(page.locator('[data-toggle]')).toBeHidden();
    expect(films).toEqual([]);

    // The header is solid: it is not laid over the stage without the script.
    const headerBg = await page.locator('.site-header').evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(headerBg).not.toMatch(/rgba\(\d+, \d+, \d+, 0\)|transparent/);
  });
});

test.describe('home stage: the header over the stage', () => {
  test('is laid over the stage at the top and turns solid once the page scrolls', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/', { waitUntil: 'networkidle' });
    const header = page.locator('.site-header');
    await expect(header).toHaveAttribute('data-over-stage', '');
    await page.evaluate(() => window.scrollTo({ top: 400, behavior: 'instant' }));
    await expect(header).not.toHaveAttribute('data-over-stage', /.*/);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await expect(header).toHaveAttribute('data-over-stage', '');
  });
});

/*
  Contrast, from rendered pixels. For each chapter: make its words transparent, photograph the box of
  each line of text over the still (reduced motion) and over six frames of the film, find the lightest
  pixel in it, and compare the text colour with that pixel. The lightest pixel is the worst case for
  light text.
*/
function luminance([r, g, b]: number[]): number {
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r!) + 0.7152 * lin(g!) + 0.0722 * lin(b!);
}

const ratio = (a: number[], b: number[]) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
};

/** The lightest pixel of a PNG, decoded in the page (no image library needed in Node). */
async function lightestPixel(page: Page, png: Buffer): Promise<number[]> {
  return page.evaluate(async (b64) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
    ctx.drawImage(img, 0, 0);
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let best = [0, 0, 0];
    let bestY = -1;
    for (let i = 0; i < data.length; i += 4) {
      const [r, g, b] = [data[i]!, data[i + 1]!, data[i + 2]!];
      const y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      if (y > bestY) {
        bestY = y;
        best = [r, g, b];
      }
    }
    return best;
  }, png.toString('base64'));
}

/**
 * Contrast of one element's text against the lightest pixel behind it: the text (and any border) is made
 * transparent, the element's box is photographed, and the lightest pixel is compared with the text colour.
 * `animations`: 'disabled' photographs with every animation run to its end. That also ends the running
 * stage's chapter timer and so changes the chapter; a caller that measures while the stage runs passes 'allow'.
 */
async function measure(page: Page, target: Locator, label: string, animations: 'disabled' | 'allow' = 'disabled'): Promise<{ line: string; ratio: number }> {
  const colour = await target.evaluate((el) => getComputedStyle(el).color);
  const rgb = (colour.match(/\d+(\.\d+)?/g) ?? []).slice(0, 3).map(Number);
  const box = await target.boundingBox();
  expect(box, `${label} has a box`).not.toBeNull();
  await target.evaluate((el) => el.setAttribute('data-measure', ''));
  const veil = await page.addStyleTag({
    content: '[data-measure], [data-measure] * { color: transparent !important; text-shadow: none !important; border-color: transparent !important; }',
  });
  const png = await page.screenshot({ clip: box!, animations });
  await veil.evaluate((el) => (el as Element).remove());
  await target.evaluate((el) => el.removeAttribute('data-measure'));
  const bg = await lightestPixel(page, png);
  const r = ratio(rgb, bg);
  return { line: `${label}: ${r.toFixed(2)}:1 (text rgb(${rgb.join(',')}), lightest behind rgb(${bg.join(',')}))`, ratio: r };
}

test.describe('home stage: contrast of the words over the pictures', () => {
  test('every line of every chapter keeps at least 4.5:1 against the lightest pixel behind it', async ({ page }) => {
    test.setTimeout(60_000);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/', { waitUntil: 'networkidle' });
    await ready(page);
    // Every still decoded before measuring.
    await page.evaluate(() => Promise.all([...document.querySelectorAll<HTMLImageElement>('.hero__frame img')].map((img) => img.decode().catch(() => undefined))));

    const results: string[] = [];
    const failures: string[] = [];
    for (let k = 0; k < 3; k += 1) {
      if (k > 0) await page.locator('[data-next]').click();
      await handsOff(page);
      await expect.poll(() => activeChapter(page)).toBe(k);
      const chapter = page.locator('[data-chapter]').nth(k);
      await chapter.locator('.hero__title').evaluate((el) => el.closest('ifa-hero')!.scrollIntoView({ block: 'start' }));
      await page.evaluate(() => Promise.all([...document.querySelectorAll<HTMLImageElement>('.hero__frame.is-active img')].map((img) => img.decode().catch(() => undefined))));
      await page.waitForTimeout(1200); // the cross-fade of the frames

      for (const selector of ['.hero__title', '.hero__text', '.hero__note']) {
        const { line, ratio: r } = await measure(page, chapter.locator(selector), `chapter ${k + 1} ${selector}`);
        results.push(line);
        if (r < 4.5) failures.push(line);
      }
    }
    test.info().annotations.push({ type: 'contrast', description: results.join('\n') });
    console.log(results.join('\n'));
    expect(failures, 'lines under 4.5:1').toEqual([]);
  });

  test('with the film playing, every line keeps at least 4.5:1 at six moments of each loop', async ({ page }) => {
    test.setTimeout(120_000);
    // A timer that never runs out by itself: the test ends each chapter, so the stage stays running.
    await fastTimer(page, '900s');
    await page.goto('/', { waitUntil: 'load' });
    await ready(page);
    await handsOff(page);

    const results: string[] = [];
    const failures: string[] = [];
    for (let k = 0; k < LOOPS.length; k += 1) {
      if (k > 0) {
        await page.evaluate(() => document.querySelector('[data-tab][aria-current="true"] [data-fill]')!.getAnimations()[0]!.finish());
        await expect.poll(() => activeChapter(page)).toBe(k);
        await page.waitForTimeout(1200); // the cross-fade between chapters
      }
      await expect.poll(async () => (await filmStates(page))[k], { timeout: 8000, message: `chapter ${k + 1} plays its film` }).toBe('playing');
      const chapter = page.locator('[data-chapter]').nth(k);
      for (const at of [0.5, 2.5, 4.5, 6.5, 8.5, 10.5]) {
        // Hold the film on one frame, shown at full strength, and measure the words over it.
        const shown = await page.evaluate(
          async ([index, seconds]) => {
            const video = document.querySelectorAll<HTMLElement>('ifa-hero [data-frame]')[index!]!.querySelector('video')!;
            video.pause();
            const time = Math.min(seconds!, video.duration - 0.2);
            if (Math.abs(video.currentTime - time) > 0.01) {
              await new Promise((done) => {
                video.addEventListener('seeked', done, { once: true });
                video.currentTime = time;
              });
            }
            await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
            return getComputedStyle(video).opacity === '1' && video.readyState >= 2;
          },
          [k, at] as const,
        );
        expect(shown, `chapter ${k + 1}: the film frame at ${at}s is shown`).toBe(true);
        expect(await activeChapter(page), 'the chapter being measured is still up').toBe(k);
        for (const part of ['.hero__title', '.hero__text', '.hero__note']) {
          const { line, ratio: r } = await measure(page, chapter.locator(part), `chapter ${k + 1} film at ${at}s ${part}`, 'allow');
          results.push(line);
          if (r < 4.5) failures.push(line);
        }
      }
    }
    test.info().annotations.push({ type: 'contrast over film', description: results.join('\n') });
    const worst = results.map((line) => Number(/: ([\d.]+):1/.exec(line)![1])).sort((a, b) => a - b)[0];
    console.log(`contrast over film: ${results.length} measurements, lowest ${worst}:1`);
    expect(failures, 'lines under 4.5:1 over the film').toEqual([]);
  });

  test('the header laid over the stage keeps its words at 4.5:1 against the lightest pixel behind them', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/', { waitUntil: 'networkidle' });
    await ready(page);
    await handsOff(page);
    await expect(page.locator('.site-header')).toHaveAttribute('data-over-stage', '');
    await page.waitForTimeout(600); // the bar's colour transition

    const targets = page.locator('.site-header :is(.logo--text, .site-nav a, .call-control)').locator('visible=true');
    const count = await targets.count();
    // The Call control always carries words over the stage, and so does a text logo. A logo file is
    // drawn on its own background, so none of its words lie over the stage: it must have loaded instead.
    await expect(page.locator('.site-header .call-control').locator('visible=true'), 'the Call control is measured').toHaveCount(1);
    const textLogo = await page.locator('.site-header .logo--text').locator('visible=true').count();
    if (!textLogo) {
      const loaded = await page.locator('.site-header .logo--file img').locator('visible=true').evaluateAll((imgs) => imgs.map((img) => (img as HTMLImageElement).naturalWidth > 0));
      expect(loaded, 'the logo file is shown and has loaded').toEqual([true]);
    }
    expect(count, 'header words measured').toBeGreaterThanOrEqual(1 + textLogo);
    const results: string[] = [];
    const failures: string[] = [];
    for (let i = 0; i < count; i += 1) {
      const target = targets.nth(i);
      const name = (await target.innerText()).trim().replace(/\s+/g, ' ');
      const { line, ratio: r } = await measure(page, target, `header "${name}"`);
      results.push(line);
      if (r < 4.5) failures.push(line);
    }
    console.log(results.join('\n'));
    expect(failures, 'header words under 4.5:1').toEqual([]);
  });
});
