/**
 * The practice's logo files, found at build time in src/assets/brand/ (see the README there).
 * `logoFile` is logo.svg, else logo.png; or, when the practice supplied only a version drawn on its own
 * dark background (logo-on-dark.svg or .png), that one. Undefined when there is none: the site then
 * prints the practice name as text.
 * `logoOnDarkFile` is the optional version for dark surfaces, beside a main file.
 * `logoIsTile` is true when the only file is the on-dark one: it carries its own background, so it is
 * shown as it is on every surface, as a tile, with no plate behind it.
 */
import type { ImageMetadata } from 'astro';

// Each pattern names one file, so an absent file is simply absent from the result.
const found = import.meta.glob<ImageMetadata>(
  ['../../assets/brand/logo.svg', '../../assets/brand/logo.png', '../../assets/brand/logo-on-dark.svg', '../../assets/brand/logo-on-dark.png'],
  { eager: true, import: 'default' },
);

const pick = (base: string): ImageMetadata | undefined => found[`../../assets/brand/${base}.svg`] ?? found[`../../assets/brand/${base}.png`];

const main = pick('logo');
const onDark = pick('logo-on-dark');

export const logoFile = main ?? onDark;
export const logoOnDarkFile = main ? onDark : undefined;
export const logoIsTile = !main && onDark !== undefined;
