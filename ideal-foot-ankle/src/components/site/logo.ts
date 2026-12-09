/**
 * The practice's logo files, found at build time in src/assets/brand/ (see the README there).
 * `logoFile` is logo.svg, else logo.png, else undefined: the site then prints the practice name as text.
 * `logoOnDarkFile` is the optional version drawn for dark surfaces.
 */
import type { ImageMetadata } from 'astro';

// Each pattern names one file, so an absent file is simply absent from the result.
const found = import.meta.glob<ImageMetadata>(
  ['../../assets/brand/logo.svg', '../../assets/brand/logo.png', '../../assets/brand/logo-on-dark.svg', '../../assets/brand/logo-on-dark.png'],
  { eager: true, import: 'default' },
);

const pick = (base: string): ImageMetadata | undefined => found[`../../assets/brand/${base}.svg`] ?? found[`../../assets/brand/${base}.png`];

export const logoFile = pick('logo');
export const logoOnDarkFile = logoFile ? pick('logo-on-dark') : undefined;
