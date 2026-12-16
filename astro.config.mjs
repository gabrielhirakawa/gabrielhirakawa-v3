import { defineConfig } from 'astro/config';
import { fileURLToPath } from 'node:url';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: process.env.SITE_URL || 'https://gabrielhirakawa.com.br',
  integrations: [
    react(),
    {
      name: 'local-editor',
      hooks: {
        'astro:server:setup': async ({ server }) => {
          const { editorMiddleware } = await import('./editor/server.mjs');
          server.middlewares.use(
            editorMiddleware(
              fileURLToPath(new URL('./src/posts', import.meta.url))
            )
          );
        },
      },
    },
    sitemap({
      serialize(item) {
        if (new URL(item.url).pathname !== '/')
          item.url = item.url.replace(/\/$/, '');
        return item;
      },
    }),
  ],
  server: { host: '127.0.0.1', port: 3001 },
  devToolbar: { enabled: false },
});
