/**
 * /service-plan.json: the plan of every service page below its head, written at build time from the
 * same code the pages render with (src/components/services/page-plan.ts). Nothing on the site loads
 * it; the tests read it from the build (neighbours in a group never share an archetype, at most three
 * crops and one band) and scripts/pin-audit.mjs prints each self-check's signs and the spot each one
 * points at, for review.
 *
 * Shape: { v: 1, pages: [{ slug, path, group, order, archetype, region,
 *   escalates, crops, bands, signature, looks, salient, explainer, top, alone, pictures,
 *   blocks: [{ type, heading?, look?, form?, ... }], checks: [{ heading, form, pinned, one?, pins?, signs? }] }] }
 * Pages are in group order, then by their `order` field.
 */
import type { APIRoute } from 'astro';
import { describePlan, pagePlan } from '../components/services/page-plan';
import { getServices, servicePath } from '../lib/services';

const GROUPS = ['condition', 'surgical', 'nonsurgical', 'diagnostic', 'wound'];

export const GET: APIRoute = async () => {
  const all = await getServices();
  const pages = [...all]
    .sort((a, b) => GROUPS.indexOf(a.data.group) - GROUPS.indexOf(b.data.group) || a.data.order - b.data.order)
    .map((s) => ({ slug: s.id, path: servicePath(s), group: s.data.group, order: s.data.order, ...describePlan(pagePlan(s, all)) }));
  return new Response(JSON.stringify({ v: 1, pages }, null, 1), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
