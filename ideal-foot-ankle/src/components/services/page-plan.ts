/**
 * The plan of one service page below its head: its archetype, its sections as blocks (the recipe for the
 * archetype, settled against the page's scene and body areas, then checked), and, for each self-check
 * that draws pins, which spot each sign points at. ServiceArticle renders this plan; /service-plan.json
 * (src/pages/service-plan.json.ts) lists it for every page, for the tests and the pin audit.
 *
 * The plans are made for every page at once (plansFor), so that no two pages share one sequence of
 * blocks and two pages of one archetype differ in two blocks or more. A page that breaks a rule of the
 * plan (checkPlan, checkPictures) fails the build.
 */
import type { ZoneId } from '../../data/zones';
import { sceneFor } from '../../explain';
import { compactArea, type Box } from '../../explain/render';
import type { XScene, XState } from '../../explain/types';
import type { Service } from '../../lib/services';
import {
  SELFCHECK_MIN,
  URGENT_FIRST,
  assignArchetypes,
  capFor,
  bandsOf,
  checkPlan,
  choicesFor,
  cropsOf,
  featuresOf,
  firstMentions,
  fitPlan,
  groupsOf,
  leadOf,
  loadSplit,
  namedIn,
  planFor,
  rolesOf,
  sectionsOf,
  type Archetype,
  type Block,
  type Choice,
  type Features,
  type ListLook,
  type Section,
} from './archetypes';
import { zonesFor } from './service-helpers';
import {
  bandBox,
  bandLines,
  cardBox,
  checkBox,
  cropAround,
  fitBox,
  fitState,
  frames,
  framesBox,
  framingsAround,
  lineSpots,
  litIn,
  loadBox,
  nearProblem,
  overlapShare,
  problemAt,
  problemBox,
  problemBoth,
  signPins,
  stateForStep,
  stopBox,
  stripAround,
  MIN_COVER,
  MAX_EMPTY,
  artBox,
  artCover,
  cutsPanel,
  emptyBand,
  heldIn,
  type Framing,
  type Pt,
  type SignPins,
} from './teach';

export interface PagePlan {
  archetype: Archetype;
  features: Features;
  sections: Section[];
  blocks: Block[];
  /** The page's body areas (its own zones, or those of the conditions it is linked to). */
  zones: ZoneId[];
  scene: XScene | undefined;
  /** Every crop of the scene below the head, with its box: the blocks draw these boxes. */
  pictures: Picture[];
  /** True when the page's one picture repeats the explainer, as no framing could stand apart from it (picturesOf). */
  alone: boolean;
  /** The estimated heights of each pair's two cards, in page order (cardHeight). */
  heights: [number, number][];
}

/** A crop of the page's scene that a block draws. */
export interface Picture {
  /** The block's index in the plan. */
  block: number;
  /** The card of a pair (0 or 1), or the step of a stop. */
  part?: number;
  kind: 'check' | 'load' | 'fit' | 'notes' | 'picture' | 'stop' | 'band';
  box: Box;
  /** The states it shows (the pair band shows both). */
  states: XState[];
}

/*
  Pictures on one page never show the same framing twice, whatever states they show (checkPictures). The
  diagram at the top of the page (the explainer) counts as a picture too, as a reader sees it: the whole
  view on a desktop, the phone crop (compactArea) on a phone, and the drawing itself in either state
  (artBox: where the art is, inside the view). It stands above the page's own text, so it is near no
  block. Only the two tiles of one pair band show one framing, side by side, to compare the states.
  - any two pictures below the head overlap by at most SAME_STATE of their combined area (IoU);
  - a picture within NEAR blocks of another (at most one block between them, or in the same block)
    overlaps it by at most NEXT_TO, and is not a close-up inside it (or it inside the close-up): one box
    holding HELD of the other's area or more;
  - no picture repeats the explainer (copiesTop): it overlaps the desktop view, the phone crop and the
    drawing in each state it shows by at most EXPLAINER (IoU), and holds at most ART_HELD of that drawing;
  - a page that cannot keep any picture apart from the explainer (its problem fills the drawing) keeps
    one, the one that repeats it least (topShare), and no other.
*/
export const SAME_STATE = 0.25;
export const NEXT_TO = 0.15;
export const NEAR = 2;
export const HELD = 0.85;
export const EXPLAINER = 0.4;
export const ART_HELD = 0.5;

const GROUPS = ['condition', 'surgical', 'nonsurgical', 'diagnostic', 'wound'];
const planned = new WeakMap<Service[], Map<string, PagePlan>>();
/** The groups whose pages carry a self-check: their pages differ in two salient blocks, as one archetype's do. */
export const CHECKED_GROUPS = ['condition', 'wound'];
/**
 * A page whose one picture cannot stand apart from the explainer takes one that repeats it at most this
 * much more (topShare) than the least its choices offer.
 */
export const ALONE_SLACK = 0.08;
/** The blocks that open a page (lookOf): pages of one archetype never open with the same ones (openingOf). */
export const OPENING = 2;
/**
 * How a page opens: its first OPENING looks, where a section with its picture beside it or over it reads
 * as one kind ('fit'), since a reader sees the same heading and picture either way.
 */
export const openingOf = (looks: string[]): string =>
  looks
    .slice(0, OPENING)
    .map((l) => (l === 'beside' || l === 'over' ? 'fit' : l))
    .join(' ');
/**
 * The most pages of a group with self-checks (of n pages) whose self-check is tick tiles, with no picture
 * or map beside the signs (CAPPED_FORMS): capFor(n). Pages whose signs spread over the foot have only the
 * tiles and the map, so the map takes the rest.
 */
export const formCap = (n: number) => capFor(n);
export const CAPPED_FORMS = ['check:tiles'];

/** The plan of one page (worked out with every other page's, once per service list: plansFor). */
export function pagePlan(service: Service, all: Service[]): PagePlan {
  const plan = plansFor(all).get(service.id);
  if (!plan) throw new Error(`page-plan: no plan for ${service.id}`);
  return plan;
}

