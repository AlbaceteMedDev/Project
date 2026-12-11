import { test, expect, type Page } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/*
  The effects on the service pages, their index pages and the finder: the scanned diagrams, the article's
  entrances, the reading line, the filter's glide, the finder's leader line and the two guides
  (src/styles/explain.css, src/styles/archetypes.css, src/components/explain, services and finder).

  What is proved here
    rest is the default    with reduced motion, without scripting, in print and when the effects script
                           never arrives, nothing is ever drawn in a start state, the top diagram is whole
                           at once and the reading line is not drawn;
    nothing stays hidden   once a reader has scrolled a page everything is at rest, every scanned drawing
                           is whole and the page is drawn as reduced motion draws it; the same after a
                           jump to an anchor, an arrival by keyboard, a resize and a return to the page;
    the urgent section     is whole in the first frame it is in the window;
    controls               answer during an entrance: the diagram's switch and markers, the filter, the finder;
    one shot               nothing repeats for ever, and a page is still six seconds after the last input;
    words                  are never dimmed or blurred, at any frame.
*/

const SERVICE = [
  '/conditions/plantar-fasciitis/',
  '/conditions/bunions/',
  '/conditions/diabetic-foot-care/',
  '/treatments/custom-orthotics/',
  '/treatments/shockwave-therapy/',
  '/treatments/bunion-surgery/',
  '/wound-care/',
  '/wound-care/diabetic-foot-ulcers/',
];
const INDEXES = ['/conditions/', '/treatments/'];
const FINDER = '/where-does-it-hurt/';
/** The finder's two guides are also on the home page. */
const HOME = '/';
const EVERY = [...SERVICE, ...INDEXES, FINDER];
/** Pages whose urgent section is the dark strip, then two whose urgent section is a panel. */
const URGENT = ['/conditions/arthritis/', '/conditions/plantar-warts/', '/wound-care/diabetic-foot-ulcers/', '/conditions/plantar-fasciitis/', '/conditions/diabetic-foot-care/'];

/** Shared by the page-side checks below: is a computed translate, scale or clip-path the resting one? */
const AT_REST = `
  const nums = (v) => v.trim().split(/\\s+/).map(parseFloat);
  const still = (v) => v === 'none' || nums(v).every((n) => n === 0);
  const full = (v) => v === 'none' || nums(v).every((n) => n === 1);
  const whole = (v) => {
    if (v === 'none') return true;
    const m = /^inset\\(([^)]*)\\)$/.exec(v);
    return !!m && nums(m[1].split(' round ')[0]).every((n) => n <= 0);
  };
  const name = (el, part) => el.tagName.toLowerCase() + '.' + String(el.getAttribute('class') || '').split(' ')[0] + (el.hasAttribute('data-fx') ? '[data-fx=' + el.getAttribute('data-fx') + ']' : '') + (part || '');
`;

/**
 * Everything on the page that is not drawn as it rests: an entrance element that is moved, scaled,
 * clipped or dimmed; what a scanned frame holds, and its beam; the top diagram's drawing, markers and
 * leaders; a step's ring and line; a result card or a leader line of the finder and the guides. Runs in
 * the page.
 */
const OFF_REST = `(() => {
  ${AT_REST}
  const out = [];
  const lit = (cs) => cs.content !== 'none' && cs.display !== 'none' && cs.opacity !== '0';
  const inner = {
    'scan': (cs) => !whole(cs.clipPath),
    'xp-scan': (cs) => !whole(cs.clipPath) || !full(cs.scale),
    'arc-step': (cs) => !still(cs.translate),
    'arc-stairs': (cs) => !still(cs.translate) || !whole(cs.clipPath),
  };
  for (const el of document.querySelectorAll('body [data-fx]')) {
    const kind = el.getAttribute('data-fx');
    const cs = getComputedStyle(el);
    if (!still(cs.translate) || !full(cs.scale) || !whole(cs.clipPath) || cs.opacity !== '1') out.push(name(el));
    if (inner[kind]) for (const child of el.children) if (inner[kind](getComputedStyle(child))) out.push(name(el, ' > ' + name(child)));
    if (kind === 'arc-step') for (const part of ['::before', '::after']) if (!full(getComputedStyle(el, part).scale)) out.push(name(el, part));
    if ((kind === 'scan' || kind === 'xp-scan') && lit(getComputedStyle(el, '::after'))) out.push(name(el, '::after'));
  }
  for (const frame of document.querySelectorAll('.xp__wide, .xp__tall')) {
    for (const child of frame.children) if (child.tagName.toLowerCase() === 'svg' && !whole(getComputedStyle(child).clipPath)) out.push(name(frame, ' > svg'));
    if (lit(getComputedStyle(frame, '::after'))) out.push(name(frame, '::after'));
  }
  for (const el of document.querySelectorAll('.xp--feature .xp-svg :is(.x-mark, .x-key, .x-label > circle)')) if (!full(getComputedStyle(el).scale)) out.push(name(el));
  for (const el of document.querySelectorAll('.xp--feature .xp-svg :is(.x-label > line, .x-lead)')) if (parseFloat(getComputedStyle(el).strokeDashoffset) !== 0) out.push(name(el));
  for (const el of document.querySelectorAll('.xp__state-name, .xp__points > li, .finder__result, .tap__card, .press__card')) {
    const cs = getComputedStyle(el);
    if (!still(cs.translate) || !full(cs.scale)) out.push(name(el));
  }
  for (const el of document.querySelectorAll('.finder__leader, .tap__leader')) if (getComputedStyle(el).display !== 'none') out.push(name(el));
  return [...new Set(out)];
})()`;

const offRest = (page: Page): Promise<string[]> => page.evaluate(OFF_REST) as Promise<string[]>;

/** Entrance elements the effects script has not marked yet. */
const waiting = (page: Page): Promise<string[]> =>
  page.evaluate(() => [...document.querySelectorAll('body [data-fx]:not([data-fx-seen])')].map((el) => `${el.tagName.toLowerCase()}.${String(el.getAttribute('class')).split(' ')[0]}`));

/** Samples the page on every frame of its first three seconds and keeps anything found off rest. */
async function watchFromFirstFrame(page: Page) {
  await page.addInitScript(`(() => {
    window.__offRest = [];
    const look = () => {
      if (document.body) for (const hit of ${OFF_REST}) if (!window.__offRest.includes(hit)) window.__offRest.push(hit);
      if (performance.now() < 3000) requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
  })()`);
}
const everOffRest = (page: Page): Promise<string[]> => page.evaluate(() => (window as unknown as { __offRest: string[] }).__offRest);

/** Wheels down the page a little under a window at a time, the way a reader does, to the very end. */
async function scrollThrough(page: Page, pause = 120) {
  const step = Math.round((page.viewportSize()?.height ?? 800) * 0.6);
  for (let i = 0; i < 300; i += 1) {
    const done = await page.evaluate((by) => {
      window.scrollBy(0, by);
      return Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight;
    }, step);
    await page.waitForTimeout(pause);
    if (done) break;
  }
}

/** Long enough for the longest entrance to end and for the effects script to mark it done. */
const settle = (page: Page) => page.waitForTimeout(2800);

const motion = (page: Page) => page.emulateMedia({ reducedMotion: 'no-preference' });

/** A window short enough that the top diagram is wholly below it as the page opens: that one is scanned in when the reader scrolls to it. */
async function shortWindow(page: Page) {
  const size = page.viewportSize()!;
  await page.setViewportSize({ width: size.width, height: Math.min(size.height, 680) });
}

