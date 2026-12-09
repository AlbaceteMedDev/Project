# Ideal Foot & Ankle Group — 2026 site redesign

Static site (HTML + CSS + vanilla JS, no build step). Open `index.html` or serve the folder with any static host.

Content (services, doctors, offices, phone numbers, insurance list, reviews) comes from the live site
idealfootcare.com → idealpodiatry.com as of December 2026.

## Design rules
One linear page, one accent colour, plain-language headings, 18px base type, 48px touch targets, AA contrast, and no motion that can't be paused.

## Features
- **Walking-pressure illustration** (hero): animated footprints with a Pause button; starts paused when the visitor's device asks for reduced motion.
- **Where does it hurt?**: numbered points on a foot plus a matching list of buttons → possible conditions, treatments, booking.
- **Treatments** grouped under plain category headings; each opens a detail panel.
- **Text size** (A / A / A) and dark mode in the top bar; choices are remembered.
- **Search** button (also `/` or Ctrl/⌘+K), insurance checker, nearest-office finder, mobile Call / Book bar.

## Before launch
1. **Form endpoint** — set `FORM_ENDPOINT` in `app.js`. Until then the form tells patients to call. Use a HIPAA-appropriate intake service if messages may contain health information.
2. **Doctor photos** — cards show monograms; drop an `<img>` into `.doc-portrait` for real headshots.
3. **Office hours** — not published on the current site, so none are shown.
4. **Review count** — current homepage says "325+ 5-star reviews"; its testimonials widget says 4.8 from 277. Confirm the figure.
5. **Pay a bill / patient forms** — Pay links to the existing `/pay-now/` page; the registration-form download wasn't linked publicly, so it is omitted.
6. Office coordinates for the "nearest office" feature are approximate.
