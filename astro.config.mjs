// @ts-check
import { defineConfig, passthroughImageService } from 'astro/config';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { readdirSync, readFileSync } from 'node:fs';

// /writing/ is noindexed while nothing is published; keep it out of the sitemap too.
const hasPublishedWriting = readdirSync('./src/content/writing')
  .filter((f) => /\.mdx?$/.test(f) && !f.startsWith('_'))
  .some((f) => /^draft:\s*false\s*$/m.test(readFileSync(`./src/content/writing/${f}`, 'utf8')));

// GitHub Pages project site: https://udaykiranch2.github.io/portfolio/
export default defineConfig({
  site: 'https://udaykiranch2.github.io',
  base: '/portfolio',
  trailingSlash: 'always',
  output: 'static',
  build: {
    format: 'directory',
    assets: '_astro',
  },
  // No raster images are processed at build time, so skip sharp entirely.
  image: {
    service: passthroughImageService(),
  },
  integrations: [
    mdx(),
    react(),
    sitemap({
      filter: (page) => !page.includes('/404') && (hasPublishedWriting || !page.includes('/writing/')),
    }),
  ],
  markdown: {
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark-dimmed' },
      defaultColor: false,
      wrap: false,
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