/** The top diagram: is its drawing whole, which state does it show, has it started? Null where a page has none. */
const topDiagram = (page: Page) =>
  page.evaluate(`(() => {
    ${AT_REST}
    const fig = document.querySelector('.xp--feature');
    if (!fig) return null;
    const art = [...fig.querySelectorAll(':is(.xp__wide, .xp__tall) > svg')];
    const frame = [...fig.querySelectorAll('.xp__wide, .xp__tall')].find((el) => el.getClientRects().length > 0);
    const box = frame ? frame.getBoundingClientRect() : null;
    return {
      whole: art.length > 0 && art.every((svg) => whole(getComputedStyle(svg).clipPath)),
      state: fig.getAttribute('data-state'),
      started: fig.hasAttribute('data-inview'),
      past: fig.hasAttribute('data-past'),
      waits: fig.hasAttribute('data-wait'),
      first: fig.hasAttribute('data-first'),
      gap: box ? box.top + scrollY - innerHeight : 0,
      share: box ? Math.round(((innerHeight - (box.top + scrollY)) / box.height) * 100) / 100 : 0,
    };
  })()`) as Promise<{ whole: boolean; state: string | null; started: boolean; past: boolean; waits: boolean; first: boolean; gap: number; share: number } | null>;

/** Every drawing that arrives by a scan and is not whole. */
const unscanned = (page: Page) =>
  page.evaluate(`(() => {
    ${AT_REST}
    const art = [...document.querySelectorAll('[data-fx="xp-scan"] > svg, [data-fx="scan"] > *, :is(.xp__wide, .xp__tall) > svg')];
    return { count: art.length, cut: art.filter((el) => !whole(getComputedStyle(el).clipPath)).map((el) => name(el.parentElement, ' > ' + el.tagName.toLowerCase() + ' ' + getComputedStyle(el).clipPath)) };
  })()`) as Promise<{ count: number; cut: string[] }>;

const readingLine = (page: Page) =>
  page.evaluate(() => {
    const line = document.querySelector('.svc-progress');
    return line ? getComputedStyle(line).display : 'none';
  });

/** Animations on the page's own clock that are still playing (a scroll-linked one has no clock of its own). */
const playing = (page: Page, within = 'html') =>
  page.evaluate(
    (sel) =>
      [...document.querySelectorAll(sel)]
        .flatMap((root) => root.getAnimations({ subtree: true }))
        .filter((a) => a.playState === 'running' && a.timeline === document.timeline)
        .map((a) => (a as CSSAnimation).animationName || (a as CSSTransition).transitionProperty || 'script'),
    within,
  );

/**
 * How every element of the main content is drawn, by its place in the tree: moved, scaled, clipped,
 * dimmed, or not drawn at all (the same for its ::before and ::after). Two pages that rest alike give
 * the same answer. Left out: the reading line, the one thing motion adds, and the empty box that holds
 * the ring of light for a change of state (it exists only with motion, and draws nothing at rest).
 */
const DRAWN = `(() => {
  ${AT_REST}
  const rows = {};
  const row = (cs, pseudo) => {
    if ((pseudo && cs.content === 'none') || cs.display === 'none' || cs.visibility !== 'visible' || cs.opacity === '0') return '-';
    return [still(cs.translate) ? '' : cs.translate, full(cs.scale) ? '' : cs.scale, whole(cs.clipPath) ? '' : cs.clipPath, cs.opacity, cs.rotate, cs.filter, parseFloat(cs.strokeDashoffset) || 0].join('|');
  };
  const walk = (el, path) => {
    if (el.matches('.svc-progress, .xp__ig, canvas, video, script, style')) return;
    // Nothing inside an element that has no box is drawn, so nothing inside it is read.
    if (getComputedStyle(el).display === 'none') {
      rows[path] = name(el) + ' -';
      return;
    }
    rows[path] = name(el) + ' ' + row(getComputedStyle(el), false) + ' ' + row(getComputedStyle(el, '::before'), true) + ' ' + row(getComputedStyle(el, '::after'), true);
    let i = 0;
    for (const child of el.children) walk(child, path + '/' + (i++));
  };
  const main = document.querySelector('main');
  if (main) walk(main, 'main');
  return rows;
})()`;
const drawn = (page: Page) => page.evaluate(DRAWN) as Promise<Record<string, string>>;

/**
 * Watches every frame for words that are dimmed or blurred: any text in the main content, not hidden and
 * not inside an aria-hidden ornament, under an opacity below 1 or a filter (its own or an ancestor's).
 */
async function watchWords(page: Page) {
  await page.addInitScript(`(() => {
    window.__dim = [];
    const known = new Set();
    const look = () => {
      const main = document.querySelector('main');
      if (main) {
        const seen = new Map();
        const state = (el) => {
          if (!el || el === document.documentElement) return 'ok';
          if (seen.has(el)) return seen.get(el);
          const cs = getComputedStyle(el);
          let s = cs.display === 'none' || cs.visibility !== 'visible' || cs.opacity === '0' ? 'gone' : cs.opacity !== '1' || cs.filter !== 'none' ? 'dim' : 'ok';
          if (s !== 'gone') {
            const up = state(el.parentElement);
            if (up !== 'ok') s = up === 'gone' ? 'gone' : s === 'ok' ? 'dim' : s;
          }
          seen.set(el, s);
          return s;
        };
        const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          const text = node.nodeValue.trim();
          const el = node.parentElement;
          if (!text || !el || el.closest('[aria-hidden="true"], script, style, noscript, template')) continue;
          if (state(el) !== 'dim') continue;
          const key = el.tagName.toLowerCase() + '.' + String(el.getAttribute('class') || '').split(' ')[0] + ': ' + text.slice(0, 40);
          if (!known.has(key)) { known.add(key); window.__dim.push(key); }
        }
      }
      requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
  })()`);
}
const dimmedWords = (page: Page): Promise<string[]> => page.evaluate(() => (window as unknown as { __dim: string[] }).__dim);

/** Keeps a note of every time an effect's marker attribute is set, from the first moment of the page. */
async function watchMarks(page: Page) {
  await page.addInitScript(`(() => {
    window.__marks = [];
    new MutationObserver((list) => {
      for (const m of list) if (m.target.hasAttribute(m.attributeName)) window.__marks.push(m.attributeName + ' ' + (m.target.id || String(m.target.getAttribute('class') || m.target.tagName).split(' ')[0]));
    }).observe(document, { subtree: true, attributes: true, attributeFilter: ['data-enter', 'data-on', 'data-zf'] });
  })()`);
}
const marks = (page: Page): Promise<string[]> => page.evaluate(() => (window as unknown as { __marks: string[] }).__marks);

/** The built script that holds the shared effects (it is the only one that writes data-fx-seen). */
function fxChunks(): string[] {
  const dir = join(process.env.IFA_DIST || 'dist', '_astro');
  return readdirSync(dir).filter((file) => file.endsWith('.js') && readFileSync(join(dir, file), 'utf8').includes('data-fx-seen'));
}

