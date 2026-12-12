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
import { toolsOf } from '../../explain/extent';
import { compactArea, compactFrame, pointsOf, type Box } from '../../explain/render';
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
  artBox,
  artCover,
  cutsFault,
  cutsPanel,
  emptyBand,
  fills,
  framedFocus,
  heldIn,
  panelFramings,
  showsStates,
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
  /** How wide it is drawn, in CSS px, on a 1440px desktop and on a 390px phone (SHOWN). */
  shown: [number, number];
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
  - nor shows what the explainer shows at about its scale (on a desktop or on a phone, whichever draws
    it the less enlarged): a picture is drawn at least LEAST_SCALE times as large as the explainer
    draws the scene; drawn less than NEAR_SCALE times as large, it holds at most KEY_FEW of the parts the
    explainer names or marks in a state it shows (keys: label spots, markers, instruments), and drawn
    less than CLOSER times as large, less than KEY_SHARE of them;
  - a page none of whose pictures can keep to these rules shows none below its head.
*/
export const SAME_STATE = 0.25;
export const NEXT_TO = 0.15;
export const NEAR = 2;
export const HELD = 0.85;
export const EXPLAINER = 0.4;
export const ART_HELD = 0.5;
/** How much larger than the explainer a picture must draw the scene to show its key parts again (copiesTop). */
export const CLOSER = 1.6;
/** The share of the explainer's key parts, in a state, a picture below CLOSER may not reach (copiesTop). */
export const KEY_SHARE = 0.5;
/** Below this scale a picture is drawn about as large as the explainer: it may hold only KEY_FEW of its key parts. */
export const NEAR_SCALE = 1.2;
/** The most of the explainer's key parts, in a state, a picture below NEAR_SCALE may hold (copiesTop). */
export const KEY_FEW = 1 / 3;
/**
 * The least scale a picture is drawn at: one drawn no larger than the explainer, or barely larger, shows
 * nothing it does not; it reads as a piece of the same drawing.
 */
export const LEAST_SCALE = 1.1;

/**
 * How wide each picture is drawn, in CSS px, on a 1440px desktop and on a 390px phone (as measured on the
 * built pages; where a width varies with the page, the least of them): the explainer first, then each
 * picture by its kind and where it stands. The tests measure the drawn widths and hold every picture to
 * the same rule with them.
 */
export const SHOWN_EXPLAINER: [number, number] = [759, 349];
export const SHOWN: Record<string, [number, number]> = {
  'check:panel': [240, 349],
  'check:side': [365, 349],
  load: [869, 349],
  'fit:side': [316, 288],
  'fit:over': [869, 349],
  'notes:strip': [789, 349],
  'notes:side': [316, 288],
  card: [370, 301],
  picture: [328, 288],
  stop: [224, 256],
  'band:line': [359, 296],
  'band:pair': [380, 349],
};

