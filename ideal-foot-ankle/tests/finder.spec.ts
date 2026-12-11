import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// "Where does it hurt?" (src/components/finder/Finder.astro, <ifa-finder>) and the arch explorer
// (src/components/finder/ArchExplorer.astro, <ifa-arch>): choosing by pointer, on the foot and by
// keyboard, the four views, clearing, the status line, deep links without JavaScript, reduced motion,
// 320px reflow and axe.

type AxePage = ConstructorParameters<typeof AxeBuilder>[0]['page'];

const PAGE = '/where-does-it-hurt/';
/** The arch explorer lives on the flat feet and high arches page; the finder page has one tool, the finder. */
const ARCH_PAGE = '/conditions/flat-feet-high-arches/';
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function ready(page: Page) {
  await page.waitForFunction(() => document.querySelector('#finder.is-enhanced') !== null);
}

const exactly = (text: string) => new RegExp(`^${text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`);
const zoneButton = (page: Page, label: string) =>
  page.locator('#finder [data-zones] button').filter({ has: page.locator('.finder__zone-label', { hasText: exactly(label) }) });
const viewButton = (page: Page, label: string) => page.locator('#finder [data-views] button', { hasText: label });

/** The view on show: the frame's data-view, and the one base that is visible. */
async function shownView(page: Page): Promise<{ frame: string | null; visible: string[] }> {
  return page.evaluate(() => {
    const frame = document.querySelector<HTMLElement>('#finder [data-frame]');
    const visible = [...document.querySelectorAll<HTMLElement>('#finder [data-base]')]
      .filter((b) => getComputedStyle(b).visibility === 'visible')
      .map((b) => b.dataset.base ?? '');
    return { frame: frame?.dataset.view ?? null, visible };
  });
}

async function axe(page: Page) {
  const results = await new AxeBuilder({ page: page as unknown as AxePage }).withTags(AXE_TAGS).analyze();
  const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
}

