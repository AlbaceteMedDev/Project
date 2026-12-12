import AxeBuilder from '@axe-core/playwright';
import { test, expect, type Page } from '@playwright/test';

// The patient pages (package D): /new-patients/ (insurance check, plan list, first-visit checklist),
// /pay/, /contact/, /accessibility/ and /privacy/.

type AxePage = ConstructorParameters<typeof AxeBuilder>[0]['page'];

const ROUTES = ['/new-patients/', '/pay/', '/contact/', '/accessibility/', '/privacy/'] as const;
const CONFIRM = 'Confirm your plan with the office before your visit.';
const PLAN_COUNT = 18;
const NUMBERS = ['718-626-3338', '516-492-3668', '646-535-3668'];

async function axe(page: Page) {
  const results = await new AxeBuilder({ page: page as unknown as AxePage }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  return results.violations
    .filter((v) => v.impact === 'serious' || v.impact === 'critical')
    .map((v) => `${v.id}: ${v.help} (${v.nodes.length}) e.g. ${v.nodes[0]?.target.join(' ')}`);
}

async function checkerReady(page: Page) {
  await page.waitForFunction(() => customElements.get('ifa-plan-check') !== undefined);
}

async function checklistReady(page: Page) {
  await page.waitForFunction(() => customElements.get('ifa-visit-checklist') !== undefined);
}

/** The last sentence of the visible result panel. */
async function lastLine(page: Page, state: 'match' | 'none') {
  const lines = page.locator(`#plan-check-result [data-state="${state}"] p`);
  return (await lines.last().innerText()).trim();
}

test.describe('insurance on /new-patients/', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/new-patients/');
    await checkerReady(page);
  });

  test('the #insurance section holds the checker and the full list', async ({ page }) => {
    const section = page.locator('#insurance');
    await expect(section).toHaveCount(1);
    await expect(section.locator('input#plan-check')).toBeVisible();
    await expect(section.locator('[data-plan-list] [data-plan]')).toHaveCount(PLAN_COUNT);
    await expect(section.locator('[data-plan-list]').getByText(CONFIRM)).toBeVisible();
  });

  test('a listed plan matches, by name and by a common short form, and ends with the confirm line', async ({ page }) => {
    const input = page.locator('#plan-check');
    await input.fill('aetna');
    const match = page.locator('#plan-check-result [data-state="match"]');
    await expect(match).toBeVisible();
    await expect(match.locator('[data-matches] li')).toHaveText(['Aetna']);
    expect(await lastLine(page, 'match')).toBe(CONFIRM);
    await expect(page.locator('[data-plan-list] [data-plan="Aetna"]')).toHaveAttribute('data-match', '');
    await expect(page.locator('[data-plan-list] [data-match]')).toHaveCount(1);

    await input.fill('UHC');
    await expect(match.locator('[data-matches] li')).toHaveText(['United HealthCare']);

    await input.fill('bcbs');
    await expect(match.locator('[data-matches] li')).toHaveText(['Blue Cross Blue Shield', 'Healthplus/Amerigroup (BCBS)']);
    expect(await lastLine(page, 'match')).toBe(CONFIRM);
  });

  test('a plan that is not listed says so, offers a call, and ends with the confirm line', async ({ page }) => {
    await page.locator('#plan-check').fill('Kaiser Permanente');
    const none = page.locator('#plan-check-result [data-state="none"]');
    await expect(none).toBeVisible();
    await expect(none).toContainText('“Kaiser Permanente” is not on the list the practice publishes. Call an office to ask about it.');
    await expect(none.getByText('Call an office', { exact: true }).filter({ visible: true })).toHaveCount(1);
    expect(await lastLine(page, 'none')).toBe(CONFIRM);
    await expect(page.locator('#plan-check-result [data-state="match"]')).toBeHidden();
    await expect(page.locator('[data-plan-list] [data-match]')).toHaveCount(0);
  });

  test('keyboard: Tab reaches the field, Enter announces at once, Escape clears', async ({ page }) => {
    let reached = false;
    for (let i = 0; i < 80 && !reached; i += 1) {
      await page.keyboard.press('Tab');
      reached = await page.evaluate(() => document.activeElement?.id === 'plan-check');
    }
    expect(reached, 'the plan field is reachable with Tab').toBe(true);

    const status = page.locator('#insurance [data-announce]');
    await page.keyboard.type('medicare');
    await expect(page.locator('#plan-check-result [data-state="match"]')).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(status).toHaveText(`Medicare is on the list the practice publishes. ${CONFIRM}`);

    await page.keyboard.press('Escape');
    await expect(page.locator('#plan-check')).toHaveValue('');
    await expect(page.locator('#plan-check')).toBeFocused();
    await expect(page.locator('#plan-check-result [data-state="idle"]')).toBeVisible();
    await expect(page.locator('[data-plan-list] [data-match]')).toHaveCount(0);
  });

  test('the spoken result waits until typing pauses', async ({ page }) => {
    const status = page.locator('#insurance [data-announce]');
    await page.locator('#plan-check').pressSequentially('oxford', { delay: 40 });
    await expect(status).toHaveText('');
    await expect(status).toHaveText(`Oxford is on the list the practice publishes. ${CONFIRM}`, { timeout: 3000 });
  });

  test('?plan= fills the field', async ({ page }) => {
    await page.goto('/new-patients/?plan=1199#insurance');
    await checkerReady(page);
    await expect(page.locator('#plan-check')).toHaveValue('1199');
    await expect(page.locator('#plan-check-result [data-matches] li')).toHaveText(['1199']);
  });
});

