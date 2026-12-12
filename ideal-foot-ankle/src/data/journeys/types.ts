/**
 * Care journeys: what a condition or wound does over time when it is left alone, and what
 * happens when the plan a podiatrist sets is followed (and, where evidence exists, only partly
 * followed). One file per journey in this folder: `<id>.ts`, default export `satisfies Journey`.
 *
 * The imaging viewer draws one picture set per stage and lets the reader compare paths week by
 * week, so paths that are meant to be compared use the same time points.
 *
 * Rules (checked by scripts/validate-journeys.mjs):
 * - Every number a reader sees (measure values, ranges, times, rates in text) is backed by
 *   `sourceIds` that resolve to `sources`. No source, no number.
 * - Left-alone paths describe natural history honestly: use `likelihood` and say when a
 *   condition often settles by itself. Never exaggerate to frighten.
 * - Plan paths use only services listed in scripts/service-taxonomy.json, plus general care any
 *   clinician gives (rest, footwear, a boot, wound dressings, blood-sugar control).
 * - Nothing here is advice for one person. Every journey carries `caveat`, and the viewer shows
 *   "Your podiatrist will set your own plan and timeline."
 * - `signoff.status` stays 'pending' until a clinician at the practice has checked the checklist.
 */

export type JourneyId = string;
export type ServiceSlug = string;

export interface Source {
  id: string;
  /** Short human label, e.g. "IWGDF offloading guideline, 2023". */
  label: string;
  url?: string;
  pmid?: string;
  doi?: string;
  /** What exactly this source supports, in one line. */
  supports: string;
}

/** One instruction in the care plan. */
export interface CareTask {
  id: string;
  /** Who does it. */
  who: 'you' | 'podiatrist' | 'together';
  /** Plain-language action, imperative for 'you': "Wear the boot every time you stand, at home too." */
  what: string;
  /** When or how often: "Every day", "Every 1 to 2 weeks", "Until the wound has closed". */
  when: string;
  /** Why it matters, one sentence. */
  why: string;
  sourceIds: string[];
}

export interface Measure {
  /** Stable id shared across paths so the viewer can chart it: 'wound-area', 'hva', 'fascia-thickness'. */
  id: string;
  label: string;
  /** The value drawn in this stage's pictures. Illustrative but inside the sourced range. */
  value: number;
  unit: 'cm2' | 'mm' | 'deg' | 'percent' | 'score';
  /** The published range this value sits in, when there is one. */
  range?: [number, number];
  sourceIds: string[];
}

/** Instructions for the case renderer: what the pictures of this stage must show. */
export interface StageImaging {
  modality: 'xray' | 'ct' | 'mri' | 'us' | 'section' | 'surface';
  /** View, plane or sequence, e.g. 'DP weight-bearing', 'sagittal PD fat-sat', 'plantar surface'. */
  view: string;
  /** Findings the picture must show, in radiology or wound-assessment terms. */
  findings: string[];
}

export interface Stage {
  /** Unique within the path. Use the time point: 'w0', 'w2', 'm3', 'y1'. */
  id: string;
  /** Reader-facing time label: "First visit", "Week 4", "Month 6". */
  label: string;
  /** Time since the first visit (plan paths) or since the problem started (left-alone paths). */
  at: { value: number; unit: 'day' | 'week' | 'month' | 'year' } | null;
  /** Short title: "The wound bed turns red and granular". */
  title: string;
  /** What the pictures show. */
  seeing: string;
  /** What it means for the reader. */
  means: string;
  /** What a person may notice or feel at this point, if useful. */
  feels?: string;
  /** For left-alone and partly-followed paths: how likely this stage is. */
  likelihood?: 'typical' | 'possible' | 'uncommon';
  /** Care-plan task ids that apply during this stage (plan paths). */
  tasks?: string[];
  measures?: Measure[];
  imaging: StageImaging[];
  /** Anatomy changes relative to normal, for the renderer: structure and change. */
  anatomy: { structure: string; change: string }[];
  sourceIds: string[];
}

export interface Path {
  id: 'left-alone' | 'plan-followed' | 'plan-partly-followed' | string;
  label: string;
  kind: 'natural-history' | 'treatment';
  adherence?: 'none' | 'partial' | 'full';
  /** Services this path uses (plan paths). Empty for natural history. */
  services: ServiceSlug[];
  summary: string;
  stages: Stage[];
}

export interface Journey {
  id: JourneyId;
  title: string;
  /** Service pages that show this journey. */
  services: ServiceSlug[];
  /** Which practice offer must be confirmed before this journey goes live, if any. */
  requiresOffer?: 'woundCare';
  /** Where it hurts or where the problem is, for the pain overlay. */
  problemArea: { zone: string; structures: string[]; description: string };
  /** The plan a podiatrist typically sets, written for the patient. */
  plan: { title: string; intro: string; tasks: CareTask[] };
  paths: Path[];
  /** Shown on every journey. */
  caveat: string;
  sources: Source[];
  signoff: { status: 'pending' | 'approved'; checklist: string[] };
}
