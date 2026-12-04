import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { readdirSync, existsSync } from 'node:fs';

const root = import.meta.dirname;

// Каждая папка с index.html — отдельная страница (MPA), URL как раньше: /DKF/wheel/ и т.д.
const IGNORE = new Set(['node_modules', 'public', 'dist', 'src', '.git', '.github']);

function collectPages(dir = root, prefix = '') {
  const pages = {};
  if (existsSync(resolve(dir, 'index.html'))) pages[prefix || 'main'] = resolve(dir, 'index.html');
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory() || IGNORE.has(entry.name) || entry.name.startsWith('.')) continue;
    Object.assign(pages, collectPages(resolve(dir, entry.name), prefix ? `${prefix}/${entry.name}` : entry.name));
  }
  return pages;
}

export default defineConfig({
  // GitHub Pages: https://nicklevi1337.github.io/DKF/
  base: '/DKF/',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    // p5.js сам по себе ~620 КБ — это нормально для страницы колеса
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      input: collectPages(),
    },
  },
});
