# Fonts

One self-hosted variable file, 32 KB. Nothing is requested from a third party at runtime.

| File | Family | Axes | Coverage | Size |
|---|---|---|---|---|
| `albert-sans-latin-wght-normal.woff2` | Albert Sans (upright) | wght 100 to 900 | Latin (basic Latin, Latin-1, typographic punctuation) | 32,020 bytes |

Albert Sans sets everything: headings at 700, buttons and labels at 600, navigation at 500, running text at
400. The file is the unmodified `latin` subset published by `@fontsource-variable/albert-sans` (version 5).
There is no italic file; the few italic words in running text are slanted by the browser.

The zero is drawn without a slash or a dot, so addresses, ZIP codes, phone numbers and counts read plainly.
Tabular figures (`font-variant-numeric: tabular-nums`, the `.tnum` utility) are in the font.

## Licence

Albert Sans is licensed under the SIL Open Font License 1.1 (copyright 2021 The Albert Sans Project Authors).
The licence asks every redistributed copy to carry the copyright notice and the licence text, so the text is
published with the site from `public/fonts/OFL-Albert-Sans.txt` (served at `/fonts/OFL-Albert-Sans.txt`). It
is the `LICENSE` file of the fontsource package, unchanged. Do not remove it while the font is served;
`tests/every-page.spec.ts` checks that the build contains it.

## Loading

`src/styles/fonts.css` declares the face with `font-display: swap`. The layout preloads this one file on every
page (`<link rel="preload" as="font" type="font/woff2" crossorigin>`), so the text paints in the fallback face
for at most a moment and then swaps without moving.

## Fallback metrics

Until the web font arrives the text is set in a local face that is scaled to the same average advance width
as Albert Sans and given its ascent (0.95 em) and descent (0.25 em). Lines then break in the same places in
both faces and nothing moves when the font swaps.

Two fallback families are declared, each in four weight bands, because Albert Sans widens with weight more
gently than the local faces, whose bold is much wider than their regular:

| Band | Used for | Arial, Liberation Sans, Arimo | Roboto |
|---|---|---|---|
| 100 to 449 | running text (400) | regular, `size-adjust` 103.47% | Regular, 103.57% |
| 450 to 549 | navigation (500) | regular, 103.87% | Medium, 103.03% |
| 550 to 649 | buttons, labels (600) | bold, 97.05% | Bold, 102.66% |
| 650 to 900 | headings (700) | bold, 97.52% | Bold, 103.16% |

`ascent-override` and `descent-override` are 95% and 25% divided by the band's `size-adjust` (the browser
scales the overrides by `size-adjust`); `line-gap-override` is 0%.

How the figures were measured: in Chromium, a canvas measured the width of about 600 characters of the site's
own copy (two service summaries, headings, an address, a phone number, the safety line) in Albert Sans at 400,
500, 600 and 700 and in each local face, and read `fontBoundingBoxAscent` and `fontBoundingBoxDescent`. Arial
and Liberation Sans share their metrics; Roboto was measured from the `@fontsource/roboto` files. With the
overrides in place the same measurement gives a width ratio of 0.9998 to 1.0000 and identical ascent and
descent for every band.