/**
 * The plans of every page. Each page takes the first of its archetype's choices (choicesFor: the
 * recipe's own first) whose blocks, once settled against the scene, stand apart from every other page's
 * (clash):
 *
 *   - no page shares its sequence of blocks;
 *   - a page of the same archetype differs from it in two blocks or more, at a glance too (looksAlike),
 *     and does not open with the same blocks (openingOf);
 *   - a page of the same archetype, or of the same group where the group's pages carry a self-check
 *     (CHECKED_GROUPS), stands SALIENT_APART from it in its salient blocks (salienceOf, salientApart);
 *   - a page of the same group differs from it at a glance;
 *   - in a group with self-checks, at most formCap of its pages set the self-check as tick tiles.
 *
 * Choices whose one picture cannot stand apart from the explainer (`alone`) come after every other, the
 * one that repeats it least first, and only those that repeat it at most ALONE_SLACK more than the least. The search places the page with the fewest choices left first and drops, from
 * the pages still to place, every choice that clashes with it (forward checking); when a page has none
 * left, it moves the last page placed on to its next choice. Where no plan for every page can be found,
 * the build fails and names the page that could not be told apart.
 */
export function plansFor(all: Service[]): Map<string, PagePlan> {
  const known = planned.get(all);
  if (known) return known;
  const out = new Map<string, PagePlan>();
  planned.set(all, out);
  const archetypes = assignArchetypes(all, (s) => zonesFor(s, all), (id) => sceneFor(id)?.kind);
  const pages = [...all].sort((a, b) => GROUPS.indexOf(a.data.group) - GROUPS.indexOf(b.data.group) || a.data.order - b.data.order);
  const listed = pages.map((service) => {
    const archetype = archetypes.get(service.id) ?? 'diagram';
    const zones = zonesFor(service, all);
    const features = featuresOf(service, all, zones);
    const first = { urgentFirst: archetype === 'map' && URGENT_FIRST(service) };
    const sections = sectionsOf(service);
    const lists = sections.filter((x) => x.kind === 'list' && !x.urgent);
    const roles = rolesOf(sections);
    const has = {
      urgent: sections.some((x) => x.urgent),
      plain: true,
      fit: lists.some((x) => roles.get(x.index) === 'fit'),
      notes: lists.some((x) => roles.get(x.index) === 'notes'),
      check: lists.some((x) => roles.get(x.index) === 'signs' && (service.data.group === 'condition' || service.data.group === 'wound') && (x.items?.length ?? 0) >= SELFCHECK_MIN),
      causes: lists.some((x) => roles.get(x.index) === 'causes'),
    };
    const page = pageOf(service, all, archetype);
    const choices = choicesFor(archetype, features, first, has);
    // The page's options, in the order of its choices, each distinct sequence once; worked out as the
    // search needs them. Options whose one picture repeats the explainer come after every other, the one
    // that repeats it least first.
    const options: Option[] = [];
    const alone: { option: Option; share: number; at: number }[] = [];
    const seen = new Set<string>();
    let next = 0;
    const option = (k: number): Option | undefined => {
      while (options.length <= k && next < choices.length) {
        const plan = page(choices[next++]!);
        if (!plan) continue;
        const signature = signatureOf(plan.blocks);
        const looks = looksOf(plan.blocks);
        const salient = salienceOf(plan);
        const key = `${signature.join(' ')}|${looks.join(' ')}|${salient.join(' ')}`;
        if (seen.has(key)) continue;
        seen.add(key);
        const o = { plan, signature, looks, salient, opening: openingOf(looks) };
        if (plan.alone && plan.scene) alone.push({ option: o, share: Math.max(...plan.pictures.map((x) => topShare(x.box, x.states, topOf(plan.scene!)))), at: alone.length });
        else options.push(o);
      }
      // Of those, only the ones that repeat it little more than the least (ALONE_SLACK).
      if (options.length <= k && next >= choices.length && alone.length) {
        const least = Math.min(...alone.map((x) => x.share));
        options.push(...alone.splice(0).filter((x) => x.share <= least + ALONE_SLACK).sort((x, y) => x.share - y.share || x.at - y.at).map((x) => x.option));
      }
      return options[k];
    };
    return { slug: service.id, archetype, group: service.data.group, option };
  });
  // Every page's options, worked out once: the search filters them as it places pages.
  const info = listed.map((p) => {
    const all: Option[] = [];
    while (p.option(all.length)) all.push(p.option(all.length)!);
    return { ...p, all };
  });
  type Page = (typeof info)[number];
  const inGroup = new Map<string, number>();
  for (const p of info) inGroup.set(p.group, (inGroup.get(p.group) ?? 0) + 1);
  // The self-check's form, counted per group where the group's pages carry one (formCap).
  const formOf = (p: Page, o: Option) => (CHECKED_GROUPS.includes(p.group) && CAPPED_FORMS.includes(o.salient[0]!) ? `${p.group} ${o.salient[0]}` : null);

  const clash = (p: Page, a: Option, q: Page, b: Option): boolean => {
    if (a.signature.join(' ') === b.signature.join(' ')) return true;
    const archetype = p.archetype === q.archetype;
    const group = p.group === q.group;
    if (archetype && (differences(a.signature, b.signature) < 2 || looksAlike(a.looks, b.looks) || a.opening === b.opening)) return true;
    if ((archetype || (group && CHECKED_GROUPS.includes(p.group))) && salientApart(a.salient, b.salient) < SALIENT_APART) return true;
    return group && looksAlike(a.looks, b.looks);
  };

  // Backtracking with forward checking: the page with the fewest options left goes next, and takes the
  // first of them (its archetype's recipe first, pictures that repeat the explainer last); placing it
  // drops every option of the pages still to place that it clashes with, and a form once at its cap.
  const n = info.length;
  const picks: number[] = new Array(n).fill(-1);
  const forms = new Map<string, number>();
  let tries = 0;
  let stuck = { depth: -1, page: -1, picks: [] as number[] };
  const place = (left: number[][], depth: number): boolean => {
    let i = -1;
    for (let j = 0; j < n; j++) if (picks[j]! < 0 && (i < 0 || left[j]!.length < left[i]!.length)) i = j;
    if (i < 0) return true;
    const p = info[i]!;
    for (const k of left[i]!) {
      if ((tries += 1) > PLAN_TRIES) throw new Error(`page-plan: no plan for every page was found within ${PLAN_TRIES} tries (${info[stuck.page]?.slug ?? p.slug} is the hardest to place)`);
      const o = p.all[k]!;
      const form = formOf(p, o);
      if (form) forms.set(form, (forms.get(form) ?? 0) + 1);
      picks[i] = k;
      const full = (q: Page, b: Option) => {
        const f = formOf(q, b);
        return f !== null && (forms.get(f) ?? 0) >= formCap(inGroup.get(q.group)!);
      };
      const next: number[][] = [];
      let wiped = -1;
      for (let j = 0; j < n && wiped < 0; j++) {
        if (picks[j]! >= 0) next[j] = left[j]!;
        else {
          const q = info[j]!;
          next[j] = left[j]!.filter((kq) => !clash(p, o, q, q.all[kq]!) && !full(q, q.all[kq]!));
          if (!next[j]!.length) wiped = j;
        }
      }
      if (wiped >= 0 && depth > stuck.depth) stuck = { depth, page: wiped, picks: [...picks] };
      if (wiped < 0 && place(next, depth + 1)) return true;
      picks[i] = -1;
      if (form) forms.set(form, forms.get(form)! - 1);
    }
    return false;
  };
  if (!place(info.map((p) => p.all.map((_, k) => k)), 0)) {
    const p = info[stuck.page] ?? info[0]!;
    const tried = [...new Set(p.all.map((o) => o.looks.join(' > ')))];
    const others = stuck.picks
      .flatMap((k, j) => (k >= 0 ? [{ q: info[j]!, o: info[j]!.all[k]! }] : []))
      .filter(({ q }) => q.archetype === p.archetype || q.group === p.group)
      .map(({ q, o }) => `${q.slug} (${q.archetype}): ${o.looks.join(' > ')} | ${o.salient.join(' ')}`);
    throw new Error(`page-plan: ${p.slug} cannot be told apart from the other ${p.archetype} or ${p.group} pages\n  tried:\n    ${tried.join('\n    ')}\n  taken:\n    ${others.join('\n    ')}`);
  }
  info.forEach((p, i) => out.set(p.slug, p.all[picks[i]!]!.plan));
  return out;
}

