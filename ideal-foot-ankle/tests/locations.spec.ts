import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { areas, directionsHref, offices, telHref } from '../src/data/practice';
import { CONFIRM_ADDRESS, addressCaution } from '../src/components/ui/office';
import { formatMiles, rankOffices } from '../src/components/locations/distance';

// The locations package: /locations/, the three office pages and the five area pages.
// Office order, tel: and Directions links, the Astoria address caution, the nearest-office finder
// (location only after a press, area quick-picks), the remembered office, JSON-LD, 320px reflow and axe.

type AxePage = ConstructorParameters<typeof AxeBuilder>[0]['page'];

const practiceOrder = offices.map((o) => o.id);
const officeRoutes = offices.map((o) => `/locations/${o.id}/`);
const areaRoutes = areas.map((a) => `/areas/${a.id}/`);
const ownedRoutes = ['/locations/', ...officeRoutes, ...areaRoutes];
const telHrefs = new Set(offices.map((o) => telHref(o.phone)));
const astoria = offices.find((o) => o.id === 'astoria')!;
const woodside = areas.find((a) => a.id === 'woodside')!;

async function cardOrder(page: Page, scope = 'main'): Promise<string[]> {
  return page.locator(`${scope} [data-office-card]`).evaluateAll((cards) => cards.map((c) => (c as HTMLElement).dataset.officeCard ?? ''));
}

async function finderOrder(page: Page): Promise<string[]> {
  return page.locator('ifa-office-finder [data-dist] > li').evaluateAll((rows) => rows.map((r) => (r as HTMLElement).dataset.office ?? ''));
}

async function finderReady(page: Page) {
  await page.waitForFunction(() => customElements.get('ifa-office-finder') !== undefined);
}

/** Count calls to the Geolocation API, so a test can prove nothing asks for a position before the press. */
async function countGeolocation(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { __geoCalls: number };
    w.__geoCalls = 0;
    if (!('geolocation' in navigator)) return;
    const geo = navigator.geolocation;
    const get = geo.getCurrentPosition.bind(geo);
    const watch = geo.watchPosition.bind(geo);
    geo.getCurrentPosition = (...args: Parameters<Geolocation['getCurrentPosition']>) => {
      w.__geoCalls += 1;
      return get(...args);
    };
    geo.watchPosition = (...args: Parameters<Geolocation['watchPosition']>) => {
      w.__geoCalls += 1;
      return watch(...args);
    };
  });
}

