import { readFileSync } from 'node:fs';
import { test, expect, type Page, type Request } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { practice } from '../src/data/practice';
import { routeFile, routes } from './routes';

// The appointment request builder (src/components/request/RequestBuilder.astro) on /request-appointment/.
// The practice has no booking endpoint and no booking URL today, so the build under test is the "call"
// ending: nothing is sent. The other two endings are checked by giving the builder an endpoint or a
// booking URL in the served HTML (the same data attributes the build writes when practice.ts sets them).

type AxePage = ConstructorParameters<typeof AxeBuilder>[0]['page'];

const PAGE = '/request-appointment/';
const NAME = 'Sam Rivera';
const PHONE = '718-555-0142';
const NOTE = 'Sharp pain in the morning for three weeks.';

const step = (page: Page, n: number) => page.locator(`[data-step="${n}"]`);
const heading = (page: Page, n: number) => step(page, n).locator('.rq-step__q');
const review = (page: Page) => page.locator('[data-review]');
const continueButton = (page: Page) => page.locator('[data-action="next"]');

async function open(page: Page, query = ''): Promise<void> {
  await page.goto(`${PAGE}${query}`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => Boolean(customElements.get('ifa-request')));
}

/** Press Tab until the focused element matches `selector`. */
async function tabTo(page: Page, selector: string, max = 60): Promise<void> {
  for (let i = 0; i < max; i += 1) {
    await page.keyboard.press('Tab');
    if (await page.evaluate((sel) => document.activeElement?.matches(sel) ?? false, selector)) return;
  }
  throw new Error(`Tab never reached ${selector}`);
}

/** Answer every step with the pointer, ending on the summary. */
async function answerAll(page: Page): Promise<void> {
  await page.locator('label[for="rq-office-astoria"]').click();
  await continueButton(page).click();
  await page.locator('label[for="rq-zone-heel"]').click();
  await continueButton(page).click();
  await page.locator('label[for="rq-visit-new"]').click();
  await continueButton(page).click();
  await page.locator('label[for="rq-days-tue"]').click();
  await continueButton(page).click();
  await page.fill('#rq-name', NAME);
  await page.fill('#rq-phone', PHONE);
  await continueButton(page).click();
  await expect(review(page)).toBeVisible();
}

/** Serve the request page with the builder pointed at an endpoint or a booking URL. */
async function configure(page: Page, attributes: string): Promise<void> {
  await page.route(`**${PAGE}`, async (route) => {
    const response = await route.fetch();
    const body = (await response.text()).replace('<ifa-request ', `<ifa-request ${attributes} `);
    await route.fulfill({ response, body });
  });
}

