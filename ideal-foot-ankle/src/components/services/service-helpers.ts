/**
 * Small helpers shared by the service routes and components. Service content comes only through
 * src/lib/services.ts; nothing here adds clinical wording.
 */
import type { ZoneId } from '../../data/zones';
import { getServices, groupMeta, isWound, woundCareShown, type Service, type ServiceGroup } from '../../lib/services';

/**
 * The note on every wound care page while the practice has not confirmed the service.
 * One constant, used by the hub and by every wound page.
 */
export const WOUND_CARE_NOTE = 'Wound care at Ideal Foot & Ankle is being planned. Call the office to ask what is available today.';

/** True once the practice offers wound care; until then the wound pages carry WOUND_CARE_NOTE. */
export { woundCareShown };

/** The category label above a title: Condition, Treatment, Imaging or Wound care. */
export function categoryOf(group: ServiceGroup): string {
  switch (group) {
    case 'condition':
      return 'Condition';
    case 'diagnostic':
      return 'Imaging';
    case 'wound':
      return groupMeta.wound.label;
    default:
      return 'Treatment';
  }
}

/** Index pages and breadcrumbs: where each group lives. */
export function crumbFor(group: ServiceGroup): { label: string; href: string } {
  if (group === 'condition') return { label: 'Conditions', href: '/conditions/' };
  if (group === 'wound') return { label: groupMeta.wound.label, href: '/wound-care/' };
  return { label: 'Treatments', href: '/treatments/' };
}

/**
 * The four related services shown as cards: the page's own `related` list in its order, then the
 * services that list this page, then services that share a body area, then the same group.
 * Wound pages appear only on wound pages (and only when wound care is shown).
 */
export async function relatedFor(service: Service, count = 4): Promise<Service[]> {
  const all = await getServices();
  const onWoundPage = isWound(service);
  const pool = all.filter((s) => s.id !== service.id && (onWoundPage || !isWound(s)) && (woundCareShown || !isWound(s)));
  const zones = new Set(zonesFor(service, all));
  const rank = (s: Service): number => {
    const own = service.data.related.indexOf(s.id);
    if (own >= 0) return own;
    if (s.data.related.includes(service.id)) return 100 + s.data.order / 1000;
    const shared = s.data.zones.filter((z) => zones.has(z)).length;
    if (shared > 0) return 200 - shared + s.data.order / 1000;
    if (s.data.group === service.data.group) return 300 + s.data.order / 1000;
    return 400 + s.data.order / 1000;
  };
  return [...pool].sort((a, b) => rank(a) - rank(b)).slice(0, count);
}

/**
 * The body areas a service concerns: its own zones, or, for a treatment with none, the zones of the
 * conditions it is linked to (in the order they are linked).
 */
export function zonesFor(service: Service, all: Service[]): ZoneId[] {
  if (service.data.zones.length > 0) return [...service.data.zones];
  const linked = all.filter((s) => s.data.group === 'condition' && (service.data.related.includes(s.id) || s.data.related.includes(service.id)));
  linked.sort((a, b) => {
    const ia = service.data.related.indexOf(a.id);
    const ib = service.data.related.indexOf(b.id);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.data.order - b.data.order;
  });
  const out: ZoneId[] = [];
  for (const c of linked) for (const z of c.data.zones) if (!out.includes(z)) out.push(z);
  return out;
}

/** Areas of the foot for the conditions index, by each condition's first zone. */
export const conditionAreas: { id: string; title: string; zones: ZoneId[] }[] = [
  { id: 'area-heel-arch', title: 'Heel and arch', zones: ['heel', 'arch'] },
  { id: 'area-forefoot', title: 'Forefoot and toes', zones: ['big-toe-joint', 'toes', 'ball'] },
  { id: 'area-ankle', title: 'Ankle, Achilles and top of the foot', zones: ['ankle', 'achilles', 'top'] },
  { id: 'area-skin-nails', title: 'Skin and nails', zones: ['toenails', 'skin'] },
];

/** The area a condition is listed under. */
export function areaOf(service: Service): string {
  const first = service.data.zones[0];
  const area = conditionAreas.find((a) => first && a.zones.includes(first));
  return area?.id ?? conditionAreas[0]!.id;
}

/**
 * The educational line, as SafetyNote prints it (src/components/ui/SafetyNote.astro). Pages that already
 * carry the urgent-care line in their urgent panel end with this line alone.
 */
export const EDUCATIONAL_LINE = 'Educational, not a diagnosis.';
