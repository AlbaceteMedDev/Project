import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { parse } from 'yaml';
import { lifestyle } from '../src/data/lifestyle';
import { offices, practice } from '../src/data/practice';
import { routes } from './routes';

// The service pages: /conditions/<slug>/, /treatments/<slug>/, /wound-care/ and /wound-care/<slug>/,
// and the two indexes. Service facts are read from src/content/services/*.md, the same files the build uses.

type AxePage = ConstructorParameters<typeof AxeBuilder>[0]['page'];

interface Section {
  heading: string;
  kind: 'list' | 'steps' | 'prose';
  items?: string[];
  steps?: { title: string; text: string }[];
}

interface ServiceFile {
  slug: string;
  title: string;
  group: 'condition' | 'surgical' | 'nonsurgical' | 'diagnostic' | 'wound';
  zones: string[];
  summary: string;
  sections: Section[];
  faqs: { q: string; a: string }[];
}

const contentDir = new URL('../src/content/services/', import.meta.url).pathname;
const services: ServiceFile[] = readdirSync(contentDir)
  .filter((name) => name.endsWith('.md'))
  .map((name) => {
    const text = readFileSync(join(contentDir, name), 'utf8');
    const front = /^---\n([\s\S]*?)\n---/.exec(text)?.[1] ?? '';
    const data = parse(front) as Omit<ServiceFile, 'slug'>;
    return { ...data, slug: name.replace(/\.md$/, '') };
  });

const woundShown = practice.preview === true || practice.offers.woundCare === 'yes';
const woundConfirmed = practice.offers.woundCare === 'yes';
const WOUND_NOTE = 'Wound care at Ideal Foot & Ankle is being planned. Call the office to ask what is available today.';

function pathOf(s: ServiceFile): string {
  if (s.group === 'condition') return `/conditions/${s.slug}/`;
  if (s.group === 'wound') return s.slug === 'wound-care' ? '/wound-care/' : `/wound-care/${s.slug}/`;
  return `/treatments/${s.slug}/`;
}

const core = services.filter((s) => s.group !== 'wound');
const wound = services.filter((s) => s.group === 'wound');
const conditions = core.filter((s) => s.group === 'condition');
const treatments = core.filter((s) => s.group !== 'condition');
const pages = woundShown ? [...core, ...wound] : core;

const barefoot = new Set(lifestyle.filter((p) => p.barefoot).map((p) => p.id));
const noBarefootSlugs = new Set([
  'ingrown-toenails',
  'fungal-nails',
  'diabetic-foot-care',
  'skin-infections',
  'plantar-warts',
  'athletes-foot',
  'ingrown-toenail-removal',
  'laser-fungal-nail-treatment',
  'vitamin-b12-injections',
]);

const schemaType: Record<ServiceFile['group'], string> = {
  condition: 'MedicalCondition',
  surgical: 'MedicalProcedure',
  nonsurgical: 'MedicalProcedure',
  diagnostic: 'MedicalTest',
  wound: 'MedicalCondition',
};

/** Every JSON-LD block on the page, parsed. Throws when one does not parse. */
async function jsonLd(page: Page): Promise<Record<string, unknown>[]> {
  const raw = await page.locator('script[type="application/ld+json"]').allTextContents();
  return raw.flatMap((text) => {
    const value = JSON.parse(text) as unknown;
    return (Array.isArray(value) ? value : [value]) as Record<string, unknown>[];
  });
}

/**
 * Neighbouring cards in every card grid, as laid out on screen: the next card in the same row, and the
 * card directly below. Returns the pairs whose pictures share an id, subject, scale or tone.
 */
