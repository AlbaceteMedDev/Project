import { getCollection, type CollectionEntry } from 'astro:content';
import type { ZoneId } from '../data/zones';
import { practice } from '../data/practice';

export type Service = CollectionEntry<'services'>;
export type ServiceGroup = Service['data']['group'];

export const groupMeta: Record<ServiceGroup, { label: string; plural: string; blurb: string; base: '/conditions/' | '/treatments/' | '/wound-care/' }> = {
  condition: {
    label: 'Condition',
    plural: 'Conditions we treat',
    blurb: 'Common foot and ankle problems, explained in plain language.',
    base: '/conditions/',
  },
  surgical: {
    label: 'Surgical care',
    plural: 'Surgical care',
    blurb: 'Procedures for problems that conservative care has not resolved.',
    base: '/treatments/',
  },
  nonsurgical: {
    label: 'Non-surgical care',
    plural: 'Non-surgical and regenerative care',
    blurb: 'Therapies that aim to relieve pain and support healing without an operation.',
    base: '/treatments/',
  },
  diagnostic: {
    label: 'Diagnostics',
    plural: 'In-office diagnostics',
    blurb: 'Imaging that helps your podiatrist see what is going on.',
    base: '/treatments/',
  },
  wound: {
    label: 'Wound care',
    plural: 'Wound care',
    blurb: 'How foot and ankle wounds form, heal and stall, stage by stage.',
    base: '/wound-care/',
  },
};

export const treatmentGroups: ServiceGroup[] = ['surgical', 'nonsurgical', 'diagnostic'];

let cache: Service[] | undefined;

/**
 * Wound care pages (group 'wound') render only in preview builds or once the practice offers wound
 * care (practice.offers.woundCare === 'yes').
 */
export const woundCareShown: boolean = practice.preview === true || practice.offers.woundCare === 'yes';

export function isWound(s: Service): boolean {
  return s.data.group === 'wound';
}

/** Every service the build may show, in the order set by the `order` field. */
export async function getServices(): Promise<Service[]> {
  cache ??= (await getCollection('services'))
    .filter((s) => woundCareShown || !isWound(s))
    .sort((a, b) => a.data.order - b.data.order);
  return cache;
}

export function isCondition(s: Service): boolean {
  return s.data.group === 'condition';
}

/**
 * Site path for a service: conditions under /conditions/, wound care under /wound-care/, the rest under
 * /treatments/. The wound care hub (id 'wound-care') is the folder itself: /wound-care/.
 */
export function servicePath(s: Service): string {
  const base = groupMeta[s.data.group].base;
  return s.id === 'wound-care' ? base : `${base}${s.id}/`;
}

export function shortTitle(s: Service): string {
  return s.data.shortTitle ?? s.data.title;
}

export async function getConditions(): Promise<Service[]> {
  return (await getServices()).filter(isCondition);
}

export async function getTreatments(): Promise<Service[]> {
  return (await getServices()).filter((s) => !isCondition(s) && !isWound(s));
}

/** Wound care pages; empty unless woundCareShown. */
export async function getWoundCare(): Promise<Service[]> {
  return (await getServices()).filter(isWound);
}

export async function getByGroup(group: ServiceGroup): Promise<Service[]> {
  return (await getServices()).filter((s) => s.data.group === group);
}

/**
 * Related services in both directions: the ones this page lists, plus any service that lists this
 * page. Conditions get treatments back and treatments get conditions back.
 */
export async function getRelated(s: Service): Promise<Service[]> {
  const all = await getServices();
  const ids = new Set<string>(s.data.related);
  for (const other of all) if (other.data.related.includes(s.id)) ids.add(other.id);
  ids.delete(s.id);
  return all.filter((x) => ids.has(x.id));
}

/** Conditions that usually show up in a given zone of the foot. */
export async function getConditionsForZone(zone: ZoneId): Promise<Service[]> {
  return (await getConditions()).filter((s) => s.data.zones.includes(zone));
}

/** Treatments linked to any of the given conditions, de-duplicated, in site order. */
export async function getTreatmentsForConditions(conditions: Service[]): Promise<Service[]> {
  const ids = new Set<string>();
  for (const c of conditions) for (const r of await getRelated(c)) ids.add(r.id);
  return (await getTreatments()).filter((t) => ids.has(t.id));
}
