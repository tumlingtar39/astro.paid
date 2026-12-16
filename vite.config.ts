import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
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
        includeAssets: [
          'icon.svg',
          'apple-touch-icon.png',
          'pwa-192x192.png',
          'pwa-512x512.png',
          'pwa-maskable-512x512.png',
        ],
        manifest: {
          id: '/',
          name: 'वैदिक ज्योतिष गुरु (Baidik Jyotish Guru)',
          short_name: 'ज्योतिषगुरु',
          description:
            'सम्पूर्ण वैदिक कुण्डली, १७ कुण्डली चिना, दशा, पञ्चाङ्ग, राशिफल, वास्तु, पूजा पाठ र श्रीमद्भागवत महापुराण — अफलाइन पनि चल्ने वैदिक एप।',
          theme_color: '#1c130b',
          background_color: '#1c130b',
          display: 'standalone',
          orientation: 'portrait-primary',
          start_url: '/',
          scope: '/',
          lang: 'ne',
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
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2,json}'],
          // Heavy sacred scripture & puja text chunks load on demand and cache automatically via CacheFirst runtimeCaching
          globIgnores: [
            '**/assets/bhagavata-*.js',
            '**/assets/scripture-*.js',
          ],
          maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
          cleanupOutdatedCaches: true,
          clientsClaim: true,
          skipWaiting: true,
          navigateFallback: '/index.html',
          navigateFallbackDenylist: [/^\/api\//, /^\/assets\//, /\.[a-z0-9]{1,8}$/i],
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
              urlPattern: /\/assets\/.+\.(?:js|css|woff2?)$/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'app-static-assets-cache',
                expiration: {
                  maxEntries: 180,
                  maxAgeSeconds: 60 * 60 * 24 * 90,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /\/api\/.*/i,
              handler: 'NetworkOnly',
            },
          ],
        },
        devOptions: {
          enabled: false,
          type: 'module',
          navigateFallback: 'index.html',
        },
      }),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    optimizeDeps: {
      include: [
        'react',
        'react-dom',
        'lucide-react',
        'astronomy-engine',
        'nepali-date-converter',
        'firebase/app',
        'firebase/auth',
        'firebase/firestore',
        'motion/react',
      ],
    },
    build: {
      reportCompressedSize: false,
      chunkSizeWarningLimit: 3000,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('/src/data/bhagavataMetaData')) return 'bhagavata-meta';
            if (id.includes('/src/data/bhagavataPrathamSkandhaData')) return 'bhagavata-pratham';
            if (id.includes('/src/data/bhagavataDwitiyaSkandhaData')) return 'bhagavata-dwitiya';
            if (id.includes('/src/data/bhagavataTritiyaSkandhaData')) return 'bhagavata-tritiya';
            if (id.includes('/src/data/bhagavataChaturthaSkandhaData')) return 'bhagavata-chaturtha';
            if (id.includes('/src/data/bhagavataPanchamSkandhaData')) return 'bhagavata-pancham';
            if (id.includes('/src/data/bhagavataShashthamSkandhaData')) return 'bhagavata-shashtham';
            if (id.includes('/src/data/bhagavataSaptamSkandhaData')) return 'bhagavata-saptam';
            if (id.includes('/src/data/bhagavataAshtamSkandhaData')) return 'bhagavata-ashtam';
            if (id.includes('/src/data/bhagavataNavamSkandhaData')) return 'bhagavata-navam';
            if (id.includes('/src/data/bhagavataDashamPurvardhaData')) return 'bhagavata-dasham-1';
            if (id.includes('/src/data/bhagavataDashamUttarardhaData')) return 'bhagavata-dasham-2';
            if (id.includes('/src/data/bhagavataEkadashSkandhaData')) return 'bhagavata-ekadash';
            if (id.includes('/src/data/bhagavataDwadashSkandhaData')) return 'bhagavata-dwadash';
            if (id.includes('/src/data/agnisthapanaData')) return 'scripture-agnisthapana';
            if (id.includes('/src/data/durgaSaptashatiData')) return 'scripture-saptashati';
            if (id.includes('/src/data/bhagavadGitaData')) return 'scripture-gita';
            if (id.includes('/src/data/saptahMandapData')) return 'scripture-mandap';
            if (id.includes('/src/data/rudriData')) return 'scripture-rudri';
            if (id.includes('/src/data/mandalChakraData')) return 'scripture-mandal';
            if (id.includes('/src/data/hinduDharmaVigyanaData')) return 'scripture-vigyana';
            if (id.includes('/src/data/karmaVidhiData')) return 'scripture-karma';
            if (!id.includes('node_modules')) return;
            if (id.includes('/react/') || id.includes('/react-dom/') || id.includes('/scheduler/')) {
              return 'react-vendor';
            }
            if (id.includes('/firebase/') || id.includes('/@firebase/')) {
              return 'firebase-sdk';
            }
            if (id.includes('/astronomy-engine/')) {
              return 'ephemeris';
            }
            if (id.includes('/motion/') || id.includes('/framer-motion/')) {
              return 'motion-ui';
            }
            if (id.includes('/lucide-react/')) {
              return 'icons-ui';
            }
          },
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
