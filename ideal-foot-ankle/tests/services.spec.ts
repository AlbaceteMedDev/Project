import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { parse } from 'yaml';
import { lifestyle } from '../src/data/lifestyle';
import { offices, practice } from '../src/data/practice';
import { distDir, routes } from './routes';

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
  // The two indexes and every service page: no violation of any impact.
  const sample = ['/conditions/', '/treatments/', ...pages.map(pathOf)];
  for (const path of sample) {
    test(`${path} has no axe violations`, async ({ page }) => {
      await page.goto(path);
      const results = await new AxeBuilder({ page: page as unknown as AxePage }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      expect(results.violations.map((v) => `${v.impact} ${v.id}: ${v.help} (${v.nodes.length}) e.g. ${v.nodes[0]?.target.join(' ')}`)).toEqual([]);
    });
  }
});

/* ------------------------------------------------------------------ teaching blocks below the head */

// The plan of every service page as built (src/pages/service-plan.json.ts, from the same code the pages
// render with): archetype, blocks, crops, bands, and each self-check's pins.
interface PlanPin {
  key: string;
  name: string;
  problem: boolean;
}
interface PlanCheck {
  heading: string;
  form: string;
  pinned: boolean;
  one?: boolean;
  pins?: PlanPin[];
  signs?: { sign: string; key: string; pin: string; how: 'name' | 'word' | 'none' }[];
}
interface PlanPicture {
  /** The block's index in the plan, and the card of a pair or the step of a stop. */
  block: number;
  part?: number;
  kind: string;
  box: string;
  states: string[];
  framed: boolean;
  /** How wide the planner takes it to be drawn, in px: on a 1440px desktop and on a 390px phone. */
  shown: [number, number];
  /** The problem it frames, per state (or the problem in a picture within the picture, for a detail crop). */
  focus: string[];
  /** The least share of the box the drawn structure covers, and the widest empty band, over its states. */
  cover: number;
  empty: number;
  /** Whether it cuts through a picture within the picture, or a part of one, or slices a small part of the problem. */
  cuts: boolean;
  /** Per state: the share of the parts the explainer names or marks that it holds. */
  keys: number[];
  /** How much closer than the explainer it draws, as the planner takes it: desktop, phone. */
  closer: [number, number];
}
interface PlanPage {
  slug: string;
  path: string;
  group: ServiceFile['group'];
  order: number;
  archetype: string;
  escalates: boolean;
  crops: number;
  bands: number;
  /** One entry per block: type, look (or band kind, or the pair's looks), form. */
  signature: string[];
  blocks: { type: string; look?: string; kind?: string; form?: string; looks?: string[]; stops?: unknown[]; bare?: boolean | boolean[]; stack?: boolean; heading?: string }[];
  checks: PlanCheck[];
  pictures: PlanPicture[];
  /** The blocks as a reader sees them at a glance (page-plan.ts lookOf). */
  looks: string[];
  /**
   * The self-check's form (or the first two looks), the first picture (kind@block), the steps' look, then
   * the causes', urgent and questions' looks (page-plan.ts salienceOf).
   */
  salient: string[];
  /** The explainer's viewBox at the top of the page. */
  explainer: string | null;
  /**
   * What a picture below must not repeat: the explainer's frame, its phone area and phone frame as drawn,
   * the drawn art in each state, the parts it names or marks in each state (label spots, numbered markers,
   * instrument boxes) and how wide the planner takes it to be drawn (desktop, phone).
   */
  top: {
    view: string;
    phone: string;
    frame: string;
    art: { a: string; b: string };
    keys: Record<'a' | 'b', { spots: [number, number][]; marks: [number, number][]; tools: [number, number, number, number][] }>;
    shown: [number, number];
  } | null;
  /** How many pictures of the diagram the article draws below the head (none where none stands apart). */
  articlePictures: number;
}
interface PlanFile {
  pages: PlanPage[];
}
const planFile = join(distDir, 'service-plan.json');
const planJson: PlanFile = existsSync(planFile) ? (JSON.parse(readFileSync(planFile, 'utf8')) as PlanFile) : { pages: [] };
const plan: PlanPage[] = planJson.pages;
const planOf = (slug: string) => plan.find((p) => p.slug === slug);

type Keys = Record<'a' | 'b', { spots: [number, number][]; marks: [number, number][]; tools: [number, number, number, number][] }>;

/**
 * The parts the explainer names or marks in each state, read from the diagram as drawn on the page: the
 * spot each label points at and each numbered marker (the feature view draws them in the scene's own
 * coordinates). The instruments, art the renderer draws as any other, come from the plan.
 */
function explainerKeys(html: string, planned: Keys): Keys {
  const at = html.indexOf('<svg class="xp-svg xp-svg--feature"');
  const svg = at < 0 ? '' : html.slice(at, html.indexOf('</svg>', at));
  const out: Keys = { a: { spots: [], marks: [], tools: planned.a.tools }, b: { spots: [], marks: [], tools: planned.b.tools } };
  for (const m of svg.matchAll(/<g class="x-label(?: only-([ab]))?"><line [^>]*\/><circle cx="([^"]+)" cy="([^"]+)"/g))
    for (const st of m[1] ? [m[1] as 'a' | 'b'] : (['a', 'b'] as const)) out[st].spots.push([Number(m[2]), Number(m[3])]);
  for (const m of svg.matchAll(/<g class="x-mark only-([ab])"[^>]*><circle cx="([^"]+)" cy="([^"]+)"/g)) out[m[1] as 'a' | 'b'].marks.push([Number(m[2]), Number(m[3])]);
  return out;
}

/**
 * Why a picture copies the explainer, or null. Its scale is the frame's width over the crop's, times the
 * crop's drawn width over the explainer's where the crop is drawn narrower. Drawn less than 1.1 times as
 * large as the explainer draws the scene, it copies it whatever it holds; less than 1.2 times, it may hold
 * at most a third of the parts the explainer names or marks in a state it shows (a spot or marker inside
 * it, an instrument at least half inside it); less than 1.6 times, less than half of them.
 */
function copiesExplainer(box: number[], states: ('a' | 'b')[], keys: Keys, frameWidth: number, explainerPx: number, cropPx: number): string | null {
  const closer = Math.min(1, cropPx / explainerPx) * (frameWidth / box[2]!);
  if (closer >= 1.6) return null;
  if (closer < 1.1) return `draws the scene at ${closer.toFixed(2)} times the explainer's scale`;
  const inside = (p: number[]) => p[0]! >= box[0]! && p[0]! <= box[0]! + box[2]! && p[1]! >= box[1]! && p[1]! <= box[1]! + box[3]!;
  const half = (t: number[]) => {
    const w = Math.min(t[0]! + t[2]!, box[0]! + box[2]!) - Math.max(t[0]!, box[0]!);
    const h = Math.min(t[1]! + t[3]!, box[1]! + box[3]!) - Math.max(t[1]!, box[1]!);
    return w > 0 && h > 0 && (w * h) / (t[2]! * t[3]!) >= 0.5;
  };
  const tooMany = (share: number) => (closer < 1.2 ? share > 1 / 3 + 1e-9 : share >= 0.5 - 1e-9);
  for (const st of states) {
    const k = keys[st];
    const all = k.spots.length + k.marks.length + k.tools.length;
    if (!all) continue;
    const held = k.spots.filter(inside).length + k.marks.filter(inside).length + k.tools.filter(half).length;
    if (tooMany(held / all)) return `holds ${(held / all).toFixed(2)} of the parts the explainer names or marks (state ${st}) at ${closer.toFixed(2)} times its scale`;
  }
  return null;
}

const DIAGRAM_NOTE = 'Diagram: simplified and not to scale. Not a picture of your foot.';
const DIAGRAM_SHORT = 'Diagram, not to scale.';
const EDUCATIONAL = 'Educational, not a diagnosis.';
const URGENT_LINE = 'Severe pain, an open wound, signs of infection, or diabetes with a foot wound: call an office now. For an emergency, call 911.';

