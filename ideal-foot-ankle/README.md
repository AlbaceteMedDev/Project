# Ideal Foot & Ankle Group — 2026 site redesign

Static site (HTML + CSS + vanilla JS, no build step). Open `index.html` or serve the folder with any static host.

Content (services, doctors, offices, phone numbers, insurance list, reviews) comes from the live site
idealfootcare.com → idealpodiatry.com as of December 2026.

## What's new
- **Live gait simulation** (hero): canvas plantar-pressure map with phase readout, load split and centre-of-pressure trace. Labelled as illustrative.
- **Pain map**: tap a zone on the foot → conditions treated there, linked treatments, booking and a prefilled question.
- **Treatment bento + drawers**: all 17 services, filterable, each with facts, "can help with" and step-by-step expectations.
- **Command palette** (⌘K / Ctrl+K / `/`): search treatments, conditions, doctors, offices, insurance, actions.
- **Insurance checker** with aliases (BCBS, UHC, Emblem, 1199SEIU…).
- **Nearest office**: on-device geolocation ranks the four offices; map loads only when scrolled near.
- Dark mode with circular view-transition reveal, reduced-motion support, mobile action dock, schema.org markup.

## Before launch
1. **Form endpoint** — set `FORM_ENDPOINT` in `app.js`. Until then the form tells patients to call. Use a HIPAA-appropriate intake service if messages may contain health information.
2. **Doctor photos** — cards show monograms; drop an `<img>` into `.doc-portrait` for real headshots.
3. **Office hours** — not published on the current site, so none are shown.
4. **Review count** — current homepage says "325+ 5-star reviews"; its testimonials widget says 4.8 from 277. Confirm the figure.
5. **Pay a bill / patient forms** — Pay links to the existing `/pay-now/` page; the registration-form download wasn't linked publicly, so it is omitted.
6. Office coordinates for the "nearest office" feature are approximate.