async function axe(page: Page) {
  const results = await new AxeBuilder({ page: page as unknown as AxePage }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  return results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
}

test.describe('office order', () => {
  test('/locations/ shows the three cards in practice order, with anchors #astoria, #floral-park and #manhattan', async ({ page }) => {
    await page.goto('/locations/');
    expect(await cardOrder(page)).toEqual(practiceOrder);
    for (const id of practiceOrder) {
      const card = page.locator(`#${id}`);
      await expect(card).toHaveCount(1);
      await expect(card).toHaveAttribute('data-office-card', id);
    }
    // The finder starts in practice order too, and says so.
    expect(await finderOrder(page)).toEqual(practiceOrder);
    await expect(page.locator('ifa-office-finder [data-status]')).toHaveText("Listed in the practice's own order until you choose.");
  });

  for (const route of ['/contact/', '/locations/', `/areas/${woodside.id}/`]) {
    test(`${route}: the footer, and the contact page, give the offices in practice order`, async ({ page }) => {
      await page.goto(route);
      const scope = route === '/contact/' ? 'main' : 'footer';
      const ids = await page.locator(`${scope} a[href^="tel:"][data-office]`).evaluateAll((links) => links.map((a) => (a as HTMLElement).dataset.office ?? ''));
      expect([...new Set(ids)]).toEqual(practiceOrder);
    });
  }

  for (const office of offices) {
    test(`/locations/${office.id}/ lists the other two offices in practice order`, async ({ page }) => {
      await page.goto(`/locations/${office.id}/`);
      await expect(page.locator('h1')).toHaveText(`${office.name} office`);
      expect(await cardOrder(page)).toEqual(practiceOrder.filter((id) => id !== office.id));
    });
  }

  for (const area of areas) {
    test(`/areas/${area.id}/ ranks the offices by distance and labels the distances approximate`, async ({ page }) => {
      const ranked = rankOffices(area);
      await page.goto(`/areas/${area.id}/`);
      await expect(page.locator('h1')).toHaveText(`Podiatry near ${area.name}`);
      await expect(page.locator('.page-head .lead')).toContainText(`${ranked[0].office.name}, ${formatMiles(ranked[0].miles)} away in a straight line`);
      const rows = page.locator('[data-dist] > li');
      expect(await rows.evaluateAll((r) => r.map((x) => (x as HTMLElement).dataset.office))).toEqual(ranked.map((r) => r.office.id));
      for (const [index, { miles }] of ranked.entries()) await expect(rows.nth(index).locator('[data-miles-text]')).toHaveText(formatMiles(miles));
      await expect(page.getByText('Straight-line distance, rounded.').first()).toBeVisible();
      expect(await cardOrder(page)).toEqual(ranked.map((r) => r.office.id));
      // The head's pill shows the number alone; its name still says which office it calls.
      const near = ranked[0].office;
      await expect(page.locator('.atop').getByRole('link', { name: `Call ${near.name} ${near.phone}`, exact: true })).toHaveAttribute('href', telHref(near.phone));
    });
  }
});

test.describe('each page its own picture and arrangement', () => {
  /**
   * Where the top picture sits, read from the page at 1440px: on a dark stage or not; behind the h1, above
   * it, below it, at its start or its end; and whether it runs to the window's edge.
   */
  async function topPicture(page: Page) {
    return page.evaluate(() => {
      const h1 = document.querySelector('main h1')!.getBoundingClientRect();
      const img = [...document.querySelectorAll<HTMLImageElement>('main img')].find((i) => i.getBoundingClientRect().width > 0)!;
      const r = img.getBoundingClientRect();
      const file = (img.currentSrc || img.src).split('/').pop()!.split('.')[0];
      const behind = r.left <= h1.left && r.right >= h1.right && r.top <= h1.top && r.bottom >= h1.bottom;
      const place = behind ? 'behind' : r.bottom <= h1.top ? 'above' : r.top >= h1.bottom ? 'below' : r.right <= h1.left ? 'start' : 'end';
      const stage = img.closest('.stage') !== null;
      const edge = r.left <= 0 || r.right >= document.documentElement.clientWidth;
      return { file, arrangement: `${stage ? 'stage' : 'page'} ${place}${edge ? ' to-edge' : ''}` };
    });
  }

  test('no two of the nine pages open with the same picture or the same arrangement', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'arrangements are compared at 1440px');
    const seen: Record<string, { file: string; arrangement: string }> = {};
    for (const route of ownedRoutes) {
      await page.goto(route);
      seen[route] = await topPicture(page);
    }
    const files = Object.values(seen).map((s) => s.file);
    const arrangements = Object.values(seen).map((s) => s.arrangement);
    expect(new Set(files).size, JSON.stringify(seen, null, 1)).toBe(ownedRoutes.length);
    expect(new Set(arrangements).size, JSON.stringify(seen, null, 1)).toBe(ownedRoutes.length);
  });

  for (const route of [...officeRoutes, ...areaRoutes]) {
    test(`${route}: no capitals sit above the h1, and the office cards carry no office still`, async ({ page }) => {
      await page.goto(route);
      await expect(page.locator('main .page-head .label')).toHaveCount(0);
      await expect(page.locator('main .page-head .page-head__kicker')).toHaveCount(0);
      await expect(page.locator('main [data-office-card] .ocard__pic')).toHaveCount(0);
    });
  }

  for (const office of offices) {
    test(`/locations/${office.id}/ gives its own number once, in the head, and names its area`, async ({ page }) => {
      await page.goto(`/locations/${office.id}/`);
      await expect(page.locator(`main a[href="${telHref(office.phone)}"]`)).toHaveCount(1);
      await expect(page.locator(`.ohead a[href="${telHref(office.phone)}"]`)).toHaveCount(1);
      await expect(page.locator('.ohead')).toContainText(office.region);
      if (office.note) await expect(page.locator('.ohead')).toContainText(office.note);
    });
  }
});

