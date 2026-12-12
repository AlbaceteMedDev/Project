/**
 * Page archetypes. Every condition, treatment and wound page carries the same kinds of section (lists,
 * steps, an urgent list, questions). An archetype is one arrangement and visual treatment of those same
 * sections, so each page teaches in the shared design language but looks different from its neighbours.
 *
 *   diagram     Diagram-led. The signs are a self-check beside a crop of the page's own diagram, with a
 *               pin on each spot the signs name; a band sets the diagram's two states side by side.
 *   timeline    Timeline-led. The steps are the picture: a rising ladder only when care escalates (the
 *               last step is a procedure), else a track whose stops show the diagram in the state they
 *               name. The causes point at the problem as a load picture.
 *   compare     Comparison-led. Two lists side by side as cards, the steps as a track, the questions as
 *               a wall.
 *   map         Map-led. The urgent list first, as a strip; then the body areas the page names, lit on
 *               a drawing of the foot, beside the list about where it shows.
 *   checklist   Checklist-led. The signs are a self-check in a panel; the causes a load picture.
 *   questions   Question-led. The common questions come first, as a wall of closed cards; who it may
 *               help and good to know take crops of the diagram.
 *
 * Nothing here writes copy. Every word a block shows comes from the page's own Markdown; this file only
 * chooses an order and a treatment, splits an item into its first clause and the rest (typography), and
 * sorts list items into groups whose labels name what the items already say. The few words a block adds
 * are labels: group labels, "Emergency care", "When to call", "Self-check" and the self-check's prompts.
 *
 * The archetype is chosen from the content (group, zones, kinds and lengths of sections, whether the
 * steps escalate, whether they name other pages). Pages in a group are then walked in their `order`: a
 * page never takes the archetype of the page before it, and no archetype is used more than
 * ceil(n / 6) + 1 times in a group of n pages.
 */
import type { ZoneId } from '../../data/zones';
import type { Service, ServiceGroup } from '../../lib/services';

export type Archetype = 'diagram' | 'timeline' | 'compare' | 'map' | 'checklist' | 'questions';
export type Region = 'heel' | 'forefoot' | 'ankle' | 'skin' | 'wound';

export const archetypeLabel: Record<Archetype, string> = {
  diagram: 'Diagram-led',
  timeline: 'Timeline-led',
  compare: 'Comparison-led',
  map: 'Map-led',
  checklist: 'Checklist-led',
  questions: 'Question-led',
};

/** The four areas of the conditions index, plus wound care. */
const regionOfZone: Record<ZoneId, Region> = {
  heel: 'heel',
  arch: 'heel',
  'big-toe-joint': 'forefoot',
  toes: 'forefoot',
  ball: 'forefoot',
  ankle: 'ankle',
  achilles: 'ankle',
  top: 'ankle',
  toenails: 'skin',
  skin: 'skin',
};

/** A page's hue: wound pages share one; every other page takes the area of its first body zone. */
export function regionOf(service: Service, zones: ZoneId[]): Region {
  if (service.data.group === 'wound') return 'wound';
  const first = zones[0];
  return first ? regionOfZone[first] : 'ankle';
}

/* ---------------------------------------------------------------- sections */

type RawSection = Service['data']['sections'][number];

export interface Section extends RawSection {
  index: number;
  id: string;
  urgent: boolean;
}

export const isUrgentHeading = (heading: string) => /^When to (be seen promptly|call today)$/i.test(heading.trim());

export function sectionsOf(service: Service): Section[] {
  return service.data.sections.map((s, index) => ({ ...s, index, id: `section-${index + 1}`, urgent: isUrgentHeading(s.heading) }));
}

/* ---------------------------------------------------------------- other pages a text names */

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Other names a page goes by in the copy, as patterns (case does not matter). Titles, short titles and
 * the words in a title's brackets are added from the pages themselves.
 */
const ALIASES: Record<string, string[]> = {
  'shockwave-therapy': ['shockwave', 'EPAT'],
  'laser-therapy': ['Class IV laser', 'laser therapy'],
  'custom-orthotics': ['orthotics?'],
  'kinesiology-taping': ['kinesiology', 'taping'],
  'prp-injections': ['PRP'],
  'digital-x-ray': ['X-rays?'],
  'diagnostic-ultrasound': ['ultrasound'],
  'ankle-arthroscopy': ['arthroscop(y|ic)'],
  tenex: ['Tenex'],
  'amniotic-injections': ['amniotic'],
  'vitamin-b12-injections': ['B12'],
  'laser-fungal-nail-treatment': ['laser treatment'],
  'flat-feet-high-arches': ['flat feet', 'flat foot', 'high arch(es)?'],
  'ingrown-toenails': ['ingrown (toe)?nails?'],
  'stiff-big-toe-joint': ['stiff big toe'],
  'tendon-injuries': ['tendon injur(y|ies)'],
  'sports-injuries': ['sports injur(y|ies)'],
  fractures: ['fractures?'],
  'mortons-neuroma': ["Morton[’']s neuroma"],
  'athletes-foot': ["athlete[’']s foot"],
};

/**
 * Words right after a match that show the text means something else: "a small ultrasound device" (a
 * Doppler at the bedside) is not the imaging service.
 */
const NOT_AFTER: Record<string, RegExp> = {
  'diagnostic-ultrasound': /^\s+device/i,
};

/**
 * The patterns for a page: its title and short title (with or without brackets, singular or plural), the
 * words in its title's brackets, and its aliases. Never a lone general word ("ankle", "joint", "ulcers"):
 * those name many pages.
 */
function patternsFor(s: Service): RegExp[] {
  const t = s.data.title;
  const plain = (n: string) => n.replace(/\s*\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim();
  const out = new Set<string>();
  for (const name of [t, s.data.shortTitle].filter((n): n is string => Boolean(n))) {
    out.add(esc(name));
    if (plain(name).length >= 4) out.add(esc(plain(name)).replace(/s$/i, '') + '(s|es)?');
  }
  const paren = /\(([^)]+)\)/.exec(t)?.[1];
  if (paren && paren.length >= 3) out.add(esc(paren));
  for (const a of ALIASES[s.id] ?? []) out.add(a);
  return [...out].map((n) => new RegExp(`(^|[^A-Za-z])(${n})(?![A-Za-z])`, 'gi'));
}

const SURGERY = /\b(surgery|surgical|operation)\b/i;

/** The page's related pages, both ways: the ones it lists and the ones that list it. */
const relatedIds = (service: Service, all: Service[]) =>
  new Set([...service.data.related, ...all.filter((s) => s.data.related.includes(service.id)).map((s) => s.id)]);