async function axe(page: Page, where: string): Promise<void> {
  const results = await new AxeBuilder({ page: page as unknown as AxePage })
    .include('main')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(
    serious.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) e.g. ${v.nodes[0]?.target.join(' ')}`),
    `serious or critical axe violations: ${where}`,
  ).toEqual([]);
}

test.describe('request builder', () => {
  test('the whole request works from the keyboard, and Enter never moves to the next step', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await open(page);

    // Step 1: one step shows, with its count.
    await expect(heading(page, 1)).toContainText('Step 1 of 5');
    for (const n of [2, 3, 4, 5]) await expect(step(page, n)).toBeHidden();
    await expect(page.locator('[data-progress] li[aria-current="step"]')).toContainText('Office');
    await tabTo(page, 'input[name="office"]');
    await page.keyboard.press('Space');
    await expect(page.locator('#rq-office-astoria')).toBeChecked();
    await tabTo(page, '[data-action="next"]');
    await page.keyboard.press('Enter');

    // Step 2: focus is on the question.
    await expect(heading(page, 2)).toBeFocused();
    await expect(heading(page, 2)).toContainText('Step 2 of 5');
    await expect(step(page, 1)).toBeHidden();
    await tabTo(page, 'input[name="zone"]');
    for (let i = 0; i < 5; i += 1) await page.keyboard.press('ArrowDown');
    await expect(page.locator('#rq-zone-heel')).toBeChecked();
    await tabTo(page, '.rq-more__summary');
    await page.keyboard.press('Enter');
    await tabTo(page, '#rq-note');
    await page.keyboard.type(NOTE);
    await tabTo(page, '[data-action="next"]');
    await page.keyboard.press('Enter');

    // Step 3
    await expect(heading(page, 3)).toBeFocused();
    await tabTo(page, 'input[name="visit"]');
    await page.keyboard.press('Space');
    await expect(page.locator('#rq-visit-new')).toBeChecked();
    await tabTo(page, '[data-action="next"]');
    await page.keyboard.press('Enter');

    // Step 4: "Any day" stands alone.
    await expect(heading(page, 4)).toBeFocused();
    await tabTo(page, '#rq-days-tue');
    await page.keyboard.press('Space');
    await tabTo(page, '#rq-days-any');
    await page.keyboard.press('Space');
    await expect(page.locator('#rq-days-tue')).not.toBeChecked();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Space'); // Friday
    await expect(page.locator('#rq-days-any')).not.toBeChecked();
    await tabTo(page, '#rq-times-morning');
    await page.keyboard.press('Space');
    await tabTo(page, '[data-action="next"]');
    await page.keyboard.press('Enter');

    // Step 5: Enter in a field goes to the next field, then to Continue, and never past the step.
    await expect(heading(page, 5)).toBeFocused();
    await tabTo(page, '#rq-name');
    await page.keyboard.type(NAME);
    await page.keyboard.press('Enter');
    await expect(page.locator('#rq-phone')).toBeFocused();
    await expect(step(page, 5)).toBeVisible();
    await page.keyboard.type(PHONE);
    await page.keyboard.press('Enter');
    await expect(page.locator('#rq-email')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(continueButton(page)).toBeFocused();
    await expect(step(page, 5)).toBeVisible();
    await expect(review(page)).toBeHidden();
    await page.keyboard.press('Enter');

    // The summary: read out, call the chosen office, copy.
    await expect(review(page).locator('.rq-step__q')).toBeFocused();
    const summary = review(page).locator('[data-summary-list]');
    for (const text of ['Astoria', 'Heel', NOTE, 'First visit', 'Friday', 'Morning', NAME, PHONE]) await expect(summary).toContainText(text);
    await expect(review(page)).toContainText('Nothing was sent.');
    const call = review(page).locator('a[data-call][data-office="astoria"]');
    await expect(call).toBeVisible();
    await expect(call).toHaveAttribute('href', 'tel:+17186263338');
    await expect(call).toHaveAccessibleName(/Call Astoria\s+718-626-3338/);
    await expect(review(page).locator('a[data-call]:visible')).toHaveCount(1);
    await expect(review(page).locator('[data-send]')).toBeHidden();
    await expect(review(page).locator('[data-booking-link]')).toBeHidden();

    await tabTo(page, '[data-action="copy"]');
    await page.keyboard.press('Enter');
    await expect(page.locator('[data-copy-status]')).toHaveText('Summary copied.');
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain('Office: Astoria');
    expect(copied).toContain('Where: Heel');
    expect(copied).toContain(`Phone: ${PHONE}`);

    // Answers live in this tab's session storage only.
    const stored = await page.evaluate(() => ({
      session: sessionStorage.getItem('ifa:request'),
      local: JSON.stringify({ ...localStorage }),
    }));
    expect(stored.session).toContain(NAME);
    expect(stored.local).not.toContain(NAME);
    expect(stored.local).not.toContain('heel');

    // Change one answer and come straight back to the summary.
    await review(page).getByRole('button', { name: 'Change where' }).click();
    await expect(heading(page, 2)).toBeFocused();
    await page.locator('label[for="rq-zone-arch"]').click();
    await expect(continueButton(page)).toHaveText(/Back to summary/);
    await continueButton(page).click();
    await expect(review(page).locator('[data-summary-list]')).toContainText('Arch');

    await tabTo(page, '[data-action="finish"]');
    await page.keyboard.press('Enter');
    await expect(page.locator('[data-done] .rq-step__q')).toBeFocused();
    const after = await page.evaluate(() => ({ request: sessionStorage.getItem('ifa:request'), zone: sessionStorage.getItem('ifa:zone') }));
    expect(after).toEqual({ request: null, zone: null });
  });

  test('prefills from the URL, checks it against the data and cleans the address', async ({ page }) => {
    await open(page, '?zone=heel&office=floral-park&topic=plantar-fasciitis');
    await expect(page).toHaveURL(new RegExp(`${PAGE.replace(/\//g, '\\/')}$`));
    await expect(page.locator('#rq-office-floral-park')).toBeChecked();
    await continueButton(page).click();
    await expect(page.locator('#rq-zone-heel')).toBeChecked();
    await expect(page.locator('[data-prefill]')).toContainText('Heel');
    await expect(page.locator('#rq-topic')).toHaveValue('plantar-fasciitis');
    await expect(page.locator('[data-more]')).toHaveAttribute('open', '');

    // A topic with one area fills that area in.
    await page.evaluate(() => sessionStorage.clear());
    await open(page, '?topic=bunions');
    await page.locator('label[for="rq-office-astoria"]').click();
    await continueButton(page).click();
    await expect(page.locator('#rq-zone-big-toe-joint')).toBeChecked();
    await expect(page.locator('[data-prefill]')).toContainText('Big-toe joint');
  });

  test('ignores values that are not in the data', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await open(page, '?zone=elbow&office=brooklyn&topic=%3Cscript%3E');
    await expect(page.locator('input[name="office"]:checked')).toHaveCount(0);
    await page.locator('label[for="rq-office-astoria"]').click();
    await continueButton(page).click();
    await expect(page.locator('input[name="zone"]:checked')).toHaveCount(0);
    await expect(page.locator('#rq-topic')).toHaveValue('');
    await expect(page.locator('[data-prefill]')).toBeHidden();
    expect(errors).toEqual([]);
  });

  test('a wound topic brings the call-now note and is not offered as a service until confirmed', async ({ page }) => {
    test.skip(practice.offers.woundCare === 'yes', 'wound care is confirmed: wound topics are ordinary topics');
    await open(page, '?topic=diabetic-foot-ulcers');
    await page.locator('label[for="rq-office-manhattan"]').click();
    await continueButton(page).click();
    const urgent = page.locator('[data-urgent]');
    await expect(urgent).toBeVisible();
    await expect(urgent).toContainText('call now');
    await expect(urgent.locator('[data-wound-note]')).toBeVisible();
    await expect(urgent.locator('a[href="tel:+16465353668"]')).toBeVisible();
    await expect(page.locator('#rq-topic option[value="diabetic-foot-ulcers"]')).toHaveCount(0);
    await expect(page.locator('#rq-topic option[value="wound-care"]')).toHaveCount(0);
  });

  test('prefills the remembered office and the area from the finder', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('ifa:office', 'manhattan');
      sessionStorage.setItem('ifa:zone', 'ankle');
    });
    await open(page);
    await expect(page.locator('#rq-office-manhattan')).toBeChecked();
    await expect(page.locator('#rq-office-manhattan').locator('xpath=..').locator('[data-saved]')).toBeVisible();
    await expect(page.locator('[data-saved]:visible')).toHaveCount(1);
    await continueButton(page).click();
    await expect(page.locator('#rq-zone-ankle')).toBeChecked();
    await expect(page.locator('[data-prefill]')).toContainText('Ankle');
  });

  test('errors are announced, linked to their fields and cleared as they are fixed', async ({ page }) => {
    await open(page);
    await continueButton(page).click();
    const box = page.locator('[data-errors]');
    await expect(box).toBeVisible();
    await expect(box).toBeFocused();
    await expect(box.locator('[role="alert"]')).toContainText('Choose the office');
    await expect(heading(page, 1)).toBeVisible(); // did not advance
    const radio = page.locator('#rq-office-astoria');
    await expect(radio).toHaveAttribute('aria-invalid', 'true');
    expect(await radio.getAttribute('aria-describedby')).toContain('rq-office-error');
    await box.getByRole('link', { name: /Choose the office/ }).click();
    await expect(radio).toBeFocused();
    await page.keyboard.press('Space');
    await expect(box).toBeHidden();
    await expect(radio).not.toHaveAttribute('aria-invalid', 'true');

    // Step 5: a phone number without the area code.
    await continueButton(page).click();
    await page.locator('label[for="rq-zone-ankle"]').click();
    await continueButton(page).click();
    await page.locator('label[for="rq-visit-returning"]').click();
    await continueButton(page).click();
    await continueButton(page).click(); // step 4 is optional
    await page.fill('#rq-name', NAME);
    await page.fill('#rq-phone', '555-0142');
    await page.fill('#rq-email', 'name@');
    await continueButton(page).click();
    await expect(box).toBeFocused();
    await expect(box.getByRole('link')).toHaveCount(2);
    await expect(box).toContainText('area code');
    await expect(box).toContainText('email address');
    await expect(page.locator('#rq-name')).not.toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#rq-phone')).toHaveAttribute('aria-invalid', 'true');
    await expect(review(page)).toBeHidden();
    await page.fill('#rq-phone', PHONE);
    await expect(box.getByRole('link')).toHaveCount(1);
    await page.fill('#rq-email', '');
    await expect(box).toBeHidden();
    await continueButton(page).click();
    await expect(review(page)).toBeVisible();
  });

  test('with no endpoint and no booking URL, nothing goes over the network', async ({ page }) => {
    expect(practice.bookingEndpoint, 'practice.ts has a booking endpoint; this build sends requests').toBeNull();
    expect(practice.bookingUrl, 'practice.ts has a booking URL').toBeNull();
    await open(page);
    await expect(page.locator('form.rq__form')).toHaveAttribute('method', 'dialog');
    expect(await page.locator('form.rq__form').getAttribute('action')).toBeNull();

    const seen: Request[] = [];
    page.on('request', (r) => seen.push(r));
    await answerAll(page);
    await page.locator('[data-action="copy"]').click();
    await page.locator('[data-action="finish"]').click();
    await page.waitForTimeout(500);

    const prefetch = (r: Request) => /prefetch|prerender/.test(r.headers()['sec-purpose'] ?? '');
    const sent = seen.filter((r) => !prefetch(r));
    expect(sent.filter((r) => r.method() !== 'GET').map((r) => `${r.method()} ${r.url()}`), 'requests that send data').toEqual([]);
    expect(sent.filter((r) => ['fetch', 'xhr', 'ping', 'eventsource', 'websocket', 'document'].includes(r.resourceType())).map((r) => r.url()), 'fetches and page loads').toEqual([]);
    expect(seen.filter((r) => /Sam|Rivera|555-?0142|heel/i.test(decodeURIComponent(r.url()))).map((r) => r.url()), 'answers in a URL').toEqual([]);
    expect(seen.filter((r) => new URL(r.url()).hostname !== '127.0.0.1').map((r) => r.url()), 'other hosts').toEqual([]);
  });

  test('with an endpoint, the request is posted once and the answers are cleared', async ({ page }) => {
    const posts: string[] = [];
    await page.route('**/__test/booking', async (route) => {
      posts.push(route.request().postData() ?? '');
      await route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' });
    });
    await configure(page, 'data-endpoint="/__test/booking"');
    await open(page);
    await answerAll(page);
    await expect(review(page).locator('[data-send]')).toBeVisible();
    await expect(review(page)).toContainText('Nothing is sent until you select Send request.');
    await expect(review(page).locator('a[data-call][data-office="astoria"]')).toHaveClass(/btn--secondary/);
    expect(posts).toEqual([]);

    await review(page).locator('[data-send]').click();
    await expect(page.locator('[data-sent] .rq-step__q')).toBeFocused();
    await expect(page.locator('[data-sent]')).toContainText('Astoria office');
    await expect(page.locator('[data-sent] a[data-sent-call][data-office="astoria"]')).toBeVisible();
    expect(posts).toHaveLength(1);
    const body = new URLSearchParams(posts[0]);
    expect(body.get('office')).toBe('astoria');
    expect(body.get('zone')).toBe('heel');
    expect(body.get('visit')).toBe('new');
    expect(body.getAll('days')).toEqual(['tue']);
    expect(body.get('name')).toBe(NAME);
    expect(body.get('phone')).toBe(PHONE);
    expect(await page.evaluate(() => sessionStorage.getItem('ifa:request'))).toBeNull();
  });

  test('with an endpoint that fails, the answers stay and the office numbers are offered', async ({ page }) => {
    await page.route('**/__test/booking', (route) => route.fulfill({ status: 500, body: 'error' }));
    await configure(page, 'data-endpoint="/__test/booking"');
    await open(page);
    await answerAll(page);
    await review(page).locator('[data-send]').click();
    const error = page.locator('[data-send-error]');
    await expect(error).toBeVisible();
    await expect(error).toContainText('could not be sent');
    await expect(review(page)).toBeVisible();
    await expect(review(page).locator('a[data-call][data-office="astoria"]')).toBeVisible();
    expect(await page.evaluate(() => sessionStorage.getItem('ifa:request'))).toContain(NAME);
  });

  test('with a booking URL, the summary links out and sends nothing', async ({ page }) => {
    const target = 'https://booking.example.test/start';
    await configure(page, `data-booking-url="${target}"`);
    const seen: string[] = [];
    page.on('request', (r) => {
      if (r.method() !== 'GET' || r.url().startsWith('https://booking.example.test')) seen.push(`${r.method()} ${r.url()}`);
    });
    await open(page);
    await answerAll(page);
    const link = review(page).locator('[data-booking-link]');
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute('href', target);
    await expect(review(page).locator('[data-send]')).toBeHidden();
    await expect(review(page).locator('a[data-call][data-office="astoria"]')).toBeVisible();
    await expect(review(page)).toContainText('Nothing was sent from this page.');
    expect(seen).toEqual([]);
  });

  test('axe finds nothing serious on any step, the errors or the summary', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page);
    await axe(page, 'step 1');
    await continueButton(page).click();
    await axe(page, 'step 1 with an error');
    await page.locator('label[for="rq-office-astoria"]').click();
    await continueButton(page).click();
    await page.locator('label[for="rq-zone-skin"]').click();
    await page.locator('.rq-more__summary').click();
    await axe(page, 'step 2 with the urgent note and the extras open');
    await continueButton(page).click();
    await axe(page, 'step 3');
    await page.locator('label[for="rq-visit-new"]').click();
    await continueButton(page).click();
    await page.locator('label[for="rq-days-mon"]').click();
    await axe(page, 'step 4');
    await continueButton(page).click();
    await continueButton(page).click();
    await axe(page, 'step 5 with errors');
    await page.fill('#rq-name', NAME);
    await page.fill('#rq-phone', PHONE);
    await continueButton(page).click();
    await axe(page, 'summary');
    await page.locator('[data-action="finish"]').click();
    await axe(page, 'cleared');
  });

  test('the step headings form one outline, and each step is a fieldset named by its legend', async ({ page }) => {
    await open(page);
    for (const n of [1, 2, 3, 4, 5]) {
      const fieldset = step(page, n);
      expect(await fieldset.evaluate((el) => el.tagName)).toBe('FIELDSET');
      await expect(fieldset.locator(':scope > legend .rq-step__q')).toHaveCount(1);
      expect(await fieldset.locator('.rq-step__q').evaluate((el) => el.tagName)).toBe('H2');
    }
  });
});