test.describe('numbers, directions and the address caution', () => {
  for (const route of ownedRoutes) {
    test(`${route}: every tel: link is one of the three office numbers, and no map is embedded`, async ({ page }) => {
      await page.goto(route);
      const hrefs = await page.locator('a[href^="tel:"]').evaluateAll((links) => links.map((a) => a.getAttribute('href')));
      expect(hrefs.length).toBeGreaterThan(0);
      for (const href of hrefs) expect(telHrefs.has(href!), `${href} is an office number`).toBe(true);
      await expect(page.locator('iframe')).toHaveCount(0);
      const external = await page.locator('main a[href^="http"]').evaluateAll((links) => links.map((a) => a.getAttribute('href')!));
      for (const href of external) expect(href.startsWith('https://www.google.com/maps/dir/?api=1&destination='), href).toBe(true);
    });
  }

  test('each card on /locations/ calls its own office and opens directions to its own address', async ({ page }) => {
    await page.goto('/locations/');
    for (const office of offices) {
      const card = page.locator(`#${office.id}`);
      await expect(card.getByRole('link', { name: `Call ${office.name}`, exact: true })).toHaveAttribute('href', telHref(office.phone));
      await expect(card.getByRole('link', { name: `Call ${office.name} ${office.phone}` })).toHaveAttribute('href', telHref(office.phone));
      await expect(card.getByRole('link', { name: /^Directions/ })).toHaveAttribute('href', directionsHref(office));
      await expect(card).toContainText("Call for today's hours.");
    }
  });

  test('the Astoria address caution sits wherever the Astoria address is a destination, and nowhere else', async ({ page }) => {
    expect(addressCaution(astoria)).toBe(CONFIRM_ADDRESS);
    await page.goto('/locations/');
    await expect(page.locator('#astoria')).toContainText(CONFIRM_ADDRESS);
    for (const office of offices.filter((o) => addressCaution(o) === null)) await expect(page.locator(`#${office.id}`)).not.toContainText(CONFIRM_ADDRESS);

    await page.goto('/locations/astoria/');
    await expect(page.locator('.ohead')).toContainText(CONFIRM_ADDRESS);
    await expect(page.locator('#visit-there').locator('..')).toContainText(CONFIRM_ADDRESS);

    // On an area page the Astoria card carries it too.
    await page.goto(`/areas/${woodside.id}/`);
    await expect(page.locator('[data-office-card="astoria"]')).toContainText(CONFIRM_ADDRESS);
  });

  test('office pages: the number is a white pill on the dark head, and JSON-LD describes the office without hours', async ({ page }) => {
    for (const office of offices) {
      await page.goto(`/locations/${office.id}/`);
      const pill = page.locator('.ohead .btn--primary[href^="tel:"]');
      await expect(pill).toHaveAttribute('href', telHref(office.phone));
      await expect(pill).toHaveAccessibleName(`Call ${office.name} ${office.phone}`);
      const background = await pill.evaluate((el) => getComputedStyle(el).backgroundColor);
      expect(background).toBe('rgb(255, 255, 255)');

      const blocks = await page.locator('script[type="application/ld+json"]').evaluateAll((s) => s.map((x) => x.textContent ?? ''));
      expect(blocks.join('\n')).not.toMatch(/openingHours/i);
      const ld = blocks.map((b) => JSON.parse(b)).find((d) => typeof d['@id'] === 'string' && d['@id'].endsWith(`/locations/${office.id}/#office`));
      expect(ld, 'office JSON-LD').toBeTruthy();
      expect(ld['@type']).toBe('MedicalClinic');
      expect(ld.telephone).toBe(office.phone);
      expect(ld.address.postalCode).toBe(office.zip);
      expect(ld.parentOrganization['@id']).toMatch(/#practice$/);
    }
  });
});

test.describe('nearest-office finder', () => {
  test('asks for a position only after "Use my location" is pressed, then ranks the offices and keeps nothing', async ({ page, context }) => {
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ latitude: woodside.lat, longitude: woodside.lng });
    await countGeolocation(page);
    const requests: string[] = [];
    page.on('request', (r) => requests.push(r.url()));

    await page.goto('/locations/', { waitUntil: 'networkidle' });
    await finderReady(page);
    expect(await page.evaluate(() => (window as unknown as { __geoCalls: number }).__geoCalls)).toBe(0);

    const ranked = rankOffices(woodside);
    await page.getByRole('button', { name: 'Use my location' }).click();
    const status = page.locator('ifa-office-finder [data-status]');
    await expect(status).toHaveText(`Nearest to you: ${ranked[0].office.name}, ${formatMiles(ranked[0].miles)} in a straight line.`);
    expect(await page.evaluate(() => (window as unknown as { __geoCalls: number }).__geoCalls)).toBe(1);

    expect(await finderOrder(page)).toEqual(ranked.map((r) => r.office.id));
    const first = page.locator('ifa-office-finder [data-dist] > li').first();
    await expect(first.locator('[data-nearest-tag]')).toBeVisible();
    await expect(first.locator('[data-miles-text]')).toHaveText(formatMiles(ranked[0].miles));

    // Nothing about the position leaves the page or stays on the device.
    const lat = String(woodside.lat).slice(0, 5);
    expect(requests.filter((u) => u.includes(lat) || !u.startsWith('http://127.0.0.1'))).toEqual([]);
    const stored = await page.evaluate(() => JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage }));
    expect(stored).not.toContain(lat);
  });

  test('says so plainly when the position is not shared', async ({ page, context }) => {
    await context.clearPermissions();
    await page.addInitScript(() => {
      // A refusal, as the browser reports it when the visitor says no.
      navigator.geolocation.getCurrentPosition = (_ok, fail) => {
        fail?.({ code: 1, PERMISSION_DENIED: 1, POSITION_UNAVAILABLE: 2, TIMEOUT: 3, message: 'denied' } as GeolocationPositionError);
      };
    });
    await page.goto('/locations/');
    await finderReady(page);
    await page.getByRole('button', { name: 'Use my location' }).click();
    await expect(page.locator('ifa-office-finder [data-status]')).toHaveText(
      'Your location was not shared, so nothing was measured. Pick your area instead, or call any office.',
    );
    expect(await finderOrder(page)).toEqual(practiceOrder);
  });

  test('area quick-picks are toggle buttons that sort the list in place', async ({ page }) => {
    await page.goto('/locations/');
    await finderReady(page);
    const picks = page.locator('ifa-office-finder button[data-area]');
    await expect(picks).toHaveCount(areas.length);

    for (const area of [areas.find((a) => a.id === 'valley-stream')!, areas.find((a) => a.id === 'jackson-heights')!]) {
      const ranked = rankOffices(area);
      const button = page.getByRole('button', { name: area.name, exact: true });
      await button.click();
      await expect(button).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('ifa-office-finder button[data-area][aria-pressed="true"]')).toHaveCount(1);
      await expect(page.locator('ifa-office-finder [data-status]')).toHaveText(
        `Nearest to ${area.name}: ${ranked[0].office.name}, ${formatMiles(ranked[0].miles)} in a straight line.`,
      );
      expect(await finderOrder(page)).toEqual(ranked.map((r) => r.office.id));
      await expect(page.getByRole('link', { name: `More about the offices near ${area.name}` })).toHaveAttribute('href', `/areas/${area.id}/`);
      // One white pill with the nearest office's number; the rows do not repeat the numbers.
      const calls = page.locator('ifa-office-finder [data-call-for]:visible a[href^="tel:"]');
      await expect(calls).toHaveCount(1);
      await expect(calls).toHaveAttribute('href', telHref(ranked[0].office.phone));
      await expect(calls).toHaveAccessibleName(`Call ${ranked[0].office.name} ${ranked[0].office.phone}`);
      await expect(page.locator('ifa-office-finder [data-dist] a[href^="tel:"]')).toHaveCount(0);
    }
  });

  test('a quick-pick works from the keyboard', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'keyboard check on the desktop project');
    await page.goto('/locations/');
    await finderReady(page);
    const glen = page.getByRole('button', { name: 'Glen Oaks', exact: true });
    await glen.focus();
    await page.keyboard.press('Space');
    await expect(glen).toHaveAttribute('aria-pressed', 'true');
    expect((await finderOrder(page))[0]).toBe(rankOffices(areas[0]).at(0)!.office.id);
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Jackson Heights', exact: true })).toBeFocused();
  });

});