test.describe('rest is the default', () => {
  test('with reduced motion nothing is ever in a start state, the top diagram is whole at once and no reading line is drawn', async ({ page }) => {
    test.setTimeout(180_000);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await watchFromFirstFrame(page);
    for (const path of [...EVERY, HOME]) {
      await page.goto(path, { waitUntil: 'load' });
      expect(await offRest(page), `${path} at load`).toEqual([]);
      const top = await topDiagram(page);
      if (SERVICE.includes(path)) expect(top, `${path}: the top diagram at load`).toMatchObject({ whole: true, state: 'b' });
      expect(await readingLine(page), `${path}: the reading line`).toBe('none');
      await scrollThrough(page, 40);
      expect(await offRest(page), `${path} after scrolling`).toEqual([]);
      expect(await everOffRest(page), `${path} at any frame`).toEqual([]);
      expect(await waiting(page), `${path}: everything is marked seen`).toEqual([]);
      expect((await unscanned(page)).cut, `${path}: every drawing is whole`).toEqual([]);
      expect(await playing(page, 'main'), `${path}: nothing is playing`).toEqual([]);
    }
  });

  test('the start states are screen only: nothing is mid-flight in print, and no reading line is printed', async ({ page }) => {
    await motion(page);
    for (const path of ['/conditions/plantar-fasciitis/', '/treatments/', FINDER]) {
      await page.goto(path, { waitUntil: 'load' });
      await page.emulateMedia({ media: 'print', reducedMotion: 'no-preference' });
      expect(await offRest(page), path).toEqual([]);
      expect((await unscanned(page)).cut, path).toEqual([]);
      expect(await readingLine(page), path).toBe('none');
      await page.emulateMedia({ media: 'screen', reducedMotion: 'no-preference' });
    }
  });

  test('when the effects script never arrives, everything is at rest four seconds after the page is parsed', async ({ page }) => {
    test.setTimeout(120_000);
    await motion(page);
    const chunks = fxChunks();
    expect(chunks.length, 'the effects script is in the build').toBeGreaterThan(0);
    await page.route(
      (url) => chunks.some((file) => url.pathname.endsWith(file)),
      (route) => route.abort(),
    );
    for (const path of ['/conditions/plantar-fasciitis/', '/conditions/', FINDER]) {
      await page.goto(path, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(4400);
      expect(await page.evaluate(() => document.documentElement.dataset.fx), `${path} after the watchdog`).toBe('off');
      expect(await offRest(page), `${path} at rest`).toEqual([]);
      expect((await unscanned(page)).cut, `${path}: every drawing is whole`).toEqual([]);
      expect(await readingLine(page), `${path}: the reading line`).toBe('none');
      await scrollThrough(page, 30);
      expect(await offRest(page), `${path} at rest all the way down`).toEqual([]);
    }
  });
});

test.describe('rest is the default, without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('nothing is in a start state, every drawing is whole and no reading line is drawn', async ({ page }) => {
    test.setTimeout(120_000);
    await motion(page);
    for (const path of [...EVERY, HOME]) {
      await page.goto(path, { waitUntil: 'load' });
      expect(await offRest(page), `${path} at load`).toEqual([]);
      expect((await unscanned(page)).cut, `${path}: every drawing is whole`).toEqual([]);
      if (SERVICE.includes(path)) expect(await topDiagram(page), `${path}: the top diagram`).toMatchObject({ whole: true });
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      expect(await offRest(page), `${path} at the end`).toEqual([]);
      expect(await readingLine(page), `${path}: the reading line`).toBe('none');
    }
  });
});

