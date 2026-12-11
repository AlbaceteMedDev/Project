/**
 * Search: the index format and the matching rules. Used by the /search.json endpoint (types) and by the
 * search dialog's script (matching). No DOM here, so the rules can be read and tested on their own.
 *
 * Matching, per word of the query (every word must match somewhere, so "heel spur" narrows):
 *   exact word 1, start of a word 0.8, inside a word 0.5 (3 letters or more), one slip of the finger
 *   0.45 (4 letters or more: a missing, extra, swapped or wrong letter), two slips 0.3 (8 or more).
 * Fields weigh title 3, hidden terms 2, the detail line 1. A title that starts with the whole query
 * gets a bonus. Common little words ("the", "my", "of") are ignored when the query has others.
 */

export type SearchGroupId = 'conditions' | 'treatments' | 'wound' | 'offices' | 'areas' | 'pages';

export interface SearchItem {
  /** Group id. */
  g: SearchGroupId;
  /** Title shown in the result. */
  t: string;
  /** Site path. */
  u: string;
  /** One line of detail under the title; also searched. */
  d: string;
  /** Extra words that find the item without being shown. */
  k?: string;
  /** Insurance plan names (the insurance entry only). */
  p?: string[];
}

export interface SearchIndex {
  v: 1;
  groups: { id: SearchGroupId; label: string }[];
  items: SearchItem[];
}

export interface SearchHit {
  item: SearchItem;
  score: number;
  /** [start, end) ranges of the title to set in bold. */
  marks: [number, number][];
  /** The plan the query named, for the insurance entry. */
  plan?: string;
}

const STOP = new Set(['a', 'an', 'and', 'at', 'for', 'how', 'i', 'in', 'is', 'it', 'my', 'of', 'on', 'the', 'to', 'what', 'with']);

/** Lower case, no accents, no apostrophes ("Morton's" finds "mortons"), anything else a space. */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function tokens(query: string): string[] {
  const all = normalize(query).split(' ').filter(Boolean);
  const kept = all.filter((w) => !STOP.has(w));
  return kept.length > 0 ? kept : all;
}

/** Optimal string alignment distance (Damerau-Levenshtein with adjacent swaps), stopping past `max`. */
export function distance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const rows: number[][] = [];
  for (let i = 0; i <= a.length; i++) rows.push([i]);
  for (let j = 1; j <= b.length; j++) rows[0]![j] = j;
  for (let i = 1; i <= a.length; i++) {
    let best = Infinity;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(rows[i - 1]![j]! + 1, rows[i]![j - 1]! + 1, rows[i - 1]![j - 1]! + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, rows[i - 2]![j - 2]! + 1);
      rows[i]![j] = v;
      best = Math.min(best, v);
    }
    if (best > max) return max + 1;
  }
  return rows[a.length]![b.length]!;
}

/** How well one query word matches a list of words, 0 to 1. */
export function wordMatch(token: string, words: readonly string[]): number {
  let best = 0;
  for (const w of words) {
    if (w === token) return 1;
    if (w.startsWith(token)) best = Math.max(best, 0.8);
    else if (token.length >= 3 && w.includes(token)) best = Math.max(best, 0.5);
    else if (token.length >= 4) {
      // A slip of the finger in a whole word, or in the part typed so far ("plantr", "fascitis").
      const max = token.length >= 8 ? 2 : 1;
      const whole = distance(token, w, max);
      const part = w.length > token.length ? distance(token, w.slice(0, token.length), 1) : whole;
      if (whole <= 1 || part <= 1) best = Math.max(best, 0.45);
      else if (max === 2 && whole <= 2) best = Math.max(best, 0.3);
    }
  }
  return best;
}

export interface Prepared {
  item: SearchItem;
  title: string;
  titleWords: string[];
  termWords: string[];
  detailWords: string[];
  plans: { name: string; words: string[] }[];
}

export function prepare(index: SearchIndex): Prepared[] {
  return index.items.map((item) => {
    const title = normalize(item.t);
    return {
      item,
      title,
      titleWords: title.split(' ').filter(Boolean),
      termWords: normalize(item.k ?? '').split(' ').filter(Boolean),
      detailWords: normalize(item.d).split(' ').filter(Boolean),
      plans: (item.p ?? []).map((name) => ({ name, words: normalize(name).split(' ').filter(Boolean) })),
    };
  });
}

/** Where the query words fall in the title, as character ranges of the original title. */
function titleMarks(title: string, query: readonly string[]): [number, number][] {
  const marks: [number, number][] = [];
  const re = /[\p{L}\p{N}'’]+/gu;
  for (let m = re.exec(title); m; m = re.exec(title)) {
    const word = normalize(m[0]);
    for (const t of query) {
      if (word.startsWith(t)) {
        // Mark as many original characters as the query covers (apostrophes are skipped in normalize).
        let covered = 0;
        let end = m.index;
        while (end < m.index + m[0].length && covered < t.length) {
          if (!/['’]/.test(title[end]!)) covered++;
          end++;
        }
        marks.push([m.index, end]);
        break;
      }
    }
  }
  return marks;
}

function scoreItem(p: Prepared, words: readonly string[], whole: string): SearchHit | null {
  let score = 0;
  let plan: string | undefined;
  for (const w of words) {
    let best = Math.max(3 * wordMatch(w, p.titleWords), 2 * wordMatch(w, p.termWords), wordMatch(w, p.detailWords));
    for (const candidate of p.plans) {
      const m = 2.5 * wordMatch(w, candidate.words);
      if (m > 0 && m >= best) {
        best = m;
        plan = candidate.name;
      }
    }
    if (best === 0) return null;
    score += best;
  }
  if (p.title === whole) score += 4;
  else if (p.title.startsWith(whole)) score += 2;
  return { item: p.item, score, marks: titleMarks(p.item.t, words), plan };
}

function rank(prepared: readonly Prepared[], words: readonly string[], whole: string): SearchHit[] {
  const hits: SearchHit[] = [];
  for (const p of prepared) {
    const hit = scoreItem(p, words, whole);
    if (hit) hits.push(hit);
  }
  hits.sort((a, b) => b.score - a.score);
  // Far weaker matches (a word found only in a detail line, or a loose spelling) step aside when there are good ones.
  const floor = (hits[0]?.score ?? 0) * 0.2;
  return hits.filter((h) => h.score >= floor);
}

export interface SearchResult {
  hits: SearchHit[];
  /** Words that matched nothing anywhere and were left out, so the rest could still find something. */
  ignored: string[];
}

/** Rank the index for a query, best first. Every word must match; a word that matches nothing at all is set aside. */
export function search(prepared: readonly Prepared[], query: string): SearchResult {
  const words = tokens(query);
  if (words.length === 0) return { hits: [], ignored: [] };
  const whole = normalize(query);
  const hits = rank(prepared, words, whole);
  if (hits.length > 0 || words.length < 2) return { hits, ignored: [] };
  const known = words.filter((w) => prepared.some((p) => scoreItem(p, [w], w) !== null));
  if (known.length === 0 || known.length === words.length) return { hits: [], ignored: [] };
  return { hits: rank(prepared, known, known.join(' ')), ignored: words.filter((w) => !known.includes(w)) };
}