const GROUPS = ['condition', 'surgical', 'nonsurgical', 'diagnostic', 'wound'];
const planned = new WeakMap<Service[], Map<string, PagePlan>>();
/** The groups whose pages carry a self-check: their pages differ in two salient blocks, as one archetype's do. */
export const CHECKED_GROUPS = ['condition', 'wound'];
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
 * A page none of whose pictures can stand apart from the explainer shows none below its head (picturesOf).
 * The search places the page with the fewest choices left first and drops, from the pages still to place,
 * every choice that clashes with it (forward checking); when a page has none
 * left, it moves the last page placed on to its next choice. When that runs out of tries (PLAN_TRIES), a
 * local search under the same rules takes over (repairPicks), and of the plans it meets keeps the one
 * that gives up least: the fewest urgent lists moved from their own place, the fewest pictures left out.
 * Where no plan for every page can be found, the build fails and names the page hardest to place.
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
    // search needs them.
    const options: Option[] = [];
    const seen = new Set<string>();
    let next = 0;
    const option = (k: number): Option | undefined => {
      while (options.length <= k && next < choices.length) {
        const choice = choices[next++]!;
        const plan = page(choice);
        if (!plan) continue;
        const signature = signatureOf(plan.blocks);
        const looks = looksOf(plan.blocks);
        const salient = salienceOf(plan);
        const key = `${signature.join(' ')}|${looks.join(' ')}|${salient.join(' ')}`;
        if (seen.has(key)) continue;
        seen.add(key);
        options.push({ plan, signature, sig: signature.join(' '), looks, salient, opening: openingOf(looks), moved: choice.urgentAt % 2 === 1 });
      }
      return options[k];
    };
    return { slug: service.id, archetype, group: service.data.group, option };
  });
  // Every page's options, worked out once: the search filters them as it places pages.
  const info = listed.map((p) => {
    const all: Option[] = [];
    while (p.option(all.length)) all.push(p.option(all.length)!);
    return { ...p, all, most: Math.max(0, ...all.map((o) => o.plan.pictures.length)) };
  });
  type Page = (typeof info)[number];
  // What a choice gives up, for the local search (repairPicks): the urgent list moved from its own place
  // (URGENT_MOVED), and each picture fewer than the page's most.
  const giveUp = (p: Page, o: Option) => (o.moved ? URGENT_MOVED : 0) + p.most - o.plan.pictures.length;
  const inGroup = new Map<string, number>();
  for (const p of info) inGroup.set(p.group, (inGroup.get(p.group) ?? 0) + 1);
  // The self-check's form, counted per group where the group's pages carry one (formCap).
  const formOf = (p: Page, o: Option) => (CHECKED_GROUPS.includes(p.group) && CAPPED_FORMS.includes(o.salient[0]!) ? `${p.group} ${o.salient[0]}` : null);

  const clash = (p: Page, a: Option, q: Page, b: Option): boolean => {
    if (a.sig === b.sig) return true;
    const archetype = p.archetype === q.archetype;
    const group = p.group === q.group;
    if (archetype && (differences(a.signature, b.signature) < 2 || looksAlike(a.looks, b.looks) || a.opening === b.opening)) return true;
    if ((archetype || (group && CHECKED_GROUPS.includes(p.group))) && salientApart(a.salient, b.salient) < SALIENT_APART) return true;
    return group && looksAlike(a.looks, b.looks);
  };

  // Backtracking with forward checking: the page with the fewest options left goes next, and takes the
  // first of them (its archetype's recipe first); placing it
  // drops every option of the pages still to place that it clashes with, and a form once at its cap.
  const n = info.length;
  const picks: number[] = new Array(n).fill(-1);
  const forms = new Map<string, number>();
  let tries = 0;
  let spent = false;
  let stuck = { depth: -1, page: -1, picks: [] as number[] };
  const place = (left: number[][], depth: number): boolean => {
    let i = -1;
    for (let j = 0; j < n; j++) if (picks[j]! < 0 && (i < 0 || left[j]!.length < left[i]!.length)) i = j;
    if (i < 0) return true;
    const p = info[i]!;
    for (const k of left[i]!) {
      if ((tries += 1) > PLAN_TRIES) spent = true;
      if (spent) return false;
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
  const placed = place(info.map((p) => p.all.map((_, k) => k)), 0);
  // Out of tries, not out of choices: a local search (repairPicks) looks for a plan the backtracking
  // did not reach, under the same rules.
  const repaired = !placed && spent ? repairPicks(n, (i) => info[i]!.all.length, (i, a, j, b) => clash(info[i]!, info[i]!.all[a]!, info[j]!, info[j]!.all[b]!), (i, a) => formOf(info[i]!, info[i]!.all[a]!), (form) => formCap(inGroup.get(form.split(' ')[0]!)!), (i, a) => giveUp(info[i]!, info[i]!.all[a]!)) : null;
  if (repaired) repaired.forEach((k, i) => (picks[i] = k));
  else if (!placed && spent) throw new Error(`page-plan: no plan for every page was found within ${PLAN_TRIES} tries and ${REPAIR_STEPS} repairs (${info[stuck.page]?.slug ?? info[0]!.slug} is the hardest to place)`);
  else if (!placed) {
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
  /** The signature as one string. */
  sig: string;
  looks: string[];
  salient: string[];
  opening: string;
  /** Whether the choice moves the urgent list up to follow the self-check (Choice: urgentAt). */
  moved: boolean;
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

/** The most choices plansFor's backtracking tries, over every page, before the local search takes over. */
const PLAN_TRIES = 40000;
/** The most moves the local search (repairPicks) makes before plansFor gives up. */
const REPAIR_STEPS = 20000;
/** The most moves the local search makes, once no page clashes, to lower what the plan gives up (repairPicks). */
const POLISH_STEPS = 1500;
/** How many moves a page is kept from going back to the choice it left (repairPicks). */
const REPAIR_TENURE = 10;
/** What moving the urgent list from its own place weighs, against one picture left out (plansFor). */
const URGENT_MOVED = 2;
/** What one clash, or one form over its cap, weighs against what a choice gives up (repairPicks). */
const CLASH_WEIGHT = 1000;

/**
 * A local search for a plan where backtracking ran out of tries, under the same rules: every page starts
 * on its first choice (its archetype's recipe); each move puts one page that clashes, or whose form is
 * over its cap, on the choice that leaves the fewest clashes, and a page may not go back to the choice it
 * just left for a while (tabu search). Ties are broken by a fixed sequence, so every build makes the same
 * plan. Once no page clashes, the search goes on for POLISH_STEPS moves to lower what the choices give up
 * (costOf: the urgent list moved, a picture left out) without a clash, and keeps the best plan it met;
 * then each page in turn takes the earliest of its choices that clashes with none and gives up no more.
 * Returns each page's choice, or null when REPAIR_STEPS moves leave a clash.
 */
export function repairPicks(
  n: number,
  count: (i: number) => number,
  clashes: (i: number, a: number, j: number, b: number) => boolean,
  formOf: (i: number, a: number) => string | null,
  capOf: (form: string) => number,
  costOf: (i: number, a: number) => number,
): number[] | null {
  let seed = 1;
  const next = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  const memo = new Map<number, boolean>();
  const clash = (i: number, a: number, j: number, b: number): boolean => {
    const key = i < j ? ((i * 4096 + a) * 64 + j) * 4096 + b : ((j * 4096 + b) * 64 + i) * 4096 + a;
    let v = memo.get(key);
    if (v === undefined) memo.set(key, (v = clashes(i, a, j, b)));
    return v;
  };
  const pick = Array.from({ length: n }, () => 0);
  const forms = new Map<string, number>();
  for (let i = 0; i < n; i++) {
    const f = formOf(i, 0);
    if (f) forms.set(f, (forms.get(f) ?? 0) + 1);
  }
  const against = (i: number, a: number): number => {
    let c = 0;
    for (let j = 0; j < n; j++) if (j !== i && clash(i, a, j, pick[j]!)) c += 1;
    return c;
  };
  const over = (f: string | null): boolean => f !== null && (forms.get(f) ?? 0) > capOf(f);
  // The change in clashes, and forms over their cap, when page i leaves its choice for choice a.
  const delta = (i: number, a: number, base: number): number => {
    const b = pick[i]!;
    let d = against(i, a) - base;
    const fa = formOf(i, a);
    const fb = formOf(i, b);
    if (fa !== fb) {
      if (fb !== null && (forms.get(fb) ?? 0) > capOf(fb)) d -= 1;
      if (fa !== null && (forms.get(fa) ?? 0) >= capOf(fa)) d += 1;
    }
    return d;
  };
  const move = (i: number, a: number) => {
    const fb = formOf(i, pick[i]!);
    const fa = formOf(i, a);
    if (fb) forms.set(fb, forms.get(fb)! - 1);
    if (fa) forms.set(fa, (forms.get(fa) ?? 0) + 1);
    pick[i] = a;
  };
  let hard = 0;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (clash(i, pick[i]!, j, pick[j]!)) hard += 1;
  for (const [f, k] of forms) hard += Math.max(0, k - capOf(f));
  let soft = pick.reduce((t, a, i) => t + costOf(i, a), 0);
  let best: number[] | null = null;
  let bestSoft = Infinity;
  let bestCost = Infinity;
  let polish = 0;
  const tabu = new Map<number, number>();
  for (let step = 0; step < REPAIR_STEPS && polish < POLISH_STEPS; step++) {
    if (!hard) {
      if (soft < bestSoft) {
        bestSoft = soft;
        best = [...pick];
      }
      if (!soft) break;
      polish += 1;
    }
    let chosen: [number, number, number, number] | null = null;
    let least = Infinity;
    for (let i = 0; i < n; i++) {
      const base = against(i, pick[i]!);
      const own = costOf(i, pick[i]!);
      if (!base && !over(formOf(i, pick[i]!)) && (hard || !own)) continue;
      for (let a = 0; a < count(i); a++) {
        if (a === pick[i]) continue;
        const dh = delta(i, a, base);
        const ds = costOf(i, a) - own;
        const c = (hard + dh) * CLASH_WEIGHT + soft + ds;
        const barred = (tabu.get(i * 4096 + a) ?? -1) > step;
        if ((!barred || c < bestCost) && (c < least || (c === least && next() < 0.3))) {
          least = c;
          chosen = [i, a, dh, ds];
        }
      }
    }
    if (!chosen) continue;
    const [i, a, dh, ds] = chosen;
    tabu.set(i * 4096 + pick[i]!, step + REPAIR_TENURE + Math.floor(next() * REPAIR_TENURE));
    move(i, a);
    hard += dh;
    soft += ds;
    bestCost = Math.min(bestCost, hard * CLASH_WEIGHT + soft);
  }
  if (!hard && soft < bestSoft) best = [...pick];
  if (!best) return null;
  best.forEach((a, i) => move(i, a));
  // No page clashes: each page in turn takes its earliest choice that keeps it so and gives up no more.
  const fits = (i: number, a: number): boolean => {
    const f = formOf(i, a);
    return costOf(i, a) <= costOf(i, pick[i]!) && !against(i, a) && (f === null || f === formOf(i, pick[i]!) || (forms.get(f) ?? 0) < capOf(f));
  };
  for (let changed = true; changed; ) {
    changed = false;
    for (let i = 0; i < n; i++)
      for (let a = 0; a < pick[i]!; a++)
        if (fits(i, a)) {
          move(i, a);
          changed = true;
          break;
        }
  }
  return pick;
}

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
    const key = JSON.stringify(blocks.map((b) => [signatureOf([b])[0], b.type === 'steps' ? b.stops : null, b.type === 'band' ? b.line : null, b.type === 'list' ? (b.planned ?? null) : null]));
    const known = done.get(key);
    if (known !== undefined) return known;
    let settled = scene ? picturesOf(blocks, scene) : { blocks, pictures: [] };
    // A page left with no picture below its head offers one to a plain list, the first that can show
    // one standing apart from the explainer (a picture beside the list); else it shows none.
    if (scene && !settled.pictures.length)
      for (const [i, b] of blocks.entries()) {
        if (b.type !== 'list' || !PLAIN.includes(b.look)) continue;
        const offered = picturesOf(
          blocks.map((x, j): Block => (j === i ? { ...b, look: 'picture', form: undefined } : x)),
          scene,
        );
        if (offered.pictures.length) {
          settled = offered;
          break;
        }
      }
    const balanced = settled.blocks.map((b): Block => (b.type === 'pair' ? { ...b, stack: !sideBySide(b, chips) } : b));
    checkPlan(slug, balanced, sections, { scene: Boolean(scene), faqs: data.faqs.length, escalates: features.escalates });
    if (scene) checkPictures(slug, settled.pictures, scene);
    const heights = balanced.flatMap((b) => (b.type === 'pair' ? [cardHeights(b, chips)] : []));
    const plan: PagePlan = { archetype, features, sections, blocks: balanced, zones, scene, pictures: settled.pictures, heights };
    done.set(key, plan);
    return plan;
  };
}

/** The typographic list looks: a list in one of them may take a picture beside it (pageOf). */
const PLAIN: ListLook[] = ['rows', 'tiles', 'pills', 'index'];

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
  /** How wide it is drawn (SHOWN). */
  shown: [number, number];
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

/** The most detail crops inside a picture within the picture (panelFramings) a picture tries. */
const MAX_DETAILS = 4;

/**
 * A picture's framings in the order the search tries them: the block's own framing and those nearest its
 * size first, the focus in the middle before at a side, and the better filled with art first (a box
 * that is half empty stage gives way to a fuller one of about its size); then, when the scene has a
 * picture within the picture that draws the problem, a few detail crops inside it (panelFramings). Only
 * framings that stand apart from the explainer, as the picture is drawn (copiesTop), are kept: a
 * picture whose every framing repeats it has none, and its block goes without.
 */
function ladder(scene: XScene, states: XState[], own: Box, others: Framing[], shown: [number, number], details: Framing[] = []): Box[] {
  const size = (b: Box) => Math.log(b[2] * b[3]);
  const cost = (f: Framing) =>
    Math.abs(size(f.box) - size(own)) + (f.at[0] === 0.5 && f.at[1] === 0.5 ? 0 : 0.35) + (1 - f.cover) * 1.5 - (overlapShare(f.box, own) > 0.97 ? 0.3 : 0);
  const top = topOf(scene);
  const apart = (f: Framing) => !copiesTop(f.box, states, top, shown);
  const sorted = (fs: Framing[]) => [...fs].sort((p, q) => cost(p) - cost(q)).filter(apart).map((f) => f.box);
  const near = sorted(others);
  const detail = sorted(details).filter((b) => !near.some((n) => overlapShare(n, b) > 0.85));
  const room = Math.min(MAX_DETAILS, detail.length);
  return [...near.slice(0, MAX_FRAMINGS - room), ...detail.slice(0, room)];
}

/**
 * The framings, with the block's own box among them when it frames the focus, holds its points and is
 * well composed (fills: filled with art, no wide empty band, the problem near its centre third, no
 * picture within the picture cut through).
 */
function withOwn(scene: XScene, states: XState[], own: Box, focus: Box, others: Framing[], pts: Pt[] = [], room = 0.04): Framing[] {
  const cover = Math.min(...states.map((st) => artCover(scene, st, own)));
  const fits = framesBox(own, focus) && pts.every((p) => frames(own, p, room)) && fills(scene, states, own);
  return fits && !others.some((f) => overlapShare(f.box, own) > 0.97) ? [{ box: own, scale: 0, at: [0.5, 0.5], cover }, ...others] : others;
}

/** The line a band sets: the first that stands alone and whose named spots a line band can show with the problem. */
function lineFor(scene: XScene, lines: string[]): string | null {
  if (!litIn(scene, 'b')) return null;
  return lines.find((line) => bandSlot(scene, 'line', line).boxes.length > 0) ?? null;
}

/** The band's framings: the pair at 3:2 around the problem in both states; the line at 16:9, holding the spots its line names. */
function bandSlot(scene: XScene, kind: 'pair' | 'line', line: string | null): { states: XState[]; boxes: Box[]; shown: [number, number] } {
  const states: XState[] = kind === 'pair' ? ['a', 'b'] : ['b'];
  const spots: Pt[] = kind === 'line' && line ? lineSpots(scene, line) : [];
  const own = kind === 'line' && spots.length ? cropAround(scene, [...nearProblem(scene), ...spots], { aspect: 16 / 9, min: 0.55, pad: 0.1 }, problemBox(scene, 'b')) : bandBox(scene, kind);
  const focus = focusOf(scene, states);
  const shown = SHOWN[`band:${kind}`]!;
  const aspect = own[2] / own[3];
  const details = spots.length ? [] : panelFramings(scene, states, aspect);
  const boxes = ladder(scene, states, own, withOwn(scene, states, own, focus, framingsAround(scene, states, aspect, focus, { pts: spots, room: 0.08 }), spots, 0.08), shown, details);
  // The pair's tiles sit under the states' names: each shows something its state draws (showsStates).
  return { states, boxes: kind === 'pair' ? boxes.filter((b) => showsStates(scene, states, b)) : boxes, shown };
}

/** The framings worked out for a scene, by what they were asked for: plansFor asks for the same ones often. */
const framed = new WeakMap<XScene, Map<string, unknown>>();
const memo = <T>(scene: XScene, key: unknown[], make: () => T): T => {
  let known = framed.get(scene);
  if (!known) framed.set(scene, (known = new Map()));
  const k = JSON.stringify(key);
  if (!known.has(k)) known.set(k, make());
  return known.get(k) as T;
};

/** The pictures the blocks ask for, in page order, each with its framings. */
function slotsOf(blocks: Block[], scene: XScene): Slot[] {
  const fit = fitState(scene);
  const slots: Slot[] = [];
  const add = (s: Omit<Slot, 'weight'>) => slots.push({ ...s, weight: WEIGHT[s.kind] });
  // A picture's framings around the problem; with `details`, also detail crops inside a picture within
  // the picture (not for a self-check, whose pins name spots on the drawing, nor a load picture, whose
  // arrows need the foot).
  const around = (states: XState[], own: Box, focus: Box, shown: [number, number], o: Parameters<typeof framingsAround>[4] = {}, details = true) => ({
    shown,
    boxes: memo(scene, ['around', states, own, focus, shown, o, details], () =>
      ladder(scene, states, own, withOwn(scene, states, own, focus, framingsAround(scene, states, own[2] / own[3], focus, o), o.pts ?? [], o.room), shown, details ? panelFramings(scene, states, own[2] / own[3]) : []),
    ),
  });
  blocks.forEach((b, i) => {
    if (b.type === 'list') {
      if (b.look === 'selfcheck' && (b.form === 'side' || b.form === 'panel')) {
        const pins = pinsOf(b.section, scene);
        if (!pins.spread) {
          const at = pins.pins.map((p) => p.at);
          // The pins keep a tenth of the box to spare: each is about a tenth of the crop across.
          add({ block: i, kind: 'check', states: ['b'], ...around(['b'], checkBox(scene, at), problemBox(scene, 'b'), SHOWN[`check:${b.form}`]!, { pts: at, room: 0.1, pad: 0.07 }, false) });
        }
      }
      if (b.look === 'load') {
        const { left, right } = loadSplit(groupsOf(b.section));
        const own = loadBox(scene, Math.max(left, right));
        // The arrows need room at both sides: the problem stays near the middle across, and the view
        // never closer than about half the diagram.
        add({ block: i, kind: 'load', states: ['b'], ...around(['b'], own, problemBox(scene, 'b'), SHOWN.load!, { pts: [problemAt(scene)], pad: 0.12, least: 0.42, across: [0.35, 0.5, 0.65] }, false) });
      }
      if (b.look === 'fit') {
        const own = b.form === 'over' ? cropAround(scene, [], { aspect: FIT_OVER, min: 0.6, pad: 0.04 }, problemBox(scene, fit)) : fitBox(scene, fit);
        add({ block: i, kind: 'fit', states: [fit], ...around([fit], own, problemBox(scene, fit), SHOWN[`fit:${b.form === 'over' ? 'over' : 'side'}`]!) });
      }
      if (b.look === 'notes') {
        const own = b.form === 'side' ? cropAround(scene, [], { aspect: 1, min: 0.42, pad: 0.06 }, problemBox(scene, 'b')) : stripAround(scene);
        add({ block: i, kind: 'notes', states: ['b'], ...around(['b'], own, problemBox(scene, 'b'), SHOWN[`notes:${b.form === 'side' ? 'side' : 'strip'}`]!) });
      }
      if (b.look === 'picture') add({ block: i, kind: 'picture', states: ['b'], ...around(['b'], pictureBox(scene), problemBox(scene, 'b'), SHOWN.picture!) });
    }
    if (b.type === 'pair')
      b.looks.forEach((look, part) => {
        if (look !== 'fit' && look !== 'notes') return;
        const state = look === 'fit' ? fit : 'b';
        add({ block: i, part, kind: look, states: [state], ...around([state], cardBox(scene, state), problemBox(scene, state), SHOWN.card!) });
      });
    if (b.type === 'steps')
      for (const st of b.stops) add({ block: i, part: st.step, kind: 'stop', states: [st.state], ...around([st.state], stopBox(scene, st.state), problemBox(scene, st.state), SHOWN.stop!) });
    if (b.type === 'band') add({ block: i, kind: 'band', ...memo(scene, ['band', b.kind, b.line ?? null], () => bandSlot(scene, b.kind, b.line ?? null)) });
  });
  return slots;
}

/** A picture as the rules see it. */
type Seen = Pick<Picture, 'box' | 'states' | 'block' | 'kind'>;

/** The parts the explainer names or marks in one state: label spots, numbered markers and instruments. */
export interface Keys {
  spots: Pt[];
  marks: Pt[];
  /** Each instrument's box, within the view (toolsOf). */
  tools: Box[];
}

/**
 * The diagram at the top of the page, as a reader sees it: the whole view on a desktop, the phone crop on
 * a phone (compactArea, in the scene's own frame; `frame`, the phone crop as drawn, a quarter turn round
 * for a scene with compactTurn), the drawing itself, where each state's art is, and the parts it names or
 * marks in each state (keys).
 */
export interface Top {
  view: Box;
  phone: Box;
  frame: Box;
  art: Record<XState, Box>;
  keys: Record<XState, Keys>;
}

const clipTo = (b: Box, v: Box): Box | null => {
  const x0 = Math.max(b[0], v[0]);
  const y0 = Math.max(b[1], v[1]);
  const x1 = Math.min(b[0] + b[2], v[0] + v[2]);
  const y1 = Math.min(b[1] + b[3], v[1] + v[3]);
  return x1 > x0 && y1 > y0 ? [x0, y0, x1 - x0, y1 - y0] : null;
};

const tops = new WeakMap<XScene, Top>();
export function topOf(scene: XScene): Top {
  const known = tops.get(scene);
  if (known) return known;
  const tools = toolsOf(scene);
  const keys = (s: XState): Keys => ({
    spots: scene.labels.filter((l) => !l.state || l.state === s).map((l) => l.at),
    marks: pointsOf(scene, s).map((p) => p.at),
    tools: tools[s].map((t) => clipTo(t, scene.view)).filter((t): t is Box => t !== null),
  });
  const top: Top = { view: scene.view, phone: compactArea(scene), frame: compactFrame(scene).box, art: { a: artBox(scene, 'a'), b: artBox(scene, 'b') }, keys: { a: keys('a'), b: keys('b') } };
  tops.set(scene, top);
  return top;
}

const holdsPt = (b: Box, p: Pt) => p[0] >= b[0] && p[0] <= b[0] + b[2] && p[1] >= b[1] && p[1] <= b[1] + b[3];

/** The share of the explainer's key parts in a state that a crop holds: a spot or marker inside it, an instrument at least half inside it. */
export function keyShare(box: Box, keys: Keys): number {
  const all = keys.spots.length + keys.marks.length + keys.tools.length;
  if (!all) return 0;
  const held = keys.spots.filter((p) => holdsPt(box, p)).length + keys.marks.filter((p) => holdsPt(box, p)).length + keys.tools.filter((t) => heldIn(t, box) >= 0.5).length;
  return held / all;
}

/**
 * How many times larger a crop draws the scene than the explainer does, on a desktop and on a phone: the
 * explainer's frame (the view; the phone crop as drawn) over the crop's width, times the crop's drawn
 * width over the explainer's where the crop is drawn smaller (a crop drawn wider than the explainer
 * counts as drawn as wide: the frame over the crop alone).
 */
export function closer(box: Box, shown: [number, number], top: Top): [number, number] {
  return [Math.min(1, shown[0] / SHOWN_EXPLAINER[0]) * (top.view[2] / box[2]), Math.min(1, shown[1] / SHOWN_EXPLAINER[1]) * (top.frame[2] / box[2])];
}

/**
 * The most of the explainer's key parts, in a state, a picture drawn `near` times as large as the
 * explainer may hold (copiesTop): none below LEAST_SCALE, KEY_FEW below NEAR_SCALE, less than KEY_SHARE
 * below CLOSER, and any share from CLOSER up. `over` is true when the limit itself is too many (KEY_SHARE),
 * false when it may be reached (KEY_FEW).
 */
export function keyLimit(near: number): { most: number; over: boolean } {
  if (near < LEAST_SCALE) return { most: -1, over: false };
  if (near < NEAR_SCALE) return { most: KEY_FEW, over: false };
  if (near < CLOSER) return { most: KEY_SHARE, over: true };
  return { most: Infinity, over: false };
}

/** The slack keyLimit allows a share for rounding (3 of 9 parts is a third). */
const KEY_EPS = 1e-9;

/**
 * Why a crop repeats the explainer, or null when it stands apart: it overlaps the desktop view, the phone
 * crop or the drawing (in a state it shows) by more than EXPLAINER, or holds more than ART_HELD of that
 * drawing; or, as drawn on a desktop and on a phone (closer, with `shown`; the lesser of the two counts),
 * it draws the scene smaller than the explainer does (LEAST_SCALE), or holds more of the parts the
 * explainer names or marks in a state it shows (keyShare) than its scale allows (keyLimit: KEY_FEW below
 * NEAR_SCALE, under KEY_SHARE below CLOSER). A crop that stands apart is a close-up of a part of the
 * drawing, not the drawing again.
 */
export function copiesTop(box: Box, states: XState[], top: Top, shown?: [number, number]): string | null {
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
  if (shown) {
    const [desk, hand] = closer(box, shown, top);
    const near = Math.min(desk, hand);
    const where = desk < hand ? 'desktop' : 'phone';
    const { most, over } = keyLimit(near);
    if (most < 0) return `draws the scene at ${near.toFixed(2)} times the explainer's scale (${where}), about as large as the explainer or smaller`;
    for (const s of states) {
      const share = keyShare(box, top.keys[s]);
      if (over ? share >= most - KEY_EPS : share > most + KEY_EPS)
        return `shows ${share.toFixed(2)} of the parts the explainer names or marks (state ${s}) at ${near.toFixed(2)} times its scale (${where})`;
    }
  }
  return null;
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
 * rows; fit and notes keep their look with no crop (bare); a stop or the band is dropped. A page none of
 * whose pictures can stand apart from the explainer, or be well filled, keeps none.
 */
export function picturesOf(blocks: Block[], scene: XScene): { blocks: Block[]; pictures: Picture[] } {
  const slots = slotsOf(blocks, scene);
  if (!slots.length) return { blocks, pictures: [] };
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
        if (!best || score > best.score) best = { score, picks: [...picks] };
        return;
      }
      const slot = slots[k]!;
      const forced = slot === band ? keepBand : undefined;
      if (forced !== false)
        slot.boxes.forEach((box, rank) => {
          const here: Seen = { ...slot, box, block: at(slot) };
          if (copiesTop(box, slot.states, top, slot.shown)) return;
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
  const picks = (best as { picks: Pick[] } | null)?.picks ?? slots.map((slot) => ({ slot, box: null, rank: 0 }));

  const dropped = picks.filter((p) => !p.box).map((p) => p.slot);
  const gone = (i: number, part?: number) => dropped.some((s) => s.block === i && s.part === part);
  const out = blocks
    .map((b, i): Block | null => {
      if (b.type === 'band') return gone(i) ? null : b;
      if (b.type === 'steps') return { ...b, stops: b.stops.filter((st) => !gone(i, st.step)) };
      if (b.type === 'pair') return b.looks.some((_, part) => gone(i, part)) ? { ...b, bare: [gone(i, 0), gone(i, 1)] } : b;
      if (b.type === 'list' && gone(i)) {
        // A picture fitPlan offered goes back to the look the plan chose.
        if (b.planned) {
          const { planned: was, form: _form, ...plain } = b;
          return { ...plain, look: was.look, ...(was.form ? { form: was.form } : {}) };
        }
        if (b.look === 'selfcheck') return { ...b, form: 'tiles' };
        if (b.look === 'load') return { ...b, look: 'tiles' };
        if (b.look === 'picture') return { ...b, look: 'rows' as ListLook };
        return { ...b, bare: true };
      }
      return b;
    })
    .filter((b): b is Block => b !== null);
  const shift = (i: number) => i - dropped.filter((s) => s.kind === 'band' && s.block < i).length;
  const pictures = picks.filter((p) => p.box).map((p): Picture => ({ block: shift(p.slot.block), ...(p.slot.part !== undefined ? { part: p.slot.part } : {}), kind: p.slot.kind, box: p.box!, states: p.slot.states, shown: p.slot.shown }));
  return { blocks: out, pictures };
}

/** The picture beside a list (ArcList's picture look): a square around the problem, in the problem state. */
export const pictureBox = (scene: XScene): Box =>
  cropAround(scene, [problemAt(scene)], { aspect: 1, min: Math.max(scene.tile[2], scene.tile[3]) / scene.view[2], pad: 0.12 });

/**
 * Checks a page's pictures at build time: each frames the whole problem as its state draws it (its shape
 * and glow, with FRAME_PAD of the box to spare on every side), or as a picture within the picture draws
 * it, for a detail crop inside that picture (framedFocus); is well composed (fills); and no two repeat
 * one another, nor the explainer, as each is drawn (repeats, copiesTop).
 */
export function checkPictures(slug: string, pictures: Picture[], scene: XScene): void {
  const top = topOf(scene);
  for (const p of pictures) {
    const focus = framedFocus(scene, p.box, p.states);
    if (!focus) throw new Error(`pictures: ${slug} ${p.kind} crop ${p.box.join(' ')} cuts off the problem ${focusOf(scene, p.states).join(' ')}`);
    if (!fills(scene, p.states, p.box, focus)) throw new Error(`pictures: ${slug} ${p.kind} crop ${p.box.join(' ')} is poorly filled or has the problem off its centre third`);
    const why = copiesTop(p.box, p.states, top, p.shown);
    if (why) throw new Error(`pictures: ${slug} ${p.kind} ${why}`);
    if (p.states.length > 1 && !showsStates(scene, p.states, p.box)) throw new Error(`pictures: ${slug} ${p.kind} crop ${p.box.join(' ')} shows nothing a state it is captioned with draws (${p.states.join(', ')})`);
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
    top: scene
      ? (({ view, phone, frame, art, keys }) => ({
          view: view.join(' '),
          phone: phone.join(' '),
          frame: frame.join(' '),
          art: { a: art.a.join(' '), b: art.b.join(' ') },
          keys,
          shown: SHOWN_EXPLAINER,
        }))(topOf(scene))
      : null,
    articlePictures: plan.pictures.length,
    pictures: plan.pictures.map((p) => {
      const focus = scene ? framedFocus(scene, p.box, p.states) : null;
      const top = scene ? topOf(scene) : null;
      return {
        block: p.block,
        ...(p.part !== undefined ? { part: p.part } : {}),
        kind: p.kind,
        box: p.box.join(' '),
        states: p.states,
        shown: p.shown,
        framed: focus !== null,
        focus: focus ? focus.map((f) => f.join(' ')) : [],
        cover: scene ? Math.min(...p.states.map((st) => artCover(scene, st, p.box))) : 0,
        empty: scene ? Math.max(...p.states.map((st) => emptyBand(scene, st, p.box))) : 1,
        cuts: scene ? cutsPanel(scene, p.box) || cutsFault(scene, p.states, p.box) : false,
        keys: top ? p.states.map((st) => keyShare(p.box, top.keys[st])) : [],
        closer: top ? closer(p.box, p.shown, top) : [],
      };
    }),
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