test.describe('request builder without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('is one plain form: every step shows, and the summary is replaced by the instruction to call', async ({ page }) => {
    await page.goto(PAGE, { waitUntil: 'networkidle' });
    for (const n of [1, 2, 3, 4, 5]) {
      await expect(step(page, n)).toBeVisible();
      await expect(heading(page, n)).toContainText(`Step ${n} of 5`);
    }
    await expect(continueButton(page)).toBeHidden();
    await expect(page.locator('[data-progress]')).toBeHidden();
    await expect(review(page)).toBeHidden();
    const end = page.locator('.rq-end');
    await expect(end).toBeVisible();
    await expect(end).toContainText('Call the office you chose');
    await expect(end.locator('a[href^="tel:"]')).toHaveCount(3);
    await expect(page.locator('form.rq__form')).toHaveAttribute('method', 'dialog');

    // Typing and pressing Enter goes nowhere.
    const requests: string[] = [];
    page.on('request', (r) => requests.push(r.url()));
    await page.locator('label[for="rq-office-floral-park"]').click();
    await page.fill('#rq-name', NAME);
    await page.press('#rq-name', 'Enter');
    await page.waitForTimeout(300);
    await expect(page).toHaveURL(new RegExp(`${PAGE.replace(/\//g, '\\/')}$`));
    expect(requests.filter((u) => !/\.(avif|webp|jpe?g|png|woff2?)$/.test(new URL(u).pathname))).toEqual([]);
  });
});

