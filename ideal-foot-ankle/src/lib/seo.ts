/**
 * Head metadata helpers used by layouts/Base.astro. Facts come from src/data/practice.ts.
 */
import { practice } from '../data/practice';

export interface Crumb {
  label: string;
  href?: string;
}

export interface SeoInput {
  title: string;
  description: string;
  /** The page path, for example Astro.url.pathname. */
  pathname: string;
  ogType?: 'website' | 'article';
  /** Site-relative path of the share image. */
  image?: string;
}

export interface SeoTags {
  title: string;
  description: string;
  canonical: string;
  /** Present while the build is a preview, or when a page asks not to be indexed. */
  robots: string | null;
  meta: { name?: string; property?: string; content: string }[];
}

export const SITE_NAME = practice.name;
export const OG_IMAGE = '/og.png';
export const OG_IMAGE_ALT = `${practice.name}. ${practice.descriptor}.`;

/** Absolute URL on the production origin, with a trailing slash on page paths. */
export function absoluteUrl(path: string): string {
  const base = practice.url.replace(/\/+$/, '');
  let p = path.startsWith('/') ? path : `/${path}`;
  const [pathOnly = '/', hash = ''] = p.split('#');
  p = pathOnly;
  if (!/\.[a-z0-9]+$/i.test(p) && !p.endsWith('/')) p += '/';
  return base + p + (hash ? `#${hash}` : '');
}

/** "Bunions | Ideal Foot & Ankle Group". Titles that already name the practice are left alone. */
export function pageTitle(title: string): string {
  const t = title.trim();
  if (t.includes(practice.name) || t.includes(practice.shortName)) return t;
  return `${t} | ${practice.name}`;
}

export function buildSeo(input: SeoInput & { noindex?: boolean }): SeoTags {
  const title = pageTitle(input.title);
  const description = input.description.trim();
  const canonical = absoluteUrl(input.pathname);
  const image = absoluteUrl(input.image ?? OG_IMAGE);
  const robots = practice.preview || input.noindex ? 'noindex, nofollow' : null;
  return {
    title,
    description,
    canonical,
    robots,
    meta: [
      { property: 'og:type', content: input.ogType ?? 'website' },
      { property: 'og:site_name', content: SITE_NAME },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:url', content: canonical },
      { property: 'og:locale', content: 'en_US' },
      { property: 'og:image', content: image },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { property: 'og:image:alt', content: OG_IMAGE_ALT },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: title },
      { name: 'twitter:description', content: description },
      { name: 'twitter:image', content: image },
      { name: 'twitter:image:alt', content: OG_IMAGE_ALT },
    ],
  };
}

/** BreadcrumbList for the visible trail. "Home" is added in front when the trail does not start there. */
export function breadcrumbJsonLd(crumbs: Crumb[], pathname: string): object | null {
  if (!crumbs.length) return null;
  const trail: Crumb[] = crumbs[0]?.href === '/' ? crumbs : [{ label: 'Home', href: '/' }, ...crumbs];
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.label,
      item: absoluteUrl(c.href ?? pathname),
    })),
  };
}

/** JSON for a <script type="application/ld+json">, safe to place in HTML. */
export function jsonLdString(data: object): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
