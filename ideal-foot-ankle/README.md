# Ideal Foot & Ankle Group — 2026 site redesign

Static site (HTML + CSS + vanilla JS). Serve the folder with any static host; nothing needs building to serve it.
Direction B's pages are generated and committed (see "Rebuilding Direction B" below).

Content (services, doctors, offices, phone numbers, insurance list, reviews) comes from the live site
idealfootcare.com → idealpodiatry.com as of December 2026. The logo and favicon are the practice's own files.

## Structure
Modelled on a product-page layout: a dark full-bleed hero, a sticky in-page section menu
(Overview · Where it hurts · Treatments · Your visit · Doctors · Reviews · Insurance · Locations),
a statement band with large stats and footnotes, full-bleed "living photo" bands between sections,
and numbered footnotes in the footer.

## Design rules
One accent colour (burnt orange) plus the logo's gold, deep navy for dark bands, plain-language headings,
18px base type, 48px touch targets, AA contrast, and no motion that can't be paused.

## Features
- **Walking-pressure illustration** (hero): animated footprints with Pause/Play, a "Move through one step"
  slider, and spot selection (tap a footprint or use six area buttons) showing the pressure there, the
  related conditions, and a link into the foot map. Starts paused when the device asks for reduced motion.
- **Living photo bands**: three short looping videos (`assets/video/`) that play over their still photo
  (`assets/photos/`). Each has a Pause button, loads only near the viewport, pauses off-screen, and is
  replaced by the still photo under reduced-motion or Save-Data settings.
- **Where does it hurt?**: numbered points on a foot plus a matching list of buttons → possible conditions,
  treatments, booking.
- **Treatments** as tabs by category (arrow keys, Home/End); each treatment opens a detail panel.
- **Text size** (A / A / A) and dark mode in the top bar; choices are remembered.
- **Search** button (also `/` or Ctrl/⌘+K), insurance checker, nearest-office finder, mobile Call / Book bar.

## Direction B (`b/`): multi-page
A second, calmer direction: forest green, sage and cream, with the logo's gold as the accent.
Headings are set in **Literata** and body text in **Public Sans** (18px base), with metric-matched fallbacks.

Pages:
- `b/`: home. Four living hero scenes (Pause persists), a "What brings you in?" guide with treatment rows, an ask box, service cards and a research teaser.
- `b/find-care/`: "Where does it hurt?". The care finder (Skin, Bones and Pressure views; `?zone=` links) and the four research findings with their footnotes.
- `b/treatments/`: all 17 treatments with a filter. Each treatment has its own page, `b/treatments/<slug>/`, with Book online, a Call link for the chosen office, and related treatments.
- `b/doctors/` (`?doctor=` opens a doctor), `b/reviews/`, `b/insurance/` (plan checker; `?plan=` answers directly), `b/offices/` (nearest office on request), `b/book/`.
- `404.html` at the site root.

On every page: the search palette (button, `/` or Ctrl/⌘+K), an office picker that the Call links and dock follow, a text-size control (Standard, Large, Largest), and the phone dock (Call, Where it hurts, Book a visit). The office and text size are remembered across pages and tabs.

**Treatment photos.** There is one photo per treatment (17) in `assets/photos/tx/`, in seven sizes as JPG and WebP. A treatment's photo appears wherever that treatment is named as a link or option:
- home cards;
- the treatments index;
- each treatment page's hero and its related cards;
- the finder's answers;
- the guide;
- the ask box and the search palette;
- the book page's visit steps.

Thumbnails are at least 56px. Heroes that show equipment carry a small "Illustrative photo" caption.

**Research numbers.** Each of the four findings has a published source in the footnotes (DOI links). Change a number only together with its source.

### Rebuilding Direction B
`node tools/build-b/build.js` (Node only, no packages) writes the 25 pages under `b/` and the root `404.html`. It builds them from `data.js`, `b/b-data.js` and the templates in `tools/build-b/`.

Run it after any change to `data.js`, `b/b-data.js`, `b/b.css`, `b/b.js` or `tools/build-b/`. The pages carry fingerprints of the CSS and JS.

`node tools/build-b/build.js --check` exits with an error if the pages on disk are out of date.