test.describe('nothing stays hidden', () => {
  test('the first screen never waits for the script: no entrance element starts inside the first window', async ({ page }) => {
    test.setTimeout(90_000);
    await motion(page);
    for (const path of EVERY) {
      await page.goto(path, { waitUntil: 'load' });
      const first = await page.evaluate(() =>
        [...document.querySelectorAll('main [data-fx]')]
          .filter((el) => {
            const box = el.getBoundingClientRect();
            return box.height > 0 && box.top < window.innerHeight && box.bottom > 0;
          })
          .map((el) => `${el.tagName.toLowerCase()}.${String(el.getAttribute('class')).split(' ')[0]}`),
      );
      expect(first, path).toEqual([]);
    }
  });

  test('the top diagram never waits for a script: in the first window the stylesheet alone passes the beam over it, all over within 0.6s of the first paint; only one wholly below the first window starts unseen', async ({ page }) => {
    test.setTimeout(150_000);
    await motion(page);
    // From the first frame: when the page was first painted, every animation found on the drawing in
    // its first 0.8s (before any change of state can play), and the last moment the drawing was cut.
    await page.addInitScript(() => {
      const log = { paint: 0, runs: [] as { name: string; over: number }[], cut: 0 };
      (window as unknown as { __first: typeof log }).__first = log;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) if (entry.name === 'first-paint') log.paint = entry.startTime;
      }).observe({ type: 'paint', buffered: true });
      const look = () => {
        const now = performance.now();
        const fig = document.querySelector('.xp--feature');
        if (fig) {
          if (now < 800)
            for (const run of document.getAnimations()) {
              const target = (run.effect as KeyframeEffect | null)?.target;
              if (!target?.closest('.xp__wide, .xp__tall') || !fig.contains(target)) continue;
              const name = run instanceof CSSAnimation ? run.animationName : 'not an animation of the stylesheet';
              const over = Number(run.startTime ?? now) + Number(run.effect!.getComputedTiming().endTime);
              if (!log.runs.some((seen) => seen.name === name)) log.runs.push({ name, over });
            }
          const art = [...fig.querySelectorAll(':is(.xp__wide, .xp__tall) > svg')].find((svg) => svg.getClientRects().length > 0);
          const clip = art ? getComputedStyle(art).clipPath : 'none';
          if (clip !== 'none' && !/^inset\(0(px|%)?( 0(px|%)?){0,3}\)$/.test(clip)) log.cut = now;
        }
        if (now < 2500) requestAnimationFrame(look);
      };
      requestAnimationFrame(look);
    });
    const firstRun = () => page.evaluate(() => (window as unknown as { __first: { paint: number; runs: { name: string; over: number }[]; cut: number } }).__first);
    const quick = (path: string, log: Awaited<ReturnType<typeof firstRun>>) => {
      expect(log.paint, `${path}: the first paint was timed`).toBeGreaterThan(0);
      for (const run of log.runs) {
        expect(['xp-scan-art', 'xp-scan-beam', 'xp-scan-out'], `${path}: ${run.name} on the drawing as the page appears`).toContain(run.name);
        expect(run.over - log.paint, `${path}: ${run.name} is over within 0.6s of the first paint (a frame's grace)`).toBeLessThanOrEqual(650);
      }
      expect(log.cut - log.paint, `${path}: the drawing is whole within 0.6s of the first paint (a frame's grace)`).toBeLessThanOrEqual(650);
    };
    // At the usual window: a drawing starts unseen only when none of it is in the first window.
    for (const path of SERVICE) {
      await page.goto(path, { waitUntil: 'load' });
      await page.waitForFunction(() => performance.now() > 1300);
      const top = (await topDiagram(page))!;
      expect(top.waits, `${path}: marked one way or the other`).toBe(!top.first);
      // The mark is made as the page is parsed; a drawing whose top edge sits on the fold itself can
      // fall either way once the fonts have settled the lines above it.
      if (Math.abs(top.gap) > 24) expect(top.waits, `${path}: the drawing starts ${Math.round(top.gap)}px below the first window`).toBe(top.gap > 0);
      if (top.first) {
        expect(top.whole, `${path}: whole`).toBe(true);
        quick(path, await firstRun());
      }
    }
    // In a tall window the whole drawing is on the first screen. The beam crosses it once as the page
    // appears, the change of state still plays, and the figure comes to rest.
    const size = page.viewportSize()!;
    await page.setViewportSize({ width: size.width, height: 1500 });
    for (const path of ['/conditions/plantar-fasciitis/', '/treatments/bunion-surgery/']) {
      await page.goto(path, { waitUntil: 'load' });
      await page.waitForFunction(() => customElements.get('ifa-explain') !== undefined);
      await expect(page.locator('.xp--feature')).toHaveAttribute('data-past', '');
      // The change of state plays once enough of the whole figure shows (on a phone its notes run on
      // below the drawing, so a little scrolling can be needed).
      await page.locator('.xp--feature').evaluate((el) => el.scrollIntoView({ block: 'center' }));
      await expect(page.locator('.xp--feature')).toHaveAttribute('data-state', 'b');
      const top = (await topDiagram(page))!;
      expect(top, path).toMatchObject({ waits: false, first: true, whole: true, started: true });
      expect(top.share, `${path}: the drawing is on the first screen`).toBeGreaterThanOrEqual(0.6);
      const log = await firstRun();
      expect(log.runs.map((run) => run.name).sort(), `${path}: the beam crossed`).toEqual(['xp-scan-art', 'xp-scan-beam', 'xp-scan-out']);
      quick(path, log);
    }
  });

  for (const path of SERVICE) {
    test(`${path}: read to the end, nothing is left in a start state, every scanned drawing is whole and the page rests as reduced motion draws it`, async ({ page, context }) => {
      test.setTimeout(120_000);
      await motion(page);
      await page.goto(path, { waitUntil: 'load' });
      await scrollThrough(page);
      await settle(page);
      expect(await offRest(page), 'off rest').toEqual([]);
      expect(await waiting(page), 'not marked seen').toEqual([]);
      const scans = await unscanned(page);
      expect(scans.count, 'the page has scanned drawings').toBeGreaterThan(0);
      expect(scans.cut, 'drawings not whole').toEqual([]);
      expect(await topDiagram(page)).toMatchObject({ whole: true, state: 'b', started: true, past: true });
      // The diagram's own pulses (they were there before the effects) run twice and stop.
      await expect.poll(() => playing(page), { message: 'still playing', timeout: 8000 }).toEqual([]);
      // The ring of light is gone: its box is empty.
      expect(await page.evaluate(() => [...document.querySelectorAll('.xp__ig > i')].map((ring) => getComputedStyle(ring).opacity).filter((o) => o !== '0'))).toEqual([]);
      // Nothing of the effects is left around a drawing at rest: the ring's box is not drawn, the diagram's
      // frames are not positioned or clipped, and no light lies over a dark panel the pointer is not on.
      const left = await page.evaluate(() => {
        const out: string[] = [];
        const first = (el: Element) => String(el.getAttribute('class')).split(' ')[0];
        for (const el of document.querySelectorAll('.xp__ig')) if (getComputedStyle(el).display !== 'none') out.push('ring box');
        for (const el of document.querySelectorAll('.xp__wide, .xp__tall')) {
          const cs = getComputedStyle(el);
          if (cs.position !== 'static' || cs.overflow !== 'visible' || getComputedStyle(el, '::after').content !== 'none') out.push(`frame ${first(el)}`);
        }
        for (const el of document.querySelectorAll(':is(.xp--feature, .arc-band, .zone-map__stage)[data-fx-light]')) {
          const cs = getComputedStyle(el);
          if (cs.position !== 'static' || cs.isolation !== 'auto' || getComputedStyle(el, '::after').content !== 'none') out.push(`panel ${first(el)}`);
        }
        return out;
      });
      expect(left, 'left around a drawing at rest').toEqual([]);

      const calm = await context.newPage();
      await calm.emulateMedia({ reducedMotion: 'reduce' });
      await calm.goto(path, { waitUntil: 'load' });
      await scrollThrough(calm, 30);
      await calm.waitForTimeout(400);
      const [lively, rest] = [await drawn(page), await drawn(calm)];
      const differs = Object.keys({ ...rest, ...lively })
        .filter((key) => lively[key] !== rest[key])
        .map((key) => `${key}: ${lively[key]}  <>  ${rest[key]}`);
      expect(differs.slice(0, 12), 'drawn differently from the page at rest').toEqual([]);
      await calm.close();
    });
  }

  test('the index pages and the finder: read to the end, nothing is left in a start state', async ({ page }) => {
    test.setTimeout(120_000);
    await motion(page);
    for (const path of [...INDEXES, FINDER, HOME]) {
      await page.goto(path, { waitUntil: 'load' });
      await scrollThrough(page);
      await settle(page);
      expect(await offRest(page), `${path}: off rest`).toEqual([]);
      expect(await waiting(page), `${path}: not marked seen`).toEqual([]);
      expect((await unscanned(page)).cut, `${path}: drawings not whole`).toEqual([]);
    }
  });

  test('opened at a heading far down the page: the diagram above is whole, and a scroll back up leaves nothing waiting', async ({ page }) => {
    test.setTimeout(90_000);
    await motion(page);
    const path = '/conditions/plantar-fasciitis/';
    await page.goto(path, { waitUntil: 'load' });
    const id = await page.evaluate(() => [...document.querySelectorAll('main .svc__article h2[id]')].pop()?.id ?? '');
    expect(id).not.toBe('');
    await page.goto('about:blank');
    await page.goto(`${path}#${id}`, { waitUntil: 'load' });
    await page.waitForTimeout(600);
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(1000);
    // Nothing played above: the diagram is simply there, in its second state.
    expect(await topDiagram(page)).toMatchObject({ whole: true, state: 'b', started: true, past: true });
    for (let i = 0; i < 300 && (await page.evaluate(() => window.scrollY)) > 0; i += 1) {
      await page.evaluate(() => window.scrollBy(0, -Math.round(window.innerHeight * 0.6)));
      await page.waitForTimeout(100);
    }
    await scrollThrough(page);
    await settle(page);
    expect(await offRest(page)).toEqual([]);
    expect(await waiting(page)).toEqual([]);
    expect((await unscanned(page)).cut).toEqual([]);
  });

  test('a diagram reached by keyboard before it was seen is whole at once, and its switch answers', async ({ page }) => {
    await motion(page);
    await shortWindow(page);
    await page.goto('/conditions/bunions/', { waitUntil: 'load' });
    await page.waitForFunction(() => customElements.get('ifa-explain') !== undefined);
    expect(await topDiagram(page), 'not started while it is below the window').toMatchObject({ waits: true, whole: false, started: false });
    await page.locator('.xp--feature .xp__opt').first().focus();
    expect(await topDiagram(page)).toMatchObject({ whole: true, state: 'b', started: true, past: true });
    expect(await offRest(page).then((list) => list.filter((hit) => /xp/.test(hit)))).toEqual([]);
    await page.keyboard.press('Enter');
    await expect(page.locator('.xp--feature')).toHaveAttribute('data-state', 'a');
  });

  test('what opens later is whole when it opens: every closed panel of a service page', async ({ page }) => {
    test.setTimeout(120_000);
    await motion(page);
    for (const path of ['/conditions/plantar-fasciitis/', '/treatments/bunion-surgery/']) {
      await page.goto(path, { waitUntil: 'load' });
      await scrollThrough(page, 60);
      await settle(page);
      const closed = page.locator('main details:not([open]) > summary:visible');
      const count = await closed.count();
      expect(count, `${path} has panels to open`).toBeGreaterThan(0);
      for (let i = 0; i < count; i += 1) {
        // Each press opens the first panel that is still closed.
        await closed.first().click();
        expect(await offRest(page), `${path}, panel ${i + 1}`).toEqual([]);
      }
      expect(await page.locator('main details:not([open]) > summary:visible').count()).toBe(0);
    }
  });

  test('a window made narrower part-way down, and a return to the page, leave nothing waiting', async ({ page }) => {
    test.setTimeout(120_000);
    await motion(page);
    const path = '/treatments/custom-orthotics/';
    await page.goto(path, { waitUntil: 'load' });
    for (let i = 0; i < 4; i += 1) {
      await page.evaluate(() => window.scrollBy(0, Math.round(window.innerHeight * 0.6)));
      await page.waitForTimeout(120);
    }
    const size = page.viewportSize()!;
    await page.setViewportSize({ width: Math.round(size.width * 0.72), height: Math.round(size.height * 0.8) });
    await scrollThrough(page);
    await settle(page);
    expect(await offRest(page), 'after the resize').toEqual([]);
    expect((await unscanned(page)).cut, 'after the resize').toEqual([]);

    await page.goto('/treatments/', { waitUntil: 'load' });
    await page.goBack({ waitUntil: 'load' });
    await page.waitForTimeout(500);
    await page.evaluate(() => window.scrollTo(0, 0));
    await scrollThrough(page);
    await settle(page);
    expect(await offRest(page), 'after coming back').toEqual([]);
    expect(await waiting(page), 'after coming back').toEqual([]);
    expect((await unscanned(page)).cut, 'after coming back').toEqual([]);
  });

  test('the line under each drawing sits outside what is scanned, so it reads while the drawing arrives', async ({ page }) => {
    test.setTimeout(90_000);
    await motion(page);
    for (const path of [...SERVICE, FINDER, HOME]) {
      await page.goto(path, { waitUntil: 'domcontentloaded' });
      const notes = await page.evaluate(() => {
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        const out: { inside: boolean; text: string }[] = [];
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          const text = (node.nodeValue ?? '').trim();
          if (!/^(Diagram: simplified|Illustration, not patient data)/.test(text) || !node.parentElement) continue;
          // A scanned frame clips what it holds; the top diagram clips its drawing.
          out.push({ inside: node.parentElement.closest('[data-fx="scan"], [data-fx="xp-scan"], .xp__wide, .xp__tall') !== null, text });
        }
        return out;
      });
      expect(notes.length, `${path} has drawings with their line`).toBeGreaterThan(0);
      expect(notes.filter((note) => note.inside), path).toEqual([]);
    }
  });
});

