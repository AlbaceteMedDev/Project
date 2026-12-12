import { test, expect } from '@playwright/test';

/*
  The spot guide and the pressure guide on the home page, and the single finder on /where-does-it-hurt/.

  Without JavaScript each guide shows one card at a time: the first, or the one an index link points at.
  So a visitor without scripting gets a short page and every card is still one link away.
*/

test.describe('with scripting', () => {
  test('/where-does-it-hurt/ carries the finder and the pressure guide, and no second foot picker', async ({ page }) => {
    await page.goto('/where-does-it-hurt/');
    await expect(page.locator('#finder')).toHaveCount(1);
    await expect(page.locator('ifa-guide')).toHaveCount(0);
    await expect(page.locator('ifa-arch')).toHaveCount(0);
    await expect(page.locator('main a[href="/conditions/flat-feet-high-arches/"]').first()).toBeAttached();
  });

  test('the no-script indexes of the home guides are hidden', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.tap__index:visible')).toHaveCount(0);
    await expect(page.locator('.press__index:visible')).toHaveCount(0);
  });

  test('/where-does-it-hurt/ draws the pressure guide on a footprint, not on the finder foot', async ({ page }) => {
    await page.goto('/where-does-it-hurt/');
    await expect(page.locator('.press__print')).toHaveCount(1);
    await expect(page.locator('.press__base')).toHaveCount(0);
    await expect(page.locator('.press__note')).toContainText('Diagram: simplified and not to scale. Not a picture of your foot.');
    // The home page keeps the rendered foot under its pressure guide.
    await page.goto('/');
    await expect(page.locator('.press__base')).toHaveCount(1);
    await expect(page.locator('.press__print')).toHaveCount(0);
  });

  test('where the phone dock shows, the guide cards leave Call and Request to it', async ({ page }, info) => {
    await page.goto('/');
    await page.waitForFunction(() => customElements.get('ifa-guide') !== undefined && customElements.get('ifa-press') !== undefined);
    const actions = page.locator('.tap__card:visible .tap__actions, .press__card:visible .press__actions');
    if (info.project.name === 'phone') {
      await expect(page.locator('body')).toHaveClass(/\bhas-dock\b/);
      await expect(actions.filter({ visible: true })).toHaveCount(0);
    } else {
      await expect(actions.filter({ visible: true })).toHaveCount(2);
    }
  });
});

test.describe('guides without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the spot guide shows one card, and an index link swaps it for another', async ({ page }) => {
    await page.goto('/');
    const guide = page.locator('ifa-guide').first();
    const cards = guide.locator('.tap__card');
    expect(await cards.count()).toBeGreaterThan(1);
    await expect(guide.locator('.tap__card:visible')).toHaveCount(1);
    const links = guide.locator('.tap__index a');
    await expect(links).toHaveCount(await cards.count());
    const second = links.nth(1);
    const target = (await second.getAttribute('href'))!;
    await second.click();
    await expect(page.locator(target)).toBeVisible();
    await expect(guide.locator('.tap__card:visible')).toHaveCount(1);
  });

  test('the pressure guide shows one card, and an index link swaps it for another', async ({ page }) => {
    await page.goto('/');
    const cards = page.locator('.press__card');
    expect(await cards.count()).toBeGreaterThan(1);
    await expect(page.locator('.press__card:visible')).toHaveCount(1);
    const links = page.locator('.press__index a');
    await expect(links).toHaveCount(await cards.count());
    const last = links.last();
    const target = (await last.getAttribute('href'))!;
    await last.click();
    await expect(page.locator(target)).toBeVisible();
    await expect(page.locator('.press__card:visible')).toHaveCount(1);
  });
});
