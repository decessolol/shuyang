import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'icon.svg'],
        manifest: {
          id: '/',
          name: '沭阳风物长卷 · 船城与家乡',
          short_name: '沭阳风物长卷',
          description:
            '基于《沭阳县志》与历代方志文献打造的沭阳历史沿革时空舆图，支持古今卷帘、明清船城切片、时空剧场与手机GPS实景定位。',
          theme_color: '#8c2d19',
          background_color: '#f7f4ee',
          display: 'standalone',
          orientation: 'any',
          start_url: '/',
          scope: '/',
          icons: [
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          cleanupOutdatedCaches: true,
          skipWaiting: true,
          clientsClaim: true,
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2,wav}', 'assets/ship-city-scroll.webp'],
          // 知识库 59 张配图、图纸与原始 JSON/GeoJSON 按需加载，不纳入首次 PWA 预缓存
          globIgnores: [
            'art/ship-city-scroll-original.png', // 仅在读者打开大图时加载原分辨率 PNG
            '3d/**',
            'theater/**',
            'kb-media/**',
            'data/*.geojson',
            'data/shuyang_history_culture_kb.json',
            'data/china-admin-places.json',
          ],
          navigateFallbackDenylist: [/^\/3d(\/|$)/],
          maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
          runtimeCaching: [
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/webrd0[1-4]\.is\.autonavi\.com\/.*/i,
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'amap-tiles-cache',
                expiration: {
                  maxEntries: 250,
                  maxAgeSeconds: 60 * 60 * 24 * 14,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              // 旁白音频（public/audio/*.mp3）按需缓存，避免预缓存全部讲解文件拖慢安装体积
              urlPattern: /\/audio\/.*\.mp3$/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'narration-audio-cache-20261217',
                expiration: {
                  maxEntries: 60,
                  maxAgeSeconds: 60 * 60 * 24 * 30,
                },
                cacheableResponse: {
                  statuses: [200],
                },
              },
            },
            {
              // 仅缓存读者打开过的本地风物画。图片 URL 携带内容哈希。
              urlPattern: ({url, sameOrigin}) => sameOrigin && /^\/assets\/[a-z]+-[\w-]+\.webp$/.test(url.pathname),
              handler: 'CacheFirst',
              options: {
                cacheName: 'hometown-paintings-v1',
                expiration: {maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 30},
                cacheableResponse: {statuses: [200]},
              },
            },
            {
              // 知识库地标配图与立面图纸（public/kb-media/*）按需缓存
              urlPattern: /\/kb-media\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'kb-media-cache',
                expiration: {
                  maxEntries: 80,
                  maxAgeSeconds: 60 * 60 * 24 * 30,
                },
                cacheableResponse: {
                  statuses: [200],
                },
              },
            },
          ],
        },
        devOptions: {
          // 默认关闭开发态 SW，避免本地调试命中的旧缓存干扰热更新；需测开发态 SW 时设 VITE_PWA_DEV=true
          enabled: process.env.VITE_PWA_DEV === 'true',
          type: 'module',
        },
      }),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(import.meta.dirname, 'dist');
          const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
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
              { name: 'vendor-react', test: /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/ },
              { name: 'data-culture-kb', test: /[\\/]src[\\/]data[\\/]cultureKB(Extended)?\.ts$/ },
              { name: 'data-townships', test: /[\\/]src[\\/]data[\\/]realTownshipBoundaries\.ts$/ },
            ],
          },
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