async function neighbourClashes(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const problems: string[] = [];
    for (const grid of document.querySelectorAll<HTMLElement>('.svc-cards')) {
      const items = [...grid.querySelectorAll<HTMLElement>(':scope > .svc-cards__item')].filter((el) => !el.hidden && el.getBoundingClientRect().width > 0);
      const boxes = items.map((el) => ({ el, r: el.getBoundingClientRect() }));
      for (const a of boxes) {
        const right = boxes.filter((b) => Math.abs(b.r.top - a.r.top) < 2 && b.r.left > a.r.left).sort((x, y) => x.r.left - y.r.left)[0];
        const below = boxes.filter((b) => Math.abs(b.r.left - a.r.left) < 2 && b.r.top > a.r.top).sort((x, y) => x.r.top - y.r.top)[0];
        for (const b of [right, below]) {
          if (!b) continue;
          // Two explainer diagrams: each is drawn for its own service, so they differ by drawing. Their
          // subject, scale and tone fields describe the render they replaced, which neither card shows.
          const keys =
            a.el.dataset.picKind === 'diagram' && b.el.dataset.picKind === 'diagram'
              ? (['pic'] as const)
              : (['pic', 'picSubject', 'picScale', 'picTone'] as const);
          for (const key of keys) {
            if (a.el.dataset[key] === b.el.dataset[key]) problems.push(`${a.el.dataset.service} / ${b.el.dataset.service}: same ${key} "${a.el.dataset[key]}"`);
          }
        }
      }
    }
    return problems;
  });
}

/** Picture ids that appear more than once on the page (top picture and every card). */
async function repeatedPictures(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const seen = new Map<string, number>();
    for (const el of document.querySelectorAll<HTMLElement>('main [data-pic]')) seen.set(el.dataset.pic!, (seen.get(el.dataset.pic!) ?? 0) + 1);
    return [...seen].filter(([, n]) => n > 1).map(([id, n]) => `${id} x${n}`);
  });
}

