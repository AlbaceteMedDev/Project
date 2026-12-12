# Explainer diagrams

One diagram per service page, at the top of the page in place of a stock picture, and cropped as the
picture on that service's cards elsewhere. Conditions show **what happens inside**, treatments show
**how it works**, tests show **what it shows**. All diagrams share one design language (the dark stage,
ivory bones, the colour roles in `types.ts`); each page has its own subject, view and crop, so no two
pages look alike.

## Files

- `types.ts`: the scene shape and the colour-role classes. Read it first.
- `render.ts`: builds the SVG (labels, numbered markers, ids). Do not change it for one scene.
- `geometry.ts`: shared base drawings (`medial`: inner side of a standing right foot; `dorsal`: forefoot
  bones from above). Import with the `.ts` extension: `import { medial as m } from '../geometry.ts'`.
- `scenes/<slug>.ts`: one scene per service, `export default` an `XScene`. The slug must match the
  service's file in `src/content/services/`.
- `src/components/explain/Explainer.astro` renders the page version; `ServiceCards` uses `tileArt`.
- `src/styles/explain.css`: every colour. Scenes never set colours.

## Preview without a build

    node scripts/explain-preview.mjs <slug>[,<slug>] <out-dir>

Writes `<out-dir>/<slug>.jpg` (both states with labels and markers, then the card crop). Read the
image and fix what you see before you call a scene done.

## Rules for every scene

Drawing
- Art uses only the role classes (`x-bone`, `x-tendon`, `x-nerve`, `x-fault`, `x-tool` ...), plus
  `only-a`, `only-b`, `x-move` with `--tx`, `--ty`, `--rot` and a `transform-origin` in px. No `id`,
  no colours, no `<text>`, no `<svg>`, no external images.
- Anatomically right: correct side (right foot unless stated), proportions from standard adult
  measurements (state them in a comment), structures in their real places and order (for example the
  nerve runs beneath the deep transverse metatarsal ligament; the ATFL runs from the front of the
  fibula's tip to the talus neck). Simplify shapes, never relationships.
- Two states that teach the difference: Healthy / the condition; Before / During a treatment;
  How the picture is made / What it shows. The orange `x-fault` marks the problem only; azure `x-tool`
  marks an instrument, device or treatment only.
- Distinct: a different view, crop, scale or subject from every other scene. Reusing `geometry.ts`
  is welcome; showing the same crop of it as another scene is not.
- `view` fits the drawing and every label; `tile` is a 3:2 crop that tells the story at card size
  (the orange problem or the azure tool must be in it).

Words
- Plain English for a patient; anatomical names in brackets after the plain name, at most once.
- Points: 2 to 3 for state a, 3 to 4 for state b; each one sentence or two, under 200 characters.
  Markers sit on the thing the point describes and do not cover it.
- Agree with the service's page (`src/content/services/<slug>.md`); never claim more than it does.
  No outcome or cure claims ("may help some people", not "fixes"). MRI and CT are "may be ordered",
  never done in the office. No facts about the practice. Every number needs a source in `sources`.
- `sources`: 1 to 3 real, checkable citations (author, title, journal, year;volume(issue):pages)
  that support the anatomy and the claims. Do not invent a citation; if unsure of details, cite a
  standard reference you are sure of.
- `alt` describes each state's picture in one or two sentences for someone who cannot see it.