/** The six sample pages of the judged design, one per archetype. */
const samples = [
  '/conditions/plantar-fasciitis/',
  '/conditions/bunions/',
  '/conditions/ingrown-toenails/',
  '/treatments/shockwave-therapy/',
  '/treatments/bunion-surgery/',
  ...(woundShown ? ['/wound-care/diabetic-foot-ulcers/'] : []),
];
/** A self-check with lettered pins, for the checks the samples do not cover. */
const lettered = '/conditions/heel-pain/';
/**
 * The pages the forced-colours checks visit: the samples, the lettered self-check, and the first page
 * whose causes are a load picture (the plan settles which pages draw one).
 */
const loaded = plan.find((p) => p.blocks.some((b) => b.type === 'list' && b.look === 'load'))?.path;
const forcedPages = [...new Set([...samples, lettered, ...(loaded ? [loaded] : [])])];

/** Words of a label that, said by a sign, name it (the pin rule): the full name without its bracketed term, the bracketed term, or a word of four letters or more that is not a region or tissue word. */
const DENY = new Set(['toe', 'toes', 'foot', 'feet', 'heel', 'bone', 'bones', 'joint', 'skin']);
const BONE = /\b(bones?|calcaneus|talus|tibia|fibula|metatarsals?|phalanx|phalanges|sesamoids?|navicular|cuboid|cuneiforms?)\b/i;
const PAIN = /\b(pain|painful|ache|aches|aching|sore|soreness|tender|tenderness|hurts?|hurting|throbbing|stabbing)\b/i;
const tokens = (t: string) => t.toLowerCase().replace(/[’']/g, '').split(/[^a-z0-9]+/).filter(Boolean);
const plainName = (t: string) => t.replace(/\s*\([^)]*\)/g, ' ').replace(/^\s*(the|a|an)\s+/i, '').replace(/\s+/g, ' ').trim();
function signNames(sign: string, label: string): boolean {
  const said = ` ${tokens(sign).join(' ')} `;
  const name = tokens(plainName(label)).join(' ');
  if (name && said.includes(` ${name} `)) return true;
  const paren = /\(([^)]+)\)/.exec(label)?.[1];
  if (paren && said.includes(` ${tokens(paren).join(' ')} `)) return true;
  const same = (a: string, b: string) => a === b || a === `${b}s` || a === `${b}es` || b === `${a}s` || b === `${a}es`;
  return tokens(plainName(label)).some((w) => w.length >= 4 && !DENY.has(w) && tokens(sign).some((x) => same(x, w)));
}

/** The focusable element just before `target` in document order, so a test can Tab into it. */
async function focusBefore(page: Page, selector: string) {
  await page.evaluate((sel) => {
    const target = document.querySelector(sel)!;
    const all = [...document.querySelectorAll<HTMLElement>('a[href], button, input, select, textarea, summary, [tabindex]:not([tabindex="-1"])')].filter(
      (el) => !(el as HTMLButtonElement).disabled && el.checkVisibility(),
    );
    const before = all.filter((el) => el.compareDocumentPosition(target) & Node.DOCUMENT_POSITION_FOLLOWING);
    before.at(-1)!.focus();
  }, selector);
}