test.describe('the urgent section never waits', () => {
  for (const path of URGENT) {
    test(`${path}: it has no entrance, and it is whole in every frame it is in the window`, async ({ page }) => {
      test.setTimeout(60_000);
      await motion(page);
      await page.addInitScript(`(() => {
        ${AT_REST}
        window.__urgent = { frames: 0, late: [] };
        const look = () => {
          for (const el of document.querySelectorAll('[data-kind="urgent"]')) {
            const box = el.getBoundingClientRect();
            if (!box.height || box.bottom <= 0 || box.top >= innerHeight) continue;
            window.__urgent.frames += 1;
            const late = [];
            for (let up = el; up && up !== document.documentElement; up = up.parentElement) {
              const cs = getComputedStyle(up);
              if (cs.opacity !== '1' || cs.visibility !== 'visible' || !still(cs.translate) || !full(cs.scale) || !whole(cs.clipPath)) late.push(name(up));
            }
            for (const part of el.querySelectorAll('*')) {
              const cs = getComputedStyle(part);
              if (!still(cs.translate) || !full(cs.scale) || !whole(cs.clipPath)) late.push(name(part));
            }
            if (el.getAnimations({ subtree: true }).some((a) => a.playState === 'running')) late.push('an animation is playing');
            for (const hit of late) if (!window.__urgent.late.includes(hit)) window.__urgent.late.push(hit);
          }
          requestAnimationFrame(look);
        };
        requestAnimationFrame(look);
      })()`);
      await page.goto(path, { waitUntil: 'load' });
      const urgent = page.locator('[data-kind="urgent"]');
      expect(await urgent.count()).toBeGreaterThan(0);
      // No entrance on it, in it or around it.
      expect(await urgent.evaluateAll((list) => list.filter((el) => el.closest('body [data-fx]') || el.querySelector('[data-fx]')).length)).toBe(0);
      await scrollThrough(page);
      const seen = await page.evaluate(() => (window as unknown as { __urgent: { frames: number; late: string[] } }).__urgent);
      expect(seen.frames, 'it was in the window').toBeGreaterThan(0);
      expect(seen.late).toEqual([]);
    });
  }
});

