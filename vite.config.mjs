import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  server: {
    // This makes Vite accessible from all network interfaces (WSL-friendly)
    host: true,
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,json,webmanifest,woff2}'],
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/_/, /\/[^/?]+\.[^/]+$/],
        skipWaiting: true,
        clientsClaim: true,
        runtimeCaching: [
          {
            urlPattern: /\.(?:png|jpg|jpeg|svg|gif|webp|ico)$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'images-cache',
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 60 * 60 * 24 * 30,
              },
            },
          },
          {
            urlPattern: /https:\/\/cloud\.umami\.is\/script\.js/,
            handler: 'NetworkOnly',
          },
        ],
      },
      manifest: {
        name: 'Hymns for all Times',
        short_name: 'Hymnal',
        description: 'A Hymnal Web App with offline support for worship and spiritual songs',
        categories: ['music', 'lifestyle', 'productivity'],
        lang: 'en',
        dir: 'ltr',
        orientation: 'any',
        start_url: '/',
        id: '/',
        scope: '/',
        display: 'standalone',
        // Android paints an installed app's bottom bar with theme_color, whatever the page sets.
        // Keep it equal to the bottom of the night home page. See src/theme/chrome.ts.
        theme_color: '#0a1929',
        background_color: '#0a1929',
        prefer_related_applications: false,
        icons: [
          { src: '/favicon-16x16.png', type: 'image/png', sizes: '16x16' },
          { src: '/favicon-32x32.png', type: 'image/png', sizes: '32x32' },
          { src: '/favicon.ico', type: 'image/x-icon', sizes: '48x48' },
          { src: '/favicon.svg', type: 'image/svg+xml', sizes: 'any' },
          { src: '/icon-192.png', type: 'image/png', sizes: '192x192' },
          { src: '/icon-512.png', type: 'image/png', sizes: '512x512' },
          {
            src: '/icon-192-maskable.png',
            type: 'image/png',
            sizes: '192x192',
            purpose: 'maskable',
          },
          {
            src: '/icon-512-maskable.png',
            type: 'image/png',
            sizes: '512x512',
            purpose: 'maskable',
          },
        ],
        screenshots: [
          {
            src: '/iPad_songPreview.png',
            sizes: '1536x2048',
            type: 'image/png',
            label: 'iPad Song Preview',
          },
          {
            src: '/desktop_songPreview.png',
            sizes: '3840x2160',
            type: 'image/png',
            label: 'Widescreen Desktop Song Preview',
            form_factor: 'wide',
          },
        ]
      },
      // Vite serves live edits. Use the production preview to test offline mode.
      devOptions: { enabled: false },
    }),
  ],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './vitest.setup.mjs',
  },
  css: {
    preprocessorOptions: {
      scss: {
        api: 'modern-compiler',
        additionalData: `@use "${path.join(process.cwd(), 'src/_mantine').replace(/\\/g, '/')}" as mantine;`,
      },
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          // CRITICAL: React core must be first priority to load before anything else
          if (
            id.includes('react-dom') ||
            id.includes('react/') ||
            id.includes('react\\') ||
            id === 'react'
          ) {
            return '01-react-core'; // Use numeric prefix to ensure proper ordering
          }

          // Combine all Mantine packages into one chunk to avoid circular dependencies
          if (
            id.includes('@mantine/core') ||
            id.includes('@mantine/hooks') ||
            id.includes('@mantine/notifications')
          ) {
            return '02-mantine-all'; // Single Mantine chunk
          }

          // React Router (depends on React)
          if (id.includes('react-router')) {
            return '03-react-router';
          }

          // Icons (may depend on React)
          if (id.includes('@tabler/icons-react')) {
            return '04-icons';
          }

          // Other utilities
          if (
            id.includes('classnames') ||
            id.includes('focus-visible') ||
            id.includes('react-intersection-observer') ||
            id.includes('@dr.pogodin/react-helmet')
          ) {
            return '05-utils';
          }

          // Data libraries (independent)
          if (id.includes('localforage')) {
            return '06-data-libs';
          }

          // Leave everything else in the main bundle
          return undefined;
        },
      },
    },
    chunkSizeWarningLimit: 800,
  },
  // Add resolve configuration to handle potential module resolution issues
  resolve: {
    dedupe: ['react', 'react-dom'],
    tsconfigPaths: true,
  },
});