test.describe('service plan (build-time JSON)', () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'reads the build only: runs once');
  });

  test('lists every service page with its group, order and archetype, as each page carries it', () => {
    expect(plan.map((p) => p.slug).sort()).toEqual(pages.map((s) => s.slug).sort());
    for (const p of plan) {
      const s = services.find((x) => x.slug === p.slug)!;
      expect(p.group, p.slug).toBe(s.group);
      expect(p.path, p.slug).toBe(pathOf(s));
      const html = readFileSync(join(distDir, p.path, 'index.html'), 'utf8');
      const carried = /class="[^"]*\bsvc\b[^"]*"[^>]*data-archetype="([a-z]+)"/.exec(html)?.[1];
      expect(carried, `${p.path} data-archetype`).toBe(p.archetype);
    }
  });

  test('neighbours in each group never share an archetype, and no archetype is used more than ceil(n/6)+1 times', () => {
    const groups = new Map<string, PlanPage[]>();
    for (const p of plan) groups.set(p.group, [...(groups.get(p.group) ?? []), p]);
    // The treatment groups are walked one by one, each in its own order.
    for (const [group, list] of groups) {
      list.sort((a, b) => a.order - b.order);
      for (let i = 1; i < list.length; i++) expect(list[i]!.archetype, `${group}: ${list[i - 1]!.slug} then ${list[i]!.slug}`).not.toBe(list[i - 1]!.archetype);
      const cap = Math.ceil(list.length / 6) + 1;
      const counts = new Map<string, number>();
      for (const p of list) counts.set(p.archetype, (counts.get(p.archetype) ?? 0) + 1);
      for (const [a, n] of counts) expect(n, `${group}: ${a} used ${n} times (cap ${cap})`).toBeLessThanOrEqual(cap);
    }
  });

  test('every page has at most three crops and one band, its pictures counted as drawn (none where none stands apart); the ladder only for steps that escalate', () => {
    for (const p of plan) {
      // A page whose every picture would copy the explainer, or be poorly filled, shows none below its head.
      expect(p.articlePictures, `${p.slug}: pictures of the diagram below the head`).toBe(p.pictures.length);
      expect(p.crops + p.bands, `${p.slug}: crops and band are the pictures`).toBe(p.pictures.length);
      expect(p.crops, `${p.slug}: crops`).toBeLessThanOrEqual(3);
      expect(p.bands, `${p.slug}: bands`).toBeLessThanOrEqual(1);
      if (p.blocks.some((b) => b.type === 'steps' && b.look === 'ladder')) expect(p.escalates, `${p.slug}: ladder without escalation`).toBe(true);
      expect(p.blocks.filter((b) => b.type === 'faqs').length, `${p.slug}: questions shown once`).toBe(services.find((s) => s.slug === p.slug)!.faqs.length ? 1 : 0);
    }
  });

  test('no two pages share a sequence of blocks, and two pages of one archetype differ in two blocks or more', () => {
    // A block as the plan names it: type, look (band kind, or the pair's looks), form.
    const sequence = (p: PlanPage) => p.blocks.map((b) => [b.type, b.look ?? b.kind ?? (b.looks ?? []).join('+'), b.type === 'list' ? (b.form ?? '') : ''].join(':'));
    const differences = (a: string[], b: string[]) => Math.abs(a.length - b.length) + a.slice(0, Math.min(a.length, b.length)).filter((x, i) => x !== b[i]).length;
    expect(plan.length).toBe(pages.length);
    const problems: string[] = [];
    for (const p of plan) expect(p.signature, `${p.slug}: the signature is the blocks as drawn`).toEqual(sequence(p));
    for (let i = 0; i < plan.length; i++)
      for (let j = i + 1; j < plan.length; j++) {
        const [a, b] = [plan[i]!, plan[j]!];
        const d = differences(sequence(a), sequence(b));
        if (d === 0) problems.push(`${a.slug} and ${b.slug} are both ${sequence(a).join(' > ')}`);
        else if (a.archetype === b.archetype && d < 2) problems.push(`${a.slug} and ${b.slug} (${a.archetype}) differ in ${d} block`);
      }
    expect(problems).toEqual([]);
  });

  test('the urgent strip opens the article only on wound pages and on fractures; elsewhere the urgent list never comes before the self-check', () => {
    const first = (p: PlanPage) => p.group === 'wound' || p.slug === 'fractures';
    const problems: string[] = [];
    let opened = 0;
    for (const p of plan) {
      const urgent = p.blocks.findIndex((b) => b.type === 'urgent');
      if (urgent < 0) continue;
      const check = p.blocks.findIndex((b) => b.type === 'list' && b.look === 'selfcheck');
      if (urgent === 0) {
        opened += 1;
        if (!first(p)) problems.push(`${p.slug}: the urgent block comes first`);
        else if (p.blocks[0]!.look !== 'strip') problems.push(`${p.slug}: opens with an urgent ${p.blocks[0]!.look}, not the strip`);
      } else if (p.archetype === 'map' && first(p)) problems.push(`${p.slug}: a map page that should open with the urgent strip`);
      if (urgent > 0 && check > urgent) problems.push(`${p.slug}: the urgent block comes before the self-check`);
    }
    expect(opened, 'pages that open with the urgent strip').toBeGreaterThan(0);
    expect(problems).toEqual([]);
  });

  test('every picture frames the whole problem with its glow, is well filled with the problem near its middle, no two repeat one another nor the diagram above, and the page draws exactly these', () => {
    const boxOf = (s: string) => s.split(' ').map(Number) as [number, number, number, number];
    const inter = (a: number[], b: number[]) => {
      const w = Math.min(a[0]! + a[2]!, b[0]! + b[2]!) - Math.max(a[0]!, b[0]!);
      const h = Math.min(a[1]! + a[3]!, b[1]! + b[3]!) - Math.max(a[1]!, b[1]!);
      return w <= 0 || h <= 0 ? 0 : w * h;
    };
    const share = (a: number[], b: number[]) => inter(a, b) / (a[2]! * a[3]! + b[2]! * b[3]! - inter(a, b));
    // The share of the smaller box that lies inside the larger: a close-up of the other picture.
    const held = (a: number[], b: number[]) => inter(a, b) / Math.min(a[2]! * a[3]!, b[2]! * b[3]!);
    const problems: string[] = [];
    for (const p of plan) {
      for (const pic of p.pictures) {
        if (!pic.framed) problems.push(`${p.slug}: ${pic.kind} ${pic.box} cuts off the problem`);
        // Well composed, measured on the drawn structure (guides, ground lines and frames left out): the
        // drawing covers at least 0.4 of the box, no empty band takes more than 0.35 of it, and the
        // problem's centre sits in the middle third across and down (with 0.05 of the box to spare).
        if (pic.cover < 0.4) problems.push(`${p.slug}: ${pic.kind} ${pic.box} is ${pic.cover.toFixed(2)} drawn`);
        if (pic.empty > 0.35) problems.push(`${p.slug}: ${pic.kind} ${pic.box} has an empty band of ${pic.empty.toFixed(2)}`);
        // No cut inset: it cuts through no picture within the picture nor a part of one, and slices no
        // small part of the problem (a fault shape or its glow) in a state it shows.
        if (pic.cuts !== false) problems.push(`${p.slug}: ${pic.kind} ${pic.box} cuts through an inset or a small part of the problem`);
        const b = boxOf(pic.box);
        for (const f of pic.focus.map(boxOf)) {
          const [cx, cy] = [(f[0] + f[2] / 2 - b[0]) / b[2], (f[1] + f[3] / 2 - b[1]) / b[3]];
          if ([cx, cy].some((c) => c < 1 / 3 - 0.05 || c > 2 / 3 + 0.05)) problems.push(`${p.slug}: ${pic.kind} ${pic.box} has the problem off its middle third (${cx.toFixed(2)}, ${cy.toFixed(2)})`);
        }
      }
      // Any two pictures, whatever states they show (the two tiles of a pair band are one picture).
      for (let i = 0; i < p.pictures.length; i++)
        for (let j = i + 1; j < p.pictures.length; j++) {
          const [a, b] = [p.pictures[i]!, p.pictures[j]!];
          const [ba, bb] = [boxOf(a.box), boxOf(b.box)];
          const o = share(ba, bb);
          const near = Math.abs(a.block - b.block) <= 2;
          const what = `${p.slug}: ${a.kind} (block ${a.block}, ${a.states.join('')}) and ${b.kind} (block ${b.block}, ${b.states.join('')}) overlap ${o.toFixed(2)}`;
          // At most a quarter of their joint area in common.
          if (o > 0.25) problems.push(`${what}`);
          // With at most one block between them: at most 0.15, and neither a close-up inside the other.
          if (near && o > 0.15) problems.push(`${what}, close together`);
          if (near && held(ba, bb) >= 0.85) problems.push(`${what}, close together, one a close-up inside the other (${held(ba, bb).toFixed(2)})`);
        }
      // The diagram at the top of the page, as drawn on desktop and on phones, and the art it draws: every
      // picture below shares at most 0.4 with each frame and with the art in each state it shows, and holds
      // at most half that art.
      const html = readFileSync(join(distDir, p.path, 'index.html'), 'utf8');
      const top = /<svg class="xp-svg xp-svg--feature" viewBox="([^"]+)"/.exec(html)?.[1];
      const phone = /<svg class="xp-svg xp-svg--compact" viewBox="([^"]+)"/.exec(html)?.[1];
      expect(top, `${p.slug}: the explainer in the plan is the one drawn`).toBe(p.explainer ?? undefined);
      if (top) {
        expect(p.top?.view, `${p.slug}: the explainer frame the plan checks`).toBe(top);
        // The phone frame, as the plan checks it, is the one drawn (turned back a quarter where the phone turns it).
        const [pw, ph] = boxOf(p.top!.phone).slice(2);
        const [cw, ch] = boxOf(phone ?? '0 0 0 0').slice(2);
        if (p.top!.phone !== phone) expect([pw, ph], `${p.slug}: the phone frame the plan checks`).toEqual([ch, cw]);
        else expect(p.top!.phone).toBe(phone);
        expect(p.top!.frame, `${p.slug}: the phone frame as drawn`).toBe(phone);
        // The parts the explainer names or marks, read from the drawn diagram: the plan checks the same ones.
        const keys = explainerKeys(html, p.top!.keys);
        for (const st of ['a', 'b'] as const) {
          expect(keys[st].spots.map(String).sort(), `${p.slug}: label spots in state ${st}`).toEqual(p.top!.keys[st].spots.map(String).sort());
          expect(keys[st].marks.map(String).sort(), `${p.slug}: markers in state ${st}`).toEqual(p.top!.keys[st].marks.map(String).sort());
        }
        for (const pic of p.pictures) {
          const b = boxOf(pic.box);
          const what = `${p.slug}: ${pic.kind} (block ${pic.block})`;
          for (const [name, frame] of [['explainer', top], ['phone frame', p.top!.phone]] as const) if (share(b, boxOf(frame)) > 0.4) problems.push(`${what} shares ${share(b, boxOf(frame)).toFixed(2)} with the ${name}`);
          for (const st of pic.states as ('a' | 'b')[]) {
            const art = boxOf(p.top!.art[st]);
            if (share(b, art) > 0.4) problems.push(`${what} shares ${share(b, art).toFixed(2)} with the art in state ${st}`);
            const holds = inter(b, art) / (art[2] * art[3]);
            if (holds > 0.5) problems.push(`${what} holds ${holds.toFixed(2)} of the art in state ${st}`);
          }
          // Not the explainer again at about its scale, as the planner takes the pictures to be drawn (the
          // browser test below measures them as drawn).
          for (const [k, name, frame] of [[0, 'desktop', top], [1, 'phone', phone!]] as const) {
            const why = copiesExplainer(b, pic.states as ('a' | 'b')[], keys, boxOf(frame)[2], p.top!.shown[k], pic.shown[k]);
            if (why) problems.push(`${what} ${why} (${name}, as planned)`);
          }
        }
      }
      // The built page's crops and band are the plan's pictures, box for box (the pair band draws its box once per state).
      const drawn = [...html.matchAll(/<svg class="xp-svg (?:scene-crop__svg|arc-band__svg)"[^>]*viewBox="([^"]+)"/g)].map((m) => m[1]!);
      const planned = p.pictures.flatMap((x) => (x.kind === 'band' ? x.states.map(() => x.box) : [x.box]));
      expect(drawn.sort(), `${p.slug}: boxes drawn`).toEqual(planned.sort());
    }
    expect(problems).toEqual([]);
  });

  test('pages of one archetype, and of one group, do not look alike at a glance', () => {
    // A block as a reader sees it (page-plan.ts lookOf): typographic list looks read alike, a self-check by
    // its form, a list with a crop by where the crop stands, steps by their shape.
    const lookOf = (b: PlanPage['blocks'][number]): string => {
      if (b.type === 'faqs') return 'questions';
      if (b.type === 'urgent') return 'urgent';
      if (b.type === 'band') return b.kind === 'pair' ? 'band-pair' : 'band-line';
      if (b.type === 'pair') return 'cards';
      if (b.type === 'prose') return 'text';
      if (b.type === 'steps') return b.look === 'ladder' || b.look === 'grid' ? b.look : b.look === 'rows' ? 'text' : (b.stops ?? []).length ? 'stops' : 'rail';
      if (b.look === 'selfcheck') return b.form === 'panel' ? 'check-panel' : b.form === 'side' ? 'check-side' : b.form === 'map' ? 'map' : b.form === 'card' ? 'cards' : 'ticks';
      if (b.look === 'map' || b.look === 'load') return b.look;
      if ((b.look === 'fit' || b.look === 'notes') && !b.bare) return b.form === 'over' || b.form === 'strip' ? 'over' : 'beside';
      if (b.look === 'picture') return 'beside';
      return 'text';
    };
    // What a reader takes in first: in full, the self-check's form (else the first two looks), the first
    // picture and the steps' look; at half, the causes', urgent and questions' looks.
    const salient = (p: PlanPage) => {
      const check = p.blocks.flatMap((b) => (b.type === 'list' && b.look === 'selfcheck' ? [b.form ?? 'side'] : b.type === 'pair' && (b.looks ?? []).includes('selfcheck') ? ['card'] : []))[0];
      const first = [...p.pictures].sort((x, y) => x.block - y.block)[0];
      const steps = p.blocks.find((b) => b.type === 'steps');
      const body = steps ? ((steps.stops ?? []).length ? `${steps.look}+stops` : steps.look) : 'none';
      const causes = p.blocks.find((b) => b.type === 'list' && /cause|makes it worse|stall/i.test(b.heading ?? ''));
      const urgent = p.blocks.find((b) => b.type === 'urgent');
      const faqs = p.blocks.find((b) => b.type === 'faqs');
      return [
        check ? `check:${check}` : `lead:${p.blocks.slice(0, 2).map(lookOf).join('>')}`,
        first ? `picture:${first.kind}@${first.block}` : 'picture:none',
        `steps:${body}`,
        `causes:${causes?.look ?? 'none'}`,
        `urgent:${urgent?.look ?? 'none'}`,
        `faqs:${faqs?.look ?? 'none'}`,
      ];
    };
    const apart = (a: string[], b: string[]) => [1, 1, 1, 0.5, 0.5, 0.5].reduce((n, w, i) => n + (a[i] === b[i] ? 0 : w), 0);
    // The groups whose pages carry a self-check.
    const checked = ['condition', 'wound'];
    const edits = (a: string[], b: string[]) => {
      let row = Array.from({ length: b.length + 1 }, (_, j) => j);
      for (let i = 1; i <= a.length; i++) {
        const next = [i];
        for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j]! + 1, next[j - 1]! + 1, row[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
        row = next;
      }
      return row[b.length]!;
    };
    const problems: string[] = [];
    for (const p of plan) {
      expect(p.looks, `${p.slug}: the looks are the blocks as drawn`).toEqual(p.blocks.map(lookOf));
      expect(p.salient, `${p.slug}: the salient blocks are the blocks as drawn`).toEqual(salient(p));
    }
    for (let i = 0; i < plan.length; i++)
      for (let j = i + 1; j < plan.length; j++) {
        const [a, b] = [plan[i]!, plan[j]!];
        const d = edits(a.looks, b.looks);
        const pair = `${a.slug} and ${b.slug}`;
        if (a.archetype === b.archetype) {
          if (d < 2) problems.push(`${pair} (${a.archetype}) look alike: ${a.looks.join(' > ')} / ${b.looks.join(' > ')}`);
          // Never the same opening: the first two blocks as a reader sees them, where a section with its
          // picture beside it or over it reads as one kind.
          const opening = (l: string[]) => l.slice(0, 2).map((x) => (x === 'beside' || x === 'over' ? 'fit' : x)).join(' > ');
          if (opening(a.looks) === opening(b.looks)) problems.push(`${pair} (${a.archetype}) open alike: ${opening(a.looks)}`);
        }
        // Pages of one archetype, or of a group with self-checks, stand two apart in their salient blocks.
        if ((a.archetype === b.archetype || (a.group === b.group && checked.includes(a.group))) && apart(a.salient, b.salient) < 2)
          problems.push(`${pair} (${a.archetype === b.archetype ? a.archetype : a.group}) stand ${apart(a.salient, b.salient)} apart: ${a.salient.join(', ')} / ${b.salient.join(', ')}`);
        if (a.group === b.group && d < 2) problems.push(`${pair} (${a.group}) look alike: ${a.looks.join(' > ')} / ${b.looks.join(' > ')}`);
      }
    // Tick tiles, with no picture or map beside the signs, on at most ceil(n/6)+1 pages of a group.
    for (const group of checked) {
      const list = plan.filter((p) => p.group === group);
      const ticks = list.filter((p) => p.salient[0] === 'check:tiles').map((p) => p.slug);
      expect(ticks.length, `${group}: self-checks as tick tiles (${ticks.join(', ')})`).toBeLessThanOrEqual(Math.ceil(list.length / 6) + 1);
    }
    expect(problems).toEqual([]);
  });

  test('a self-check puts its picture before its signs and the picture\'s link after them, and the sentence about letters is for sighted readers only', () => {
    const problems: string[] = [];
    let checks = 0;
    for (const p of plan) {
      const html = readFileSync(join(distDir, p.path, 'index.html'), 'utf8');
      for (const part of html.split('<section class="arc arc-check').slice(1)) {
        const check = part.slice(0, part.indexOf('</section>'));
        checks += 1;
        const form = /^ arc-check--([a-z]+)/.exec(check)?.[1];
        // On phones the picture stands above the signs: it comes first in the source.
        const pic = check.search(/class="(?:arc-check__pic|zone-map)/);
        const firstBox = check.indexOf('class="arc-check__box"');
        if (pic >= 0 && pic > firstBox) problems.push(`${p.slug}: the picture comes after the signs`);
        // Beside the signs, the side form's link to the whole diagram stands under the picture: last in the source.
        const more = check.indexOf('class="arc-check__more"');
        if (form === 'side' && more >= 0 && more < check.lastIndexOf('class="arc-check__box"')) problems.push(`${p.slug}: the side form's link comes before the signs`);
        const lead = /class="arc-check__lead"[^>]*>([\s\S]*?)<\/p>/.exec(check)?.[1] ?? '';
        if (/Each letter/.test(lead) && !/<span aria-hidden="true"> Each letter/.test(lead)) problems.push(`${p.slug}: the letter sentence is read aloud`);
        if (/Each letter/.test(lead) !== /data-pin="[A-Z]"/.test(check)) problems.push(`${p.slug}: the letter sentence and the letters disagree`);
      }
    }
    expect(checks).toBeGreaterThan(0);
    expect(problems).toEqual([]);
  });

  test('every condition and wound page with five or more signs has a self-check', () => {
    for (const s of pages.filter((x) => x.group === 'condition' || x.group === 'wound')) {
      const signs = s.sections.find((x) => x.kind === 'list' && /^(common signs|where it forms)/i.test(x.heading));
      if ((signs?.items?.length ?? 0) < 5) continue;
      expect(planOf(s.slug)!.checks.map((c) => c.heading), s.slug).toContain(signs!.heading);
    }
  });

  test('pin audit: a sign takes a letter only when it names a labelled part, and no bone label takes a sign that does not name the bone', () => {
    const problems: string[] = [];
    for (const p of plan) {
      for (const c of p.checks.filter((x) => x.pinned)) {
        const pins = c.pins!;
        const html = readFileSync(join(distDir, p.path, 'index.html'), 'utf8').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
        if (c.one) {
          if (pins.length !== 1 || !pins[0]!.problem || pins[0]!.key) problems.push(`${p.slug}: one marker that is not the problem, or that has a letter`);
          if (c.signs!.some((s) => s.key)) problems.push(`${p.slug}: a letter beside a sign with one marker`);
          continue;
        }
        for (const pin of pins) if (pin.problem || !/^[A-Z]$/.test(pin.key)) problems.push(`${p.slug}: lettered pin ${pin.key} "${pin.name}" stands for the problem, not a named part`);
        for (const sign of c.signs!) {
          if (sign.how === 'none') {
            // A sign that names no part takes no letter, on the plan and on the page.
            if (sign.key) problems.push(`${p.slug}: "${sign.sign}" names no part but carries ${sign.key}`);
            continue;
          }
          if (!sign.key || !pins.some((x) => x.key === sign.key)) problems.push(`${p.slug}: "${sign.sign}" names "${sign.pin}" but has no pin`);
          if (!signNames(sign.sign, sign.pin)) problems.push(`${p.slug}: "${sign.sign}" pinned to "${sign.pin}", which it does not name`);
          if (BONE.test(sign.pin) && PAIN.test(sign.sign) && !signNames(sign.sign, sign.pin)) problems.push(`${p.slug}: pain sign "${sign.sign}" on bone label "${sign.pin}"`);
        }
        // The built page draws the same pins: a legend entry per pin, and a letter beside exactly the signs that name a spot.
        for (const pin of pins) if (!html.includes(`<li data-pin="${pin.key}"><span class="arc-key">${pin.key}</span>${pin.name}</li>`)) problems.push(`${p.slug}: legend ${pin.key} "${pin.name}" not on the page`);
        const lettered = (html.match(/<input class="arc-check__box" type="checkbox" data-pin="[A-Z]"/g) ?? []).length;
        const named = c.signs!.filter((s) => s.key).length;
        if (lettered !== named) problems.push(`${p.slug}: ${lettered} lettered boxes on the page, ${named} signs that name a spot`);
      }
    }
    expect(problems).toEqual([]);
  });

  test('a self-check with one marker never contradicts its signs: they name no place the problem does not sit on, and are not sorted by place or shape', () => {
    // The one marker claims every sign sits on the problem. signPins drops the picture when the signs
    // spread; these pages, from the review, are the ones where it once did not.
    for (const slug of ['flat-feet', 'arterial-wounds', 'athletes-foot']) {
      const p = planOf(slug);
      if (!p) continue;
      for (const c of p.checks) expect(c.pinned && c.one, `${slug}: "${c.heading}" draws one marker`).not.toBe(true);
    }
  });

  test('a fit list never names a page its item rules out', () => {
    // A chip opens a page the item is about. A name said only where the item rules it out ("other causes,
    // such as a stress fracture, have been ruled out") is not one: plantar-fasciitis-surgery showed a
    // Fractures chip there.
    const EXCLUDING = /\b(ruled out|other causes?|rather than|instead of|except|apart from|unlike)\b/i;
    const problems: string[] = [];
    let ruledOut = 0;
    for (const p of plan) {
      const html = readFileSync(join(distDir, p.path, 'index.html'), 'utf8').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
      for (const m of html.matchAll(/<span class="arc-fit__text"[^>]*>([^<]*)<\/span>\s*(?:<ul class="arc-chips"[^>]*>([\s\S]*?)<\/ul>)?/g)) {
        const text = m[1]!;
        const sentences = text.split(/(?<=[.;])\s+/);
        if (sentences.some((x) => EXCLUDING.test(x))) ruledOut += 1;
        const chips = [...(m[2] ?? '').matchAll(/class="arc-chip"[^>]*>\s*([^<]+?)\s*</g)].map((c) => c[1]!);
        for (const chip of chips) {
          const stem = chip.toLowerCase().replace(/(es|s)$/, '');
          const saying = sentences.filter((x) => x.toLowerCase().includes(stem));
          if (saying.length && saying.every((x) => EXCLUDING.test(x))) problems.push(`${p.slug}: chip "${chip}" on "${text}"`);
        }
      }
    }
    expect(ruledOut, 'fit items that rule something out (the case this test covers)').toBeGreaterThan(0);
    expect(problems).toEqual([]);
  });
});