test.describe('the diagram answers while it is being scanned', () => {
  test('the switch changes the state at once, and a marker the beam has passed takes the pointer', async ({ page }) => {
    test.setTimeout(60_000);
    await motion(page);
    await shortWindow(page);
    await page.goto('/conditions/plantar-fasciitis/', { waitUntil: 'load' });
    await page.waitForFunction(() => customElements.get('ifa-explain') !== undefined);
    // A long scan, so there is time to use the diagram while the beam is still crossing it.
    await page.addStyleTag({ content: 'html:root { --dur-scan: 9s !important; }' });
    const fig = page.locator('.xp--feature');
    await expect(fig, 'below the first window, so it is scanned in').toHaveAttribute('data-wait', '');
    await fig.evaluate((el) => [...el.querySelectorAll('.xp__wide, .xp__tall')].find((frame) => frame.getClientRects().length > 0)!.scrollIntoView({ block: 'center' }));
    await expect(fig).toHaveAttribute('data-inview', '');
    const scanning = () =>
      page.evaluate(() => {
        const svg = [...document.querySelectorAll<SVGElement>('.xp--feature :is(.xp__wide, .xp__tall) > svg')].find((el) => el.getClientRects().length > 0);
        return svg ? getComputedStyle(svg).clipPath : 'none';
      });
    expect(await scanning(), 'the scan is running').toMatch(/^inset\(/);

    // The switch: each press is answered in the same task, not after the scan.
    for (const state of ['b', 'a']) {
      await page.locator(`.xp--feature .xp__opt[data-set="${state}"]`).click();
      expect(await fig.getAttribute('data-state')).toBe(state);
      expect(await page.locator(`.xp--feature .xp__opt[data-set="${state}"]`).getAttribute('aria-pressed')).toBe('true');
    }
    expect(await scanning(), 'the scan is still running').toMatch(/^inset\(/);

    // The first marker the beam reaches (state a is on show).
    const marker = await page.evaluate(() => {
      const svg = [...document.querySelectorAll<SVGSVGElement>('.xp--feature .xp-svg')].find((el) => el.getClientRects().length > 0);
      const all = [...(svg?.querySelectorAll<SVGGElement>('.x-mark.only-a[data-n]') ?? [])].map((el) => ({ n: el.dataset.n!, at: parseFloat(el.style.getPropertyValue('--st')) }));
      return all.sort((a, b) => a.at - b.at)[0] ?? null;
    });
    test.skip(marker === null, 'this drawing has no numbered markers at this width');
    expect(marker!.at, 'the first marker is reached well before the scan ends').toBeLessThan(0.75);
    const spot = () =>
      page.evaluate((n) => {
        const svg = [...document.querySelectorAll<SVGSVGElement>('.xp--feature .xp-svg')].find((el) => el.getClientRects().length > 0)!;
        const mark = svg.querySelector<SVGGElement>(`.x-mark.only-a[data-n="${n}"]`)!;
        const box = mark.querySelector('circle')!.getBoundingClientRect();
        const [x, y] = [box.left + box.width / 2, box.top + box.height / 2];
        const cs = getComputedStyle(mark);
        return { x, y, events: cs.pointerEvents, hit: document.elementFromPoint(x, y)?.closest('.x-mark') === mark };
      }, marker!.n);
    // Nothing takes the pointer away from it at any time; it is met as soon as the beam has drawn it.
    expect((await spot()).events).not.toBe('none');
    await expect.poll(async () => (await spot()).hit, { message: 'the marker is what the pointer meets', timeout: 12_000 }).toBe(true);
    expect(await scanning(), 'the beam has passed the marker and is still crossing the drawing').toMatch(/^inset\(/);
    const at = await spot();
    await page.mouse.move(at.x, at.y);
    await expect(fig).toHaveAttribute('data-hot', marker!.n);
  });

  test('pointing at a marker lights its note and pointing at a note lights its marker, with no change to the words', async ({ page }, info) => {
    test.skip(info.project.name === 'phone', 'pointing needs a pointer that hovers');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/conditions/plantar-fasciitis/', { waitUntil: 'load' });
    const fig = page.locator('.xp--feature');
    await fig.scrollIntoViewIfNeeded();
    const note = fig.locator('.xp__state[data-for="b"] .xp__points > li[data-n]').first();
    const n = (await note.getAttribute('data-n'))!;
    await note.hover();
    await expect(fig).toHaveAttribute('data-hot', n);
    await page.mouse.move(2, 2);
    await expect(fig).not.toHaveAttribute('data-hot', /./);
  });
});

test.describe('one shot', () => {
  test('no animation repeats for ever', async ({ page }) => {
    test.setTimeout(150_000);
    await motion(page);
    for (const path of [...EVERY, HOME]) {
      await page.goto(path, { waitUntil: 'load' });
      await scrollThrough(page, 60);
      const endless = await page.evaluate(() => {
        const out: string[] = [];
        for (const el of document.querySelectorAll('*')) {
          for (const part of [null, '::before', '::after']) {
            const cs = getComputedStyle(el, part);
            if (cs.animationName !== 'none' && cs.animationIterationCount.includes('infinite')) out.push(`${el.tagName.toLowerCase()}.${String(el.getAttribute('class')).split(' ')[0]}${part ?? ''} ${cs.animationName}`);
          }
        }
        for (const a of document.getAnimations()) if (a.effect?.getComputedTiming().iterations === Infinity) out.push(`running: ${(a as CSSAnimation).animationName ?? 'script'}`);
        // And nothing in the page's style sheets asks for it, whatever state would switch it on.
        for (const sheet of document.styleSheets) {
          let text = '';
          try {
            text = [...sheet.cssRules].map((rule) => rule.cssText).join('\n');
          } catch {
            // A sheet from another origin cannot be read; the site has none.
          }
          if (/\binfinite\b/.test(text)) out.push(`style sheet: ${sheet.href ?? 'inline'}`);
        }
        return out;
      });
      expect(endless, path).toEqual([]);
    }
  });

  test('six seconds after the last input a service page and an index page are still', async ({ page }) => {
    test.setTimeout(120_000);
    await motion(page);
    for (const path of ['/conditions/plantar-fasciitis/', '/conditions/']) {
      await page.goto(path, { waitUntil: 'load' });
      await scrollThrough(page);
      await page.waitForTimeout(6000);
      expect(await playing(page), `${path}: still playing`).toEqual([]);
      const first = await page.screenshot();
      await page.waitForTimeout(500);
      expect(first.equals(await page.screenshot()), `${path}: two pictures half a second apart are the same`).toBe(true);
    }
  });

  test('six seconds after a choice the finder and the home guides have nothing of the effects still playing', async ({ page }) => {
    test.setTimeout(90_000);
    await motion(page);
    await page.goto(FINDER, { waitUntil: 'load' });
    await page.waitForFunction(() => document.querySelector('#finder.is-enhanced') !== null);
    await page.locator('#finder [data-zones] button').first().click();
    await scrollThrough(page);
    await page.waitForTimeout(6000);
    expect(await playing(page, 'main'), 'the finder page').toEqual([]);

    await page.goto(HOME, { waitUntil: 'load' });
    await page.waitForFunction(() => customElements.get('ifa-guide') !== undefined && customElements.get('ifa-press') !== undefined);
    await page.locator('ifa-guide').first().scrollIntoViewIfNeeded();
    await page.waitForTimeout(6000);
    expect(await playing(page, 'ifa-guide, ifa-press'), 'the guides').toEqual([]);
  });
});

test.describe('words are never dimmed or blurred', () => {
  const read = async (page: Page, path: string, use: (page: Page) => Promise<void>) => {
    await page.goto(path, { waitUntil: 'load' });
    await use(page);
    await scrollThrough(page);
    await page.waitForTimeout(1500);
    return dimmedWords(page);
  };
  const cases: [string, (page: Page) => Promise<void>][] = [
    [
      '/conditions/plantar-fasciitis/',
      async (page) => {
        // Bring the diagram in, let it scan, and change its state both ways while watched.
        await page.locator('.xp--feature').evaluate((el) => el.scrollIntoView({ block: 'center' }));
        await page.waitForTimeout(2600);
        await page.locator('.xp--feature .xp__opt[data-set="a"]').click();
        await page.waitForTimeout(900);
        await page.locator('.xp--feature .xp__opt[data-set="b"]').click();
        await page.waitForTimeout(900);
        await page.evaluate(() => window.scrollTo(0, 0));
      },
    ],
    ['/conditions/diabetic-foot-care/', async () => {}],
    [
      '/conditions/',
      async (page) => {
        await page.locator('.zone-filter__chip[data-zone="toes"]').click();
        await page.waitForTimeout(700);
        await page.locator('.zone-filter__chip[data-zone="all"]').click();
        await page.waitForTimeout(700);
      },
    ],
    [
      FINDER,
      async (page) => {
        await page.waitForFunction(() => document.querySelector('#finder.is-enhanced') !== null);
        await page.locator('#finder [data-zones] button').nth(1).click();
        await page.waitForTimeout(1200);
      },
    ],
  ];
  for (const [path, use] of cases) {
    test(`${path}: no text is under an opacity or a filter at any frame that it is not under at rest`, async ({ page, context }) => {
      test.setTimeout(120_000);
      await motion(page);
      await watchWords(page);
      const lively = await read(page, path, use);
      const calm = await context.newPage();
      await calm.emulateMedia({ reducedMotion: 'reduce' });
      await watchWords(calm);
      const rest = await read(calm, path, use);
      expect(lively.filter((key) => !rest.includes(key))).toEqual([]);
    });
  }
});

test.describe('the reading line', () => {
  test('fills from nothing to full as the article is read, under the header and out of the pointer\'s way', async ({ page }) => {
    await motion(page);
    await page.goto('/conditions/plantar-fasciitis/', { waitUntil: 'load' });
    test.skip(!(await page.evaluate(() => CSS.supports('animation-timeline: scroll()') && CSS.supports('timeline-scope: --a'))), 'this browser cannot tie an animation to the scroll position');
    const line = page.locator('.svc-progress');
    await expect(line).toHaveCount(1);
    await expect(line).toHaveAttribute('aria-hidden', 'true');
    const read = () =>
      line.evaluate((el) => {
        const cs = getComputedStyle(el);
        return { display: cs.display, position: cs.position, events: cs.pointerEvents, thick: el.getBoundingClientRect().height, fill: cs.scale === 'none' ? 1 : parseFloat(cs.scale) };
      });
    const top = await read();
    expect(top).toMatchObject({ display: 'block', position: 'fixed', events: 'none', fill: 0 });
    expect(top.thick).toBeLessThanOrEqual(2);
    const article = page.locator('.svc__article');
    await article.evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY + el.getBoundingClientRect().height / 2 - window.innerHeight));
    await page.waitForTimeout(150);
    const middle = (await read()).fill;
    expect(middle).toBeGreaterThan(0.2);
    expect(middle).toBeLessThan(0.8);
    // At the end of the page the article's last line has long been read.
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(150);
    expect((await read()).fill).toBe(1);
  });

  test('is not drawn with reduced motion, in print or in forced colours', async ({ page }) => {
    await page.goto('/conditions/plantar-fasciitis/', { waitUntil: 'load' });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    expect(await readingLine(page), 'reduced motion').toBe('none');
    await page.emulateMedia({ reducedMotion: 'no-preference', media: 'print' });
    expect(await readingLine(page), 'print').toBe('none');
    await page.emulateMedia({ reducedMotion: 'no-preference', media: 'screen', forcedColors: 'active' });
    expect(await readingLine(page), 'forced colours').toBe('none');
  });

  test('forced colours: no beam and no ring is drawn, and the drawings still arrive', async ({ page }) => {
    test.setTimeout(60_000);
    await page.emulateMedia({ reducedMotion: 'no-preference', forcedColors: 'active' });
    await page.goto('/conditions/diabetic-foot-care/', { waitUntil: 'load' });
    await scrollThrough(page, 60);
    const lights = await page.evaluate(() => {
      const out: string[] = [];
      for (const el of document.querySelectorAll('.xp__wide, .xp__tall, [data-fx="xp-scan"], [data-fx="scan"], .arc-pin')) {
        const cs = getComputedStyle(el, '::after');
        if (cs.content !== 'none' && cs.display !== 'none') out.push(String(el.getAttribute('class')).split(' ')[0]);
      }
      for (const el of document.querySelectorAll('.xp__ig')) if (getComputedStyle(el).display !== 'none') out.push('xp__ig');
      return out;
    });
    expect(lights).toEqual([]);
    await settle(page);
    expect(await offRest(page)).toEqual([]);
    expect((await unscanned(page)).cut).toEqual([]);
  });
});

test.describe('the index pages', () => {
  test('cards arrive in turn below the first window, each title is marked to travel to the next page, and all have arrived at the end', async ({ page }) => {
    test.setTimeout(90_000);
    await motion(page);
    for (const path of ['/conditions/', '/treatments/', '/wound-care/']) {
      await page.goto(path, { waitUntil: 'load' });
      const cards = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('.svc-cards__item')].map((item) => ({
          title: item.querySelector('a [data-vt-title], [data-vt-card] [data-vt-title], a[data-vt-title]') !== null,
          enters: item.dataset.fx === 'rise',
          grouped: item.parentElement?.hasAttribute('data-fx-group') ?? false,
          first: item.getBoundingClientRect().top < window.innerHeight,
        })),
      );
      expect(cards.length, `${path} has cards`).toBeGreaterThan(0);
      expect(cards.filter((card) => !card.title), `${path}: every title travels`).toEqual([]);
      expect(cards.filter((card) => card.enters).length, `${path}: cards that arrive`).toBeGreaterThan(0);
      expect(cards.filter((card) => card.enters && (!card.grouped || card.first)), `${path}: arrivals are in a group and below the first window`).toEqual([]);
      await scrollThrough(page);
      await settle(page);
      expect(await offRest(page), path).toEqual([]);
      expect(await waiting(page), path).toEqual([]);
    }
  });

  test('the care track draws itself at first paint with no script, and is over within 600 ms', async ({ page }) => {
    await motion(page);
    await page.goto('/treatments/', { waitUntil: 'domcontentloaded' });
    const track = page.locator('.care-track');
    await expect(track).toHaveCount(1);
    expect(await track.evaluate((el) => el.closest('body [data-fx]') !== null || el.querySelector('[data-fx]') !== null), 'no script-driven entrance on it').toBe(false);
    const ends = await track.evaluate((el) => {
      const ms = (v: string) => Math.max(...v.split(',').map((part) => parseFloat(part) * (part.trim().endsWith('ms') ? 1 : 1000)));
      const out: number[] = [];
      for (const mark of el.querySelectorAll('.care-track__mark')) {
        const cs = getComputedStyle(mark);
        if (cs.animationName !== 'none') out.push(ms(cs.animationDelay) + ms(cs.animationDuration));
      }
      for (const stop of el.querySelectorAll('.care-track__stop')) {
        const cs = getComputedStyle(stop, '::after');
        if (cs.content !== 'none' && cs.animationName !== 'none') out.push(ms(cs.animationDelay) + ms(cs.animationDuration));
      }
      return out;
    });
    expect(ends.length, 'its markers and lines animate').toBeGreaterThan(2);
    expect(Math.max(...ends)).toBeLessThanOrEqual(600);
    await page.waitForTimeout(700);
    expect(await playing(page, '.care-track')).toEqual([]);
    /** How its markers and lines are drawn: their size, and which of them animate. */
    const look = () =>
      track.evaluate((el) => ({
        sizes: [...el.querySelectorAll('.care-track__mark')].map((mark) => getComputedStyle(mark).scale).concat([...el.querySelectorAll('.care-track__stop')].map((stop) => getComputedStyle(stop, '::after').scale)),
        animated: [...el.querySelectorAll('.care-track__mark')].map((mark) => getComputedStyle(mark).animationName).filter((n) => n !== 'none').length,
      }));
    const drawnTrack = await look();
    // With reduced motion it is simply there, and it is drawn the same.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const atRest = await look();
    expect(atRest.animated).toBe(0);
    expect(drawnTrack.sizes).toEqual(atRest.sizes);
  });

  test('a change of filter is answered at once, glides, leaves nothing behind, and the newest choice wins', async ({ page }) => {
    test.setTimeout(60_000);
    await motion(page);
    await watchMarks(page);
    await page.goto('/conditions/', { waitUntil: 'load' });
    await page.waitForFunction(() => customElements.get('ifa-zone-filter') !== undefined);
    expect(await marks(page), 'nothing glides as the page opens').toEqual([]);
    const glides = await page.evaluate(() => typeof document.startViewTransition === 'function');
    const chip = (zone: string) => page.locator(`.zone-filter__chip[data-zone="${zone}"]`);
    const shown = () => page.evaluate(() => [...document.querySelectorAll<HTMLElement>('#condition-list [data-zones]')].filter((el) => !el.hidden).map((el) => el.dataset.zones ?? ''));
    const tidy = () =>
      page.evaluate(() => ({
        root: document.documentElement.hasAttribute('data-zf'),
        named: [...document.querySelectorAll<HTMLElement>('[style*="view-transition-name"]')].filter((el) => el.style.getPropertyValue('view-transition-name').startsWith('zf-')).length,
      }));
    const all = (await shown()).length;

    await chip('toes').click();
    // The chip, the address and the status line change in the same task as the press.
    expect(await chip('toes').getAttribute('aria-current')).toBe('true');
    expect(new URL(page.url()).hash).toBe('#z-toes');
    await expect.poll(async () => (await shown()).every((zones) => zones.split(' ').includes('toes'))).toBe(true);
    await expect.poll(tidy, { timeout: 4000 }).toEqual({ root: false, named: 0 });
    expect((await marks(page)).filter((mark) => mark.startsWith('data-zf')).length, 'the root is marked for the glide').toBe(glides ? 1 : 0);
    const some = (await shown()).length;
    expect(some).toBeGreaterThan(0);
    expect(some).toBeLessThan(all);

    // Two presses, the second while the first glide is still on its way: a real press, so the page
    // must be taking the pointer during the glide.
    await chip('all').click();
    await chip('skin').click({ timeout: 2000 });
    expect(await chip('skin').getAttribute('aria-current')).toBe('true');
    await expect.poll(async () => (await shown()).every((zones) => zones.split(' ').includes('skin'))).toBe(true);
    await expect.poll(tidy, { timeout: 4000 }).toEqual({ root: false, named: 0 });
    expect(await offRest(page)).toEqual([]);
    // The glide was the list's motion: no card in it is left waiting for an entrance of its own.
    expect(await page.locator('#condition-list [data-fx]:not([data-fx-seen])').count()).toBe(0);
    // Cards brought back by the filter are whole, wherever they are on the page.
    await chip('all').click();
    await expect.poll(tidy, { timeout: 4000 }).toEqual({ root: false, named: 0 });
    expect((await shown()).length).toBe(all);
    await scrollThrough(page, 60);
    await settle(page);
    expect(await offRest(page)).toEqual([]);
  });

  test('with reduced motion, and when the page opens already filtered, the list simply updates', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await watchMarks(page);
    await page.goto('/conditions/', { waitUntil: 'load' });
    await page.waitForFunction(() => customElements.get('ifa-zone-filter') !== undefined);
    await page.locator('.zone-filter__chip[data-zone="heel"]').click();
    expect(await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('#condition-list [data-zones]')].filter((el) => !el.hidden).every((el) => (el.dataset.zones ?? '').split(' ').includes('heel')))).toBe(true);
    expect(await marks(page)).toEqual([]);

    await motion(page);
    await page.goto('about:blank');
    await page.goto('/conditions/#z-ankle', { waitUntil: 'load' });
    await page.waitForFunction(() => customElements.get('ifa-zone-filter') !== undefined);
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('#condition-list [data-zones]')].filter((el) => !el.hidden).every((el) => (el.dataset.zones ?? '').split(' ').includes('ankle')))).toBe(true);
    expect(await marks(page)).toEqual([]);
  });

  test('the zone map: an area lights when its name in the legend is pointed at or focused', async ({ page }, info) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/conditions/heel-pain/', { waitUntil: 'load' });
    const map = page.locator('.zone-map').first();
    await map.scrollIntoViewIfNeeded();
    const link = map.locator('a[data-zone]').first();
    const zone = (await link.getAttribute('data-zone'))!;
    const hot = () => map.locator(`path[data-zone="${zone}"][data-hot]`).count();
    expect(await map.locator(`path[data-zone="${zone}"]`).count()).toBeGreaterThan(0);
    expect(await hot()).toBe(0);
    await link.focus();
    expect(await hot()).toBeGreaterThan(0);
    await link.evaluate((el) => (el as HTMLElement).blur());
    expect(await hot()).toBe(0);
    if (info.project.name !== 'phone') {
      await link.hover();
      expect(await hot()).toBeGreaterThan(0);
      await page.mouse.move(2, 2);
      expect(await hot()).toBe(0);
    }
  });
});

