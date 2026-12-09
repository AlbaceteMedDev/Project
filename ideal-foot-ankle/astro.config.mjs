// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { legacyRedirects } from './src/data/redirects.mjs';

export default defineConfig({
  site: 'https://idealpodiatry.com',
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  // The styleguide is a working page for the people building the site, not for search engines.
  integrations: [sitemap({ filter: (page) => !/\/(styleguide|404)\/?$/.test(page) })],
  redirects: legacyRedirects,
  // Prefetch on hover comes from speculation rules, added behind a feature check in layouts/Base.astro.
});
