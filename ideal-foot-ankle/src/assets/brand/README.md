# Brand files

The practice keeps its existing logo. This folder is where that file goes. Until it is here, the site
shows the practice name as plain text wherever the logo belongs, and the browser icon and the social
image are neutral text placeholders.

## The logo

Put the practice's logo here under one of these names. Nothing else has to change: the next build picks
it up in the header, the menu and the footer.

| File | Use |
| --- | --- |
| `logo-any.svg` or `logo-any.png` | A logo that reads on light and dark surfaces alike. When present it is used everywhere, with no plate, and the other files are not used. |
| `logo.svg` | Preferred. The logo as a vector file. |
| `logo.png` | Used when there is no `logo.svg`. Transparent background, at least 800px wide. |
| `logo-on-dark.svg` or `logo-on-dark.png` | Optional beside a main file: a version the practice already has for dark backgrounds. On its own, it is shown on every surface with no plate. |
| `supplied/` | The files exactly as the practice supplied them. The build does not read this folder. |

Rules

- Use the file the practice supplies, as supplied. Do not redraw, recolour, invert, filter, crop,
  trace or restyle it, and do not add a mark, an icon or a shape beside it. One change has been made,
  on request: see "The current logo" below.
- The site serves the file itself. It does not pass through the picture pipeline, so its bytes are not
  changed. Keep a PNG under about 100 KB.
- On a dark surface (the footer, the header in the dark colour scheme, the header over the home
  stage) the logo sits on a white rounded plate. If an on-dark file exists it is shown there instead,
  without a plate.
- The component that draws the logo is `src/components/site/Logo.astro`. It is the only place that
  reads these files. Its `height` prop sets the height in CSS pixels (40 in the header and the menu,
  44 in the footer).
- The accent colour of the site does not depend on the logo. It can be tuned once the file is seen.

## The current logo

The practice supplied one file, kept unchanged as `supplied/logo-supplied.png`: 326 x 134 px, the logo
in gold on a flat dark background (#131C1A), in the Display P3 colour space. Shown as it was, that
background made a dark block on every page. On request it was removed:
`node scripts/logo-clear-background.mjs` writes `logo-any.png` from the supplied file. Only the flat
background and the empty margin go. Every solid pixel of the logo keeps its exact colour, the
anti-aliased edge pixels are un-blended from the background so no dark fringe is left, and the file's
own colour profile is kept. The script stops with an error if, laid back on the old background, any
pixel differs from the supplied file by more than 6 levels. The gold reads on the white bar and on the
dark stage alike, so the one file is used everywhere: 44 to 56px tall in the bar and the menu, 56px in
the footer.

The supplied file is small. An SVG, or a PNG at least 1000px wide, would be sharper; with an SVG on a
transparent background, put it here as `logo-any.svg` and the script is not needed.

## Placeholders for the browser icon and the social image

`public/favicon.svg`, `public/favicon.ico`, `public/apple-touch-icon.png` and `public/og.png` are
text only: the initials or the name of the practice in Albert Sans Bold on the stage colour. The
letters in `favicon.svg` are outlines, so the file needs no font.

`placeholders.mjs` in this folder draws all four again:

```sh
node src/assets/brand/placeholders.mjs
```

It reads the practice name from `src/data/practice.ts`, the colours from `src/styles/tokens.css` and the
typeface from `src/assets/fonts/`, and renders the PNG and ICO files with the project's own Chromium.
The letter outlines come from fontTools (the tool the font recipe uses). If `python3` does not have it,
install it (`pip install fonttools brotli`) or point `PYTHON` at an interpreter that does:

```sh
PYTHON=/path/to/venv/bin/python node src/assets/brand/placeholders.mjs
```
Replace the four files with ones made from the real logo once it arrives; the script is then no
longer needed.
