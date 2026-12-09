// STUB: owned by package G
// Disallow everything while practice.preview is true.
import type { APIRoute } from 'astro';
import { practice } from '../data/practice';

export const GET: APIRoute = () => {
  const body = practice.preview
    ? 'User-agent: *\nDisallow: /\n'
    : `User-agent: *\nAllow: /\nDisallow: /styleguide/\n\nSitemap: ${practice.url}/sitemap-index.xml\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
