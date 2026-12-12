/**
 * The practice's logo files, found at build time in src/assets/brand/ (see the README there).
 * `logoFile` is logo-any.svg or .png when there is one; else logo.svg, else logo.png; else, when the
 * practice supplied only a version for dark backgrounds (logo-on-dark.svg or .png), that one.
 * Undefined when there is none: the site then prints the practice name as text.
 * `logoOnDarkFile` is the optional version for dark surfaces, beside a main file.
 * `logoOnEverySurface` is true when the one file is shown as it is on light and dark surfaces alike,
 * with no plate behind it: a logo-any file (it reads on both), or an on-dark file with no main file.
 */
import type { ImageMetadata } from 'astro';

// Each pattern names one file, so an absent file is simply absent from the result.
const found = import.meta.glob<ImageMetadata>(
  [
    '../../assets/brand/logo-any.svg',
    '../../assets/brand/logo-any.png',
    '../../assets/brand/logo.svg',
    '../../assets/brand/logo.png',
    '../../assets/brand/logo-on-dark.svg',
    '../../assets/brand/logo-on-dark.png',
  ],
  { eager: true, import: 'default' },
);

const pick = (base: string): ImageMetadata | undefined => found[`../../assets/brand/${base}.svg`] ?? found[`../../assets/brand/${base}.png`];

const any = pick('logo-any');
const main = pick('logo');
const onDark = pick('logo-on-dark');

export const logoFile = any ?? main ?? onDark;
export const logoOnDarkFile = !any && main ? onDark : undefined;
export const logoOnEverySurface = any !== undefined || (!main && onDark !== undefined);
