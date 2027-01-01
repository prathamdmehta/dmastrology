import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [
    react(),
    // PWA only for the browser build, not the build-time pre-render (SSR) build
    !isSsrBuild &&
      VitePWA({
        registerType: 'autoUpdate', // new deploys update the installed app automatically
        includeAssets: ['favicon-48x48.png', 'apple-touch-icon.png', 'robots.txt', 'push-sw.js'],
        manifest: {
          name: 'DM Astrology – Dr. Dharmesh M. Mehta',
          short_name: 'DM Astrology',
          description:
            'Vedic astrology, Vastu and numerology consultations with Dr. Dharmesh M. Mehta.',
          id: '/',
          start_url: '/',
          scope: '/',
          display: 'standalone',
          orientation: 'portrait',
          background_color: '#040612',
          theme_color: '#040612',
          categories: ['lifestyle', 'education'],
          icons: [
            { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
            { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
            { src: 'maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
        },
        workbox: {
          importScripts: ['push-sw.js'], // push-notification handlers (public/push-sw.js)
          globPatterns: ['**/*.{js,css,png,svg,ico,woff2}', 'index.html'],
          // Every page is its own pre-rendered HTML file, so don't answer page requests with the
          // home page. Pages are fetched from the network first and kept for offline use.
          navigateFallback: null,
          runtimeCaching: [
            {
              urlPattern: ({ request }) => request.mode === 'navigate',
              handler: 'NetworkFirst',
              options: {
                cacheName: 'pages',
                networkTimeoutSeconds: 4,
                expiration: { maxEntries: 40 },
              },
            },
            {
              // Google Fonts stylesheets
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'StaleWhileRevalidate',
              options: { cacheName: 'google-fonts-css' },
            },
            {
              // Google Fonts files
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts',
                expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 365 },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
            {
              // YouTube video thumbnails
              urlPattern: /^https:\/\/(img\.youtube\.com|i\.ytimg\.com)\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'yt-thumbnails',
                expiration: { maxEntries: 60, maxAgeSeconds: 60 * 60 * 24 * 30 },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
            // The AstroChat API (onrender.com) is deliberately not cached.
          ],
        },
      }),
  ],
  server: {
    port: 3000,
    open: true,
  },
}))
