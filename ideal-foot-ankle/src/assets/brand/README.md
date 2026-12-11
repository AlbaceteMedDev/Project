# Brand files

The practice keeps its existing logo. This folder is where that file goes. Until it is here, the site
shows the practice name as plain text wherever the logo belongs, and the browser icon and the social
image are neutral text placeholders.

## The logo

Put the practice's logo here under one of these names. Nothing else has to change: the next build picks
it up in the header, the menu and the footer.

| File | Use |
| --- | --- |
| `logo.svg` | Preferred. The logo as a vector file. |
| `logo.png` | Used when there is no `logo.svg`. Transparent background, at least 800px wide. |
| `logo-on-dark.svg` or `logo-on-dark.png` | Optional beside a main file: a version the practice already has for dark backgrounds. On its own: a logo drawn on its own dark background, shown as a tile everywhere (see below). |

Rules

- Use the file the practice supplies, as supplied. Do not redraw, recolour, invert, filter, crop,
  trace or restyle it, and do not add a mark, an icon or a shape beside it.
- The site serves the file itself. It does not pass through the picture pipeline, so its bytes are not
  changed. Keep a PNG under about 100 KB.
- On a dark surface (the footer, the header in the dark colour scheme, the header over the home
  stage) the logo sits on a white rounded plate. If an on-dark file exists it is shown there instead,
  without a plate.
- Only a `logo-on-dark` file, no `logo` file: the logo was supplied on its own dark background. It is
  shown whole, as it is, on every surface: a square-cornered tile with no plate, set a little taller
  than a plain logo because its height includes its own margin (48 to 60px in the bar, 72px in the
  footer). The current file is the one the practice supplied: 326 x 134 px, gold on #131C1A. An SVG or
  a larger PNG would be sharper and is the next file to ask for.
- The component that draws the logo is `src/components/site/Logo.astro`. It is the only place that
  reads these files. Its `height` prop sets the height in CSS pixels (40 in the header and the menu,
  44 in the footer).
- The accent colour of the site does not depend on the logo. It can be tuned once the file is seen.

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