test.describe('the first-visit checklist', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/new-patients/#checklist');
    await checklistReady(page);
  });

  test('ticks are kept for the session, not beyond it', async ({ page, context }) => {
    await page.locator('#visit-photo-id').check();
    await page.locator('#visit-shoes').check();
    await expect(page.locator('[data-count]')).toHaveText('2 of 13 ticked');

    await page.reload();
    await checklistReady(page);
    await expect(page.locator('#visit-photo-id')).toBeChecked();
    await expect(page.locator('#visit-shoes')).toBeChecked();
    await expect(page.locator('[data-count]')).toHaveText('2 of 13 ticked');

    // A new tab has its own session.
    const other = await context.newPage();
    await other.goto('/new-patients/');
    await checklistReady(other);
    await expect(other.locator('[data-count]')).toHaveText('0 of 13 ticked');
    await other.close();

    await page.getByRole('button', { name: 'Clear ticks' }).click();
    await expect(page.locator('[data-count]')).toHaveText('0 of 13 ticked');
    await expect(page.locator('#visit-photo-id')).toBeFocused();
    expect(await page.evaluate(() => sessionStorage.getItem('ifa:visit-checklist'))).toBeNull();
  });

  test('Space ticks a box from the keyboard', async ({ page }) => {
    await page.locator('#visit-medicines').focus();
    await page.keyboard.press('Space');
    await expect(page.locator('#visit-medicines')).toBeChecked();
    await expect(page.locator('[data-count]')).toHaveText('1 of 13 ticked');
  });

  test('print shows the checklist alone, with the practice name and the three numbers', async ({ page }) => {
    await page.locator('#visit-allergies').check();
    await page.emulateMedia({ media: 'print' });

    const checklist = page.locator('ifa-visit-checklist');
    await expect(checklist).toBeVisible();
    await expect(checklist.locator('.visit__print-name')).toHaveText('Ideal Foot & Ankle Group');
    for (const number of NUMBERS) await expect(checklist.getByText(number)).toBeVisible();
    await expect(page.locator('#visit-allergies')).toBeChecked();

    for (const selector of ['body > header, .site-header', 'footer', '#insurance', '#first-visit', '.visit__bar', '#checklist-title']) {
      const nodes = page.locator(selector);
      const count = await nodes.count();
      for (let i = 0; i < count; i += 1) await expect(nodes.nth(i), `${selector} is not printed`).toBeHidden();
    }

    // Nothing but the checklist takes up room on the printed page.
    const visibleOutside = await page.evaluate(() => {
      const list = document.querySelector('ifa-visit-checklist');
      return [...document.body.querySelectorAll<HTMLElement>('body *')].filter((el) => {
        if (!list || list.contains(el) || el.contains(list)) return false;
        const box = el.getBoundingClientRect();
        const style = getComputedStyle(el);
        return box.width > 0 && box.height > 0 && style.visibility !== 'hidden' && style.display !== 'none';
      }).length;
    });
    expect(visibleOutside, 'elements outside the checklist that print').toBe(0);
    await page.emulateMedia({ media: 'screen' });
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('/new-patients/ points to the full list and keeps the confirm line', async ({ page }) => {
    await page.goto('/new-patients/');
    await expect(page.locator('#plan-check')).toBeHidden();
    const fallback = page.locator('#insurance .plan-check__nojs');
    await expect(fallback).toBeVisible();
    await expect(fallback).toContainText(CONFIRM);
    await expect(page.locator('#insurance [data-plan-list] [data-plan]')).toHaveCount(PLAN_COUNT);
    await expect(page.locator('#visit-photo-id')).toBeVisible();
  });

  test('/privacy/ says nothing is stored', async ({ page }) => {
    await page.goto('/privacy/');
    await expect(page.getByText('With JavaScript off, as it is now, this website stores nothing on your device.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Clear what this site has stored' })).toBeHidden();
  });
});

