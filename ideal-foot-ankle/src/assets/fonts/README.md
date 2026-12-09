# Fonts

Three self-hosted variable files, 112 KB in total. Nothing is requested from a third party at runtime.

| File | Family | Axes kept | Size |
|---|---|---|---|
| `atkinson-hyperlegible-next-var.woff2` | Atkinson Hyperlegible Next | wght 400 to 700 | 16 KB |
| `fraunces-var.woff2` | Fraunces (roman) | opsz 9 to 144, wght 300 to 600 | 44 KB |
| `fraunces-italic-var.woff2` | Fraunces (italic) | opsz 9 to 144, wght 300 to 500 | 52 KB |

Both families are licensed under the SIL Open Font License 1.1. Neither declares a Reserved Font Name, so the
modified files keep the family names.

The licence asks every redistributed copy to carry the copyright notice and the licence text. The subset
binaries keep only the licence URL (name ID 14), so the two text files live in `public/fonts/` and are served
with the site at `/fonts/OFL-Fraunces.txt` and `/fonts/OFL-Atkinson-Hyperlegible-Next.txt`. Do not remove them
while the fonts are served; `tests/every-page.spec.ts` checks that the build contains both.

## What was changed

`build_fonts.py` documents the recipe (fontTools; sources are the `latin` variable files published by
`@fontsource-variable/fraunces` and `@fontsource-variable/atkinson-hyperlegible-next`).

1. **Subset** to basic Latin, Latin-1 letters, typographic quotes, dashes, a few arrows and symbols. The SOFT and
   WONK axes of Fraunces are dropped and the weight ranges are trimmed to what the site uses.
2. **Atkinson italic is not shipped.** Emphasis on this site is Fraunces italic in clay.
3. **The zero is unslashed.** Atkinson Hyperlegible Next draws a slashed zero and has no alternate. A slashed zero
   reads as technical in addresses, ZIP codes, phone numbers and counts, so the `zero` glyph outline (and its
   variation deltas) was redrawn with one open counter. `zero.tf`, the tabular zero, is a composite of `zero` and
   follows it. No other glyph is changed.

To rebuild: `python build_fonts.py <dir holding the two fontsource packages> <output dir>` with `fonttools` and
`brotli` installed.

## Fallback metrics

`src/styles/fonts.css` declares local fallback faces with `size-adjust`, `ascent-override`, `descent-override`
and `line-gap-override` so the swap from the fallback to the web font does not move the layout. The figures come
from the average character width and vertical metrics of each face, measured with the same tool.