test.describe('service pages', () => {
  test('the build has every service page and no wound page outside the gate', () => {
    for (const s of core) expect(routes, pathOf(s)).toContain(pathOf(s));
    for (const s of wound) {
      if (woundShown) expect(routes, pathOf(s)).toContain(pathOf(s));
      else expect(routes, pathOf(s)).not.toContain(pathOf(s));
    }
    expect(core).toHaveLength(37);
  });

  for (const s of pages) {
    const path = pathOf(s);

    test(`${path} renders its content, request link and structured data`, async ({ page }) => {
      await page.goto(path);

      // Title, summary and category.
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('h1')).toHaveText(s.title);
      await expect(page.locator('.page-head .lead')).toHaveText(s.summary);
      const category = s.group === 'condition' ? 'Condition' : s.group === 'diagnostic' ? 'Imaging' : s.group === 'wound' ? 'Wound care' : 'Treatment';
      await expect(page.locator('.page-head .label')).toHaveText(category);

      // Every section by its heading, with its items or steps.
      for (const section of s.sections) {
        const heading = page.getByRole('heading', { level: 2, name: section.heading, exact: true });
        await expect(heading, section.heading).toHaveCount(1);
        const box = page.locator('section', { has: heading });
        if (section.items) await expect(box.locator(':scope > ul > li')).toHaveCount(section.items.length);
        if (section.steps) {
          await expect(box.locator('ol.svc-steps > li')).toHaveCount(section.steps.length);
          for (const step of section.steps) await expect(box.getByRole('heading', { level: 3, name: step.title, exact: true })).toHaveCount(1);
        }
      }

      // Every question, as a disclosure.
      for (const faq of s.faqs) await expect(page.locator('details > summary', { hasText: faq.q })).toHaveCount(1);

      // The request link carries the topic. The aside offers one Call control (it opens the call sheet)
      // and lists no numbers; the three offices are listed once, as tap targets in office order, in the
      // closing band above the footer.
      const request = page.locator('aside a[data-topic-link]');
      await expect(request).toHaveAttribute('href', `/request-appointment/?topic=${s.slug}`);
      await expect(page.locator('aside.svc__aside .call-control:visible')).toHaveCount(1);
      await expect(page.locator('aside.svc__aside .call-control:visible')).toContainText('Call an office');
      await expect(page.locator('aside a[href^="tel:"]')).toHaveCount(0);
      await expect(page.locator('main a[href^="tel:"]')).toHaveCount(0);
      const band = page.locator('[data-closing-band]');
      await expect(band).toHaveAttribute('data-mode', 'full');
      expect(await band.locator('a[href^="tel:"]').evaluateAll((els) => els.map((el) => (el as HTMLElement).dataset.office))).toEqual(offices.map((o) => o.id));
      for (const box of await band.locator('a[href^="tel:"]').evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height))) {
        expect(box).toBeGreaterThanOrEqual(44);
      }
      await expect(page.locator('aside.svc__aside')).toContainText("Call for today's hours.");

      // JSON-LD parses and names the page.
      const ld = await jsonLd(page);
      const types = ld.map((block) => block['@type']);
      const expected = s.slug === 'wound-care' ? 'MedicalTherapy' : schemaType[s.group];
      expect(types).toContain(expected);
      expect(types).toContain('BreadcrumbList');
      if (s.faqs.length > 0) {
        expect(types).toContain('FAQPage');
        const faqPage = ld.find((block) => block['@type'] === 'FAQPage') as { mainEntity: unknown[] };
        expect(faqPage.mainEntity).toHaveLength(s.faqs.length);
      }
      const main = ld.find((block) => block['@type'] === expected) as { name: string; description: string };
      expect(main.name).toBe(s.title);
      expect(main.description).toBe(s.summary);

      // Pictures: each render carries the illustration line, none repeats, wound pages show renders only,
      // skin, nail and wound pages show no barefoot lifestyle picture.
      const top = page.locator('main .svc__figure');
      if ((await top.getAttribute('data-pic-kind')) === 'media') await expect(top.locator('figcaption')).toHaveText('Illustration, not patient data.');
      for (const card of await page.locator('.svc-cards__item[data-pic-kind="media"]').all()) {
        await expect(card.locator('.svc-cards__note')).toHaveText('Illustration, not patient data.');
      }
      // Diagrams: the top diagram has its note, a two-way switch and sources; diagram cards carry their note.
      if ((await top.getAttribute('data-pic-kind')) === 'diagram') {
        await expect(top.locator('.xp__foot')).toContainText('Diagram: simplified and not to scale. Not a picture of your foot.');
        const options = top.locator('.xp__opt');
        await expect(options).toHaveCount(2);
        await options.first().click();
        await expect(options.first()).toHaveAttribute('aria-pressed', 'true');
        await expect(top.locator('.xp')).toHaveAttribute('data-state', 'a');
        await expect(top.locator('.xp__sources li').first()).toBeAttached();
      }
      for (const card of await page.locator('.svc-cards__item[data-pic-kind="diagram"]').all()) {
        await expect(card.locator('.svc-cards__note')).toHaveText('Diagram, not to scale.');
        await expect(card.locator('.story__art svg')).toHaveCount(1);
      }
      expect(await repeatedPictures(page), 'pictures shown twice').toEqual([]);
      const lifestyleOnPage = await page.locator('main [data-pic-kind="lifestyle"]').evaluateAll((els) => els.map((el) => (el as HTMLElement).dataset.pic!));
      if (s.group === 'wound') expect(lifestyleOnPage, 'lifestyle pictures on a wound page').toEqual([]);
      if (noBarefootSlugs.has(s.slug) || s.group === 'wound') expect(lifestyleOnPage.filter((id) => barefoot.has(id)), 'barefoot pictures').toEqual([]);

      // Four related cards; no wound page among them unless this is a wound page.
      const related = page.locator('.svc-related .svc-cards__item');
      await expect(related).toHaveCount(4);
      if (s.group !== 'wound') {
        for (const href of await related.locator('a').evaluateAll((els) => els.map((el) => el.getAttribute('href')))) expect(href).not.toMatch(/^\/wound-care\//);
      }

      // The finder card opens the finder at a zone; zone tags open it at theirs.
      const finder = page.locator('aside a[href^="/where-does-it-hurt/#zone-"]');
      await expect(finder).toHaveCount(1);
      if (s.zones.length > 0) await expect(finder).toHaveAttribute('href', `/where-does-it-hurt/#zone-${s.zones[0]}`);
      for (const zone of s.zones) await expect(page.locator(`.page-head a[href="/where-does-it-hurt/#zone-${zone}"]`)).toHaveCount(1);

      // Wound pages: the calm note while the service is not confirmed.
      if (s.group === 'wound' && !woundConfirmed) await expect(page.locator('[data-wound-note]')).toHaveText(WOUND_NOTE);
      if (s.group !== 'wound') await expect(page.locator('[data-wound-note]')).toHaveCount(0);

      // The wound hub link only on two pages, and only behind the gate.
      const hubLinks = page.locator('main a[href="/wound-care/"]');
      if (woundShown && (s.slug === 'diabetic-foot-care' || s.slug === 'skin-infections')) await expect(hubLinks).toHaveCount(1);
      else if (s.group !== 'wound') await expect(hubLinks).toHaveCount(0);
    });
  }

  test('the arch explorer sits on the arch pages only', async ({ page }) => {
    for (const s of pages) {
      if (!['flat-feet-high-arches', 'custom-orthotics', 'bunions'].includes(s.slug)) continue;
      await page.goto(pathOf(s));
      await expect(page.locator('.svc-explore'), s.slug).toHaveCount(s.slug === 'bunions' ? 0 : 1);
    }
  });

  test('on phones the request button and the numbers come right after the summary', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/conditions/bunions/');
    const lead = await page.locator('.page-head .lead').boundingBox();
    const request = await page.locator('aside a[data-topic-link]').boundingBox();
    const figure = await page.locator('main .svc__figure').boundingBox();
    const article = await page.locator('main article').boundingBox();
    expect(request!.y).toBeGreaterThan(lead!.y);
    expect(request!.y).toBeLessThan(figure!.y);
    expect(figure!.y).toBeLessThan(article!.y);
    expect(request!.y - (lead!.y + lead!.height)).toBeLessThan(200);
  });

  test('at desktop the aside stays in view beside the article', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/conditions/plantar-fasciitis/');
    const aside = page.locator('main aside');
    const article = page.locator('main article');
    const a = (await aside.boundingBox())!;
    const b = (await article.boundingBox())!;
    expect(a.x).toBeGreaterThan(b.x + b.width - 1);
    await page.locator('#svc-faqs-title').scrollIntoViewIfNeeded();
    const after = (await aside.boundingBox())!;
    expect(after.y).toBeGreaterThanOrEqual(0);
    expect(after.y).toBeLessThan(900);
  });
});