test.describe('wording', () => {
  for (const route of ROUTES) {
    test(`${route} never says "we accept"`, async ({ page }) => {
      await page.goto(route);
      const text = (await page.locator('body').innerText()).toLowerCase();
      expect(text).not.toContain('we accept');
      const html = (await page.content()).toLowerCase();
      expect(html).not.toContain('we accept');
    });
  }

  test('the checker never says "we accept" in any state', async ({ page }) => {
    await page.goto('/new-patients/');
    await checkerReady(page);
    for (const query of ['aetna', 'blue', 'zzz unknown plan', '']) {
      await page.locator('#plan-check').fill(query);
      await page.locator('#plan-check').press('Enter');
      const text = (await page.locator('#insurance').innerText()).toLowerCase();
      expect(text, query).not.toContain('we accept');
    }
  });
});

test.describe('page facts', () => {
  test('/pay/ sends you to the phone while the practice has no payment link', async ({ page }) => {
    await page.goto('/pay/');
    await expect(page.locator('main')).toContainText('To pay a bill, call the office where you were seen.');
    await expect(page.getByRole('link', { name: /pay online/i })).toHaveCount(0);
    for (const number of NUMBERS) await expect(page.locator('main').getByText(number)).toBeVisible();
  });

  test('/contact/ lists the three offices and says there is no contact form', async ({ page }) => {
    await page.goto('/contact/');
    const main = page.locator('main');
    await expect(main).toContainText('This website has no contact form.');
    const tels = await main.locator('a[href^="tel:"]').evaluateAll((links) => links.map((a) => a.getAttribute('href')));
    expect(new Set(tels)).toEqual(new Set(['tel:+17186263338', 'tel:+15164923668', 'tel:+16465353668']));
    await expect(main.locator('a[href="/request-appointment/"]')).toHaveCount(1);
    const offices = await main.locator('.contact-office__name').allInnerTexts();
    expect(offices).toEqual(['Astoria', 'Floral Park', 'Manhattan']);
  });

  test('/accessibility/ quotes both picture notes and links the font licence', async ({ page, request }) => {
    await page.goto('/accessibility/');
    const main = page.locator('main');
    await expect(main).toContainText('Illustration, not patient data.');
    await expect(main).toContainText('Lifestyle pictures on this site are illustrations. They do not show our patients, doctors, staff or offices.');
    const licence = main.locator('a[href="/fonts/OFL-Albert-Sans.txt"]');
    await expect(licence).toHaveCount(1);
    expect((await request.get('/fonts/OFL-Albert-Sans.txt')).status()).toBe(200);
  });

  test('/privacy/ says it is not the Notice of Privacy Practices', async ({ page }) => {
    await page.goto('/privacy/');
    await expect(page.locator('main')).toContainText('This is not the practice’s Notice of Privacy Practices');
  });

  for (const route of ROUTES) {
    test(`${route} has no form in the page content`, async ({ page }) => {
      await page.goto(route);
      await expect(page.locator('main form')).toHaveCount(0);
    });
  }
});

