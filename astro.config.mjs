// @ts-check
import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import sitemap from '@astrojs/sitemap';

const SITE_URL = 'https://pocketfinance.online';

export default defineConfig({
  site: SITE_URL,
  trailingSlash: 'never',
  build: { format: 'file' },
  // Runs on Cloudflare Workers. Only the home page renders on request (so the
  // "Latest videos" grid stays fresh); every other page is built ahead of time.
  adapter: cloudflare({
    // Optimise images at build time, so no Cloudflare Images binding is needed.
    imageService: 'compile',
  }),
  // The site has no logins, so it doesn't need Astro sessions (or the KV store they use).
  session: false,
  devToolbar: { enabled: false },
  integrations: [
    sitemap({
      // The home page renders on request, so list it by hand.
      customPages: [`${SITE_URL}/`],
    }),
  ],
});
