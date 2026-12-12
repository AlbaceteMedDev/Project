import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { zoneIds } from './data/zones';

/**
 * One Markdown file per service. The file name is the URL slug.
 *
 * LOCKED fields (title, group, order, source, zones, related) define the practice's service list.
 * They mirror what the current site offers. Do not add or remove services without the practice.
 *
 * Everything else is editorial copy: general patient education, never a claim about this
 * practice's results, staff, equipment brands, prices or availability.
 */
const services = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/services' }),
  schema: z.object({
    title: z.string(),
    /** Short label for tight spaces (nav, chips). Defaults to title. */
    shortTitle: z.string().optional(),
    /**
     * 'wound': the wound care service area (a hub page plus one page per wound type). It is planned,
     * not yet offered: every 'wound' entry carries source 'planned' until the practice confirms it.
     */
    group: z.enum(['condition', 'surgical', 'nonsurgical', 'diagnostic', 'wound']),
    order: z.number(),
    /**
     * 'current-site': on idealpodiatry.com. 'legacy-domain': only seen on the older astoriapodiatrist.com.
     * 'planned': a service the practice is considering and has not confirmed. Their copy describes the
     * care in general terms and never says the practice provides it.
     *
     * The only code gate is by group, not by source: src/lib/services.ts leaves out group 'wound' pages
     * unless `practice.preview` is true or `practice.offers.woundCare` is 'yes'. A planned page in any
     * other group would go live, so scripts/validate-content.mjs rejects one.
     */
    source: z.enum(['current-site', 'legacy-domain', 'planned']),
    /** Conditions only: where on the foot this usually shows up. Drives the finder. */
    zones: z.array(z.enum(zoneIds)).default([]),
    /** Slugs of related services. Conditions point at treatments, treatments at conditions. */
    related: z.array(z.string()).default([]),

    /** One sentence, plain language. Used on cards and as the meta description. */
    summary: z.string().max(170).default(''),
    /** 3 to 5 short facts for the "at a glance" panel. */
    atAGlance: z.array(z.string()).max(5).default([]),
    /** Structured sections rendered by the page template. */
    sections: z
      .array(
        z.object({
          heading: z.string(),
          kind: z.enum(['list', 'steps', 'prose']),
          items: z.array(z.string()).optional(),
          steps: z.array(z.object({ title: z.string(), text: z.string() })).optional(),
          body: z.string().optional(),
        }),
      )
      .default([]),
    faqs: z.array(z.object({ q: z.string(), a: z.string() })).max(6).default([]),

    /**
     * Sources for the page's clinical claims, typical times and likelihoods. Each names a PubMed ID, DOI
     * or a professional-society or government URL, and says in `supports` the exact claim it supports.
     * Required on planned pages (scripts/validate-content.mjs). The page template must show them in a
     * "Sources" disclosure (imaging spec rule 1.9). src/components/services/ServiceArticle.astro does not
     * render them yet, so scripts/validate-content.mjs fails if an offer is set to 'yes' before it does.
     */
    sources: z
      .array(
        z.object({
          id: z.string(),
          label: z.string(),
          pmid: z.string().optional(),
          doi: z.string().optional(),
          url: z.string().optional(),
          supports: z.string(),
        }),
      )
      .default([]),
    /**
     * Clinical sign-off: the specific claims a clinician at the practice must confirm. Required on planned
     * pages. scripts/validate-content.mjs fails while `practice.offers.woundCare` is 'yes' and a wound
     * page's status, or that of a journey with requiresOffer 'woundCare', is not 'approved'. Not rendered.
     */
    signoff: z
      .object({
        status: z.enum(['pending', 'approved']),
        checklist: z.array(z.string()),
      })
      .optional(),
  }),
});

export const collections = { services };