test.describe('indexes', () => {
  test('/conditions/ lists the twenty conditions by area and no wound page', async ({ page }) => {
    await page.goto('/conditions/');
    await expect(page.locator('h1')).toHaveText('Conditions');
    const listed = await page.locator('#condition-list .svc-cards__item').evaluateAll((els) => els.map((el) => (el as HTMLElement).dataset.service));
    expect(listed.sort()).toEqual(conditions.map((s) => s.slug).sort());
    await expect(page.locator('#condition-list a[href^="/wound-care/"]')).toHaveCount(0);
    await expect(page.locator('.cond-area h2')).toHaveText(['Heel and arch', 'Forefoot and toes', 'Ankle, Achilles and top of the foot', 'Skin and nails']);
    await expect(page.locator('main a[href="/where-does-it-hurt/"]').last()).toBeVisible();
  });

  test('/treatments/ lists the seventeen treatments in three groups and the care track', async ({ page }) => {
    await page.goto('/treatments/');
    await expect(page.locator('h1')).toHaveText('Treatments');
    const listed = await page.locator('.svc-index .svc-cards__item').evaluateAll((els) => els.map((el) => (el as HTMLElement).dataset.service));
    expect(listed.sort()).toEqual(treatments.map((s) => s.slug).sort());
    await expect(page.locator('.svc-index h2')).toHaveText(['In-office diagnostics', 'Non-surgical and regenerative care', 'Surgical care']);
    await expect(page.locator('.svc-index a[href^="/wound-care/"]')).toHaveCount(0);
    await expect(page.getByRole('heading', { level: 2, name: 'Care, from a first look to surgery' })).toBeVisible();
    const stops = page.locator('.care-track__stop');
    await expect(stops).toHaveCount(3);
    const boxes = await stops.evaluateAll((els) => els.map((el) => el.getBoundingClientRect()).map((r) => ({ x: r.x, y: r.y })));
    const width = page.viewportSize()!.width;
    if (width >= 768) expect(new Set(boxes.map((b) => Math.round(b.y))).size, 'stops in one row').toBe(1);
    else expect(new Set(boxes.map((b) => Math.round(b.x))).size, 'stops in one column').toBe(1);
    for (const h of await stops.locator('h3 a').evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height))) expect(h).toBeGreaterThanOrEqual(44);
  });

  if (woundShown) {
    test('/wound-care/ shows the hub, the note and the four wound types', async ({ page }) => {
      await page.goto('/wound-care/');
      await expect(page.locator('h1')).toHaveText(wound.find((s) => s.slug === 'wound-care')!.title);
      if (!woundConfirmed) await expect(page.locator('[data-wound-note]')).toHaveText(WOUND_NOTE);
      const types = await page.locator('.svc-types .svc-cards__item').evaluateAll((els) => els.map((el) => (el as HTMLElement).dataset.service));
      expect(types.sort()).toEqual(wound.filter((s) => s.slug !== 'wound-care').map((s) => s.slug).sort());
      await expect(page.locator('main [data-pic-kind="lifestyle"]')).toHaveCount(0);
    });
  }

  for (const path of ['/conditions/', '/treatments/', ...(woundShown ? ['/wound-care/'] : []), '/conditions/heel-pain/', '/treatments/custom-orthotics/']) {
    test(`${path}: neighbouring cards differ in subject, scale and tone, and no picture repeats`, async ({ page }) => {
      await page.goto(path);
      expect(await repeatedPictures(page)).toEqual([]);
      expect(await neighbourClashes(page)).toEqual([]);
    });
  }
});