test.describe('nearest-office finder, reduced motion', () => {
  test('the distance lines do not animate', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/locations/');
    await finderReady(page);
    await page.getByRole('button', { name: 'Woodside', exact: true }).click();
    const duration = await page.locator('ifa-office-finder .dist__bar').first().evaluate((el) => getComputedStyle(el).transitionDuration);
    // The base stylesheet cuts every transition to 0.01ms (1e-05s) under reduced motion.
    expect(duration.split(',').every((d) => parseFloat(d) <= 0.0001), duration).toBe(true);
  });
});

test.describe('nearest-office finder, without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the quick-picks are links to the area pages and the location button is gone', async ({ page }) => {
    await page.goto('/locations/');
    await expect(page.getByRole('button', { name: 'Use my location' })).toBeHidden();
    for (const area of areas) await expect(page.getByRole('link', { name: area.name, exact: true }).first()).toHaveAttribute('href', `/areas/${area.id}/`);
    await expect(page.locator('ifa-office-finder button[data-area]').first()).toBeHidden();
    await expect(page.getByRole('button', { name: /Make this my office/ }).first()).toBeHidden();
    // The offices are still all there, with their numbers.
    expect(await finderOrder(page)).toEqual(practiceOrder);
  });
});

test.describe('remembered office', () => {
  test('"Make this my office" stores the choice, marks the card, survives a reload and can be undone', async ({ page }) => {
    await page.goto('/locations/');
    await finderReady(page);
    const card = page.locator('#floral-park');
    const pick = card.getByRole('button', { name: 'Make this my office (Floral Park)' });
    await pick.click();

    expect(await page.evaluate(() => localStorage.getItem('ifa:office'))).toBe('floral-park');
    await expect(card.locator('[data-mine-for="floral-park"]')).toBeVisible();
    await expect(card.getByRole('button', { name: 'Forget this office (Floral Park)' })).toBeVisible();
    await expect(page.locator('[data-mine-status]')).toHaveText('Floral Park is saved as your office on this device.');
    // The finder row for the same office says the same.
    await expect(page.locator('ifa-office-finder').getByRole('button', { name: 'Forget this office (Floral Park)' })).toBeVisible();
    await expect(page.locator('ifa-office-finder [data-mine-name]')).toHaveText('Floral Park');
    // Only one office is ever marked.
    await expect(page.locator('main [data-mine-for]:visible')).toHaveCount(1);

    await page.reload();
    await finderReady(page);
    await expect(page.locator('#floral-park [data-mine-for="floral-park"]')).toBeVisible();

    await page.goto('/locations/floral-park/');
    await expect(page.locator('.ohead [data-mine-for="floral-park"]')).toBeVisible();
    await page.locator('.ohead').getByRole('button', { name: 'Forget this office (Floral Park)' }).click();
    expect(await page.evaluate(() => localStorage.getItem('ifa:office'))).toBeNull();
    await expect(page.locator('.ohead [data-mine-for="floral-park"]')).toBeHidden();
    await expect(page.locator('[data-mine-status]')).toHaveText('Floral Park is no longer saved as your office.');
  });

  test('choosing another office moves the mark', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('ifa:office', 'astoria'));
    await page.goto('/areas/glen-oaks/');
    await expect(page.locator('[data-office-card="astoria"] [data-mine-for="astoria"]')).toBeVisible();
    await page.getByRole('button', { name: 'Make this my office (Manhattan)' }).click();
    expect(await page.evaluate(() => localStorage.getItem('ifa:office'))).toBe('manhattan');
    await expect(page.locator('[data-office-card="astoria"] [data-mine-for="astoria"]')).toBeHidden();
    await expect(page.locator('[data-office-card="manhattan"] [data-mine-for="manhattan"]')).toBeVisible();
  });
});

