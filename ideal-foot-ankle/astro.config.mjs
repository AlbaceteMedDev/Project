// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { legacyRedirects } from './src/data/redirects.mjs';

export default defineConfig({
  site: 'https://idealpodiatry.com',
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [sitemap()],
  redirects: legacyRedirects,
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
});