/** A page's plan for one choice, with its sequence of blocks, of looks, its opening and its salient blocks (plansFor). */
interface Option {
  plan: PagePlan;
  signature: string[];
  looks: string[];
  salient: string[];
  opening: string;
}

/**
 * What a reader takes in first on a page below the head, weighted (SALIENT_WEIGHTS): in full, the
 * self-check's form (on a page without one, the looks of its first two blocks), the first picture (its
 * kind and the block it stands in) and the steps' look; at half, the causes' look, the urgent look and
 * the questions' look. Pages of one archetype, and of a group whose pages carry a self-check, differ by
 * SALIENT_APART or more (salientApart): two of the first three, or one of them and two of the rest.
 */
export function salienceOf(plan: Pick<PagePlan, 'blocks' | 'pictures'>): string[] {
  const check = plan.blocks.flatMap((b) => (b.type === 'list' && b.look === 'selfcheck' ? [b.form ?? 'side'] : b.type === 'pair' && b.looks.includes('selfcheck') ? ['card'] : []))[0];
  const lead = check ? `check:${check}` : `lead:${looksOf(plan.blocks).slice(0, 2).join('>')}`;
  const first = [...plan.pictures].sort((p, q) => p.block - q.block)[0];
  const steps = plan.blocks.find((b) => b.type === 'steps');
  const body = steps?.type === 'steps' ? (steps.stops.length ? `${steps.look}+stops` : steps.look) : 'none';
  // The causes list, as rolesOf names it.
  const causes = plan.blocks.find((b) => b.type === 'list' && /cause|makes it worse|stall/i.test(b.section.heading));
  const urgent = plan.blocks.find((b) => b.type === 'urgent');
  const faqs = plan.blocks.find((b) => b.type === 'faqs');
  return [
    lead,
    first ? `picture:${first.kind}@${first.block}` : 'picture:none',
    `steps:${body}`,
    `causes:${causes?.type === 'list' ? causes.look : 'none'}`,
    `urgent:${urgent?.type === 'urgent' ? urgent.look : 'none'}`,
    `faqs:${faqs?.type === 'faqs' ? faqs.look : 'none'}`,
  ];
}

/** The weight of each salient block (salienceOf): the first three in full, the rest at half. */
export const SALIENT_WEIGHTS = [1, 1, 1, 0.5, 0.5, 0.5];
/** How far apart, by those weights, pages of one archetype or of a group with self-checks stand. */
export const SALIENT_APART = 2;
/** How far apart two pages' salient blocks stand: the weights of the blocks that differ. */
export const salientApart = (a: string[], b: string[]): number => SALIENT_WEIGHTS.reduce((n, w, i) => n + (a[i] === b[i] ? 0 : w), 0);

/** The most choices plansFor tries, over every page, before it gives up. */
const PLAN_TRIES = 400000;

/** A block as the plan's sequence names it: its type, then its look (or band kind, or the pair's looks), then its form. */
export const signatureOf = (blocks: Block[]): string[] =>
  blocks.map((b) => {
    const look = b.type === 'pair' ? b.looks.join('+') : b.type === 'band' ? b.kind : 'look' in b ? b.look : '';
    const form = b.type === 'list' ? (b.form ?? '') : '';
    return [b.type, look, form].join(':');
  });

/**
 * A block as a reader sees it at a glance: what kind of thing stands there, not its typography. The
 * typographic list looks (tiles, pills, rows, index), the urgent looks and the questions' looks read
 * alike; a self-check reads by its form; a list beside or under a crop by where the crop stands; steps by
 * their shape, and a track or rail by whether it shows crops.
 */
