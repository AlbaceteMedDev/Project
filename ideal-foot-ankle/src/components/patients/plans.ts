/**
 * The insurance plans the practice lists, prepared for lookup. The plan names come only from
 * `insurancePlans` in src/data/practice.ts; this file adds nothing to that list.
 *
 * `searchWords` are other words a visitor may type for a listed name (an abbreviation, a spacing, the
 * name on a card). They only help the lookup find a listed name. They are not plans, and they never
 * make a plan that is not on the list look as if it were: whatever matches, the result names the plan
 * as the practice lists it and ends with the confirm line.
 *
 * Shared by InsuranceChecker (in the browser) and tests/patients.spec.ts.
 */
import { insurancePlans } from '../../data/practice';

export type ListedPlan = (typeof insurancePlans)[number];

export const CONFIRM_LINE = 'Confirm your plan with the office before your visit.';
export const NOT_LISTED_LINE = 'is not on the list the practice publishes. Call an office to ask about it.';

const searchWords: Partial<Record<ListedPlan, string[]>> = {
  'Blue Cross Blue Shield': ['bcbs', 'blue cross', 'blue shield', 'bluecross', 'blueshield', 'empire', 'anthem'],
  'Health/HIP': ['hip'],
  Fidelis: ['fidelis care'],
  GHI: ['group health'],
  Healthfirst: ['health first'],
  'Healthplus/Amerigroup (BCBS)': ['healthplus', 'health plus', 'amerigroup', 'bcbs'],
  Magnacare: ['magna care', 'magna'],
  Metroplus: ['metro plus'],
  Multiplan: ['multi plan'],
  Oxford: ['oxford health'],
  'United HealthCare': ['uhc', 'united', 'united health care', 'unitedhealthcare'],
  'Workers Compensation': ['workers comp', 'workmans comp', 'work comp', 'wc', 'job injury'],
  'No Fault': ['nofault', 'auto insurance', 'car accident', 'auto accident'],
  '1199': ['1199seiu', '1199 seiu', 'seiu'],
};

/** Lower case, accents and apostrophes dropped, "&" read as "and", everything else a single space. */
export function normalise(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export interface PlanEntry {
  name: ListedPlan;
  /** The listed name and its search words, normalised. */
  phrases: string[];
}

/** The listed plans in reading order: numbers first, then A to Z. */
export const planEntries: PlanEntry[] = [...insurancePlans]
  .sort((a, b) => a.localeCompare(b, 'en', { numeric: true, sensitivity: 'base' }))
  .map((name) => ({ name, phrases: [name, ...(searchWords[name] ?? [])].map(normalise) }));

/**
 * The listed plans a query matches, in list order. An empty query matches nothing. A plan matches when
 *   - the query starts a word of its listed name ("blu" finds Blue Cross Blue Shield while you type);
 *   - the query starts a word of one of its search words, once the query has three letters, or equals
 *     a search word ("uhc"); a single letter does not pull in plans through their search words;
 *   - its listed name or a search word appears as whole words inside the query ("Aetna Better Health"
 *     finds Aetna).
 */
export function matchPlans(query: string): ListedPlan[] {
  const q = normalise(query);
  if (!q) return [];
  const padded = ` ${q} `;
  const startsWord = (phrase: string) => ` ${phrase}`.includes(` ${q}`);
  const inside = (phrase: string) => phrase.length >= 2 && padded.includes(` ${phrase} `);
  return planEntries
    .filter(({ phrases: [listed = '', ...words] }) => {
      if (startsWord(listed) || inside(listed)) return true;
      return words.some((word) => word === q || inside(word) || (q.length >= 3 && startsWord(word)));
    })
    .map(({ name }) => name);
}