test.describe('the finder and the guides', () => {
  const ready = (page: Page) => page.waitForFunction(() => document.querySelector('#finder.is-enhanced') !== null);
  const heel = (page: Page) => page.locator('#finder [data-zones] button').filter({ has: page.locator('.finder__zone-label', { hasText: /^Heel$/ }) });

  test('a choice made by the reader: its result rises once, a line leads to it where the two sit side by side, and both are gone after', async ({ page }) => {
    await motion(page);
    await watchMarks(page);
    await page.goto(FINDER, { waitUntil: 'load' });
    await ready(page);
    expect(await marks(page)).toEqual([]);
    await heel(page).click();
    await expect(heel(page)).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#zone-heel')).toBeVisible();
    await page.waitForTimeout(1600);
    const seen = await marks(page);
    expect(seen.filter((mark) => mark === 'data-enter zone-heel').length, 'the result rose once').toBe(1);
    const sideBySide = await page.evaluate(() => {
      const list = document.querySelector('#finder [data-frame]')?.getBoundingClientRect();
      const result = document.querySelector('#zone-heel')?.getBoundingClientRect();
      return matchMedia('(min-width: 75rem)').matches && !!list && !!result && result.left >= list.right;
    });
    expect(seen.filter((mark) => mark.startsWith('data-on')).length, 'the leader line').toBe(sideBySide ? 1 : 0);
    await expect(page.locator('#zone-heel')).not.toHaveAttribute('data-enter', /.*/);
    await expect(page.locator('#finder [data-leader]')).not.toHaveAttribute('data-on', /.*/);
    expect(await offRest(page).then((list) => list.filter((hit) => /finder/.test(hit)))).toEqual([]);
    expect(await playing(page, '#finder')).toEqual([]);
  });

  test('opened at a place, or with reduced motion, nothing plays', async ({ page }) => {
    await motion(page);
    await watchMarks(page);
    await page.goto(`${FINDER}#zone-heel`, { waitUntil: 'load' });
    await ready(page);
    await expect(page.locator('#zone-heel')).toBeVisible();
    await page.waitForTimeout(400);
    expect(await marks(page)).toEqual([]);

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('about:blank');
    await page.goto(FINDER, { waitUntil: 'load' });
    await ready(page);
    // A place that is not chosen yet (the finder may bring back the last choice of this visit).
    await page.locator('#finder [data-zones] button[aria-pressed="false"]').first().click();
    await expect(page.locator('#finder .finder__result:visible')).toHaveCount(1);
    await page.waitForTimeout(300);
    expect(await marks(page)).toEqual([]);
    expect(await page.locator('#finder [data-leader]').evaluate((el) => getComputedStyle(el).display)).toBe('none');
  });

  test('the home guides: the markers pulse twice and rest, a choice rises once, and the pressure picture is scanned whole', async ({ page }) => {
    test.setTimeout(60_000);
    await motion(page);
    await watchMarks(page);
    await page.goto(HOME, { waitUntil: 'load' });
    await page.waitForFunction(() => customElements.get('ifa-guide') !== undefined && customElements.get('ifa-press') !== undefined);
    const guide = page.locator('ifa-guide').first();
    await guide.scrollIntoViewIfNeeded();
    await expect(guide).toHaveAttribute('data-inview', /.*/);
    // A marker's name is shown in full or not at all: no fade carries it through a fainter step.
    const fades = await guide.locator('.tap__label').evaluateAll((list) => list.map((el) => `${getComputedStyle(el).transitionProperty} ${getComputedStyle(el).transitionDuration}`).filter((row) => /opacity|all/.test(row) && !/ 0s$/.test(row)));
    expect(fades).toEqual([]);
    const ring = await guide.evaluate((el) => {
      const core = el.querySelector('.tap__layer[data-active] .tap__dot:not([aria-current="true"]) .tap__core');
      const cs = core ? getComputedStyle(core, '::after') : null;
      return cs ? { name: cs.animationName, times: cs.animationIterationCount } : null;
    });
    expect(ring).toEqual({ name: 'guide-ring', times: '2' });

    const id = (await guide.locator('.tap__chip[aria-pressed="false"]:visible').first().getAttribute('data-chip'))!;
    const chip = guide.locator(`.tap__chip[data-chip="${id}"]:visible`);
    await chip.click();
    await expect(chip).toHaveAttribute('aria-pressed', 'true');
    await page.waitForTimeout(1500);
    expect((await marks(page)).filter((mark) => mark.startsWith('data-enter')).length, 'the chosen card rose once').toBe(1);
    await expect(guide.locator(`[data-card="${id}"]`)).not.toHaveAttribute('data-enter', /.*/);
    await expect(guide.locator('[data-leader]')).not.toHaveAttribute('data-on', /.*/);

    const press = page.locator('ifa-press').first();
    await expect(press.locator('.press__figure')).toHaveAttribute('data-fx', 'scan');
    await press.scrollIntoViewIfNeeded();
    const pattern = (await press.locator('.press__btn[aria-pressed="false"]:visible').first().getAttribute('data-pattern-btn'))!;
    const button = press.locator(`.press__btn[data-pattern-btn="${pattern}"]:visible`);
    await button.click();
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await settle(page);
    expect(await offRest(page).then((list) => list.filter((hit) => /press|tap/.test(hit)))).toEqual([]);
    expect(await press.locator('.press__figure').evaluate((el) => [...el.children].map((child) => getComputedStyle(child).clipPath).filter((clip) => clip !== 'none'))).toEqual([]);
    expect(await page.locator('[data-card][data-enter]').count()).toBe(0);
  });

  test('the pointer light on a dark panel takes no press away from what is under it', async ({ page }, info) => {
    test.skip(info.project.name === 'phone', 'the light follows a pointer that hovers');
    await motion(page);
    await page.goto('/conditions/plantar-fasciitis/', { waitUntil: 'load' });
    const fig = page.locator('.xp--feature[data-fx-light]');
    await expect(fig).toHaveCount(1);
    await fig.evaluate((el) => el.scrollIntoView({ block: 'center' }));
    const light = () =>
      fig.evaluate((el) => {
        const [cs, after] = [getComputedStyle(el), getComputedStyle(el, '::after')];
        return { there: after.content !== 'none', events: after.content === 'none' ? 'none' : after.pointerEvents, position: cs.position, isolation: cs.isolation };
      });
    // Away from the pointer the panel is as it is with no effects: no layer over it, not positioned.
    await page.mouse.move(1, 1);
    expect(await light()).toEqual({ there: false, events: 'none', position: 'static', isolation: 'auto' });
    await fig.hover();
    expect(await light()).toMatchObject({ there: true, events: 'none' });
    // The light arrives by a short fade that runs once.
    const fade = await fig.evaluate((el) => el.getAnimations({ subtree: true }).filter((a) => (a.effect as KeyframeEffect).pseudoElement === '::after').map((a) => Number(a.effect?.getComputedTiming().iterations)));
    expect(fade.every((count) => count === 1)).toBe(true);
    await page.locator('.xp--feature .xp__opt[data-set="a"]').click();
    await expect(fig).toHaveAttribute('data-state', 'a');
    // The words on the panel are not put under the light's own opacity.
    expect(await fig.evaluate((el) => [...el.querySelectorAll('.xp__eyebrow, .xp__state-name, .xp__points > li, .xp__foot')].map((part) => getComputedStyle(part).opacity).filter((o) => o !== '1'))).toEqual([]);
    // It leaves with the pointer, and the panel is its own again.
    await page.mouse.move(1, 1);
    await expect.poll(light).toEqual({ there: false, events: 'none', position: 'static', isolation: 'auto' });
  });
});