test.describe('finder', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(PAGE);
    await ready(page);
  });

  test('the zone list is a labelled group of toggle buttons with hints', async ({ page }) => {
    const group = page.locator('#finder').getByRole('group', { name: 'Choose a place' });
    await expect(group).toBeVisible();
    const buttons = group.getByRole('button');
    await expect(buttons).toHaveCount(10);
    for (const b of await buttons.all()) await expect(b).toHaveAttribute('aria-pressed', 'false');
    await expect(zoneButton(page, 'Heel')).toContainText('Pain under or behind the heel');
    await expect(page.locator('#finder [data-zones] a')).toHaveCount(0);
  });

  test('choosing by click shows that zone, its view, the address and the status line', async ({ page }) => {
    await zoneButton(page, 'Heel').click();
    await expect(zoneButton(page, 'Heel')).toHaveAttribute('aria-pressed', 'true');
    const result = page.locator('#zone-heel');
    await expect(result).toBeVisible();
    await expect(page.locator('#finder [data-result]:visible')).toHaveCount(1);
    await expect(result.getByRole('heading', { name: 'Heel' })).toBeVisible();
    await expect(result.getByRole('link', { name: 'Plantar fasciitis', exact: true })).toBeVisible();
    // the order: conditions, then treatments, then the request and the three offices
    const headings = await result.locator('h3, h4').allTextContents();
    expect(headings[0]).toBe('Conditions often felt here');
    expect(headings[1]).toBe('Treatments for these conditions');
    await expect(result.getByRole('link', { name: 'Request an appointment' })).toHaveAttribute('href', /\/request-appointment\/\?zone=heel/);
    await expect(result.locator('a[href^="tel:"]')).toHaveCount(3);
    expect(new URL(page.url()).hash).toBe('#zone-heel');
    expect(await page.evaluate(() => sessionStorage.getItem('ifa:zone'))).toBe('heel');
    expect((await shownView(page)).frame).toBe('sole');
    const count = await result.getAttribute('data-count');
    await expect(page.locator('#finder').getByRole('status')).toHaveText(`Heel: ${count}.`);
  });

  test('choosing from the list switches to the zone’s own view', async ({ page }) => {
    await zoneButton(page, 'Achilles tendon').click();
    await expect.poll(async () => (await shownView(page)).frame).toBe('back');
    await expect.poll(async () => (await shownView(page)).visible).toEqual(['back']);
    await expect(viewButton(page, 'Back')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#finder [data-shapes="back"] .finder__hit[data-zone="achilles"]')).toHaveClass(/is-on/);
  });

  test('choosing on the foot keeps the view', async ({ page }) => {
    await viewButton(page, 'Inner side').click();
    await expect.poll(async () => (await shownView(page)).frame).toBe('inner');
    const hit = page.locator('#finder [data-shapes="inner"] .finder__hit[data-zone="heel"]');
    const box = await hit.boundingBox();
    expect(box).not.toBeNull();
    // click inside the shape: the middle of its box lies inside for the heel
    await page.mouse.click(box!.x + box!.width / 2, box!.y + box!.height / 2);
    await expect(zoneButton(page, 'Heel')).toHaveAttribute('aria-pressed', 'true');
    expect((await shownView(page)).frame).toBe('inner');
    await expect(page.locator('#zone-heel')).toBeVisible();
  });

  test('the view switch is four real buttons, one pressed', async ({ page }) => {
    const views = page.locator('#finder').getByRole('group', { name: 'View of the foot' }).getByRole('button');
    await expect(views).toHaveText(['Sole', 'Inner side', 'Back', 'Top']);
    for (const [label, id] of [
      ['Top', 'top'],
      ['Back', 'back'],
      ['Inner side', 'inner'],
      ['Sole', 'sole'],
    ] as const) {
      await viewButton(page, label).click();
      await expect(viewButton(page, label)).toHaveAttribute('aria-pressed', 'true');
      await expect.poll(async () => (await shownView(page)).visible).toEqual([id]);
      await expect(page.locator('#finder [data-views] [aria-pressed="true"]')).toHaveCount(1);
    }
  });

  test('keyboard: arrows move between zones, Enter chooses, Escape and a second press clear', async ({ page }) => {
    await zoneButton(page, 'Toes').focus();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await expect(zoneButton(page, 'Big-toe joint')).toBeFocused();
    await page.keyboard.press('ArrowUp');
    await expect(zoneButton(page, 'Toenails')).toBeFocused();
    await page.keyboard.press('End');
    await expect(zoneButton(page, 'Skin')).toBeFocused();
    // at the end there is nowhere further to go: focus stays
    await page.keyboard.press('ArrowDown');
    await expect(zoneButton(page, 'Skin')).toBeFocused();
    await page.keyboard.press('Home');
    await expect(zoneButton(page, 'Toes')).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(zoneButton(page, 'Big-toe joint')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#zone-big-toe-joint')).toBeVisible();
    await expect.poll(async () => (await shownView(page)).frame).toBe('inner');

    await page.keyboard.press('Escape');
    await expect(zoneButton(page, 'Big-toe joint')).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('#finder [data-result]:visible')).toHaveCount(0);
    await expect(zoneButton(page, 'Big-toe joint')).toBeFocused();
    await expect(page.locator('#finder').getByRole('status')).toHaveText('Choice cleared.');
    expect(new URL(page.url()).hash).toBe('');
    expect(await page.evaluate(() => sessionStorage.getItem('ifa:zone'))).toBeNull();

    await page.keyboard.press('Space');
    await expect(zoneButton(page, 'Big-toe joint')).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('Space');
    await expect(zoneButton(page, 'Big-toe joint')).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('#zone-big-toe-joint')).toBeHidden();
  });

  test('the choice is kept for the session', async ({ page }) => {
    await zoneButton(page, 'Ankle').click();
    await page.goto(PAGE);
    await ready(page);
    await expect(zoneButton(page, 'Ankle')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#zone-ankle')).toBeVisible();
  });

  test('a deep link opens its zone with scripting on', async ({ page }) => {
    await page.goto(`${PAGE}#zone-top`);
    await ready(page);
    await expect(zoneButton(page, 'Top of foot')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#zone-top')).toBeVisible();
    await expect.poll(async () => (await shownView(page)).frame).toBe('top');
  });

  test('the safety lines and the illustration note are on the stage', async ({ page }) => {
    const stage = page.locator('#finder ifa-finder');
    await expect(stage.getByText('Educational, not a diagnosis.')).toBeVisible();
    await expect(stage.getByText(/call an office now\. For an emergency, call 911\./)).toBeVisible();
    await expect(stage.getByText('Illustration, not patient data.')).toBeVisible();
  });

  test('has no serious accessibility violations, before and after a choice', async ({ page }) => {
    await axe(page);
    await zoneButton(page, 'Ball of foot').click();
    await expect(page.locator('#zone-ball')).toBeVisible();
    await axe(page);
  });
});

test.describe('finder on a narrow screen', () => {
  test.use({ viewport: { width: 320, height: 568 } });

  test('reflows at 320px, with the foot first and the result directly under its zone', async ({ page }) => {
    await page.goto(PAGE);
    await ready(page);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    const figureTop = (await page.locator('#finder [data-frame]').boundingBox())!.y;
    const listTop = (await page.locator('#finder [data-zones]').boundingBox())!.y;
    expect(figureTop).toBeLessThan(listTop);
    await zoneButton(page, 'Arch').click();
    const result = page.locator('#zone-arch');
    await expect(result).toBeVisible();
    // the result sits inside the chosen zone's list item, right after its button
    expect(await result.evaluate((el) => el.parentElement?.getAttribute('data-item'))).toBe('arch');
    const buttonBox = (await zoneButton(page, 'Arch').boundingBox())!;
    const resultBox = (await result.boundingBox())!;
    expect(resultBox.y).toBeGreaterThanOrEqual(buttonBox.y + buttonBox.height - 1);
    expect(resultBox.y - (buttonBox.y + buttonBox.height)).toBeLessThan(40);
    const after = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(after).toBeLessThanOrEqual(0);
  });
});