/** A sentence that names something to set aside: what has been ruled out, other causes, an alternative. */
const EXCLUDING = /\b(ruled out|other causes?|rather than|instead of|except|apart from|unlike)\b/i;
/** Words just before a name that deny it: "not a fracture", "no sign of infection". */
const DENIED = /\b(not|no|without|never)\s+(?:[a-z’'-]+\s+){0,2}$/i;

/** The sentence of a text around a position. */
const sentenceAt = (text: string, at: number) => {
  const start = Math.max(text.lastIndexOf('. ', at), text.lastIndexOf('? ', at), text.lastIndexOf('! ', at));
  const ends = ['. ', '? ', '! '].map((e) => text.indexOf(e, at)).filter((i) => i >= 0);
  return text.slice(start < 0 ? 0 : start + 2, ends.length ? Math.min(...ends) + 1 : text.length);
};

/**
 * The pages a piece of text names, in the order it names them. Candidates are the pages of `groups`
 * (default: treatments and tests), never the page itself, and wound pages only on wound pages. A text
 * that speaks of surgery without naming a surgical page links the page's one related surgical page, and
 * only when its related pages (both ways) hold exactly one. With `asSubject`, a name the text sets aside
 * is not a page it names: one in a sentence about what has been ruled out, other causes or an
 * alternative, or right after "not", "no" or "without" ("other causes of heel pain, such as a stress
 * fracture, have been ruled out" names no fracture page).
 */
export function namedIn(text: string, service: Service, all: Service[], o: { groups?: ServiceGroup[]; asSubject?: boolean } = {}): Service[] {
  const onWound = service.data.group === 'wound';
  const groups = o.groups ?? (['surgical', 'nonsurgical', 'diagnostic', ...(onWound ? (['wound'] as const) : [])] as ServiceGroup[]);
  const found: { s: Service; at: number }[] = [];
  for (const s of all) {
    if (s.id === service.id || !groups.includes(s.data.group) || (s.data.group === 'wound' && !onWound)) continue;
    let at = Infinity;
    const not = NOT_AFTER[s.id];
    for (const re of patternsFor(s)) {
      for (const m of text.matchAll(re)) {
        const end = m.index + m[0].length;
        const start = m.index + m[1]!.length;
        if (not?.test(text.slice(end))) continue;
        if (o.asSubject && (EXCLUDING.test(sentenceAt(text, start)) || DENIED.test(text.slice(0, start)))) continue;
        at = Math.min(at, start);
        break;
      }
    }
    if (at < Infinity) found.push({ s, at });
  }
  if (groups.includes('surgical') && SURGERY.test(text) && !found.some((f) => f.s.data.group === 'surgical')) {
    const ids = relatedIds(service, all);
    const surgical = all.filter((s) => ids.has(s.id) && s.id !== service.id && s.data.group === 'surgical');
    if (surgical.length === 1) found.push({ s: surgical[0]!, at: SURGERY.exec(text)!.index });
  }
  return found.sort((a, b) => a.at - b.at).map((f) => f.s);
}

/** Each page only where a list of texts (the steps of one block) first names it: one link per page per block. */
export function firstMentions(lists: Service[][]): Service[][] {
  const seen = new Set<string>();
  return lists.map((list) =>
    list.filter((s) => {
      if (seen.has(s.id)) return false;
      seen.add(s.id);
      return true;
    }),
  );
}

/* ---------------------------------------------------------------- features and choice */

export interface Features {
  group: Service['data']['group'];
  ownZones: number;
  lists: number;
  /** Items in the first and second lists, and in the last one (a treatment's "Good to know"). */
  firstList: number;
  secondList: number;
  lastList: number;
  /** Items in the signs list (Common signs, Where it forms), 0 when there is none. */
  signs: number;
  named: number;
  escalates: boolean;
  phased: boolean;
  emergency: number;
  faqs: number;
  whereList: boolean;
  region: Region;
}

export function featuresOf(service: Service, all: Service[], zones: ZoneId[]): Features {
  const sections = sectionsOf(service);
  const lists = sections.filter((s) => s.kind === 'list' && !s.urgent);
  const steps = sections.find((s) => s.kind === 'steps')?.steps ?? [];
  const named = new Set(steps.flatMap((st) => namedIn(`${st.title}. ${st.text}`, service, all).map((s) => s.id)));
  const lastStep = steps.at(-1);
  const urgent = sections.find((s) => s.urgent);
  return {
    group: service.data.group,
    ownZones: service.data.zones.length,
    lists: lists.length,
    firstList: lists[0]?.items?.length ?? 0,
    secondList: lists[1]?.items?.length ?? 0,
    lastList: lists.at(-1)?.items?.length ?? 0,
    signs: lists.find((l) => /^(common signs|where it forms)/i.test(l.heading.trim()))?.items?.length ?? 0,
    named: named.size,
    escalates: Boolean(lastStep && /surgery|procedure|stubborn|removal|operat/i.test(`${lastStep.title} ${lastStep.text}`)),
    phased: steps.filter((st) => /^(before|during|after)\b/i.test(st.title)).length >= 2,
    emergency: (urgent?.items ?? []).filter(isEmergency).length,
    faqs: service.data.faqs.length,
    whereList: lists.some((l) => /^where\b/i.test(l.heading)),
    region: regionOf(service, zones),
  };
}

/** How well each archetype suits a page's content. Higher is better; 0 means it does not apply. */
export function scores(f: Features, kind?: 'inside' | 'how' | 'shows'): Record<Archetype, number> {
  const isCondition = f.group === 'condition';
  const isWound = f.group === 'wound';
  const isTreatment = !isCondition && !isWound;
  return {
    // Steps that climb from simple care to a procedure, naming the treatments on the way; or phases.
    timeline: (f.escalates && f.named >= 3 ? 4 + f.named * 0.35 : 0) + (f.phased ? 2.9 : 0) + (f.named >= 1 ? 0.6 : 0),
    // The page's own areas, lit on the foot: needs two or more zones of its own, or a "where" list.
    map: f.ownZones >= 2 || f.whereList ? 2 + Math.min(f.ownZones, 4) * 0.45 + (f.whereList ? 1.6 : 0) : 0,
    // Every page has a diagram; a condition's "what happens inside" pairs best with its signs.
    diagram: 2.6 + (kind === 'inside' ? 0.9 : 0) + (f.ownZones === 1 ? 0.6 : 0),
    // Two lists of similar length read well side by side; best for a treatment's who-it-helps and notes.
    compare: f.lists >= 2 ? (isTreatment ? 3.1 : 1.9) + (Math.abs(f.firstList - f.secondList) <= 1 ? 0.6 : 0) : 0,
    // A long list of signs makes a self-check in a panel; skin and nail signs are seen.
    checklist: (isCondition || isWound) && f.signs >= 6 ? 3.1 + (f.region === 'skin' ? 1.2 : 0) + (f.emergency > 0 ? 0.4 : 0) : 0,
    // Pages whose questions carry much of the teaching: tests, and treatments with many caveats.
    questions:
      (f.faqs >= 5 ? 2.2 : 1.4) + (f.group === 'diagnostic' ? 1.4 : 0) + (f.group === 'nonsurgical' ? 0.7 : 0) + (isTreatment && f.lastList >= 7 ? 0.8 : 0),
  };
}

const ORDER: Archetype[] = ['timeline', 'map', 'diagram', 'checklist', 'compare', 'questions'];

/** The most pages in a group of n that may share one archetype. */
export const capFor = (n: number) => Math.ceil(n / ORDER.length) + 1;

/**
 * The best sequence for one group, in page order: the highest total fit with no two neighbours alike and
 * no archetype more than `capFor(n)` times, less a penalty when a page repeats the archetype of the page
 * two before it. Solved exactly (dynamic programming over the last two choices and the count of each
 * archetype so far), then solved again with archetypes that came out common made a little dearer, so a
 * group spreads over the whole set. If the cap leaves no sequence (too few archetypes suit the pages),
 * it is raised one at a time until one exists.
 */
function bestSequence(table: Record<Archetype, number>[]): Archetype[] {
  const n = table.length;
  if (n === 0) return [];
  const K = ORDER.length;
  let extra: Partial<Record<Archetype, number>> = {};
  let result: Archetype[] = [];
  let cap = capFor(n);
  type Step = { a: number; prev: Step | null };
  type Cell = { total: number; path: Step | null };
  for (let pass = 0; pass < 3; pass++) {
    const value = (i: number, a: number) => {
      const name = ORDER[a]!;
      return table[i]![name] > 0 ? table[i]![name] - (extra[name] ?? 0) : -Infinity;
    };
    const solve = (limit: number): Archetype[] | null => {
      // A state is the last two choices (K stands for none yet) and the count of each archetype so far,
      // packed into one number: (prev2 * (K + 1) + prev) * base^K + the counts as digits in base `base`.
      const base = limit + 1;
      const span = base ** K;
      let layer = new Map<number, Cell>([[(K * (K + 1) + K) * span, { total: 0, path: null }]]);
      for (let i = 0; i < n; i++) {
        const next = new Map<number, Cell>();
        for (const [key, cell] of layer) {
          const pair = Math.floor(key / span);
          const counts = key % span;
          const p2 = Math.floor(pair / (K + 1));
          const p1 = pair % (K + 1);
          for (let a = 0; a < K; a++) {
            if (a === p1 || Math.floor(counts / base ** a) % base >= limit) continue;
            const v = value(i, a);
            if (v === -Infinity) continue;
            const total = cell.total + v - (a === p2 ? 0.8 : 0);
            const k = (p1 * (K + 1) + a) * span + counts + base ** a;
            const had = next.get(k);
            if (!had || total > had.total + 1e-9) next.set(k, { total, path: { a, prev: cell.path } });
          }
        }
        layer = next;
      }
      let best: Cell | null = null;
      for (const c of layer.values()) if (!best || c.total > best.total) best = c;
      if (!best) return null;
      const out: Archetype[] = [];
      for (let p = best.path; p; p = p.prev) out.unshift(ORDER[p.a]!);
      return out;
    };
    let found = solve(cap);
    while (!found && cap < n) found = solve(++cap);
    result = found ?? [];
    const counts = new Map<Archetype, number>();
    for (const a of result) counts.set(a, (counts.get(a) ?? 0) + 1);
    const fair = Math.ceil(n / ORDER.length);
    extra = Object.fromEntries([...counts].map(([a, c]) => [a, Math.max(0, c - fair) * 0.35]));
  }
  return result;
}

const assigned = new WeakMap<Service[], Map<string, Archetype>>();

/** One archetype per page, chosen group by group (see bestSequence). Worked out once per service list. */
export function assignArchetypes(
  all: Service[],
  zonesOf: (s: Service) => ZoneId[],
  kindOf: (slug: string) => 'inside' | 'how' | 'shows' | undefined,
): Map<string, Archetype> {
  const known = assigned.get(all);
  if (known) return known;
  const out = new Map<string, Archetype>();
  assigned.set(all, out);
  const groups = new Map<string, Service[]>();
  for (const s of all) groups.set(s.data.group, [...(groups.get(s.data.group) ?? []), s]);
  for (const list of groups.values()) {
    list.sort((a, b) => a.data.order - b.data.order);
    const table = list.map((s) => scores(featuresOf(s, all, zonesOf(s)), kindOf(s.id)));
    bestSequence(table).forEach((a, i) => out.set(list[i]!.id, a));
  }
  return out;
}

/* ---------------------------------------------------------------- items: first clause, groups, tiers */

/**
 * An item split into its first clause and the rest, for type only: the words and their order do not
 * change. An item that opens with a short label and a colon ("Stage 2: ...", "High arches: ...") leads
 * with that label, so every item of a staged or sorted list is set alike. Else the first sentence when
 * there are two; else the part before the first comma when both halves are long enough to stand; else
 * the whole item.
 */
export function leadOf(text: string): { lead: string; rest: string } {
  const label = /^([A-Z][A-Za-z0-9 ’'-]{0,30}:)\s+(.+)$/.exec(text);
  if (label) return { lead: label[1]!, rest: label[2]! };
  const sentence = /^(.{12,}?[.!?])\s+(.+)$/.exec(text);
  if (sentence) return { lead: sentence[1]!, rest: sentence[2]! };
  const comma = text.indexOf(', ');
  if (comma > 0) {
    const head = text.slice(0, comma + 1);
    const tail = text.slice(comma + 2);
    const words = (s: string) => s.split(/\s+/).length;
    // A comma inside a series ("walking, running or time on your feet") or before an alternative
    // ("..., or pain so strong ...") is not the end of a clause: keep the item whole.
    const first = tail.split(/\s+/).slice(0, 4);
    const series = /,$/.test(first[0] ?? '') || first.some((w) => /^(or|and|nor)$/i.test(w));
    if (!series && words(head) >= 3 && words(head) <= 10 && words(tail) >= 3) return { lead: head, rest: tail };
  }
  return { lead: text, rest: '' };
}

/**
 * Whether a list's items lead with a bold first clause. Not "Good to know": its notes often pair a
 * benefit with its own caveat ("... may ease pressure while it is on. It does not straighten a
 * bunion"), and a bold first sentence would set the benefit heavier than the caveat.
 */
export const leadsBold = (section: Pick<Section, 'heading'>) => !/^good to know/i.test(section.heading.trim());

/** leadOf, or the whole item for a list whose items do not lead bold (leadsBold). */
export const leadFor = (section: Pick<Section, 'heading'>, text: string) => (leadsBold(section) ? leadOf(text) : { lead: text, rest: '' });

/**
 * An item that already sends the reader to emergency care, as it stands: a sentence of it names 911, or
 * emergency care, an emergency room or department. Not a sentence that sends them there only under a
 * condition ("If you also have a fever, seek emergency care", "call 911 if you also have chest pain",
 * "call 911 for chest pain"), nor one that offers an emergency room only as an alternative to urgent
 * care ("go to urgent care or an emergency room"): those items stay under their heading.
 */
export const isEmergency = (item: string) =>
  item
    .split(/(?<=[.!?])\s+/)
    .some(
      (sentence) =>
        !/^if\b/i.test(sentence) &&
        !/urgent care or an emergency|urgent or emergency/i.test(sentence) &&
        /\b911\b(?!\s+(if|for)\b)|\bemergency\b/i.test(sentence.replace(/\b911\s+(if|for)\b.*$/i, '')),
    );

/** The urgent list in two tiers: the items under the heading, then the ones that already say emergency. */
export function tiersOf(items: string[]): { prompt: string[]; emergency: string[] } {
  return { prompt: items.filter((i) => !isEmergency(i)), emergency: items.filter(isEmergency) };
}

export interface ItemGroup {
  label?: string;
  items: string[];
}

/**
 * Grouping rules. An item is filed by its opening words only (what the item is about), never by a word
 * deep in an aside. When any item fits no rule the list stays whole: a wrong label would mislead more
 * than no label. Labels name what the items already say; they add no claim.
 */
type Rule = { label: string; re: RegExp };

const SIGN_RULES: Rule[] = [
  { label: 'Pain', re: /\b(pain|painful|ache|aching|sore|soreness|tender|tenderness|burning|stabbing|throbbing)\b/i },
  {
    label: 'What you may see',
    re: /\b(visible|redness|red|swelling|swollen|bump|lump|bruising|thick|thickened|discolou?red|discolou?ration|yellow|cracked|peeling|flaking|blisters?|callus|calluses|corns?|pus|rash|crusting|growth|spots?|looks?)\b/i,
  },
  { label: 'What else you may feel', re: /\b(stiff|stiffness|tight|tightness|numb|numbness|tingling|weak|weakness|unsteady|loose|wobbly|pop|itching|stinging)\b/i },
];

/* Causes are filed by the first rule that matches, in this order (so "Walking barefoot around pools" is
   about germs, not activity). Labels list in the same order. */
const CAUSE_RULES: Rule[] = [
  { label: 'Shoes and socks', re: /\b(shoes?|footwear|socks?|high heels|high-heeled)\b/i },
  { label: 'Skin and germs', re: /\b(fungi|fungal|virus|germs?|bacteria|damp|sweaty|cuts|scrapes|barefoot|sharing|cracked|warts?)\b/i },
  { label: 'Health and injury', re: /\b(injury|injuries|diabetes|arthritis|osteoarthritis|gout|medicines?|conditions?|circulation|immune|fracture|sprain)\b/i },
  { label: 'Your feet and body', re: /\b(flat feet|arches|inherited|foot shapes?|age|getting older|calf|weight|naturally|mechanics)\b/i },
  { label: 'Activity and load', re: /\b(increase|running|walking|sports?|exercise|activity|activities|standing|shifts|overuse|repeated|repetitive|kicking|jumping|training|impact)\b/i },
];

const NOTE_RULES: Rule[] = [
  { label: 'Results and research', re: /\b(results?|research|studies|evidence)\b/i },
  { label: 'Risks and side effects', re: /\b(risks?|side effects?|complications?|all surgery|any injection)\b/i },
  { label: 'Who it may not suit', re: /\b(not (be )?suitable|not right|not every|generally not|pregnan\w*)\b/i },
];

/** An item that already tells the reader to call, or says the care is urgent or an emergency. */
export const isCallItem = (item: string) => /\bcall\b|\bemergency\b|\burgent\b|right away|same day|same-day/i.test(item);

/** The first few words of an item: what it is about. */
const opening = (item: string, words: number) => item.split(/\s+/).slice(0, words).join(' ');

/** 'first': the earliest match in the opening words wins. 'priority': the first rule that matches. */
function classify(items: string[], rules: Rule[], words: number, mode: 'first' | 'priority' = 'first'): ItemGroup[] | null {
  const buckets = new Map<string, string[]>();
  for (const item of items) {
    const head = opening(item, words);
    let best: { label: string; at: number } | null = null;
    for (const r of rules) {
      const m = r.re.exec(head);
      if (m && (!best || (mode === 'first' && m.index < best.at))) best = { label: r.label, at: m.index };
    }
    if (!best) return null; // an item that fits no group: keep the list whole
    buckets.set(best.label, [...(buckets.get(best.label) ?? []), item]);
  }
  const groups = rules.filter((r) => buckets.has(r.label)).map((r) => ({ label: r.label, items: buckets.get(r.label)! }));
  // Two groups at least, and no group of one beside a group of five or more: that is a list, not groups.
  if (groups.length < 2) return null;
  const sizes = groups.map((g) => g.items.length);
  if (Math.min(...sizes) === 1 && Math.max(...sizes) >= 5) return null;
  return groups;
}

/** "Where it forms and how it looks": the items that open with a place, then the rest. */
function whereLook(items: string[]): ItemGroup[] | null {
  const place = /^(on|at|over|under|around|about as often on|between|inside|along|in|near|usually on|often on|most often|anywhere)\b/i;
  const where = items.filter((i) => place.test(i));
  const look = items.filter((i) => !place.test(i));
  return where.length && look.length ? [{ label: 'Where it forms', items: where }, { label: 'How it looks', items: look }] : null;
}

/**
 * "Good to know": the items that already say when to call come last, as their own tier; the rest are
 * sorted when they sort cleanly.
 */
function notes(items: string[]): ItemGroup[] | null {
  const calls = items.filter(isCallItem);
  const rest = items.filter((i) => !isCallItem(i));
  const sorted = classify(rest, NOTE_RULES, 6) ?? (rest.length ? [{ items: rest }] : []);
  const groups = calls.length ? [...sorted, { label: 'When to call', items: calls }] : sorted;
  return groups.length >= 2 ? groups : null;
}

/** The groups a list section shows, or one unlabelled group when its items do not sort cleanly. */
export function groupsOf(section: Section): ItemGroup[] {
  const items = section.items ?? [];
  const h = section.heading;
  const grouped = /signs|symptoms/i.test(h)
    ? classify(items, SIGN_RULES, 4)
    : /cause/i.test(h)
      ? classify(items, CAUSE_RULES, 5, 'priority')
      : /good to know/i.test(h)
        ? notes(items)
        : /^where it forms/i.test(h)
          ? whereLook(items)
          : null;
  return grouped ?? [{ items }];
}

/* ---------------------------------------------------------------- the plan: blocks in reading order */

/**
 * The looks a block can take. Each union names only looks that have a component; a new teaching block
 * adds its look here, its recipe in planFor, its crop count in cropsOf, and its branch in ServiceArticle.
 *
 *   ListLook     picture    beside a crop of the page's own diagram (ArcList, SceneCrop)
 *                selfcheck  a tick box per sign, lettered pins on a crop of the diagram (SelfCheck)
 *                load       one numbered arrow per cause, pointing at the problem (LoadPicture)
 *                fit        "Who it may help" beside a tall crop, chips to the conditions it names (FitList)
 *                notes      "Good to know" as numbered notes under a wide crop (Notes)
 *                map        beside the page's body areas lit on the foot (ArcList, ZoneMap)
 *                tiles, pills, index, rows   typographic looks (ArcList)
 *   CheckForm    how a self-check sits in its archetype:
 *                side   beside a crop, on the side where the problem sits (diagram-, question-led)
 *                panel  a bordered panel, the crop beside the title, the signs two across (checklist-led)
 *                tiles  tick tiles in groups, no crop (timeline-led)
 *                map    beside the body areas on the foot (map-led)
 *                card   one card of a side-by-side pair (comparison-led)
 *   StepsLook    ladder     rising blocks, then the rungs: only for steps that escalate (Ladder)
 *                track, rail   a small crop of the scene at a stop whose title names one of its states
 *                grid, rows
 *   UrgentLook   band, split (ArcUrgent), strip (UrgentStrip); each ends with the urgent-care line
 *   FaqLook      list (ArcFaqs) or wall (FaqWall), every question closed
 *   band         a full-bleed band (StoryBand), at most one per page: 'pair', one crop in both states
 *                under the scene's own state names; 'line', a dark close-up beside one sentence the page
 *                already says. Hidden from assistive technology.
 */
/**
 * The columns of a tile grid (tiles, tick tiles), from its item count: three across unless that leaves
 * one tile alone on the last row, then two when the count is even; when one is still alone (seven, 13)
 * it spans the row (`lone`).
 */
export function tileCols(n: number): { cols: number; lone: boolean } {
  if (n <= 3) return { cols: Math.max(1, n), lone: false };
  const cols = n % 3 !== 1 ? 3 : n % 2 === 0 ? 2 : 3;
  return { cols, lone: n % cols === 1 };
}

/** The urgent strip's columns: one when it is long (seven or more), two when three across would leave one alone, else three. */
export function stripCols(n: number): { cols: number; lone: boolean } {
  const cols = n > 6 ? 1 : n % 3 === 1 ? Math.min(n, 2) : Math.min(n, 3);
  return { cols, lone: cols > 1 && n % cols === 1 };
}

/** Cause groups about the body: the load picture draws them from the left, the day's groups from the right. */
const BODY_GROUPS = new Set(['Your feet and body', 'Health and injury']);

/**
 * How the load picture splits a causes list: when every item sorts into a labelled group, the groups
 * about the body (left, solid) and those about the day (right, dashed); else half the items each side.
 */
export function loadSplit(groups: ItemGroup[]): { sorted: boolean; body: ItemGroup[]; day: ItemGroup[]; left: number; right: number } {
  const sorted = groups.length > 1 && groups.every((g) => g.label);
  const body = sorted ? groups.filter((g) => BODY_GROUPS.has(g.label!)) : [];
  const day = sorted ? groups.filter((g) => !BODY_GROUPS.has(g.label!)) : [];
  const count = groups.reduce((k, g) => k + g.items.length, 0);
  const left = sorted ? body.reduce((k, g) => k + g.items.length, 0) : Math.ceil(count / 2);
  return { sorted, body, day, left, right: count - left };
}

export type ListLook = 'picture' | 'selfcheck' | 'load' | 'fit' | 'notes' | 'map' | 'tiles' | 'pills' | 'index' | 'rows';
export type CheckForm = 'side' | 'panel' | 'tiles' | 'map' | 'card';
/** How "Who it may help" sits: beside a tall crop (side), or under a wide crop, two across (over). */
export type FitForm = 'side' | 'over';
/** How "Good to know" sits: under a wide strip (strip), or beside a square crop (side). */
export type NotesForm = 'strip' | 'side';
export type ListForm = CheckForm | FitForm | NotesForm;
export type StepsLook = 'ladder' | 'track' | 'rail' | 'grid' | 'rows';
export type UrgentLook = 'band' | 'strip' | 'split';
export type FaqLook = 'list' | 'wall';
export type BandKind = 'pair' | 'line';

/**
 * Map-led pages that open with the urgent strip: wound pages and fractures, where the reader may need it
 * first. Every other page keeps the urgent list in its own place, or, as a last resort (Choice: urgentAt),
 * sets it straight after the self-check, so the signs to be seen promptly for follow the signs to check;
 * never before the self-check. The urgent-care line always ends the urgent list.
 */
export const URGENT_FIRST = (service: Pick<Service, 'id' | 'data'>) => service.data.group === 'wound' || service.id === 'fractures';

/** One way to dress a recipe: an index into each of the archetype's options (optionsFor). */
export interface Choice {
  steps: number;
  band: number;
  urgent: number;
  faqs: number;
  /** The band's place, among those the recipe offers (optionsFor: places). */
  place: number;
  /** The plain looks: the first set or the second. */
  plain: number;
  /** Who it may help, as a list of its own: beside its crop, or under it (FitForm). */
  fit: number;
  /** Good to know, as a list of its own: under its strip, or beside its crop (NotesForm). */
  notes: number;
  /**
   * Comparison-led: the cards, then the steps (0), or the steps, then the cards (1). Checklist- and
   * map-led: the causes, then the steps (0), or the steps before the causes (1).
   */
  order: number;
  /** The self-check's form, among those the archetype offers (optionsFor: checks). */
  check: number;
  /** The causes list's look, among those the archetype offers (optionsFor: causes). */
  causes: number;
  /**
   * Questions-led: where the questions stand. First, as the recipe has them (0); after the first list (1);
   * or last, as on other pages (2). Other archetypes always close with them.
   */
  faqAt: number;
  /**
   * Where the urgent list stands on a page with a self-check that does not open with it: in its own place
   * (0), or straight after the self-check (1). The planner counts the second against a choice
   * (page-plan: URGENT_MOVED) and takes it as seldom as its search can.
   */
  urgentAt: number;
}

export const FIRST_CHOICE: Choice = { steps: 0, band: 0, urgent: 0, faqs: 0, place: 0, plain: 0, fit: 0, notes: 0, order: 0, check: 0, causes: 0, faqAt: 0, urgentAt: 0 };

/** The looks an archetype offers for its steps, band, urgent list and questions, the first being its recipe's own. */
export function optionsFor(
  archetype: Archetype,
  f: Pick<Features, 'escalates'>,
  o: { urgentFirst?: boolean } = {},
): { steps: StepsLook[]; bands: BandKind[]; places: number; urgent: UrgentLook[]; faqs: FaqLook[]; faqPlaces: number; checks: CheckForm[]; causes: ListLook[] } {
  const steps: Record<Archetype, StepsLook[]> = {
    diagram: ['rail', 'grid', 'rows'],
    // Steps that escalate climb a ladder, or run down a rail; others never climb.
    timeline: f.escalates ? ['ladder', 'rail'] : ['track', 'rail', 'rows'],
    compare: ['track', 'rail', 'rows'],
    map: ['rail', 'grid', 'rows'],
    checklist: ['grid', 'rail', 'rows'],
    questions: ['rows', 'rail', 'grid'],
  };
  const urgent: Record<Archetype, UrgentLook[]> = {
    diagram: ['band', 'split', 'strip'],
    timeline: ['split', 'band', 'strip'],
    compare: ['split', 'band'],
    map: ['strip', 'band', 'split'],
    checklist: ['band', 'split', 'strip'],
    questions: ['band', 'split'],
  };
  const faqs: Record<Archetype, FaqLook[]> = {
    diagram: ['list', 'wall'],
    timeline: ['list', 'wall'],
    compare: ['wall', 'list'],
    map: ['list', 'wall'],
    checklist: ['wall', 'list'],
    questions: ['wall', 'list'],
  };
  const bands: Record<Archetype, BandKind[]> = {
    diagram: ['pair', 'line'],
    timeline: ['line', 'pair'],
    compare: ['pair', 'line'],
    map: [],
    checklist: [],
    questions: ['line', 'pair'],
  };
  // A page that opens with the urgent list sets it as the strip.
  // The band's places (planFor): after the signs, after the steps or before the questions (diagram);
  // before the steps, after the first list or before the questions (timeline); after the steps, after
  // the cards or before the questions (compare); after the first list, before the steps or right after
  // the questions (questions).
  const places: Record<Archetype, number> = { diagram: 3, timeline: 3, compare: 3, map: 1, checklist: 1, questions: 3 };
  // The self-check's forms (the recipe's own first): beside a crop, in a panel, as tick tiles, beside the
  // map of the page's body areas. A map-led page whose signs are not beside the map shows no map.
  const checks: Record<Archetype, CheckForm[]> = {
    diagram: ['side', 'panel', 'map', 'tiles'],
    timeline: ['tiles', 'side', 'panel', 'map'],
    compare: ['card'],
    map: ['map', 'tiles', 'side'],
    checklist: ['panel', 'side', 'map', 'tiles'],
    questions: ['side', 'map', 'tiles'],
  };
  // The causes list's looks: the load picture, tiles in groups, or pills.
  const causes: Record<Archetype, ListLook[]> = {
    diagram: ['tiles', 'load', 'pills'],
    timeline: ['load', 'tiles', 'pills'],
    compare: ['tiles'],
    map: ['load', 'tiles', 'pills'],
    checklist: ['load', 'tiles', 'pills'],
    questions: ['index'],
  };
  return {
    steps: steps[archetype],
    bands: bands[archetype],
    places: places[archetype],
    urgent: o.urgentFirst ? ['strip'] : urgent[archetype],
    faqs: faqs[archetype],
    faqPlaces: archetype === 'questions' ? 3 : 1,
    checks: checks[archetype],
    causes: causes[archetype],
  };
}

/**
 * Every way to dress an archetype's recipe (one Choice per combination of its options), the recipe's own
 * first, then by how many options differ from it.
 */
export function choicesFor(
  archetype: Archetype,
  f: Pick<Features, 'escalates'>,
  first: { urgentFirst?: boolean } = {},
  has: { urgent?: boolean; plain?: boolean; fit?: boolean; notes?: boolean; check?: boolean; causes?: boolean } = { urgent: true, plain: true, fit: true, notes: true, check: true, causes: true },
): Choice[] {
  const o = optionsFor(archetype, f, first);
  // Only the options a page can show: no urgent look without an urgent list, and so on.
  const sizes: Record<keyof Choice, number> = {
    steps: o.steps.length,
    band: Math.max(1, o.bands.length),
    place: o.bands.length ? o.places : 1,
    urgent: has.urgent ? o.urgent.length : 1,
    faqs: o.faqs.length,
    plain: has.plain ? 2 : 1,
    fit: has.fit ? 2 : 1,
    notes: has.notes ? 2 : 1,
    order: archetype === 'compare' || ((archetype === 'checklist' || archetype === 'map') && has.causes) ? 2 : 1,
    check: has.check ? o.checks.length : 1,
    causes: has.causes ? o.causes.length : 1,
    faqAt: o.faqPlaces,
    urgentAt: has.urgent && has.check && !(archetype === 'map' && first.urgentFirst) ? 2 : 1,
  };
  const keys = Object.keys(sizes) as (keyof Choice)[];
  let out: Choice[] = [{ ...FIRST_CHOICE }];
  for (const k of keys) out = out.flatMap((c) => Array.from({ length: sizes[k] }, (_, i) => ({ ...c, [k]: i })));
  const moved = (c: Choice) => Object.values(c).filter((v) => v > 0).length;
  return out.sort((a, b) => moved(a) - moved(b));
}

/** A stop of a track or rail that shows the scene in the state its title names. */
export interface Stop {
  step: number;
  state: 'a' | 'b';
}

/**
 * A block of the plan. `bare` marks a fit or notes list (or card) that draws no crop: page-plan.ts
 * (picturesOf) leaves a picture out when every framing of it would repeat another picture on the page.
 * `planned` is the look a list had before fitPlan offered it a picture: a list whose offered picture is
 * left out goes back to it.
 * `stack` sets a pair's two cards one above the other (their lengths differ too much to stand side by side).
 */
export type Block =
  | { type: 'list'; section: Section; look: ListLook; form?: ListForm; bare?: boolean; planned?: { look: ListLook; form?: ListForm } }
  | { type: 'pair'; sections: [Section, Section]; looks: [ListLook, ListLook]; bare?: [boolean, boolean]; stack?: boolean }
  | { type: 'steps'; section: Section; look: StepsLook; stops: Stop[] }
  | { type: 'urgent'; section: Section; look: UrgentLook }
  | { type: 'faqs'; look: FaqLook }
  | { type: 'band'; kind: BandKind; line?: string }
  | { type: 'prose'; section: Section };

/** What a list is about, from its heading. Only the first list about signs is the signs list. */
export type Role = 'signs' | 'causes' | 'fit' | 'notes' | 'other';

export function rolesOf(sections: Section[]): Map<number, Role> {
  const out = new Map<number, Role>();
  let signs = false;
  for (const s of sections) {
    if (s.kind !== 'list' || s.urgent) continue;
    const h = s.heading.trim();
    if (!signs && /^(common signs|where it forms)/i.test(h)) {
      out.set(s.index, 'signs');
      signs = true;
    } else if (/cause|makes it worse|stall/i.test(h)) out.set(s.index, 'causes');
    else if (/^who (it may help|gets it)/i.test(h)) out.set(s.index, 'fit');
    else if (/^good to know/i.test(h)) out.set(s.index, 'notes');
    else out.set(s.index, 'other');
  }
  return out;
}

/** The smallest signs list that becomes a self-check, on a condition or wound page. */
export const SELFCHECK_MIN = 5;

/** How many crops of the page's diagram a list look draws (each a <use> copy of the page's one sceneArt). */
function listCrops(look: ListLook, form?: ListForm): number {
  if (look === 'selfcheck') return form === 'side' || form === 'panel' ? 1 : 0;
  return look === 'picture' || look === 'load' || look === 'fit' || look === 'notes' ? 1 : 0;
}

/** How many crops of the page's diagram a block draws. A band is counted apart (bandsOf). */
export function cropsOf(block: Block): number {
  if (block.type === 'list') return block.bare ? 0 : listCrops(block.look, block.form);
  if (block.type === 'pair') return block.looks.reduce((n, look, i) => n + (block.bare?.[i] ? 0 : listCrops(look, 'card')), 0);
  if (block.type === 'steps') return block.stops.length;
  return 0;
}

export const bandsOf = (blocks: Block[]) => blocks.filter((b) => b.type === 'band').length;

/** The most crops a page draws below its head, besides its one band. */
export const MAX_CROPS = 3;

/**
 * The page's sections as blocks, for one archetype: a recipe per archetype, by what each list is about
 * (rolesOf). Every section appears exactly once; the questions once, always closed. A signs list on a
 * condition or wound page with SELFCHECK_MIN signs or more is a self-check in every archetype, in the
 * form that archetype gives it. Crops are asked for here and settled by fitPlan, which knows the scene.
 *
 *   diagram    signs self-check beside a crop; causes tiles in groups; who it may help beside a crop;
 *              other lists pills or rows; urgent band or split; questions a list or wall; a pair or line
 *              band after the signs or after the steps.
 *   timeline   signs as tick tiles; causes the load picture; other lists tiles and pills; steps a ladder
 *              when they escalate; urgent split, band or strip; questions a list or wall; a line or
 *              pair band before the steps or after the first list.
 *   compare    the first two lists as side-by-side cards (who it may help beside good to know); steps
 *              right after the cards, or just before them; other lists tiles, rows or pills; urgent
 *              split or band; questions a wall or list; a pair or line band after the steps, after the
 *              cards or before the questions.
 *   map        urgent strip (first on wound and fracture pages); the where or signs list beside the
 *              map; causes the load picture; other lists tiles and pills; questions a list or wall; no
 *              band; the steps after the causes, or before them.
 *   checklist  signs self-check in a panel; causes the load picture when they sort into groups, else
 *              pills; other lists tiles, rows or pills; urgent band, split or strip; questions a wall or
 *              list; no band; the steps after the causes, or straight after the self-check.
 *   questions  questions first, as a wall (or after the first list, or last as a list or wall); who it
 *              may help beside a crop; good to know under a wide crop; signs a self-check beside a crop;
 *              other lists numbered or rows; urgent band or split; a line or pair band after the first
 *              list, before the steps or right after the questions.
 *
 * Steps: a rail, grid or rows (diagram, map), a track, rail or rows (timeline without escalation,
 * compare), a grid, rail or rows (checklist), rows, rail or grid (questions). The recipe's causes look
 * may also give way to tiles or pills (diagram, timeline, map, checklist).
 *
 * Map-led pages put the urgent strip first only when the page is about a wound or a fracture
 * (`urgentFirst`, URGENT_FIRST): a page about a skin growth or a sore joint does not open with emergency
 * care, so there the strip keeps the urgent list's own place, or, as a last resort, follows the
 * self-check (urgentAt).
 *
 * `choice` picks among each archetype's options (Choice): the steps' look, the band's kind and place,
 * the urgent look, the questions' look (and, questions-led, their place), the self-check's form (any
 * archetype but compare may set it beside the map of the page's body areas) and the plain looks. page-plan.ts (plansFor) tries the choices of
 * every page in turn, so that no two service pages share one sequence of blocks and two pages of one
 * archetype differ in two blocks or more.
 */
export function planFor(
  archetype: Archetype,
  sections: Section[],
  f: Pick<Features, 'escalates' | 'group'>,
  choice: Choice = FIRST_CHOICE,
  o: { urgentFirst?: boolean } = {},
): Block[] {
  const lists = sections.filter((s) => s.kind === 'list' && !s.urgent);
  const urgent = sections.find((s) => s.urgent);
  const roles = rolesOf(sections);
  const role = (s: Section) => roles.get(s.index) ?? 'other';
  const checks = (s: Section) => role(s) === 'signs' && (f.group === 'condition' || f.group === 'wound') && (s.items?.length ?? 0) >= SELFCHECK_MIN;
  const grouped = (s: Section) => groupsOf(s).length > 1;

  const urgentFirst = archetype === 'map' && Boolean(o.urgentFirst);
  const options = optionsFor(archetype, f, { urgentFirst });
  const pick = <T,>(list: T[], i: number): T => list[i % list.length]!;
  const stepLook = pick(options.steps, choice.steps);
  const bandKind = options.bands.length ? pick(options.bands, choice.band) : undefined;
  const urgentLook = pick(options.urgent, choice.urgent);
  const faqLook = pick(options.faqs, choice.faqs);
  const fitForm = pick<FitForm>(['side', 'over'], choice.fit);
  const notesForm = pick<NotesForm>(['strip', 'side'], choice.notes);
  const checkForm = pick(options.checks, choice.check);
  const causesLook = pick(options.causes, choice.causes);

  // The list beside the map: the one about where it shows, else the signs, else the first list. When the
  // signs are that list and the choice sets them as a self-check of another form, the page has no map.
  const mappedList =
    archetype === 'map'
      ? (lists.find((l) => /^where\b/i.test(l.heading)) ?? lists.find((l) => role(l) === 'signs') ?? lists[0])
      : undefined;
  const mapped = mappedList && checks(mappedList) && checkForm !== 'map' ? undefined : mappedList;

  // Lists with no look of their own take the archetype's plain looks in turn: the first, then the rest.
  const plainOptions: Record<Archetype, [ListLook, ListLook][]> = {
    diagram: [['pills', 'pills'], ['rows', 'pills']],
    timeline: [['tiles', 'pills'], ['pills', 'tiles']],
    compare: [['tiles', 'tiles'], ['rows', 'pills']],
    map: [['tiles', 'pills'], ['pills', 'tiles']],
    checklist: [['tiles', 'pills'], ['rows', 'pills']],
    questions: [['index', 'index'], ['rows', 'index']],
  };
  const plain = plainOptions[archetype][choice.plain % 2];
  let plainUsed = 0;
  const nextPlain = (): ListLook => plain[plainUsed++ === 0 ? 0 : 1];

  const listBlock = (s: Section): Block => {
    const r = role(s);
    const list = (look: ListLook, form?: ListForm): Block => ({ type: 'list', section: s, look, ...(form ? { form } : {}) });
    if (s === mapped) return checks(s) ? list('selfcheck', 'map') : list('map');
    // A self-check in the form the choice names (the recipe's own first); a map-led page's signs that
    // are not beside the map take it too.
    if (r === 'signs' && checks(s) && archetype !== 'compare') return list('selfcheck', checkForm);
    switch (archetype) {
      case 'diagram':
        if (r === 'signs') return list('picture');
        if (r === 'fit') return list('fit', fitForm);
        if (r === 'causes') return list(causesLook);
        return list(nextPlain());
      case 'timeline':
        if (r === 'signs') return list('tiles');
        if (r === 'causes') return list(causesLook);
        return list(nextPlain());
      case 'compare':
        if (r === 'signs' && checks(s)) return list('selfcheck', 'card');
        return list(nextPlain());
      case 'map':
        if (r === 'causes') return list(causesLook);
        return list(nextPlain());
      case 'checklist':
        if (r === 'signs') return list('tiles');
        // The load picture draws its arrows by group: an ungrouped list of causes stays pills.
        if (r === 'causes') return causesLook === 'load' ? (grouped(s) ? list('load') : list('pills')) : list(causesLook);
        return list(nextPlain());
      case 'questions':
        if (r === 'fit') return list('fit', fitForm);
        if (r === 'notes') return list('notes', notesForm);
        return list(nextPlain());
    }
  };

  const blocks: Block[] = [];
  const done = new Set<number>();
  const push = (b: Block) => {
    blocks.push(b);
    if (b.type === 'pair') b.sections.forEach((s) => done.add(s.index));
    else if ('section' in b) done.add(b.section.index);
  };

  // Questions-led: the questions first (choice.faqAt 0), after the first list (1) or last (2).
  const faqAt = archetype === 'questions' ? choice.faqAt % 3 : 2;
  if (faqAt === 0) push({ type: 'faqs', look: faqLook });
  // Map-led wound and fracture pages put the urgent list first, as a strip; then the list beside the map.
  if (urgentFirst) {
    if (urgent) push({ type: 'urgent', section: urgent, look: 'strip' });
    if (mapped) push(listBlock(mapped));
  }
  if (archetype === 'compare' && lists.length >= 2) {
    // The two lists side by side as cards: who it may help as fit, good to know as notes, signs as a
    // self-check card; anything else as rows. The steps come right after, or (choice.order) just before.
    const pair: [Section, Section] = [lists[0]!, lists[1]!];
    const cardLook = (s: Section): ListLook => {
      const r = role(s);
      if (r === 'fit') return 'fit';
      if (r === 'notes') return 'notes';
      if (r === 'signs' && checks(s)) return 'selfcheck';
      return 'rows';
    };
    const cards: Block = { type: 'pair', sections: pair, looks: [cardLook(pair[0]), cardLook(pair[1])] };
    const steps = sections.find((s) => s.kind === 'steps');
    const stepsBlock: Block | null = steps ? { type: 'steps', section: steps, look: stepLook, stops: [] } : null;
    for (const b of choice.order === 1 ? [stepsBlock, cards] : [cards, stepsBlock]) if (b) push(b);
  }

  // Checklist- and map-led, choice.order 1: the steps come before the causes.
  const causes = sections.find((s) => role(s) === 'causes');
  const stepsSection = sections.find((s) => s.kind === 'steps');
  const inOrder =
    (archetype === 'checklist' || archetype === 'map') && choice.order === 1 && causes && stepsSection && causes.index < stepsSection.index
      ? sections.flatMap((s) => (s === causes ? [] : s === stepsSection ? [s, causes] : [s]))
      : sections;
  for (const s of inOrder) {
    if (done.has(s.index)) continue;
    if (s.urgent) push({ type: 'urgent', section: s, look: urgentLook });
    else if (s.kind === 'steps') push({ type: 'steps', section: s, look: stepLook, stops: [] });
    else if (s.kind === 'list') push(listBlock(s));
    else push({ type: 'prose', section: s });
    if (faqAt === 1 && !blocks.some((b) => b.type === 'faqs') && (s.kind === 'list' || s.kind === 'steps')) push({ type: 'faqs', look: faqLook });
  }
  if (!blocks.some((b) => b.type === 'faqs')) push({ type: 'faqs', look: faqLook });

  // The urgent list straight after the self-check (choice.urgentAt), where it does not stand there already.
  const checkAt = blocks.findIndex((b) => (b.type === 'list' && b.look === 'selfcheck') || (b.type === 'pair' && b.looks.includes('selfcheck')));
  const urgentIn = blocks.findIndex((b) => b.type === 'urgent');
  if (choice.urgentAt % 2 === 1 && !urgentFirst && checkAt >= 0 && urgentIn > checkAt + 1) blocks.splice(checkAt + 1, 0, ...blocks.splice(urgentIn, 1));

  // The band, at most one, in the place the choice names: after the signs, after the steps or before the
  // questions (diagram); before the steps, after the first list or before the questions (timeline); after
  // the steps, after the cards or before the questions (compare); after the first list, before the steps
  // or right after the questions (questions). Map- and checklist-led pages have none.
  const at = (i: number) => (i >= 0 ? i : -1);
  const firstList = blocks.findIndex((b) => b.type === 'list' || b.type === 'pair');
  const signsAt = blocks.findIndex((b) => b.type === 'list' && role(b.section) === 'signs');
  const stepsAt = blocks.findIndex((b) => b.type === 'steps');
  const afterSigns = at(signsAt >= 0 ? signsAt : firstList) + 1;
  const afterSteps = at(stepsAt >= 0 ? stepsAt : firstList) + 1;
  const beforeSteps = stepsAt >= 0 ? stepsAt : at(firstList) + 1;
  const afterFirst = at(firstList) + 1;
  const faqsAt = blocks.findIndex((b) => b.type === 'faqs');
  const beforeFaqs = faqsAt > 0 ? faqsAt : blocks.length;
  // Right after the questions, unless they close the page: then just before them.
  const afterFaqs = faqsAt === blocks.length - 1 ? beforeFaqs : faqsAt + 1;
  const place: Partial<Record<Archetype, number[]>> = {
    diagram: [afterSigns, afterSteps, beforeFaqs],
    timeline: [beforeSteps, afterFirst, beforeFaqs],
    compare: [afterSteps, afterFirst, beforeFaqs],
    questions: [afterFirst, beforeSteps, afterFaqs],
  };
  const where = place[archetype];
  const bandAt = where ? where[choice.place % where.length] : undefined;
  if (bandKind && bandAt !== undefined && bandAt > 0) blocks.splice(bandAt, 0, { type: 'band', kind: bandKind });
  return blocks;
}

/** What fitPlan needs to know about the page's scene, worked out by the caller (teach.ts). */
export interface PlanScene {
  /** The state each step's title names (stateForStep), by step index; null when it names none. */
  stepState: (title: string) => 'a' | 'b' | null;
  /** The state the fit crop shows (fitState). */
  fitState: 'a' | 'b';
  /** The band's line (bandLine), or null when no sentence of the page stands alone. */
  line: string | null;
  /** True when a band of this kind frames the problem with FRAME_PAD to spare on every side. */
  framed: (kind: BandKind) => boolean;
  /**
   * True when a self-check's signs spread over places the problem does not sit on (signPins `spread`):
   * one marker would claim they all sit there, so the self-check draws no picture.
   */
  spreads: (section: Section) => boolean;
}

/** The scene states a list look pictures. */
function statesOf(look: ListLook, form: ListForm | undefined, fit: 'a' | 'b'): ('a' | 'b')[] {
  if (!listCrops(look, form)) return [];
  return look === 'fit' ? [fit] : ['b'];
}

/**
 * Settles a plan against the page's scene and body areas: looks that need a crop fall back to a plain
 * look when the page has no scene, and the map look to rows when the page has no body area. A self-check
 * whose signs spread over the foot (PlanScene.spreads) is tick tiles, with no picture. The band
 * takes its kind (a line band needs a line and a crop that frames the problem, else it is a pair band;
 * a pair band that cannot frame the problem is dropped). If nothing below the head would show the
 * scene, the first self-check is offered a crop, else good to know a strip, else the first list that is not
 * a self-check a picture: page-plan keeps it only if it stands apart from the explainer, and a page may
 * show no picture below its head. Last, a track or rail takes a small crop at each stop whose title names a state no other
 * crop shows, while the page has crops to spare (MAX_CROPS).
 */
export function fitPlan(blocks: Block[], scene: PlanScene | undefined, o: { zones: number }): Block[] {
  const noCrop: Partial<Record<ListLook, ListLook>> = { picture: 'rows', load: 'tiles', fit: 'rows', notes: 'tiles' };
  let out: Block[] = blocks.map((b): Block => {
    if (b.type === 'list') {
      if (b.look === 'map' && o.zones === 0) return { ...b, look: 'rows' };
      if (b.look === 'selfcheck' && b.form === 'map' && o.zones === 0) return { ...b, form: scene ? 'side' : 'tiles' };
      if (b.look === 'selfcheck' && (b.form === 'side' || b.form === 'panel') && (!scene || scene.spreads(b.section))) return { ...b, form: 'tiles' };
      if (!scene && noCrop[b.look]) return { ...b, look: noCrop[b.look]!, form: undefined };
    }
    if (b.type === 'pair' && !scene) return { ...b, looks: b.looks.map((l) => (l === 'fit' || l === 'notes' ? 'rows' : l)) as [ListLook, ListLook] };
    if (b.type === 'steps') return { ...b, stops: [] };
    return b;
  });
  if (!scene) return out.filter((b) => b.type !== 'band');

  // The band's kind.
  out = out.flatMap((b): Block[] => {
    if (b.type !== 'band') return [b];
    if (b.kind === 'line' && scene.line && scene.framed('line')) return [{ type: 'band', kind: 'line', line: scene.line }];
    return scene.framed('pair') ? [{ type: 'band', kind: 'pair' }] : [];
  });

  // A picture of the scene below the head, offered where the plan asks for none (page-plan may drop it).
  const pictures = () => out.reduce((n, b) => n + cropsOf(b), 0) + bandsOf(out);
  if (pictures() === 0) {
    const check = out.findIndex((b) => b.type === 'list' && b.look === 'selfcheck' && b.form !== 'card' && !scene.spreads(b.section));
    const notes = out.findIndex((b) => b.type === 'list' && /^good to know/i.test(b.section.heading));
    // A self-check stays a self-check: the picture goes to the first other list.
    const first = out.findIndex((b) => b.type === 'list' && b.look !== 'selfcheck');
    const i = check >= 0 ? check : notes >= 0 ? notes : first;
    const b = out[i];
    const planned = b?.type === 'list' ? { look: b.look, ...(b.form ? { form: b.form } : {}) } : undefined;
    if (b?.type === 'list') out[i] = i === check ? { ...b, form: 'side', planned } : { ...b, look: i === notes ? 'notes' : 'picture', form: undefined, planned };
  }

  // Small crops at the stops of a track or rail, for states no other crop shows, within the budget.
  const shown = new Set<'a' | 'b'>();
  for (const b of out) {
    if (b.type === 'list') statesOf(b.look, b.form, scene.fitState).forEach((s) => shown.add(s));
    if (b.type === 'pair') b.looks.forEach((l) => statesOf(l, 'card', scene.fitState).forEach((s) => shown.add(s)));
  }
  let spare = MAX_CROPS - out.reduce((n, b) => n + cropsOf(b), 0);
  out = out.map((b): Block => {
    if (b.type !== 'steps' || (b.look !== 'track' && b.look !== 'rail')) return b;
    const stops: Stop[] = [];
    (b.section.steps ?? []).forEach((st, step) => {
      const state = scene.stepState(st.title);
      if (state && spare > 0 && !shown.has(state)) {
        stops.push({ step, state });
        shown.add(state);
        spare -= 1;
      }
    });
    return { ...b, stops };
  });
  return out;
}

/**
 * Checks a plan, at build time, so a page that breaks a rule never ships: every section appears exactly
 * once, and every item of a list exactly once across its groups; the questions appear once; the page
 * draws at most MAX_CROPS crops and one band; a page with a scene shows it at least once below the head
 * (a crop or the band); state crops sit only on a track or rail; and the ladder only climbs for steps
 * that escalate.
 */
export function checkPlan(slug: string, blocks: Block[], sections: Section[], o: { scene: boolean; faqs: number; escalates: boolean }): void {
  const fail = (why: string) => {
    throw new Error(`archetypes: ${slug} ${why}`);
  };
  const seen = new Map<number, number>();
  for (const b of blocks) {
    const held = b.type === 'pair' ? b.sections : 'section' in b ? [b.section] : [];
    for (const s of held) seen.set(s.index, (seen.get(s.index) ?? 0) + 1);
  }
  const wrong = sections.filter((s) => seen.get(s.index) !== 1).map((s) => s.heading);
  if (wrong.length) fail(`does not show each section once: ${wrong.join(', ')}`);
  for (const s of sections.filter((x) => x.kind === 'list' && !x.urgent)) {
    const shown = groupsOf(s)
      .flatMap((g) => g.items)
      .sort();
    const items = [...(s.items ?? [])].sort();
    if (shown.length !== items.length || shown.some((t, i) => t !== items[i])) fail(`does not show each item of "${s.heading}" once`);
  }
  const urgent = sections.find((s) => s.urgent);
  if (urgent) {
    const { prompt, emergency } = tiersOf(urgent.items ?? []);
    if (prompt.length + emergency.length !== (urgent.items ?? []).length) fail(`does not show each item of "${urgent.heading}" once`);
  }
  for (const s of sections.filter((x) => x.kind === 'steps')) if (!(s.steps ?? []).length) fail(`has no steps in "${s.heading}"`);
  const faqs = blocks.filter((b) => b.type === 'faqs').length;
  if (faqs !== (o.faqs > 0 ? 1 : faqs)) fail(`shows its questions ${faqs} times`);
  if (faqs > 1) fail(`shows its questions ${faqs} times`);
  const crops = blocks.reduce((n, b) => n + cropsOf(b), 0);
  if (crops > MAX_CROPS) fail(`draws ${crops} crops (at most ${MAX_CROPS})`);
  const bands = bandsOf(blocks);
  if (bands > 1) fail(`draws ${bands} bands (at most 1)`);
  for (const b of blocks) if (b.type === 'steps' && b.stops.length && b.look !== 'track' && b.look !== 'rail') fail(`puts state crops on a ${b.look}`);
  for (const b of blocks) if (b.type === 'steps' && b.look === 'ladder' && !o.escalates) fail('draws a ladder for steps that do not escalate');
}
