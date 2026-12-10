/**
 * The plan of one service page below its head: its archetype, its sections as blocks (the recipe for the
 * archetype, settled against the page's scene and body areas, then checked), and, for each self-check
 * that draws pins, which spot each sign points at. ServiceArticle renders this plan; /service-plan.json
 * (src/pages/service-plan.json.ts) lists it for every page, for the tests and the pin audit.
 *
 * A page that breaks a rule of the plan (checkPlan) fails the build.
 */
import type { ZoneId } from '../../data/zones';
import { sceneFor } from '../../explain';
import type { Box } from '../../explain/render';
import type { XScene, XState } from '../../explain/types';
import type { Service } from '../../lib/services';
import {
  assignArchetypes,
  bandsOf,
  checkPlan,
  cropsOf,
  featuresOf,
  fitPlan,
  groupsOf,
  loadSplit,
  planFor,
  sectionsOf,
  type Archetype,
  type Block,
  type Features,
  type Section,
} from './archetypes';
import { zonesFor } from './service-helpers';
import {
  bandBox,
  bandFrames,
  bandLine,
  cardBox,
  checkBox,
  cropAround,
  fitBox,
  fitState,
  framesBox,
  loadBox,
  overlapShare,
  problemAt,
  problemBox,
  problemBoth,
  reframe,
  signPins,
  stateForStep,
  stopBox,
  stripAround,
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

/** Two crops on one page that share a state and this share of their area show the same close-up. */
export const SAME_VIEW = 0.5;

export function pagePlan(service: Service, all: Service[]): PagePlan {
  const { data } = service;
  const slug = service.id;
  const zones = zonesFor(service, all);
  const sections = sectionsOf(service);
  const archetype = assignArchetypes(all, (s) => zonesFor(s, all), (id) => sceneFor(id)?.kind).get(slug) ?? 'diagram';
  const features = featuresOf(service, all, zones);
  const scene = sceneFor(slug);
  const blocks = fitPlan(
    planFor(archetype, sections, features, variantOf(service, all)),
    scene
      ? {
          stepState: (title) => stateForStep(scene, title),
          fitState: fitState(scene),
          line: bandLine(service.body ?? '', data.atAGlance),
          framed: (kind) => bandFrames(scene, kind),
          spreads: (section) => pinsOf(section, scene).spread,
        }
      : undefined,
    { zones: zones.length },
  );
  const settled = scene ? picturesOf(blocks, scene) : { blocks, pictures: [] };
  checkPlan(slug, settled.blocks, sections, { scene: Boolean(scene), faqs: data.faqs.length, escalates: features.escalates });
  if (scene) checkPictures(slug, settled.pictures, scene);
  return { archetype, features, sections, blocks: settled.blocks, zones, scene, pictures: settled.pictures };
}

/** The problem as the states a picture shows draw it: the box every picture must frame. */
const focusOf = (scene: XScene, states: XState[]): Box => (states.length > 1 ? problemBoth(scene) : problemBox(scene, states[0]!));

/**
 * The crops a plan draws, with their boxes (teach.ts), in page order. Each frames the problem as its
 * state draws it. When a crop would repeat an earlier one (they share a state and SAME_VIEW of their
 * area), it takes another framing at its own aspect, wide then close (reframe); a band or a stop that
 * still repeats one is left out, as long as the page keeps a picture.
 */
export function picturesOf(blocks: Block[], scene: XScene): { blocks: Block[]; pictures: Picture[] } {
  const fit = fitState(scene);
  const wanted: Picture[] = [];
  blocks.forEach((b, i) => {
    if (b.type === 'list') {
      if (b.look === 'selfcheck' && (b.form === 'side' || b.form === 'panel')) {
        const pins = pinsOf(b.section, scene);
        if (!pins.spread) wanted.push({ block: i, kind: 'check', box: checkBox(scene, pins.pins.map((p) => p.at)), states: ['b'] });
      }
      if (b.look === 'load') {
        const { left, right } = loadSplit(groupsOf(b.section));
        wanted.push({ block: i, kind: 'load', box: loadBox(scene, Math.max(left, right)), states: ['b'] });
      }
      if (b.look === 'fit') wanted.push({ block: i, kind: 'fit', box: fitBox(scene, fit), states: [fit] });
      if (b.look === 'notes') wanted.push({ block: i, kind: 'notes', box: stripAround(scene), states: ['b'] });
      if (b.look === 'picture') wanted.push({ block: i, kind: 'picture', box: pictureBox(scene), states: ['b'] });
    }
    if (b.type === 'pair')
      b.looks.forEach((look, part) => {
        if (look === 'fit') wanted.push({ block: i, part, kind: 'fit', box: cardBox(scene, fit), states: [fit] });
        if (look === 'notes') wanted.push({ block: i, part, kind: 'notes', box: cardBox(scene, 'b'), states: ['b'] });
      });
    if (b.type === 'steps') for (const st of b.stops) wanted.push({ block: i, part: st.step, kind: 'stop', box: stopBox(scene, st.state), states: [st.state] });
    if (b.type === 'band') wanted.push({ block: i, kind: 'band', box: bandBox(scene, b.kind), states: b.kind === 'pair' ? ['a', 'b'] : ['b'] });
  });

  const kept: Picture[] = [];
  const dropped = new Set<Picture>();
  const repeats = (p: Picture, box: Box) => kept.some((q) => q.states.some((st) => p.states.includes(st)) && overlapShare(q.box, box) > SAME_VIEW);
  for (const p of wanted) {
    if (!repeats(p, p.box)) {
      kept.push(p);
      continue;
    }
    const state = p.states.length > 1 ? 'both' : p.states[0]!;
    const other = (['wide', 'close'] as const).map((how) => reframe(scene, p.box, state, how)).find((box) => !repeats(p, box));
    if (other) kept.push({ ...p, box: other });
    else if ((p.kind === 'band' || p.kind === 'stop') && wanted.length - dropped.size > 1) dropped.add(p);
    else kept.push(p);
  }
  const out = blocks
    .map((b, i): Block | null => {
      const gone = [...dropped].filter((p) => p.block === i);
      if (!gone.length) return b;
      if (b.type === 'band') return null;
      if (b.type === 'steps') return { ...b, stops: b.stops.filter((st) => !gone.some((p) => p.part === st.step)) };
      return b;
    })
    .filter((b): b is Block => b !== null);
  // Block indexes after a dropped band move up by one.
  const shift = (i: number) => i - [...dropped].filter((p) => p.kind === 'band' && p.block < i).length;
  return { blocks: out, pictures: kept.map((p) => ({ ...p, block: shift(p.block) })) };
}

/** The picture beside a list (ArcList's picture look): a square around the problem, in the problem state. */
export const pictureBox = (scene: XScene): Box =>
  cropAround(scene, [problemAt(scene)], { aspect: 1, min: Math.max(scene.tile[2], scene.tile[3]) / scene.view[2], pad: 0.12 });

/**
 * Checks a page's pictures at build time: each frames the whole problem as its state draws it (its shape
 * and glow, with FRAME_PAD of the box to spare on every side), and no two show the same close-up.
 */
export function checkPictures(slug: string, pictures: Picture[], scene: XScene): void {
  for (const p of pictures) {
    if (!framesBox(p.box, focusOf(scene, p.states))) throw new Error(`pictures: ${slug} ${p.kind} crop ${p.box.join(' ')} cuts off the problem ${focusOf(scene, p.states).join(' ')}`);
  }
  for (let i = 0; i < pictures.length; i++)
    for (let j = i + 1; j < pictures.length; j++) {
      const [a, b] = [pictures[i]!, pictures[j]!];
      const share = overlapShare(a.box, b.box);
      if (a.states.some((st) => b.states.includes(st)) && share > SAME_VIEW) throw new Error(`pictures: ${slug} ${a.kind} and ${b.kind} show the same view (${share.toFixed(2)} of their area)`);
    }
}

/**
 * The page's place among the pages of its group that share its archetype, in the group's order: planFor
 * varies its looks by it, so two such pages never repeat one another.
 */
export function variantOf(service: Service, all: Service[]): number {
  const archetypes = assignArchetypes(all, (s) => zonesFor(s, all), (id) => sceneFor(id)?.kind);
  const mine = archetypes.get(service.id);
  return all
    .filter((s) => s.data.group === service.data.group && archetypes.get(s.id) === mine)
    .sort((a, b) => a.data.order - b.data.order)
    .findIndex((s) => s.id === service.id);
}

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
    pictures: plan.pictures.map((p) => ({ kind: p.kind, box: p.box.join(' '), states: p.states, framed: plan.scene ? framesBox(p.box, focusOf(plan.scene, p.states)) : false })),
    blocks: blocks.map((b) => {
      const crops = cropsOf(b);
      switch (b.type) {
        case 'list':
          return { type: b.type, heading: b.section.heading, look: b.look, ...(b.form ? { form: b.form } : {}), crops };
        case 'pair':
          return { type: b.type, headings: b.sections.map((s) => s.heading), looks: b.looks, crops };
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