test.describe('zone filter with JavaScript', () => {
  test('filters in place, marks the chip, announces the count and keeps the address', async ({ page }) => {
    await page.goto('/conditions/');
    const heel = conditions.filter((s) => s.zones.includes('heel'));
    await page.locator('.zone-filter__chip[data-zone="heel"]').click();
    await expect(page.locator('#condition-list .svc-cards__item:visible')).toHaveCount(heel.length);
    const visible = await page.locator('#condition-list .svc-cards__item:visible').evaluateAll((els) => els.map((el) => (el as HTMLElement).dataset.service));
    expect(visible.sort()).toEqual(heel.map((s) => s.slug).sort());
    await expect(page.locator('.zone-filter__chip[data-zone="heel"]')).toHaveAttribute('aria-current', 'true');
    await expect(page.locator('.zone-filter__chip[aria-current]')).toHaveCount(1);
    await expect(page.locator('ifa-zone-filter [role="status"]')).toHaveText(`Showing ${heel.length} conditions for heel.`);
    expect(new URL(page.url()).hash).toBe('#z-heel');
    await expect(page.locator('#area-forefoot')).toBeHidden();
    await expect(page.locator('.zone-filter__chip[data-zone="heel"]')).toBeFocused();

    await page.locator('.zone-filter__chip[data-zone="all"]').click();
    await expect(page.locator('#condition-list .svc-cards__item:visible')).toHaveCount(conditions.length);
    expect(new URL(page.url()).hash).toBe('');
  });

  test('opens filtered from the address', async ({ page }) => {
    await page.goto('/conditions/#z-skin');
    const skin = conditions.filter((s) => s.zones.includes('skin'));
    await expect(page.locator('#condition-list .svc-cards__item:visible')).toHaveCount(skin.length);
    await expect(page.locator('.zone-filter__chip[data-zone="skin"]')).toHaveAttribute('aria-current', 'true');
  });

  test('works from the keyboard', async ({ page }) => {
    await page.goto('/conditions/');
    await page.locator('.zone-filter__chip[data-zone="ankle"]').focus();
    await page.keyboard.press('Enter');
    const ankle = conditions.filter((s) => s.zones.includes('ankle'));
    await expect(page.locator('#condition-list .svc-cards__item:visible')).toHaveCount(ankle.length);
  });
});

