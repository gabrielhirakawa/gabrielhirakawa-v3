import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: process.env.SITE_URL || 'https://gabrielhirakawa.com.br',
  integrations: [react(), sitemap({
    serialize(item) {
      if (new URL(item.url).pathname !== '/') item.url = item.url.replace(/\/$/, '');
      return item;
    },
  })],
  server: { host: '127.0.0.1', port: 3001 },
  devToolbar: { enabled: false },
});