export function lookOf(b: Block): string {
  switch (b.type) {
    case 'faqs':
      return 'questions';
    case 'urgent':
      return 'urgent';
    case 'band':
      return b.kind === 'pair' ? 'band-pair' : 'band-line';
    case 'pair':
      return 'cards';
    case 'prose':
      return 'text';
    case 'steps':
      if (b.look === 'ladder' || b.look === 'grid') return b.look;
      if (b.look === 'rows') return 'text';
      return b.stops.length ? 'stops' : 'rail';
    case 'list':
      if (b.look === 'selfcheck') return b.form === 'panel' ? 'check-panel' : b.form === 'side' ? 'check-side' : b.form === 'map' ? 'map' : b.form === 'card' ? 'cards' : 'ticks';
      if (b.look === 'map' || b.look === 'load') return b.look;
      if ((b.look === 'fit' || b.look === 'notes') && !b.bare) return b.form === 'over' || b.form === 'strip' ? 'over' : 'beside';
      if (b.look === 'picture') return 'beside';
      return 'text';
  }
}

export const looksOf = (blocks: Block[]): string[] => blocks.map(lookOf);

/** The fewest edits (a block added, dropped or changed) that turn one sequence into the other. */
export function editDistance(a: string[], b: string[]): number {
  let row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j]! + 1, next[j - 1]! + 1, row[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length]!;
}

/**
 * Two pages look alike at a glance when one sequence of looks (lookOf) is a single edit (a block added,
 * dropped or changed) from the other. Pages of one archetype never do; a page stands apart so from the
 * pages of its group too where its choices allow, and never shares one's whole sequence of looks.
 */
export const looksAlike = (a: string[], b: string[]): boolean => editDistance(a, b) < 2;

/** The places where two sequences differ (a block one has and the other lacks counts as a difference). */
export function differences(a: string[], b: string[]): number {
  let n = Math.abs(a.length - b.length);
  for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] !== b[i]) n += 1;
  return n;
}

/**
 * One page's plan for a choice: the recipe, settled against the scene, its pictures and its pairs, then
 * checked. Choices that come to the same blocks before the pictures are settled share one result. A
 * choice under which no crop of the scene can be framed at all is no choice for the page (null).
 */
function pageOf(service: Service, all: Service[], archetype: Archetype): (choice: Choice) => PagePlan | null {
  const { data } = service;
  const slug = service.id;
  const zones = zonesFor(service, all);
  const sections = sectionsOf(service);
  const features = featuresOf(service, all, zones);
  const scene = sceneFor(slug);
  const spread = new Map<number, boolean>();
  const line = scene ? lineFor(scene, bandLines(service.body ?? '', data.atAGlance)) : null;
  const framedKinds = new Map<'pair' | 'line', boolean>();
  const planScene = scene
    ? {
        stepState: (title: string) => stateForStep(scene, title),
        fitState: fitState(scene),
        line,
        framed: (kind: 'pair' | 'line') => framedKinds.get(kind) ?? framedKinds.set(kind, bandSlot(scene, kind, line).boxes.length > 0).get(kind)!,
        spreads: (section: Section) => spread.get(section.index) ?? spread.set(section.index, pinsOf(section, scene).spread).get(section.index)!,
      }
    : undefined;
  const urgentFirst = archetype === 'map' && URGENT_FIRST(service);
  // The fit items that carry a condition chip, as FitList draws them (ServiceArticle, conditionsBy).
  const chips = (section: Section) => firstMentions((section.items ?? []).map((item) => namedIn(item, service, all, { groups: ['condition'], asSubject: true }))).map((x) => x.length > 0);
  const done = new Map<string, PagePlan | null>();
  return (choice) => {
    const blocks = fitPlan(planFor(archetype, sections, features, choice, { urgentFirst }), planScene, { zones: zones.length });
    const key = JSON.stringify(blocks.map((b) => [signatureOf([b])[0], b.type === 'steps' ? b.stops : null, b.type === 'band' ? b.line : null]));
    const known = done.get(key);
    if (known !== undefined) return known;
    const settled = scene ? picturesOf(blocks, scene) : { blocks, pictures: [], alone: false };
    if (scene && !settled.pictures.length) {
      done.set(key, null);
      return null;
    }
    const balanced = settled.blocks.map((b): Block => (b.type === 'pair' ? { ...b, stack: !sideBySide(b, chips) } : b));
    checkPlan(slug, balanced, sections, { scene: Boolean(scene), faqs: data.faqs.length, escalates: features.escalates });
    if (scene) checkPictures(slug, settled.pictures, scene, settled.alone);
    const heights = balanced.flatMap((b) => (b.type === 'pair' ? [cardHeights(b, chips)] : []));
    const plan: PagePlan = { archetype, features, sections, blocks: balanced, zones, scene, pictures: settled.pictures, alone: settled.alone, heights };
    done.set(key, plan);
    return plan;
  };
}

/** The problem as the states a picture shows draw it: the box every picture must frame. */
const focusOf = (scene: XScene, states: XState[]): Box => (states.length > 1 ? problemBoth(scene) : problemBox(scene, states[0]!));

/* ---------------------------------------------------------------- pictures */

/** A picture a block asks for: its place, what it shows, and its framings (the block's own first). */
interface Slot {
  block: number;
  part?: number;
  kind: Picture['kind'];
  states: XState[];
  boxes: Box[];
  /** Its framings that repeat the explainer (EXPLAINER): only for a page that can keep no other picture. */
  close: Box[];
  /** How much the block loses without it (a self-check's pins and a load picture's arrows need theirs). */
  weight: number;
}

/** The aspect of the wide crop over "Who it may help" in its 'over' form. */
export const FIT_OVER = 2.4;

/*
  What a block loses without its picture: a self-check its pins, a load picture its arrows; a band asked
  for by the plan goes before one card's crop of a pair (the card keeps its list), not before both.
*/
const WEIGHT: Record<Picture['kind'], number> = { check: 6, load: 5, band: 4.5, fit: 4, notes: 4, picture: 4, stop: 2 };

/** The most framings a picture tries (page-plan's search grows with their product). */
const MAX_FRAMINGS = 24;