test.describe('finder with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('views switch at once, with no turn', async ({ page }) => {
    await page.goto(PAGE);
    await ready(page);
    await page.locator('#finder [data-frame]').scrollIntoViewIfNeeded();
    await zoneButton(page, 'Arch').click();
    // no waiting: the view has already changed and nothing is turning
    const state = await page.evaluate(() => {
      const frame = document.querySelector<HTMLElement>('#finder [data-frame]')!;
      return { view: frame.dataset.view, turning: frame.classList.contains('is-turning'), live: document.querySelector('#finder [data-live]')!.classList.contains('is-on') };
    });
    expect(state).toEqual({ view: 'inner', turning: false, live: false });
    const duration = await page.locator('#finder [data-base="inner"]').evaluate((el) => getComputedStyle(el).transitionDuration);
    // the stylesheet's own reduced-motion rules take every transition to (next to) nothing
    expect(duration.split(',').every((d) => parseFloat(d) < 0.001)).toBe(true);
  });
});

test.describe('finder without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the zone list is links and every zone has a result in the page', async ({ page }) => {
    await page.goto(PAGE);
    const links = page.locator('#finder [data-zones] a[href^="#zone-"]');
    await expect(links).toHaveCount(10);
    await expect(page.locator('#finder [data-result]')).toHaveCount(10);
    await expect(page.locator('#finder [data-result]:visible')).toHaveCount(0);
    await expect(page.locator('#finder [data-empty]')).toBeVisible();
    await expect(page.locator('#finder [data-views]')).toBeHidden();
    expect((await shownView(page)).visible).toEqual(['sole']);
  });

  test('a deep link shows its zone, view and outline through :target', async ({ page }) => {
    await page.goto(`${PAGE}#zone-achilles`);
    const result = page.locator('#zone-achilles');
    await expect(result).toBeVisible();
    await expect(page.locator('#finder [data-result]:visible')).toHaveCount(1);
    await expect(result.getByRole('link', { name: 'Achilles tendinitis', exact: true })).toBeVisible();
    await expect(page.locator('#finder [data-empty]')).toBeHidden();
    expect((await shownView(page)).visible).toEqual(['back']);
    const stroke = await page
      .locator('[data-shapes="back"] .finder__hit[data-zone="achilles"] use')
      .evaluate((el) => getComputedStyle(el).stroke);
    expect(stroke).not.toBe('none');
    expect(stroke).not.toMatch(/rgba\(0, 0, 0, 0\)|transparent/);
  });

  test('following a zone link shows that zone', async ({ page }) => {
    await page.goto(PAGE);
    await page.locator('#finder [data-zones] a', { hasText: 'Heel' }).click();
    await expect(page.locator('#zone-heel')).toBeVisible();
    expect((await shownView(page)).visible).toEqual(['sole']);
  });

  test('the arch explorer shows its three shapes', async ({ page }) => {
    await page.goto(ARCH_PAGE);
    const stills = page.locator('ifa-arch figure:visible');
    await expect(stills).toHaveCount(3);
    await expect(page.getByRole('img', { name: /^Flat arch:/ })).toBeVisible();
    await expect(page.getByRole('img', { name: /^Neutral arch:/ })).toBeVisible();
    await expect(page.getByRole('img', { name: /^High arch:/ })).toBeVisible();
    await expect(page.locator('ifa-arch input[type="range"]')).toBeHidden();
  });

});

test.describe('finder in its no-script state', () => {
  // axe needs scripting to run, so this renders the page with the site's own scripts blocked and the
  // html.js class taken off again: the state a visitor without JavaScript gets.
  test('has no serious accessibility violations on a deep link', async ({ page }) => {
    await page.route('**/_astro/*.js', (route) => route.abort());
    await page.goto(`${PAGE}#zone-skin`);
    await page.evaluate(() => document.documentElement.classList.remove('js'));
    await expect(page.locator('#zone-skin')).toBeVisible();
    await expect(page.locator('#finder [data-zones] a')).toHaveCount(10);
    await axe(page);
  });
});

test.describe('arch explorer', () => {
  test('the slider redraws the print and names each position, by keyboard', async ({ page }) => {
    await page.goto(ARCH_PAGE);
    const range = page.getByRole('slider', { name: 'Arch height' });
    await expect(range).toHaveAttribute('aria-valuetext', 'Neutral arch');
    const before = await page.locator('ifa-arch [data-band="0"]').getAttribute('d');
    await range.focus();
    await page.keyboard.press('End');
    await expect(range).toHaveAttribute('aria-valuetext', 'High arch');
    await expect(page.locator('ifa-arch [data-text]')).toHaveText('Only the heel, the outer edge and the forefoot touch the ground.');
    await expect.poll(() => page.locator('ifa-arch [data-band="0"]').getAttribute('d')).not.toBe(before);
    await page.keyboard.press('Home');
    await expect(range).toHaveAttribute('aria-valuetext', 'Flat arch');
    await page.keyboard.press('PageUp');
    await page.keyboard.press('PageUp');
    await page.keyboard.press('PageUp');
    await expect(range).toHaveAttribute('aria-valuetext', 'Between flat and neutral');
    await expect(page.locator('ifa-arch figure:visible')).toHaveCount(1);
  });
});