test.describe('zone filter without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the chips are links and the list narrows with :target', async ({ page }) => {
    await page.goto('/conditions/');
    await expect(page.locator('#condition-list .svc-cards__item:visible')).toHaveCount(conditions.length);
    await page.locator('.zone-filter__chip[data-zone="toenails"]').click();
    await expect(page).toHaveURL(/#z-toenails$/);
    const nails = conditions.filter((s) => s.zones.includes('toenails'));
    await expect(page.locator('#condition-list .svc-cards__item:visible')).toHaveCount(nails.length);
    await expect(page.locator('#area-heel-arch')).toBeHidden();
    await page.locator('.zone-filter__chip[data-zone="all"]').click();
    await expect(page.locator('#condition-list .svc-cards__item:visible')).toHaveCount(conditions.length);
  });

  test('a service page reads in full', async ({ page }) => {
    await page.goto('/conditions/heel-pain/');
    await expect(page.locator('h1')).toHaveText('Heel pain');
    await expect(page.locator('aside a[data-topic-link]')).toBeVisible();
    await expect(page.locator('main article details')).not.toHaveCount(0);
  });
});

test.describe('320px reflow', () => {
  for (const path of ['/conditions/', '/treatments/', '/conditions/mortons-neuroma/', '/treatments/plantar-fasciitis-surgery/', '/treatments/diagnostic-ultrasound/', ...(woundShown ? ['/wound-care/', '/wound-care/diabetic-foot-ulcers/'] : [])]) {
    test(`${path} fits 320px`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 568 });
      await page.goto(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow).toBeLessThanOrEqual(1);
      const wide = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('main *')]
          // Shapes inside an <svg> may run past its frame; the svg clips them, so measure the svg itself.
          .filter((el) => !(el instanceof SVGElement && !(el instanceof SVGSVGElement)))
          .filter((el) => el.checkVisibility() && el.getBoundingClientRect().right > document.documentElement.clientWidth + 1)
          .map((el) => `${el.tagName.toLowerCase()}.${el.className}`)
          .slice(0, 5),
      );
      expect(wide).toEqual([]);
    });
  }
});

test.describe('axe', () => {
  const sample = [
    '/conditions/',
    '/treatments/',
    '/conditions/heel-pain/',
    '/conditions/flat-feet-high-arches/',
    '/conditions/athletes-foot/',
    '/treatments/bunion-surgery/',
    '/treatments/custom-orthotics/',
    '/treatments/digital-x-ray/',
    ...(woundShown ? ['/wound-care/', '/wound-care/venous-ulcers/'] : []),
  ];
  for (const path of sample) {
    test(`${path} has no axe violations`, async ({ page }) => {
      await page.goto(path);
      const results = await new AxeBuilder({ page: page as unknown as AxePage }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      expect(results.violations.map((v) => `${v.impact} ${v.id}: ${v.help} (${v.nodes.length}) e.g. ${v.nodes[0]?.target.join(' ')}`)).toEqual([]);
    });
  }
});
