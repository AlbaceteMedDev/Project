// STUB: owned by package G
// Build-time search index: every service, office and area with its URL.
import type { APIRoute } from 'astro';
import { areas, offices } from '../data/practice';
import { getServices, groupMeta, servicePath } from '../lib/services';

export const GET: APIRoute = async () => {
  const services = await getServices();
  const items = [
    ...services.map((s) => ({ title: s.data.title, url: servicePath(s), kind: groupMeta[s.data.group].label, text: s.data.summary })),
    ...offices.map((o) => ({ title: `${o.name} office`, url: `/locations/${o.id}/`, kind: 'Office', text: o.region })),
    ...areas.map((a) => ({ title: a.name, url: `/areas/${a.id}/`, kind: 'Area', text: a.region })),
  ];
  return new Response(JSON.stringify(items), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
