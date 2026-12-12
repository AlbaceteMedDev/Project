# Ideal Foot & Ankle Group website

A static Astro site for the practice's three offices. Node 22. Every fact about the practice comes from
`src/data/practice.ts`; everything else is general patient education.

## Commands

```sh
npm install
npx astro build --outDir dist                 # build
node scripts/serve-dist.mjs dist 4321          # serve a build
IFA_DIST=dist IFA_PORT=4321 npx playwright test --trace off --reporter=line
npx astro check                                # types
node scripts/validate-content.mjs              # service pages against the locked service list
node scripts/validate-journeys.mjs             # care journeys
node scripts/validate-hotspots.mjs             # tap targets on the foot images
npm run facts                                  # practice facts still awaiting confirmation
node scripts/explain-preview.mjs all previews  # diagram previews without a build
```

## Where things live

| Path | What |
| --- | --- |
| `src/data/practice.ts` | Names, phones, addresses, doctors, insurers, offers, external systems |
| `src/content/services/` | One page per service. Title, group, zones and related links are locked in `scripts/service-taxonomy.json` |
| `src/explain/scenes/` | The diagram on each condition and treatment page |
| `src/data/journeys/` | Care journeys: what can happen over time, with and without care |
| `media/imaging/` | Computer-generated imaging illustrations |
| `src/assets/brand/` | Where the practice's logo goes |
| `docs/clinical-signoff.md` | Statements on the service pages that a podiatrist must confirm |

## Before launch

Work through this list with the practice. Nothing here can be settled by the build.

**Clinical sign-off.** A podiatrist at the practice reviews and approves:

- [ ] Every diagram (42 scenes in `src/explain/scenes/`): the drawing, each numbered point and its sources.
- [ ] Every care journey (18 in `src/data/journeys/`): work through the `signoff.checklist` in each file, then
      set `signoff.status` to `'approved'`. All are `'pending'` today.
- [ ] Every imaging illustration from `media/imaging/`, including the findings and measurements drawn on it.
- [ ] The service pages: each item in `docs/clinical-signoff.md`, the `sources` list in each page's front
      matter, and the tap-target cards in `src/data/hotspots.ts`.
- [ ] Which devices the practice uses where the copy depends on it: focused or radial shockwave (the
      shockwave page now says the clearest results are for focused), and the Class IV laser.
- [ ] Review the sources shown on each page. `ServiceArticle.astro` renders a page's front-matter `sources`
      in a "Sources" disclosure below the questions, each with its link and its "Supports:" line. 15 service
      pages list sources today. The other 27 have no page-level sources and show only their diagram's
      sources: decide which of them need their own list.

**Appointment requests.**

- [ ] `bookingEndpoint` in `src/data/practice.ts` is `null`. While it is null, nothing a visitor types into
      the request form is sent anywhere: the form builds a summary to read out on a call. Requests contain
      health information, so the endpoint must be a HIPAA-eligible service covered by a signed Business
      Associate Agreement (BAA) with the practice, never a generic form service.
- [ ] `bookingUrl`, `payUrl`, `patientPortalUrl`, `privacyPolicyUrl` and `reviewsUrl` are also `null`.
      Set each to the practice's real system, or leave it null and the site keeps falling back to phone calls.

**Logo.**

- [ ] The header, menu and footer show the practice name as plain text, and the browser icon and social
      image are text placeholders. Put the practice's own logo file in `src/assets/brand/` (see the README
      there) and replace the four placeholder files in `public/`.

**Practice facts awaiting confirmation.** Run `npm run facts` for the full list. Today it includes:

- [ ] Astoria address: 35-01 30th Avenue, Suite 400 (11103) or 31-16 30th Avenue, Suite 203 (11102).
      The site prints "Please confirm the address and suite when you call." until this is settled.
- [ ] Phone numbers for Astoria and Floral Park (older listings show other numbers).
- [ ] Whether patients are seen at 425 Madison Avenue, and whether Manhattan is still an office.
- [ ] Office hours. None are printed; the site says "Call for today's hours."
- [ ] The current doctors (one preview lists three and not David Mandil), the spelling Matvey or Mathew
      Yagudayev, and which doctor sees patients at which office.
- [ ] The insurance plan list.

**Gated and preview content.**

- [ ] Wound care stays preview-only: `practice.offers.woundCare` is `'planned'`. Set it to `'yes'` only after
      the practice confirms it offers wound care and every wound page and wound journey sign-off is
      approved. `scripts/validate-content.mjs` fails while it is `'yes'` and any of those sign-offs is
      still pending, or while the page template does not show page sources.
- [ ] Set `practice.preview` to `false` last. While it is `true`, every page is `noindex`, the preview
      ribbon shows, and the wound care pages render.