test.describe('request builder at 320 CSS px', () => {
  test.use({ viewport: { width: 320, height: 568 } });
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== 'phone', 'runs once, in the phone project');
  });

  async function fits(page: Page, where: string): Promise<void> {
    for (const size of ['default', 'large', 'larger']) {
      await page.evaluate((value) => {
        if (value === 'default') delete document.documentElement.dataset.text;
        else document.documentElement.dataset.text = value;
      }, size);
      const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(wide, `horizontal overflow at ${where}, text size ${size}`).toBeLessThanOrEqual(1);
      const clipped = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('main .btn, main .choice, main .rq-opt')]
          .filter((el) => el.checkVisibility() && (el.scrollWidth > el.clientWidth + 1 || el.getBoundingClientRect().right > window.innerWidth + 0.5))
          .map((el) => `"${el.innerText.trim().slice(0, 40)}"`),
      );
      expect(clipped, `controls cut off at ${where}, text size ${size}`).toEqual([]);
    }
    await page.evaluate(() => delete document.documentElement.dataset.text);
  }

  test('every step reflows without sideways scrolling or cut-off controls', async ({ page }) => {
    await open(page);
    await fits(page, 'step 1');
    await page.locator('label[for="rq-office-astoria"]').click();
    await continueButton(page).click();
    await page.locator('label[for="rq-zone-skin"]').click();
    await page.locator('.rq-more__summary').click();
    await fits(page, 'step 2');
    await continueButton(page).click();
    await fits(page, 'step 3');
    await page.locator('label[for="rq-visit-new"]').click();
    await continueButton(page).click();
    await fits(page, 'step 4');
    await continueButton(page).click();
    await continueButton(page).click();
    await fits(page, 'step 5 with errors');
    await page.fill('#rq-name', NAME);
    await page.fill('#rq-phone', PHONE);
    await continueButton(page).click();
    await fits(page, 'summary');
  });
});