test.describe('teaching blocks on every service page', () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'checks the markup: runs once');
  });

  for (const s of pages) {
    const path = pathOf(s);
    test(`${path}: archetype, its pictures of its own diagram below the head, honest captions and closing lines`, async ({ page }) => {
      const p = planOf(s.slug)!;
      await page.goto(path);
      await expect(page.locator('main .svc')).toHaveAttribute('data-archetype', p.archetype);

      // The plan's copies of the page's own scene art below the head (a pair band draws one per state),
      // drawn from art that is on the page; none, and no art, where no picture stands apart.
      const art = `#scn-${s.slug}-art`;
      const copies = page.locator(`main article svg > use[href="${art}"]`);
      const planned = p.pictures.reduce((n, pic) => n + (pic.kind === 'band' ? pic.states.length : 1), 0);
      expect(await copies.count(), 'pictures of the diagram below the head').toBe(planned);
      if (planned) {
        await expect(page.locator(art)).toBeAttached();
        const sizes = await copies.evaluateAll((els) => els.map((el) => el.parentElement!.getBoundingClientRect().width));
        expect(Math.min(...sizes), 'every picture with a size').toBeGreaterThan(40);
      } else await expect(page.locator(art)).toHaveCount(0);
      await expect(page.locator('main article .scene-crop')).toHaveCount(p.crops);
      await expect(page.locator('main article .arc-band')).toHaveCount(p.bands);

      // Each picture carries the diagram line, or the short line on a small crop.
      for (const fig of await page.locator('main article figure:has(svg > use), main article figure.zone-map').all()) {
        const caption = (await fig.locator(':scope > figcaption').textContent())?.trim();
        const small = await fig.evaluate((el) => el.classList.contains('scene-crop--short'));
        expect(small ? [DIAGRAM_NOTE, DIAGRAM_SHORT] : [DIAGRAM_NOTE], 'caption').toContain(caption);
      }
      // Each self-check carries the educational line and the urgent-care line; each urgent block ends with it.
      for (const check of await page.locator('main article .arc-check').all()) {
        await expect(check.locator('.safety')).toContainText(EDUCATIONAL);
        await expect(check.locator('.safety')).toContainText(URGENT_LINE);
      }
      for (const urgent of await page.locator('main article section[data-kind="urgent"]').all()) {
        expect((await urgent.innerText()).trim().endsWith(URGENT_LINE), 'urgent block ends with the urgent-care line').toBe(true);
      }
      // The band repeats what the page says and shows: hidden from assistive technology.
      for (const band of await page.locator('main article .arc-band').all()) await expect(band).toHaveAttribute('aria-hidden', 'true');
      // The questions: closed.
      await expect(page.locator('main article .svc-faqs details[open]')).toHaveCount(0);
    });
  }
});