test.describe('the settings readout on /accessibility/', () => {
  test('follows reduced motion and the text size chosen in the panel', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/accessibility/');
    await page.waitForFunction(() => customElements.get('ifa-settings-readout') !== undefined && customElements.get('ifa-preferences') !== undefined);
    await expect(page.locator('[data-readout="motion"]')).toContainText('Your device asks for less motion.');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await expect(page.locator('[data-readout="motion"]')).toContainText('No request for less motion.');

    await page.locator('main [data-prefs-open]').click();
    await expect(page.locator('#site-prefs')).toBeVisible();
    await page.locator('#site-prefs input[name="ifa-text"][value="larger"]').check({ force: true });
    await expect(page.locator('[data-readout="text"]')).toHaveText('Larger, chosen on this site.');
    await page.keyboard.press('Escape');
    await expect(page.locator('#site-prefs')).toBeHidden();
  });
});

test.describe('the storage list on /privacy/', () => {
  test('shows what the site stored and clears all of it', async ({ page }) => {
    await page.goto('/new-patients/#checklist');
    await checklistReady(page);
    await page.locator('#visit-photo-id').check();
    await page.locator('#visit-forms').check();
    await page.evaluate(() => {
      localStorage.setItem('ifa:office', 'floral-park');
      localStorage.setItem('ifa:scheme', 'dark');
    });

    await page.goto('/privacy/');
    await page.waitForFunction(() => customElements.get('ifa-storage-inspector') !== undefined);
    await expect(page.locator('[data-row="office"] [data-value]')).toHaveText('Floral Park');
    await expect(page.locator('[data-row="scheme"] [data-value]')).toHaveText('Dark');
    await expect(page.locator('[data-row="checklist"] [data-value]')).toHaveText('2 ticks');
    await expect(page.locator('[data-row="text"] [data-value]')).toHaveText('Nothing stored');

    await page.getByRole('button', { name: 'Clear what this site has stored' }).click();
    await expect(page.locator('ifa-storage-inspector [data-status]')).toHaveText('Cleared. This site now stores nothing on this device.');
    for (const row of ['office', 'text', 'scheme', 'zone', 'checklist']) {
      await expect(page.locator(`[data-row="${row}"] [data-value]`)).toHaveText('Nothing stored');
    }
    const left = await page.evaluate(() => [...Object.keys(localStorage), ...Object.keys(sessionStorage)].filter((key) => key.startsWith('ifa:')));
    expect(left).toEqual([]);
    expect(await page.evaluate(() => document.cookie)).toBe('');
  });
});

test.describe('no requests leave the site', () => {
  for (const route of ROUTES) {
    test(`${route} loads everything from its own origin and sets no cookie`, async ({ page, baseURL }) => {
      const origin = new URL(baseURL ?? 'http://127.0.0.1').origin;
      const outside: string[] = [];
      page.on('request', (req) => {
        const url = req.url();
        if (url.startsWith('data:') || url.startsWith('blob:')) return;
        if (new URL(url).origin !== origin) outside.push(url);
      });
      await page.goto(route, { waitUntil: 'networkidle' });
      // Scroll to the end so lazy pictures load too.
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(300);
      expect(outside).toEqual([]);
      expect(await page.context().cookies()).toEqual([]);
    });
  }
});

test.describe('reflow at 320 CSS px', () => {
  test.use({ viewport: { width: 320, height: 568 } });

  for (const route of ROUTES) {
    test(`${route} has no sideways scrolling`, async ({ page }) => {
      await page.goto(route);
      if (route === '/new-patients/') {
        await checkerReady(page);
        await page.locator('#plan-check').fill('Healthplus/Amerigroup (BCBS) supplemental');
      }
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
});

test.describe('accessibility checks', () => {
  for (const route of ROUTES) {
    test(`${route} has no serious axe violations`, async ({ page }) => {
      await page.goto(route);
      expect(await axe(page)).toEqual([]);
    });
  }

  test('/new-patients/ with a match, a miss and ticks has no serious axe violations', async ({ page }) => {
    await page.goto('/new-patients/');
    await checkerReady(page);
    await checklistReady(page);
    await page.locator('#visit-photo-id').check();
    await page.locator('#plan-check').fill('cigna');
    expect(await axe(page)).toEqual([]);
    await page.locator('#plan-check').fill('not a plan');
    expect(await axe(page)).toEqual([]);
  });

  test('the dark appearance has no serious axe violations', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    for (const route of ROUTES) {
      await page.goto(route);
      expect(await axe(page), route).toEqual([]);
    }
  });
});
