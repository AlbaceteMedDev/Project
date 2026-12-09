/**
 * /search.json: the site search index, built once at build time and fetched by the search dialog
 * (src/components/global/Search.astro) the first time a visitor opens it. Nothing else loads it.
 *
 * Shape (kept short: every byte is downloaded on a phone):
 *   { v: 1, groups: [{ id, label }], items: [{ g, t, u, d, k?, p? }] }
 *     g  group id: conditions | treatments | wound | offices | areas | pages
 *     t  title shown in the result
 *     u  site path (trailing slash, or a #fragment on a built page)
 *     d  one line of detail shown under the title; also searched
 *     k  extra words that should find the item but are not shown (short titles, body areas, kinds, names)
 *     p  plan names (the insurance entry only): a match names the plan in the result
 *
 * Facts come from src/data/practice.ts and src/data/zones.ts; service words come from the service files
 * through src/lib/services.ts. Wound care entries are present only while woundCareShown is true, and their
 * detail says the service is being planned until practice.offers.woundCare is 'yes'.
 */
import type { APIRoute } from 'astro';
import { areas, doctors, insurancePlans, milesBetween, offices, practice } from '../data/practice';
import { zones } from '../data/zones';
import { getConditions, getRelated, getTreatments, getWoundCare, groupMeta, servicePath, type Service } from '../lib/services';
import type { SearchGroupId, SearchIndex, SearchItem } from '../components/global/search-engine';