`data.js` is shared with Direction A. One edit there updates both directions once B is rebuilt.

### Direction C (`c/`): "The step that becomes the map"
One page: an opening film, then a map where the planted step becomes a 3D foot, then treatments, doctors, reviews, insurance and offices. Nothing on C links to Direction B or to the practice's current website. A treatment opens its details over the page (a `#tx-<slug>` address; Back, Esc and Close return to the page); without JavaScript the details are listed at the end of the page. The only links out are the two booking pages, Google reviews and phone numbers; `build.js` refuses to write the page if any other link appears.

`node tools/build-c/build.js` writes `c/index.html` from `data.js`, `b/b-data.js` and `c/foot/still.json`. Run it after any change to those files or to `c/c.css`, `c/c.js` or `c/foot3d.js`. **An edit to `data.js` or `b/b-data.js` needs both generators run.** `node tools/build-c/build.js --check` exits with an error if `c/index.html` is out of date.

- `c/media/`: the opening film (`step-960.mp4` for phones, `step-1280.mp4` for wider screens) and its first and last frames.
- `c/foot/`: the 3D foot (`foot.bin`, `foot.json`, `foot-tex.*`) and the still render used without WebGL, with Save-Data or if the 3D fails (`still.*`, pin positions in `still.json`).
- `c/foot3d.js` is a small WebGL 1 viewer with no libraries. `c.js` loads it only near the map.

## Imagery
All lifestyle photos, the 17 treatment photos and the four videos are AI-generated. They do not show the practice's
patients, staff or offices. Direction A's footnote 3 says so, and every Direction B page's footer says so. Direction C's opening film, its stills and the 3D foot are also AI-generated; a caption on the film and the page footer say so. Replace the clinic photo (`exam.jpg`) with a real photo
of an office before launch if possible.

## Before launch
1. **Form endpoint** — set `FORM_ENDPOINT` in `app.js`. Until then the form tells patients to call. Use a
   HIPAA-appropriate intake service if messages may contain health information.
2. **Doctor photos** — cards show monograms; drop an `<img>` into `.doc-portrait` for real headshots.
3. **Office hours** — not published on the current site, so none are shown.
4. **Review count** — current homepage says "325+ 5-star reviews"; its testimonials widget says 4.8 from 277.
   Confirm the figure (footnote 1).
5. **Pay a bill / patient forms** — Direction A's Pay link goes to the existing `/pay-now/` page on the current
   site. Direction B and C have no pay link, so nothing in the preview leads back to the current site; the new site
   needs its own bill-pay page (or the payment processor's link) before launch. The registration-form download
   wasn't linked publicly, so it is omitted.
6. Office coordinates for the "nearest office" feature are approximate.

### Direction B: owner or doctor sign-off
- The insurance aliases that match what patients type (for example Oxford Health Plans, 1199 SEIU, EmblemHealth, Empire, Anthem).
- The diabetic-foot wording.
- The guide sentence "One booking page serves all four offices."
- New labels, page titles and meta descriptions, including the insurance field's "e.g. Aetna, Medicare".
- The 17 treatment photos: the anatomy, the look of the Class IV laser and EPAT devices, the implied injection sites and the settings.
- Two hero scenes (trail, couple) show shoes with brand-like marks. Regenerating them with plain shoes is pending a decision.
- Still open from before: real headshots and office photos, the 325+ review count, office hours, the booking-form endpoint.

### Preview deploy
The preview on Vercel publishes `b/` and `c/` with `data.js` and `assets/`. It leaves out the original one-page
version (`index.html`, `app.js`, `styles.css`), which links to the current site; `/index.html` redirects to `/b/`.

### Direction C: owner or doctor sign-off
- Whether an AI-generated film and an AI-generated 3D foot suit the practice's site, and the disclosure wording.
- The 3D foot's shape and where the eight numbered points sit (it is a surface model for pointing to an area, not an anatomical reference).
- New wording: "The step becomes the map", "Follow the step", the "Choose an area" text, the film caption and the footer note.
- New wording for keeping C on one page (not on B's pages): "Choose a treatment to see what it helps with and what to expect.", "Insurance we accept", "Treatment details." and the footer label "On this page". The treatment details, reviews, insurance plans and doctors' background are B's text, unchanged.