test.describe('no picture below the head copies the explainer, as drawn', () => {
  // On a desktop and on a phone: each picture's drawn width against the explainer's (the feature view on a
  // desktop, the phone crop on a phone), and the parts the explainer names or marks that it holds.
  for (const p of plan.filter((x) => x.pictures.length && x.top)) {
    test(`${p.path}`, async ({ page }) => {
      await page.goto(p.path);
      const html = readFileSync(join(distDir, p.path, 'index.html'), 'utf8');
      const keys = explainerKeys(html, p.top!.keys);
      const drawn = await page.evaluate(() => {
        const width = (el: Element) => el.getBoundingClientRect().width;
        const top = [...document.querySelectorAll('main svg.xp-svg--feature, main svg.xp-svg--compact')].find((el) => width(el) > 0);
        const crops = [...document.querySelectorAll('main article svg.scene-crop__svg, main article svg.arc-band__svg')].map((el) => ({ box: el.getAttribute('viewBox')!, px: width(el) }));
        return { top: top ? { box: top.getAttribute('viewBox')!, px: width(top) } : null, crops };
      });
      expect(drawn.top, 'the explainer is drawn').not.toBeNull();
      const frameWidth = Number(drawn.top!.box.split(' ')[2]);
      const problems: string[] = [];
      for (const pic of p.pictures) {
        const widths = drawn.crops.filter((c) => c.box === pic.box).map((c) => c.px);
        expect(widths.length, `${pic.kind} ${pic.box} is drawn`).toBeGreaterThan(0);
        const why = copiesExplainer(pic.box.split(' ').map(Number), pic.states as ('a' | 'b')[], keys, frameWidth, drawn.top!.px, Math.min(...widths));
        if (why) problems.push(`${pic.kind} (block ${pic.block}) ${why}, drawn ${Math.round(Math.min(...widths))}px beside ${Math.round(drawn.top!.px)}px`);
      }
      expect(problems).toEqual([]);
    });
  }
});

