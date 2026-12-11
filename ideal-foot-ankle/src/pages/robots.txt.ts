/**
 * /robots.txt. While practice.preview is true (details still await the practice's confirmation) every
 * crawler is asked to stay out of the whole site. Once it is false: everything is allowed except the
 * styleguide, the search index (a data file for the search dialog, not a page) and the service plan (a data
 * file for the tests), and the sitemap is named.
 */
import type { APIRoute } from 'astro';
import { practice } from '../data/practice';

export const GET: APIRoute = () => {
  const body = practice.preview
    ? 'User-agent: *\nDisallow: /\n'
    : `User-agent: *\nAllow: /\nDisallow: /styleguide/\nDisallow: /search.json\nDisallow: /service-plan.json\n\nSitemap: ${practice.url}/sitemap-index.xml\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