/**
 * A picture's framings in the order the search tries them: the block's own framing and those nearest its
 * size first, the focus in the middle before at a side, and the better filled with art first (a box
 * that is half empty stage gives way to a fuller one of about its size). The own box is tried only when
 * the art fills it (MIN_COVER); a picture whose every framing is empty has none.
 */
function ladder(scene: XScene, states: XState[], own: Box, others: Framing[]): { boxes: Box[]; close: Box[] } {
  const size = (b: Box) => Math.log(b[2] * b[3]);
  const cost = (f: Framing) =>
    Math.abs(size(f.box) - size(own)) + (f.at[0] === 0.5 && f.at[1] === 0.5 ? 0 : 0.35) + (1 - f.cover) * 1.5 - (overlapShare(f.box, own) > 0.97 ? 0.3 : 0);
  const sorted = [...others].sort((p, q) => cost(p) - cost(q)).map((f) => f.box);
  // Only framings that stand apart from the explainer are searched; the rest wait for a page that keeps no other.
  const top = topOf(scene);
  const apart = (b: Box) => !copiesTop(b, states, top);
  return { boxes: sorted.filter(apart).slice(0, MAX_FRAMINGS), close: sorted.filter((b) => !apart(b)).slice(0, 4) };
}

/**
 * The framings, with the block's own box among them when it frames the focus and cuts through no picture
 * within the picture (and the art fills it, or no other framing is left: the own box then stands, the
 * search weighing how little it is filled).
 */
function withOwn(scene: XScene, states: XState[], own: Box, focus: Box, others: Framing[], pts: Pt[] = [], room = 0.04): Framing[] {
  const cover = Math.min(...states.map((st) => artCover(scene, st, own)));
  const full = cover >= MIN_COVER && Math.max(...states.map((st) => emptyBand(scene, st, own))) <= MAX_EMPTY;
  const fits = framesBox(own, focus) && pts.every((p) => frames(own, p, room)) && !cutsPanel(scene, own) && (full || !others.length);
  return fits && !others.some((f) => overlapShare(f.box, own) > 0.97) ? [{ box: own, scale: 0, at: [0.5, 0.5], cover }, ...others] : others;
}

/** The line a band sets: the first that stands alone and whose named spots a line band can show with the problem. */
function lineFor(scene: XScene, lines: string[]): string | null {
  if (!litIn(scene, 'b')) return null;
  return lines.find((line) => bandSlot(scene, 'line', line).boxes.length > 0) ?? null;
}

/** The band's framings: the pair at 3:2 around the problem in both states; the line at 16:9, holding the spots its line names. */
function bandSlot(scene: XScene, kind: 'pair' | 'line', line: string | null): { states: XState[]; boxes: Box[]; close: Box[] } {
  const states: XState[] = kind === 'pair' ? ['a', 'b'] : ['b'];
  const spots: Pt[] = kind === 'line' && line ? lineSpots(scene, line) : [];
  const own = kind === 'line' && spots.length ? cropAround(scene, [...nearProblem(scene), ...spots], { aspect: 16 / 9, min: 0.55, pad: 0.1 }, problemBox(scene, 'b')) : bandBox(scene, kind);
  const focus = focusOf(scene, states);
  return { states, ...ladder(scene, states, own, withOwn(scene, states, own, focus, framingsAround(scene, states, own[2] / own[3], focus, { pts: spots, room: 0.08 }), spots, 0.08)) };
}

/** The framings worked out for a scene, by what they were asked for: plansFor asks for the same ones often. */
const framed = new WeakMap<XScene, Map<string, { boxes: Box[]; close: Box[] }>>();
const memo = (scene: XScene, key: unknown[], make: () => { boxes: Box[]; close: Box[] }) => {
  let known = framed.get(scene);
  if (!known) framed.set(scene, (known = new Map()));
  const k = JSON.stringify(key);
  let got = known.get(k);
  if (!got) known.set(k, (got = make()));
  return got;
};

/** The pictures the blocks ask for, in page order, each with its framings. */
function slotsOf(blocks: Block[], scene: XScene): Slot[] {
  const fit = fitState(scene);
  const slots: Slot[] = [];
  const add = (s: Omit<Slot, 'weight'>) => slots.push({ ...s, weight: WEIGHT[s.kind] });
  const around = (states: XState[], own: Box, focus: Box, o: Parameters<typeof framingsAround>[4] = {}) =>
    memo(scene, ['around', states, own, focus, o], () => ladder(scene, states, own, withOwn(scene, states, own, focus, framingsAround(scene, states, own[2] / own[3], focus, o), o.pts ?? [], o.room)));
  blocks.forEach((b, i) => {
    if (b.type === 'list') {
      if (b.look === 'selfcheck' && (b.form === 'side' || b.form === 'panel')) {
        const pins = pinsOf(b.section, scene);
        if (!pins.spread) {
          const at = pins.pins.map((p) => p.at);
          // The pins keep a tenth of the box to spare: each is about a tenth of the crop across.
          add({ block: i, kind: 'check', states: ['b'], ...around(['b'], checkBox(scene, at), problemBox(scene, 'b'), { pts: at, room: 0.1, pad: 0.07 }) });
        }
      }
      if (b.look === 'load') {
        const { left, right } = loadSplit(groupsOf(b.section));
        const own = loadBox(scene, Math.max(left, right));
        // The arrows need room at both sides: the problem stays near the middle across, and the view
        // never closer than about half the diagram.
        add({ block: i, kind: 'load', states: ['b'], ...around(['b'], own, problemBox(scene, 'b'), { pts: [problemAt(scene)], pad: 0.12, least: 0.42, across: [0.35, 0.5, 0.65] }) });
      }
      if (b.look === 'fit') {
        const own = b.form === 'over' ? cropAround(scene, [], { aspect: FIT_OVER, min: 0.6, pad: 0.04 }, problemBox(scene, fit)) : fitBox(scene, fit);
        add({ block: i, kind: 'fit', states: [fit], ...around([fit], own, problemBox(scene, fit)) });
      }
      if (b.look === 'notes') {
        const own = b.form === 'side' ? cropAround(scene, [], { aspect: 1, min: 0.42, pad: 0.06 }, problemBox(scene, 'b')) : stripAround(scene);
        add({ block: i, kind: 'notes', states: ['b'], ...around(['b'], own, problemBox(scene, 'b')) });
      }
      if (b.look === 'picture') add({ block: i, kind: 'picture', states: ['b'], ...around(['b'], pictureBox(scene), problemBox(scene, 'b')) });
    }
    if (b.type === 'pair')
      b.looks.forEach((look, part) => {
        if (look !== 'fit' && look !== 'notes') return;
        const state = look === 'fit' ? fit : 'b';
        add({ block: i, part, kind: look, states: [state], ...around([state], cardBox(scene, state), problemBox(scene, state)) });
      });
    if (b.type === 'steps')
      for (const st of b.stops) add({ block: i, part: st.step, kind: 'stop', states: [st.state], ...around([st.state], stopBox(scene, st.state), problemBox(scene, st.state)) });
    if (b.type === 'band') add({ block: i, kind: 'band', states: b.kind === 'pair' ? ['a', 'b'] : ['b'], ...memo(scene, ['band', b.kind, b.line ?? null], () => bandSlot(scene, b.kind, b.line ?? null)) });
  });
  return slots;
}