const zoneLabel = (id: string) => zones.find((z) => z.id === id)?.label ?? id;
const list = (words: readonly string[]) => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`);
const officeList = list(offices.map((o) => o.name));

/** Body areas of a service: its own zones, or for a treatment the zones of the conditions it is linked to. */
async function areasOf(service: Service): Promise<string[]> {
  if (service.data.zones.length > 0) return service.data.zones.map(zoneLabel);
  const linked = await getRelated(service);
  return [...new Set(linked.flatMap((s) => s.data.zones))].map(zoneLabel);
}

async function serviceItem(service: Service, g: SearchGroupId, detail?: string): Promise<SearchItem> {
  const { data } = service;
  const terms = [data.shortTitle && data.shortTitle !== data.title ? data.shortTitle : '', groupMeta[data.group].label, ...(await areasOf(service))];
  // The wound care hub is served at /wound-care/ itself (src/pages/wound-care/[...hub].astro), not under its own id.
  const u = g === 'wound' && service.id === 'wound-care' ? '/wound-care/' : servicePath(service);
  return { g, t: data.title, u, d: detail ?? data.summary, k: terms.filter(Boolean).join(' ') };
}

export const GET: APIRoute = async () => {
  const [conditions, treatments, wound] = await Promise.all([getConditions(), getTreatments(), getWoundCare()]);
  const woundConfirmed = practice.offers.woundCare === 'yes';

  const items: SearchItem[] = [];

  for (const s of conditions) items.push(await serviceItem(s, 'conditions'));
  for (const s of treatments) items.push(await serviceItem(s, 'treatments'));
  for (const s of wound) {
    // Until the practice confirms wound care, every result says so in its first words.
    items.push(await serviceItem(s, 'wound', woundConfirmed ? s.data.summary : `Being planned by the practice; call to ask what is available. ${s.data.summary}`));
  }

  for (const o of offices) {
    const street = o.status.address === 'listed' ? `${o.street}${o.suite ? `, ${o.suite}` : ''}, ` : '';
    items.push({
      g: 'offices',
      t: `${o.name} office`,
      u: `/locations/${o.id}/`,
      d: `${street}${o.city}, ${o.state}. ${o.phone}. Call for today's hours.`,
      k: `${o.region} ${o.city} ${o.zip} office location address directions phone`,
    });
  }

  for (const a of areas) {
    const nearest = offices.map((o) => ({ o, miles: milesBetween(a, o) })).sort((x, y) => x.miles - y.miles)[0]!;
    const miles = nearest.miles < 1 ? 'under a mile' : `about ${Math.round(nearest.miles)} mile${Math.round(nearest.miles) === 1 ? '' : 's'}`;
    items.push({
      g: 'areas',
      t: a.name,
      u: `/areas/${a.id}/`,
      d: `${a.region}. Closest office: ${nearest.o.name}, ${miles} away in a straight line.`,
      k: 'area neighbourhood neighborhood near nearby',
    });
  }

  const pages: SearchItem[] = [
    { g: 'pages', t: 'Home', u: '/', d: `${practice.name}: foot and ankle care in ${officeList}.`, k: `${practice.alsoKnownAs.join(' ')} podiatrist podiatry` },
    {
      g: 'pages',
      t: 'Where does it hurt?',
      u: '/where-does-it-hurt/',
      d: 'Point to the spot on a foot and see the conditions and treatments that usually match.',
      k: 'finder pain map body area spot',
    },
    { g: 'pages', t: 'Conditions', u: '/conditions/', d: `All ${conditions.length} conditions, explained in plain language.`, k: 'problems symptoms list all' },
    {
      g: 'pages',
      t: 'Treatments and tests',
      u: '/treatments/',
      d: `All ${treatments.length}: surgical care, non-surgical care and imaging in the office.`,
      k: 'procedures therapies surgery imaging list all',
    },
    {
      g: 'pages',
      t: 'Our doctors',
      u: '/doctors/',
      d: list(doctors.map((d) => `${d.name}, ${d.degree}`)) + '.',
      k: `doctor doctors podiatrist podiatrists dpm team ${doctors.map((d) => d.name).join(' ')}`,
    },
    { g: 'pages', t: 'Offices and directions', u: '/locations/', d: `Addresses, numbers and directions for ${officeList}.`, k: 'locations offices address directions map' },
    {
      g: 'pages',
      t: 'Insurance plans',
      u: '/new-patients/#insurance',
      d: 'The plans the practice lists. Confirm your plan with the office before your visit.',
      k: 'insurance plan plans coverage covered',
      p: [...insurancePlans],
    },
    { g: 'pages', t: 'New patients', u: '/new-patients/', d: 'What to bring to a first visit, and what happens at it.', k: 'first visit checklist bring forms' },
    {
      g: 'pages',
      t: 'Request an appointment',
      u: '/request-appointment/',
      d: 'Choose an office, a reason and the times that suit you, then call the office.',
      k: 'appointment book booking schedule visit',
    },
    { g: 'pages', t: 'Contact', u: '/contact/', d: `Numbers and addresses for ${officeList}.`, k: 'contact phone call email' },
    { g: 'pages', t: 'Pay a bill', u: '/pay/', d: 'How to pay a bill from a visit.', k: 'pay payment bill billing' },
    {
      g: 'pages',
      t: 'Accessibility',
      u: '/accessibility/',
      d: 'Keyboard use, screen readers, text size and colour settings on this website.',
      k: 'accessibility text size dark mode keyboard screen reader',
    },
    { g: 'pages', t: 'Privacy', u: '/privacy/', d: 'What this website does with what you type into it.', k: 'privacy data cookies' },
    ...zones.map(
      (z): SearchItem => ({
        g: 'pages',
        t: `${z.label}: where does it hurt?`,
        u: `/where-does-it-hurt/#zone-${z.id}`,
        d: `${z.hint}. The finder lists the conditions linked to this area.`,
        k: `${z.label} pain hurts sore`,
      }),
    ),
  ];
  items.push(...pages);

  const groups: SearchIndex['groups'] = [
    { id: 'conditions', label: 'Conditions' },
    { id: 'treatments', label: 'Treatments' },
    ...(wound.length > 0 ? [{ id: 'wound' as const, label: woundConfirmed ? 'Wound care' : 'Wound care (being planned)' }] : []),
    { id: 'offices', label: 'Offices' },
    { id: 'areas', label: 'Areas' },
    { id: 'pages', label: 'Pages' },
  ];

  const index: SearchIndex = { v: 1, groups, items };
  return new Response(JSON.stringify(index), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