test.describe('reflow and accessibility', () => {
  test.describe('at 320 CSS px', () => {
    test.use({ viewport: { width: 320, height: 568 } });
    for (const route of ownedRoutes) {
      test(`${route} does not scroll sideways, with a remembered office and after a pick`, async ({ page }) => {
        await page.addInitScript(() => localStorage.setItem('ifa:office', 'manhattan'));
        await page.goto(route);
        if (route === '/locations/') {
          await finderReady(page);
          await page.getByRole('button', { name: 'Jackson Heights', exact: true }).click();
        }
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(overflow).toBeLessThanOrEqual(0);
        const clipped = await page.locator('main .btn:visible, main .pick:visible').evaluateAll((els) =>
          els.filter((el) => el.scrollWidth > el.clientWidth + 1 || el.getBoundingClientRect().right > 320).map((el) => el.textContent?.trim()),
        );
        expect(clipped).toEqual([]);
      });
    }
  });

  test('axe finds nothing serious on /locations/ after a pick and with a remembered office', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('ifa:office', 'astoria'));
    await page.goto('/locations/');
    await finderReady(page);
    const pick = page.getByRole('button', { name: 'Bellerose', exact: true });
    await pick.click();
    await expect(pick).toHaveAttribute('aria-pressed', 'true');
    // The colours settle before axe measures them: a transition caught part way is not what anyone reads.
    await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getComputedTiming().iterations !== Infinity).map((a) => a.finished.catch(() => undefined))));
    expect(await axe(page)).toEqual([]);
  });

  for (const route of [...officeRoutes, areaRoutes[0]]) {
    test(`axe finds nothing serious on ${route} with a remembered office`, async ({ page }) => {
      await page.addInitScript(() => localStorage.setItem('ifa:office', 'floral-park'));
      await page.goto(route);
      expect(await axe(page)).toEqual([]);
    });
  }

  test('targets in the cards and the finder are at least 44px tall', async ({ page }) => {
    await page.goto('/locations/');
    await finderReady(page);
    const small = await page
      .locator('main [data-office-card] a, main [data-office-card] button, ifa-office-finder a, ifa-office-finder button')
      .evaluateAll((els) =>
        els
          .filter((el) => (el as HTMLElement).offsetParent !== null)
          .map((el) => ({ text: el.textContent?.trim(), h: el.getBoundingClientRect().height }))
          .filter((x) => x.h < 43.5),
      );
    expect(small).toEqual([]);
  });
});
