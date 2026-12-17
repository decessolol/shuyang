import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';

function cityAssetHashes() {
  const folder = path.resolve(import.meta.dirname, 'public/models/ship_city');
  return Object.fromEntries(readdirSync(folder)
    .filter(name => name.endsWith('.glb') || name === 'ship_city_instances.json')
    .map(name => [name, createHash('sha256').update(readFileSync(path.join(folder, name))).digest('hex').slice(0, 16)]));
}

export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/3d/',
  plugins: [react(), tailwindcss()],
  define: {
    __SHIP_CITY_ASSET_HASHES__: JSON.stringify(cityAssetHashes()),
  },
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, '.'),
    },
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'vendor-three', test: /[\\/]node_modules[\\/]three[\\/]/ },
            { name: 'vendor-react', test: /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/ },
          ],
        },
      },
    },
  },
});