/** A picture as the rules see it. */
type Seen = Pick<Picture, 'box' | 'states' | 'block' | 'kind'>;

/**
 * The diagram at the top of the page, as a reader sees it: the whole view on a desktop, the phone crop on
 * a phone (compactArea, in the scene's own frame), and the drawing itself, where each state's art is.
 */
export interface Top {
  view: Box;
  phone: Box;
  art: Record<XState, Box>;
}

const tops = new WeakMap<XScene, Top>();
export function topOf(scene: XScene): Top {
  const known = tops.get(scene);
  if (known) return known;
  const top: Top = { view: scene.view, phone: compactArea(scene), art: { a: artBox(scene, 'a'), b: artBox(scene, 'b') } };
  tops.set(scene, top);
  return top;
}

/**
 * Why a crop repeats the explainer, or null when it stands apart: it overlaps the desktop view, the phone
 * crop or the drawing (in a state it shows) by more than EXPLAINER, or holds more than ART_HELD of that
 * drawing. A crop that stands apart is a close-up of a part of the drawing, not the drawing again.
 */
export function copiesTop(box: Box, states: XState[], top: Top): string | null {
  const view = overlapShare(box, top.view);
  if (view > EXPLAINER) return `shows nearly the explainer's whole view (${view.toFixed(2)} of it)`;
  const phone = overlapShare(box, top.phone);
  if (phone > EXPLAINER) return `shows nearly the explainer's phone picture (${phone.toFixed(2)} of it)`;
  for (const s of states) {
    const art = overlapShare(box, top.art[s]);
    if (art > EXPLAINER) return `shows nearly the explainer's whole drawing (${art.toFixed(2)} of it, state ${s})`;
    const held = heldIn(top.art[s], box);
    if (held > ART_HELD) return `holds ${held.toFixed(2)} of the explainer's drawing (state ${s})`;
  }
  return null;
}

/** How far a crop repeats the explainer, as one number (above EXPLAINER: it does; copiesTop). */
export function topShare(box: Box, states: XState[], top: Top): number {
  return Math.max(
    overlapShare(box, top.view),
    overlapShare(box, top.phone),
    ...states.flatMap((s) => [overlapShare(box, top.art[s]), (heldIn(top.art[s], box) * EXPLAINER) / ART_HELD]),
  );
}

/** The share of the smaller box that lies inside the larger. */
function heldShare(a: Box, b: Box): number {
  const w = Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0]);
  const h = Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]);
  if (w <= 0 || h <= 0) return 0;
  return (w * h) / Math.min(a[2] * a[3], b[2] * b[3]);
}

/** Why two pictures on a page repeat one another, or null when they do not (the rules above SAME_STATE). */
export function repeats(p: Seen, q: Seen): string | null {
  const share = overlapShare(p.box, q.box);
  if (share > SAME_STATE) return `${p.kind} and ${q.kind} show nearly the same view (${share.toFixed(2)} of their area)`;
  // The explainer stands above the page's own text, not beside a block: it is never near one.
  const near = Math.abs(p.block - q.block) <= NEAR;
  if (near && share > NEXT_TO) return `${p.kind} and ${q.kind} sit close and show nearly the same view (${share.toFixed(2)})`;
  if (near && heldShare(p.box, q.box) >= HELD) return `${p.kind} and ${q.kind} sit close and one is a close-up inside the other (${heldShare(p.box, q.box).toFixed(2)})`;
  return null;
}

/**
 * The pictures a plan draws, with their boxes (teach.ts), in page order, and the blocks as they draw
 * them. Every picture frames the problem as its state draws it; no two repeat one another, nor the
 * explainer (repeats). The framings are searched together: the most pictures kept (weighed by what their
 * blocks lose without them), then the framings nearest each block's own. A picture with no framing of its
 * own is left out: a self-check without its crop is tick tiles, a load picture tiles, a plain picture
 * rows; fit and notes keep their look with no crop (bare); a stop or the band is dropped. A page keeps at
 * least one picture: when none can stand apart from the explainer, the one that overlaps it least.
 */
