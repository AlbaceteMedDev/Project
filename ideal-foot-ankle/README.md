# Ideal Foot & Ankle Group — 2026 site redesign

Static site (HTML + CSS + vanilla JS, no build step). Open `index.html` or serve the folder with any static host.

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

## Direction B (`b/index.html`)
A second, calmer direction built from a ChatGPT design preview the client shared, then extended:
forest green, sage and cream with the logo's gold as the accent; Instrument Serif headlines.
- **Hero**: four full-bleed living scenes (trail, couple, soccer, city) that advance every 8 s with
  progress bars, Pause/Play, Previous/Next and arrow keys. Pauses on hover or keyboard focus and off-screen;
  reduced motion shows still photos and never advances on its own.
- **What the research says**: four findings, each with a published source in the footnotes (DOI links)
  and a "Read" link that opens the care finder at that area: diabetic foot ulcer five-year mortality
  (30.5%, close to cancer's 31%), lingering pain after a first ankle sprain, bunion prevalence, and
  frequent foot pain after 45. Change a number only together with its source.
- **Phones**: service cards and doctor cards become swipe rows, the full treatment list sits behind
  "Show all treatments", insurance shows 8 plans plus "See all", and the clinic photo, office map,
  footer office list and background glow are hidden.
- **Proof strip** with count-up numbers, **service cards** that open a detail sheet (`<dialog>`), and an
  index of every treatment.
- **Care finder**: an anatomical sole of the right foot with three views. **Skin**; **Bones** (26 bones,
  sesamoids and the plantar fascia); **Pressure** while standing (heel and ball carry the load) or walking
  (heel strike → foot flat → heel rise → push-off, with the centre-of-pressure path, pause and a step
  slider). The pressure model is illustrative, not measured data. Tap a point or choose from the list.
- **Your visit**, warm **care team** cards (portrait, specialty, training, "off the clock" notes from the
  current site, an About sheet and Book), **review** stepper, **insurance** checker, **four offices** with a map.
Both pages read their content from `data.js`, so a change there updates both.

## Imagery
All lifestyle photos and the four videos are AI-generated. They do not show the practice's patients,
staff or offices; footnote 3 on the page says so. Replace the clinic photo (`exam.jpg`) with a real photo
of an office before launch if possible.

## Before launch
1. **Form endpoint** — set `FORM_ENDPOINT` in `app.js`. Until then the form tells patients to call. Use a
   HIPAA-appropriate intake service if messages may contain health information.
2. **Doctor photos** — cards show monograms; drop an `<img>` into `.doc-portrait` for real headshots.
3. **Office hours** — not published on the current site, so none are shown.
4. **Review count** — current homepage says "325+ 5-star reviews"; its testimonials widget says 4.8 from 277.
   Confirm the figure (footnote 1).
5. **Pay a bill / patient forms** — Pay links to the existing `/pay-now/` page; the registration-form
   download wasn't linked publicly, so it is omitted.
6. Office coordinates for the "nearest office" feature are approximate.
