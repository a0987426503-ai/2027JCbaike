import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import fs from 'node:fs';
import path from 'node:path';

function readSiteLastmodMap() {
  const map = new Map();
  try {
    const file = path.resolve(process.cwd(), 'src/data/page-dates.json');
    if (fs.existsSync(file)) {
      const obj = JSON.parse(fs.readFileSync(file, 'utf8'));
      for (const [k, v] of Object.entries(obj)) {
        if (typeof v === 'string' && v.trim()) map.set(k, v.trim());
      }
    }
  } catch {
    // keep empty map if not yet initialized
  }
  return map;
}

const lastmodMap = readSiteLastmodMap();
const EXCLUDED_PATHS = new Set(['/search/', '/404/', '/404.html']);

export default defineConfig({
  site: 'https://2027jichangbaike.ink',
  trailingSlash: 'always',
  output: 'static',
  build: {
    format: 'directory',
  },
  integrations: [
    sitemap({
      filter: (page) => {
        try {
          const u = new URL(page);
          return !EXCLUDED_PATHS.has(u.pathname);
        } catch {
          return false;
        }
      },
      serialize: (item) => {
        try {
          const u = new URL(item.url);
          const dt = lastmodMap.get(u.pathname) || lastmodMap.get('default');
          if (dt) item.lastmod = dt;
        } catch {
          // ignore
        }
        return item;
      },
    }),
  ],
  vite: {
    build: {
      assetsInlineLimit: 4096,
    },
  },
});