export function picturesOf(blocks: Block[], scene: XScene): { blocks: Block[]; pictures: Picture[]; alone: boolean } {
  const slots = slotsOf(blocks, scene);
  if (!slots.length) return { blocks, pictures: [], alone: false };
  const band = slots.find((s) => s.kind === 'band');
  const top = topOf(scene);

  type Pick = { slot: Slot; box: Box | null; rank: number };
  let best: { score: number; picks: Pick[] } | null = null;
  // Once with the band and once without it (a dropped band moves the blocks after it up by one).
  for (const keepBand of band ? [true, false] : [true]) {
    const at = (s: Slot) => (!keepBand && band && s.block > band.block ? s.block - 1 : s.block);
    const picks: Pick[] = [];
    let steps = 0;
    const walk = (k: number, score: number) => {
      if ((steps += 1) > 60000) return;
      const left = slots.slice(k).reduce((n, s) => n + s.weight * 1000, 0);
      if (best && score + left <= best.score) return;
      if (k === slots.length) {
        if (picks.some((p) => p.box) && (!best || score > best.score)) best = { score, picks: [...picks] };
        return;
      }
      const slot = slots[k]!;
      const forced = slot === band ? keepBand : undefined;
      if (forced !== false)
        slot.boxes.forEach((box, rank) => {
          const here: Seen = { ...slot, box, block: at(slot) };
          if (copiesTop(box, slot.states, top)) return;
          if (picks.some((p) => p.box && repeats(here, { ...p.slot, box: p.box, block: at(p.slot) }))) return;
          picks.push({ slot, box, rank });
          walk(k + 1, score + slot.weight * 1000 - rank * 10);
          picks.pop();
        });
      if (forced !== true) {
        picks.push({ slot, box: null, rank: 0 });
        walk(k + 1, score);
        picks.pop();
      }
    };
    walk(0, 0);
  }
  let alone = false;
  let picks = (best as { picks: Pick[] } | null)?.picks;
  if (!picks) {
    // No picture stands apart from the explainer: keep the one that overlaps it least (ties: the block that loses most without it).
    const all = slots.flatMap((slot) => [...slot.boxes, ...slot.close].map((box, rank) => ({ slot, box, rank, o: topShare(box, slot.states, top) })));
    const one = all.sort((p, q) => p.o - q.o || q.slot.weight - p.slot.weight || p.rank - q.rank)[0];
    picks = slots.map((slot) => ({ slot, box: one && slot === one.slot ? one.box : null, rank: 0 }));
    alone = Boolean(one);
  }

  const dropped = picks.filter((p) => !p.box).map((p) => p.slot);
  const gone = (i: number, part?: number) => dropped.some((s) => s.block === i && s.part === part);
  const out = blocks
    .map((b, i): Block | null => {
      if (b.type === 'band') return gone(i) ? null : b;
      if (b.type === 'steps') return { ...b, stops: b.stops.filter((st) => !gone(i, st.step)) };
      if (b.type === 'pair') return b.looks.some((_, part) => gone(i, part)) ? { ...b, bare: [gone(i, 0), gone(i, 1)] } : b;
      if (b.type === 'list' && gone(i)) {
        if (b.look === 'selfcheck') return { ...b, form: 'tiles' };
        if (b.look === 'load') return { ...b, look: 'tiles' };
        if (b.look === 'picture') return { ...b, look: 'rows' as ListLook };
        return { ...b, bare: true };
      }
      return b;
    })
    .filter((b): b is Block => b !== null);
  const shift = (i: number) => i - dropped.filter((s) => s.kind === 'band' && s.block < i).length;
  const pictures = picks.filter((p) => p.box).map((p): Picture => ({ block: shift(p.slot.block), ...(p.slot.part !== undefined ? { part: p.slot.part } : {}), kind: p.slot.kind, box: p.box!, states: p.slot.states }));
  return { blocks: out, pictures, alone };
}

/** The picture beside a list (ArcList's picture look): a square around the problem, in the problem state. */
export const pictureBox = (scene: XScene): Box =>
  cropAround(scene, [problemAt(scene)], { aspect: 1, min: Math.max(scene.tile[2], scene.tile[3]) / scene.view[2], pad: 0.12 });

/**
 * Checks a page's pictures at build time: each frames the whole problem as its state draws it (its shape
 * and glow, with FRAME_PAD of the box to spare on every side), and no two repeat one another, nor the
 * explainer (repeats); `alone`: the page's one picture, which no framing could keep apart from the explainer.
 */
export function checkPictures(slug: string, pictures: Picture[], scene: XScene, alone = false): void {
  for (const p of pictures) {
    if (!framesBox(p.box, focusOf(scene, p.states))) throw new Error(`pictures: ${slug} ${p.kind} crop ${p.box.join(' ')} cuts off the problem ${focusOf(scene, p.states).join(' ')}`);
  }
  if (alone && pictures.length > 1) throw new Error(`pictures: ${slug} keeps ${pictures.length} pictures beside one that repeats the explainer`);
  const top = topOf(scene);
  if (!alone)
    for (const p of pictures) {
      const why = copiesTop(p.box, p.states, top);
      if (why) throw new Error(`pictures: ${slug} ${p.kind} ${why}`);
    }
  for (let i = 0; i < pictures.length; i++)
    for (let j = i + 1; j < pictures.length; j++) {
      const why = repeats(pictures[i]!, pictures[j]!);
      if (why) throw new Error(`pictures: ${slug} ${why}`);
    }
}

/* ---------------------------------------------------------------- pairs */

/**
 * Two cards stand side by side only when their heights, as set at desktop width, differ by less than
 * PAIR_EVEN of the taller one; else they stack. The heights are estimated from what each card holds
 * (cardHeight), so a short card never stands half empty beside a long one. The tests hold the drawn
 * cards to 30%: PAIR_EVEN leaves room for the estimate.
 */
export const PAIR_EVEN = 0.24;

/**
 * A card of a pair at desktop width, in px: its padding and the gap between its parts, a line of its
 * title, its crop, and, per list, the characters on a line, the line height and what each item adds.
 */
const CARD = { pad: 48, gap: 22, title: 53, titleChars: 17, crop: 241, fit: { chars: 44, line: 24.5, item: 33, chip: 52 }, notes: { chars: 40, line: 26.3, gap: 16, label: 21 } };