test.describe('a pair band tile shows what its caption names, as drawn', () => {
  // Each tile sits under a state's name. Where that state draws shapes of its own (only-a, only-b), at
  // least half of one such shape lies inside the tile: else the caption names a step the tile leaves out.
  for (const p of plan.filter((x) => x.pictures.some((pic) => pic.states.length > 1))) {
    test(`${p.path}`, async ({ page }, testInfo) => {
      test.skip(testInfo.project.name !== 'desktop', 'measures the feature view, drawn at desktop width');
      await page.goto(p.path);
      for (const pic of p.pictures.filter((x) => x.states.length > 1)) {
        const box = pic.box.split(' ').map(Number);
        const shown = await page.evaluate(
          ({ box, states }) => {
            const art = document.querySelector('main svg.xp-svg--feature .x-art') as SVGGraphicsElement | null;
            if (!art) return null;
            const leaf = 'path, circle, ellipse, rect, line, polyline, polygon';
            const guide = /\bx-(?:cut|ground|frame|skin-faint|marrow|soft|skin-fill)\b/;
            const out: Record<string, { own: number; held: number }> = {};
            for (const s of states) {
              const shapes = [...art.querySelectorAll(`.only-${s}`)].flatMap((el) => (el.matches(leaf) ? [el] : [...el.querySelectorAll(leaf)])) as SVGGraphicsElement[];
              let own = 0;
              let held = 0;
              for (const el of shapes) {
                if (guide.test(el.getAttribute('class') ?? '') || el.closest('.x-label, .x-key')) continue;
                const b = el.getBBox();
                if (!b.width && !b.height) continue;
                const m = art.getScreenCTM()!.inverse().multiply(el.getScreenCTM()!);
                const pts = [[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]].map(([x, y]) => new DOMPoint(x, y).matrixTransform(m));
                const [x0, x1] = [Math.min(...pts.map((q) => q.x)), Math.max(...pts.map((q) => q.x))];
                const [y0, y1] = [Math.min(...pts.map((q) => q.y)), Math.max(...pts.map((q) => q.y))];
                const ix = Math.max(0, Math.min(x1, box[0] + box[2]) - Math.max(x0, box[0]));
                const iy = Math.max(0, Math.min(y1, box[1] + box[3]) - Math.max(y0, box[1]));
                own++;
                if (ix * iy >= 0.5 * Math.max(1, (x1 - x0) * (y1 - y0))) held++;
              }
              out[s] = { own, held };
            }
            return out;
          },
          { box, states: pic.states },
        );
        expect(shown, 'the explainer art is drawn').not.toBeNull();
        for (const s of pic.states) if (shown![s]!.own) expect(shown![s]!.held, `band ${pic.box}: state ${s} holds half of at least one of its ${shown![s]!.own} own shapes`).toBeGreaterThan(0);
      }
    });
  }
});

test.describe('self-check from the keyboard', () => {
  for (const path of [lettered, '/conditions/plantar-fasciitis/']) {
    test(`${path}: Tab to a box, Space ticks it, the count updates, Clear resets and puts focus back`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(path);
      const check = page.locator('main .arc-check').first();
      const boxes = check.locator('.arc-check__box');
      const total = await boxes.count();
      expect(total).toBeGreaterThanOrEqual(5);
      const status = check.locator('[data-tally]');
      const clear = check.locator('[data-clear]');
      await expect(status).toHaveAttribute('role', 'status');
      await expect(status).toHaveText('None ticked yet.');
      await expect(clear).toBeHidden();

      await focusBefore(page, 'main .arc-check .arc-check__box');
      await page.keyboard.press('Tab');
      await expect(boxes.first()).toBeFocused();
      await page.keyboard.press('Space');
      await expect(boxes.first()).toBeChecked();
      await expect(status).toHaveText(`1 of ${total} ticked.`);
      await page.keyboard.press('Tab');
      await expect(boxes.nth(1)).toBeFocused();
      await page.keyboard.press('Space');
      await expect(status).toHaveText(`2 of ${total} ticked.`);
      await expect(clear).toBeVisible();

      // A ticked sign lights its pin on the diagram, and keeps it lit when focus moves on.
      const key = await boxes.first().getAttribute('data-pin');
      for (let i = 0; i < total + 4 && !(await clear.evaluate((el) => el === document.activeElement)); i++) await page.keyboard.press('Tab');
      await expect(clear).toBeFocused();
      if (key) {
        const lit = await check.locator(`.arc-pin[data-pin="${key}"]`).evaluate((el) => getComputedStyle(el).backgroundColor);
        const dark = await check.locator('.arc-pin').evaluateAll((els, k) => els.filter((el) => (el as HTMLElement).dataset.pin !== k).map((el) => getComputedStyle(el).backgroundColor), key);
        for (const other of dark) expect(lit, 'the ticked sign lights its pin').not.toBe(other);
      }

      await page.keyboard.press('Space');
      await expect(status).toHaveText('None ticked yet.');
      expect(await boxes.evaluateAll((els) => els.filter((el) => (el as HTMLInputElement).checked).length)).toBe(0);
      await expect(boxes.first()).toBeFocused();
      await expect(clear).toBeHidden();
    });
  }
});