test.describe('request page copy', () => {
  test('follows the register: no first person, no exclamation marks, no em dashes, no promises', () => {
    const html = readFileSync(routeFile(PAGE), 'utf8');
    const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
    const text = main
      .replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&(#39|#x27|apos);/gi, "'")
      .replace(/&(quot|#34);/gi, '"')
      .replace(/&amp;/gi, '&')
      .replace(/&[a-z#0-9]+;/gi, ' ')
      .replace(/\s+/g, ' ');
    const banned: [RegExp, string][] = [
      [/\b(we|our|us)\b/i, 'first person'],
      [/!/, 'exclamation mark'],
      [/—/, 'em dash'],
      [/\b(guarantee[ds]?|cure[sd]?|pain[- ]?less|pain[- ]free|state[- ]of[- ]the[- ]art|cutting[- ]edge|world[- ]class|board[- ]certified|same[- ]day|walk[- ]ins?|FDA[- ]approved)\b/i, 'banned claim'],
      [/\b(best|top|leading|premier)\s+(podiatrist|doctor|surgeon|practice|clinic|care)/i, 'superlative'],
      [/\b\d+\s*(%|percent)/i, 'percentage'],
      [/\$\s?\d/, 'price'],
      [/\b(open|hours)\s+(monday|daily|7 days|\d)/i, 'office hours'],
      [/\b(lorem|ipsum|TODO|TBD)\b/i, 'placeholder'],
    ];
    for (const [re, label] of banned) expect(text.match(re)?.[0] ?? null, label).toBeNull();
    expect(text).toContain("Call for today's hours.");
    expect(text).toContain('plans the practice lists');
    expect(text).toMatch(/plans the practice lists\s*\. Confirm your plan with the office before your visit\./);
    expect(text).toContain('Please confirm the address and suite when you call.');
  });
});

test.describe('compact request form', () => {
  const host = routes.find((route) => route !== PAGE && /data-variant="compact"/.test(readFileSync(routeFile(route), 'utf8')));

  test('continues to the full page with the office and the area in the URL', async ({ page }) => {
    test.skip(!host, 'no built page uses <RequestBuilder variant="compact" /> yet');
    await page.goto(host!, { waitUntil: 'networkidle' });
    const form = page.locator('ifa-request-start form').first();
    await form.locator('select[name="office"]').selectOption('floral-park');
    await form.locator('select[name="zone"]').selectOption('arch');
    const next = page.waitForRequest((r) => r.isNavigationRequest() && r.url().includes(PAGE));
    await form.getByRole('button', { name: 'Continue' }).click();
    const url = new URL((await next).url());
    expect(url.searchParams.get('office')).toBe('floral-park');
    expect(url.searchParams.get('zone')).toBe('arch');
    await page.waitForFunction(() => Boolean(customElements.get('ifa-request')));
    await expect(page.locator('#rq-office-floral-park')).toBeChecked();
  });
});