/** The rough height of one card of a pair at desktop width, in px (chips: the fit items that carry a condition chip). */
export function cardHeight(section: Section, look: ListLook, bare: boolean, chips: boolean[] = []): number {
  const lines = (text: string, chars: number) => Math.max(1, Math.ceil(text.length / chars));
  const groups = groupsOf(section);
  const labels = groups.filter((g) => g.label).length;
  const all = groups.flatMap((g) => g.items);
  const body = (section.body ?? '').length ? lines(section.body ?? '', 52) * 24 + 16 : 0;
  if (look === 'fit' || look === 'notes') {
    const crop = bare ? 0 : CARD.crop;
    const title = lines(section.heading, CARD.titleChars) * CARD.title;
    if (look === 'fit') {
      const { chars, line, item, chip } = CARD.fit;
      const list = all.reduce((n, t, i) => n + lines(t, chars) * line + item + (chips[i] ? chip : 0), 0);
      const parts = 2 + (bare ? 0 : 1) + (body ? 1 : 0);
      return CARD.pad + (parts - 1) * CARD.gap + title + crop + list + body;
    }
    const { chars, line, gap, label } = CARD.notes;
    const list = groups.reduce((n, g) => n + (g.label ? label : 0) + g.items.reduce((m, t) => m + lines(t, chars) * line, 0) + Math.max(0, g.items.length - 1) * gap, 0);
    const parts = 1 + (bare ? 0 : 1) + groups.length + labels + (body ? 1 : 0);
    return CARD.pad + (parts - 1) * CARD.gap + title + crop + list + body;
  }
  const chars = 52;
  const head = 2 * 53 + 24 + 24 + 32;
  let list = 0;
  if (look === 'selfcheck') list = 50 + all.reduce((n, t) => n + lines(t, chars - 10) * 24 + 22 + 8, 0) + labels * 44 + 150;
  else list = all.reduce((n, t) => n + lines(leadOf(t).lead + ' ' + leadOf(t).rest, chars - 4) * 24 + 25, 0) + labels * 44;
  return head + list + body;
}

/** The estimated heights of a pair's two cards (cardHeight). */
export const cardHeights = (b: Extract<Block, { type: 'pair' }>, chips: (s: Section) => boolean[] = () => []): [number, number] =>
  b.sections.map((s, i) => Math.round(cardHeight(s, b.looks[i]!, Boolean(b.bare?.[i]), b.looks[i] === 'fit' ? chips(s) : []))) as [number, number];

/** True when a pair's two cards may stand side by side (PAIR_EVEN). */
export function sideBySide(b: Extract<Block, { type: 'pair' }>, chips?: (s: Section) => boolean[]): boolean {
  const [h0, h1] = cardHeights(b, chips);
  return Math.abs(h0 - h1) <= PAIR_EVEN * Math.max(h0, h1);
}

/* ---------------------------------------------------------------- self-check pins */

/** True when a self-check block draws a crop with pins (its form has a picture and the page has a scene). */
export const drawsPins = (b: Block, scene: XScene | undefined): boolean =>
  Boolean(scene) && b.type === 'list' && b.look === 'selfcheck' && (b.form === 'side' || b.form === 'panel');

/** The pins a self-check draws: the same call SelfCheck makes, on its items in the order it shows them. */
export function pinsOf(section: Section, scene: XScene): SignPins {
  const groups = groupsOf(section);
  return signPins(
    scene,
    groups.flatMap((g) => g.items),
    groups.map((g) => g.label),
  );
}

/** A short description of a plan, for /service-plan.json. */
export function describePlan(plan: PagePlan) {
  const { blocks, scene } = plan;
  return {
    archetype: plan.archetype,
    region: plan.features.region,
    escalates: plan.features.escalates,
    crops: blocks.reduce((n, b) => n + cropsOf(b), 0),
    bands: bandsOf(blocks),
    signature: signatureOf(blocks),
    looks: looksOf(blocks),
    salient: salienceOf(plan),
    explainer: scene ? scene.view.join(' ') : null,
    top: scene ? (({ view, phone, art }) => ({ view: view.join(' '), phone: phone.join(' '), art: { a: art.a.join(' '), b: art.b.join(' ') } }))(topOf(scene)) : null,
    alone: plan.alone,
    pictures: plan.pictures.map((p) => ({
      block: p.block,
      ...(p.part !== undefined ? { part: p.part } : {}),
      kind: p.kind,
      box: p.box.join(' '),
      states: p.states,
      framed: plan.scene ? framesBox(p.box, focusOf(plan.scene, p.states)) : false,
    })),
    blocks: blocks.map((b) => {
      const crops = cropsOf(b);
      switch (b.type) {
        case 'list':
          return { type: b.type, heading: b.section.heading, look: b.look, ...(b.form ? { form: b.form } : {}), ...(b.bare ? { bare: true } : {}), crops };
        case 'pair':
          return { type: b.type, headings: b.sections.map((s) => s.heading), looks: b.looks, ...(b.bare ? { bare: b.bare } : {}), stack: Boolean(b.stack), heights: plan.heights[blocks.slice(0, blocks.indexOf(b)).filter((x) => x.type === 'pair').length], crops };
        case 'steps':
          return { type: b.type, heading: b.section.heading, look: b.look, stops: b.stops, crops };
        case 'urgent':
          return { type: b.type, heading: b.section.heading, look: b.look };
        case 'faqs':
          return { type: b.type, look: b.look };
        case 'band':
          return { type: b.type, kind: b.kind, ...(b.line ? { line: b.line } : {}) };
        case 'prose':
          return { type: b.type, heading: b.section.heading };
      }
    }),
    checks: blocks.flatMap((b) => {
      // A self-check as one card of a side-by-side pair: no picture, so no pins.
      if (b.type === 'pair') return b.sections.filter((_, i) => b.looks[i] === 'selfcheck').map((s) => ({ heading: s.heading, form: 'card', pinned: false }));
      if (b.type !== 'list' || b.look !== 'selfcheck') return [];
      if (!drawsPins(b, scene) || !scene) return [{ heading: b.section.heading, form: b.form ?? 'side', pinned: false }];
      const pins = pinsOf(b.section, scene);
      return [
        {
          heading: b.section.heading,
          form: b.form ?? 'side',
          pinned: true,
          one: pins.one,
          pins: pins.pins.map((p) => ({ key: p.key, name: p.name, problem: p.problem })),
          signs: pins.audit.map((a, i) => ({ sign: a.sign, key: pins.pinOf[i] ?? '', pin: a.pin, how: a.how })),
        },
      ];
    }),
  };
}