test.describe('self-check order follows the layout', () => {
  // On phones the picture (or the map) stands above the signs. At every width Tab follows what is drawn:
  // focus never moves to a stop more than 40px above the one before unless it moves right, into the
  // next column, which the source also reaches after the first (desktop at 1440, phones at 390).
  for (const p of plan.filter((x) => x.checks.length)) {
    test(`${p.path}: the picture above the signs on phones, and Tab never jumps back up`, async ({ page }, testInfo) => {
      const phone = testInfo.project.name === 'phone';
      if (phone) await page.setViewportSize({ width: 390, height: 844 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(p.path);
      const checks = page.locator('main .arc-check');
      const n = await checks.count();
      expect(n, 'self-checks on the page').toBe(p.checks.length);
      for (let k = 0; k < n; k++) {
        const where = await checks.nth(k).evaluate((sec) => {
          const top = (el: Element) => el.getBoundingClientRect().top + scrollY;
          const pic = sec.querySelector(':scope > .arc-check__pic, :scope > .arc-check__map');
          return { form: (sec as HTMLElement).dataset.check, pic: pic ? top(pic) : null, box: top(sec.querySelector('.arc-check__box')!) };
        });
        if (phone && where.pic !== null) expect(where.pic, `${where.form}: the picture's top above the first box`).toBeLessThan(where.box);

        // Focus the stop just before the self-check, then Tab through it and one stop past it.
        await page.evaluate((k) => {
          const sec = document.querySelectorAll('main .arc-check')[k]!;
          const all = [...document.querySelectorAll<HTMLElement>('a[href], button, input, select, textarea, summary, [tabindex]:not([tabindex="-1"])')].filter((el) => !(el as HTMLButtonElement).disabled && el.checkVisibility());
          all.filter((el) => el.compareDocumentPosition(sec) & Node.DOCUMENT_POSITION_FOLLOWING).at(-1)!.focus();
        }, k);
        const stopAt = () =>
          page.evaluate((k) => {
            const el = document.activeElement!;
            const r = el.getBoundingClientRect();
            return { x: Math.round(r.left + scrollX), y: Math.round(r.top + scrollY), what: `${el.tagName.toLowerCase()}.${el.getAttribute('class') ?? ''}`, inside: document.querySelectorAll('main .arc-check')[k]!.contains(el) };
          }, k);
        let prev = await stopAt();
        const jumps: string[] = [];
        let inside = 0;
        for (let i = 0; i < 120; i++) {
          await page.keyboard.press('Tab');
          const stop = await stopAt();
          if (stop.y < prev.y - 40 && stop.x <= prev.x + 40) jumps.push(`${prev.what} (${prev.x}, ${prev.y}) to ${stop.what} (${stop.x}, ${stop.y})`);
          prev = stop;
          if (!stop.inside) break;
          inside += 1;
        }
        expect(inside, `${where.form}: Tab reaches the boxes`).toBeGreaterThanOrEqual(await checks.nth(k).locator('.arc-check__box').count());
        expect(jumps, `${where.form}: focus jumps back up`).toEqual([]);
      }
    });
  }
});

test.describe('the link to the whole diagram is never under the picture', () => {
  // The picture beside the signs stays in view as the page scrolls (sticky), and a sticky box may travel
  // down its whole section. Wherever the page is scrolled, the link to the whole diagram is the thing
  // drawn at its centre; reached with Shift+Tab from the stop after it, it is in view and nothing covers
  // it. At the widths where the picture stands beside the signs.
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'the picture stands beside the signs on wide screens');
  });
  for (const p of plan.filter((x) => x.checks.some((c) => c.pinned))) {
    for (const width of [1440, 768]) {
      test(`${p.path} at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.goto(p.path);
        const links = page.locator('main .arc-check .arc-check__more');
        const n = await links.count();
        expect(n, 'links to the whole diagram').toBeGreaterThan(0);
        for (let k = 0; k < n; k++) {
          const covered = await links.nth(k).evaluate(async (link) => {
            const sec = link.closest('.arc-check')!;
            const r0 = sec.getBoundingClientRect();
            const [top, bottom] = [r0.top + scrollY - innerHeight, r0.bottom + scrollY];
            const out: string[] = [];
            const frame = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
            for (let y = Math.max(0, top); y <= bottom; y += 20) {
              window.scrollTo(0, y);
              await frame();
              const r = link.getBoundingClientRect();
              const [cx, cy] = [r.left + r.width / 2, r.top + r.height / 2];
              if (cy < 0 || cy > innerHeight) continue;
              const hit = document.elementFromPoint(cx, cy);
              // The site header may pass over anything near the top of the window; that is not this test.
              if (!hit || hit.closest('header')) continue;
              if (!link.contains(hit)) out.push(`at scroll ${Math.round(y)}: ${hit.tagName.toLowerCase()}.${hit.getAttribute('class') ?? ''}`);
            }
            return out;
          });
          expect(covered, `link ${k}: drawn over while scrolling`).toEqual([]);

          // Shift+Tab from the stop after the link lands on the link, in view and uncovered. Where the
          // link closes the self-check (the side form) that stop is the first one after the self-check.
          await links.nth(k).evaluate((link) => {
            const all = [...document.querySelectorAll<HTMLElement>('a[href], button, input, select, textarea, summary, [tabindex]:not([tabindex="-1"])')].filter(
              (el) => !(el as HTMLButtonElement).disabled && el.checkVisibility(),
            );
            all[all.indexOf(link as HTMLElement) + 1]!.focus();
          });
          await page.keyboard.press('Shift+Tab');
          const reached = await links.nth(k).evaluate((link) => {
            const r = link.getBoundingClientRect();
            const xs = [r.left + 4, r.left + r.width / 2, r.right - 4];
            const hits = xs.map((x) => document.elementFromPoint(x, r.top + r.height / 2));
            return { focused: document.activeElement === link, inView: r.top >= 0 && r.bottom <= innerHeight, hit: hits.filter((h) => h && link.contains(h)).length };
          });
          expect(reached.focused, `link ${k}: Shift+Tab reaches it`).toBe(true);
          expect(reached.inView, `link ${k}: in view when focused`).toBe(true);
          expect(reached.hit, `link ${k}: uncovered when focused (points of 3)`).toBe(3);
        }
      });
    }
  }
});

test.describe('pairs at desktop', () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'cards stand side by side at desktop only');
  });
  for (const p of plan.filter((x) => x.blocks.some((b) => b.type === 'pair'))) {
    test(`${p.path}: two cards side by side differ in height by no more than 30% of the taller`, async ({ page }) => {
      await page.goto(p.path);
      const pairs = await page.locator('main .arc-pair').evaluateAll((els) =>
        els.map((pair) =>
          [...pair.children]
            .map((c) => c.getBoundingClientRect())
            .filter((r) => r.width > 0 && r.height > 0)
            .map((r) => ({ x: Math.round(r.left), y: Math.round(r.top), h: Math.round(r.height) })),
        ),
      );
      expect(pairs.length, 'pairs on the page').toBe(p.blocks.filter((b) => b.type === 'pair').length);
      for (const [a, b] of pairs) {
        expect(b, 'two cards').toBeDefined();
        if (Math.abs(a!.y - b!.y) > 4 || a!.x === b!.x) continue;
        expect(Math.abs(a!.h - b!.h) / Math.max(a!.h, b!.h), `cards of ${a!.h}px and ${b!.h}px side by side`).toBeLessThanOrEqual(0.3);
      }
    });
  }
});

test.describe('teaching blocks without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  for (const path of [...samples, lettered]) {
    test(`${path}: every item and step shows, the boxes still tick, and the count is hidden`, async ({ page }) => {
      const s = pages.find((x) => pathOf(x) === path)!;
      await page.goto(path);
      for (const section of s.sections) {
        const box = page.locator('main section', { has: page.getByRole('heading', { level: 2, name: section.heading, exact: true }) });
        for (const li of await box.locator(':scope > ul > li').all()) await expect(li, section.heading).toBeVisible();
        for (const li of await box.locator('ol.svc-steps > li').all()) await expect(li, section.heading).toBeVisible();
      }
      for (const check of await page.locator('main .arc-check').all()) {
        await expect(check.locator('[data-tally]')).toBeHidden();
        await expect(check.locator('[data-clear]')).toBeHidden();
        await expect(check.locator('.safety')).toBeVisible();
        const first = check.locator('.arc-check__box').first();
        await first.check();
        await expect(first).toBeChecked();
      }
    });
  }
});

test.describe('teaching blocks with reduced motion', () => {
  for (const path of [...samples, lettered]) {
    test(`${path}: nothing below the head animates`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(path);
      const box = page.locator('main .arc-check__box').first();
      if (await box.count()) await box.check();
      const faq = page.locator('main article .svc-faqs summary').first();
      if (await faq.count()) await faq.click();
      const running = await page.evaluate(() => {
        const article = document.querySelector('main article')!;
        return document
          .getAnimations()
          .filter((a) => {
            const effect = a.effect as KeyframeEffect | null;
            const target = effect?.target;
            // The site's reduced-motion rule leaves 0.01 ms transitions: instant, not motion.
            return target instanceof Element && article.contains(target) && Number(effect!.getTiming().duration) > 1;
          })
          .map((a) => `${(a.effect as KeyframeEffect).target!.getAttribute('class') ?? ''}: ${a instanceof CSSTransition ? a.transitionProperty : a instanceof CSSAnimation ? a.animationName : 'script'}`);
      });
      expect(running).toEqual([]);
      const moving = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('main article *')]
          .filter((el) => {
            const cs = getComputedStyle(el);
            const long = (v: string) => v.split(',').some((d) => parseFloat(d) > 0.001);
            return (cs.animationName !== 'none' && long(cs.animationDuration)) || long(cs.transitionDuration);
          })
          .map((el) => el.getAttribute('class') ?? el.tagName)
          .slice(0, 5),
      );
      expect(moving).toEqual([]);
    });
  }
});

for (const js of [true, false]) {
  test.describe(`every service page at 320px, JavaScript ${js ? 'on' : 'off'}`, () => {
    test.use({ javaScriptEnabled: js, viewport: { width: 320, height: 568 } });
    test.beforeEach(({}, testInfo) => {
      test.skip(testInfo.project.name !== 'phone', 'runs once, in the phone project');
    });
    for (const s of pages) {
      test(`${pathOf(s)} fits 320px`, async ({ page }) => {
        await page.goto(pathOf(s));
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(overflow, 'horizontal overflow in px').toBeLessThanOrEqual(1);
        const wide = await page.evaluate(() =>
          [...document.querySelectorAll<HTMLElement>('main article *')]
            .filter((el) => !(el instanceof SVGElement && !(el instanceof SVGSVGElement)))
            .filter((el) => !el.closest('.arc-band'))
            .filter((el) => el.checkVisibility() && el.getBoundingClientRect().right > document.documentElement.clientWidth + 1)
            .map((el) => `${el.tagName.toLowerCase()}.${el.getAttribute('class') ?? ''}`)
            .slice(0, 5),
        );
        expect(wide).toEqual([]);
      });
    }
  });
}

test.describe('320px with text at 200%', () => {
  test.use({ viewport: { width: 320, height: 568 } });
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== 'phone', 'runs once, in the phone project');
  });
  for (const path of [...samples, lettered]) {
    // The article only: the teaching blocks and the sections between them. The header, the aside and the
    // diagram's view switch are measured by their own suites.
    test(`${path}: the article reflows with nothing past the edge`, async ({ page }) => {
      await page.goto(path);
      await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
      const wide = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('main article *')]
          .filter((el) => !(el instanceof SVGElement && !(el instanceof SVGSVGElement)))
          .filter((el) => !el.closest('.arc-band'))
          .filter((el) => el.checkVisibility() && el.getBoundingClientRect().right > document.documentElement.clientWidth + 1)
          .map((el) => `${el.tagName.toLowerCase()}.${el.getAttribute('class') ?? ''}`)
          .slice(0, 5),
      );
      expect(wide).toEqual([]);
    });
  }
});

test.describe('forced colours', () => {
  for (const path of forcedPages) {
    test(`${path}: panels, pins, ladder blocks, the body-area map and the load arrows stay visible`, async ({ page }, testInfo) => {
      await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' });
      await page.goto(path);
      expect(await page.evaluate(() => matchMedia('(forced-colors: active)').matches)).toBe(true);
      // The system colours as this browser resolves them.
      const sys = await page.evaluate(() => {
        // One fresh probe per colour: re-colouring one probe in place does not always restyle it here.
        const of = (c: string) => {
          const probe = document.createElement('div');
          probe.setAttribute('style', `forced-color-adjust: none; color: ${c}`);
          document.body.append(probe);
          const value = getComputedStyle(probe).color;
          probe.remove();
          return value;
        };
        return { text: of('CanvasText'), canvas: of('Canvas'), highlight: of('Highlight') };
      });
      const style = (selector: string) =>
        page.locator(selector).evaluateAll((els) =>
          els
            .filter((el) => el.getClientRects().length > 0)
            .map((el) => {
              const cs = getComputedStyle(el);
              const r = el.getBoundingClientRect();
              const sides = ['Top', 'Right', 'Bottom', 'Left'] as const;
              return { cls: el.getAttribute('class') ?? '', w: r.width, h: r.height, border: parseFloat(cs.borderTopWidth), edge: Math.min(...sides.map((side) => (cs.getPropertyValue(`border-${side.toLowerCase()}-style`) === 'none' ? 0 : parseFloat(cs.getPropertyValue(`border-${side.toLowerCase()}-width`))))), edgeColours: sides.map((side) => cs.getPropertyValue(`border-${side.toLowerCase()}-color`)), borderStyle: cs.borderTopStyle, borderColor: cs.borderTopColor, bg: cs.backgroundColor, color: cs.color, stroke: cs.stroke, strokeWidth: parseFloat(cs.strokeWidth), outline: parseFloat(cs.outlineWidth), outlineStyle: cs.outlineStyle, opacity: parseFloat(cs.opacity) };
            }),
        );

      // Panels and cards keep an edge.
      for (const el of await style('main article :is(.arc-check--panel, .arc-items--tiles > li, .arc-pair > .arc, .arc-pair > .arc-check-host > .arc, .arc-wall > .details, .arc-rung, .arc-strip__list > li, .arc-check__row)')) {
        // An edge on all four sides, so the card's shape survives without its tint.
        expect(el.edge, `${el.cls}: edge on every side`).toBeGreaterThanOrEqual(1);
        for (const c of el.edgeColours) expect([sys.text, sys.highlight], `${el.cls}: edge colour`).toContain(c);
      }
      // Pins: ringed in CanvasText on Canvas, or lit in Highlight.
      for (const el of await style('main article .arc-pin')) {
        expect(el.w, 'pin size').toBeGreaterThan(8);
        expect([sys.text, sys.highlight], `${el.cls}: pin ring`).toContain(el.borderColor);
        expect([sys.canvas, sys.highlight], `${el.cls}: pin fill`).toContain(el.bg);
      }
      for (const el of await style('main article .arc-pin--one')) expect(el.bg, 'the one marker is lit').toBe(sys.highlight);
      const pinned = page.locator('main article .arc-check__box[data-pin]').first();
      if (await pinned.count()) {
        const key = await pinned.getAttribute('data-pin');
        await pinned.check();
        await page.locator('h1').click();
        const [lit] = await style(`main article .arc-pin[data-pin="${key}"]`);
        expect(lit!.bg, 'a ticked sign lights its pin in Highlight').toBe(sys.highlight);
        const [legend] = await style(`main article .arc-check__legend > li[data-pin="${key}"] > .arc-key`);
        if (legend) expect(legend.bg, 'and its letter in the legend').toBe(sys.highlight);
        await pinned.uncheck();
      }
      // Ladder blocks: an edge in Highlight.
      for (const el of await style('main article .arc-stair__block')) {
        expect(el.border, 'ladder block edge').toBeGreaterThanOrEqual(2);
        expect(el.borderColor, 'ladder block edge colour').toBe(sys.highlight);
        expect(el.h, 'ladder block height').toBeGreaterThan(4);
      }
      // The body-area map: an outlined stage, and lit areas drawn with a stroke.
      for (const el of await style('main article .zone-map__stage')) {
        expect(el.outline, 'map stage outline').toBeGreaterThanOrEqual(1);
        expect(el.outlineStyle).not.toBe('none');
      }
      for (const el of await style('main article .zm-zone--lit')) {
        expect(el.stroke, 'lit area stroke').not.toBe('none');
        expect(el.strokeWidth, 'lit area stroke width').toBeGreaterThan(0);
      }
      // Load arrows: drawn on the diagram, which keeps its own colours on its own dark ground.
      for (const el of await style('main article .arc-load__arrow')) {
        expect(el.stroke, 'arrow stroke').not.toBe('none');
        expect(el.strokeWidth, 'arrow stroke width').toBeGreaterThan(0);
        expect(el.opacity).toBeGreaterThan(0.5);
      }
      const arrowGround = await page.locator('main article .arc-load svg').evaluateAll((els) => els.map((el) => getComputedStyle(el).forcedColorAdjust));
      for (const v of arrowGround) expect(v, 'the load picture keeps its colours').toBe('none');

      // The pictures for review: viewport shots only, down the article. In this browser an element or
      // full-page shot ends the forced-colours paint for the rest of the page, so each shot is followed
      // by a check that the page is still drawn in system colours.
      const heading = () => page.evaluate(() => getComputedStyle(document.querySelector('main h1')!).color);
      expect(await heading(), 'the title is drawn in CanvasText').toBe(sys.text);
      const { top, bottom, view } = await page.evaluate(() => {
        const r = document.querySelector('main article')!.getBoundingClientRect();
        return { top: r.top + scrollY, bottom: r.bottom + scrollY, view: innerHeight };
      });
      let shot = 0;
      for (let y = Math.max(0, top - 80); y < bottom; y += view - 120) {
        await page.evaluate((to) => window.scrollTo(0, to), y);
        const body = await page.screenshot({ animations: 'disabled' });
        expect(await heading(), `forced colours still hold after shot ${shot}`).toBe(sys.text);
        await testInfo.attach(`forced-colours ${testInfo.project.name}${path.replace(/\//g, '_')}-${String(shot).padStart(2, '0')}.png`, { body, contentType: 'image/png' });
        shot += 1;
      }
      expect(shot, 'shots down the article').toBeGreaterThan(0);
    });
  }

  test('the pages checked in forced colours show each kind of picture at least once', async ({ page }) => {
    const seen = new Set<string>();
    for (const path of forcedPages) {
      await page.goto(path);
      for (const [kind, selector] of [
        ['pins', 'main article .arc-pin'],
        ['ladder', 'main article .arc-stair__block'],
        ['zone map', 'main article .zone-map'],
        ['load arrows', 'main article .arc-load__arrow'],
      ] as const) {
        if (await page.locator(selector).count()) seen.add(kind);
      }
    }
    expect([...seen].sort()).toEqual(woundShown ? ['ladder', 'load arrows', 'pins', 'zone map'] : expect.arrayContaining(['ladder', 'load arrows', 'pins']));
  });
});
