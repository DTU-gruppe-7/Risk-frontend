/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // '' as prefix = load all variables, not only those starting with VITE_.
  // VITE_PROXY_TARGET is only used here in Node and never reaches browser code.
  const env = loadEnv(mode, process.cwd(), '')
  const proxyTarget = env.VITE_PROXY_TARGET || 'http://localhost:5081'

  return {
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        // A new version takes over at once, and main.tsx reloads the page.
        registerType: 'autoUpdate',
        // Registration happens in main.tsx, not with an injected script.
        injectRegister: false,
        manifest: {
          id: '/',
          name: 'Risk',
          short_name: 'Risk',
          description: 'Risk-brætspillet online',
          lang: 'da',
          start_url: '/',
          scope: '/',
          display: 'standalone',
          background_color: '#1c1917',
          theme_color: '#1c1917',
          icons: [
            { src: '/pwa-64x64.png', sizes: '64x64', type: 'image/png' },
            { src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
            { src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png' },
            {
              src: '/maskable-icon-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          // A new service worker takes over at once instead of waiting for every tab to close.
          // Not set by itself, because injectRegister is false. main.tsx then reloads the page.
          skipWaiting: true,
          clientsClaim: true,
          globPatterns: ['**/*.{js,css,html,svg,png,ico}'],
          cleanupOutdatedCaches: true,
          // Navigation in the SPA (e.g. /game/123) gets index.html from the cache, also offline.
          navigateFallback: '/index.html',
          navigateFallbackDenylist: [/^\/api\//, /^\/hubs\//, /^\/healthz$/],
          runtimeCaching: [
            {
              // The API and SignalR always go to the server. The game's state must never come from a cache.
              urlPattern: ({ url }) =>
                url.pathname.startsWith('/api/') || url.pathname.startsWith('/hubs/'),
              handler: 'NetworkOnly',
            },
          ],
        },
      }),
    ],
    server: {
      // Same role as the reverse proxy in production: the browser only sees one origin.
      proxy: {
        '/api': { target: proxyTarget, changeOrigin: true },
        '/hubs': { target: proxyTarget, changeOrigin: true, ws: true },
      },
    },
    test: {
      coverage: {
        provider: 'v8',
        // Include every source file, also those without tests, so the total is honest.
        include: ['src/**/*.{ts,tsx}'],
        exclude: ['src/**/*.test.ts', 'src/types/**', 'src/**/*.d.ts'],
        reporter: ['text', 'json-summary', 'html'],
        // A little below the current numbers, so coverage does not drop for the tested logic.
        thresholds: {
          'src/feature/game/rules.ts': { statements: 70, branches: 70, functions: 75, lines: 75 },
          'src/api/auth/session.ts': { statements: 90, branches: 80, functions: 100, lines: 95 },
          'src/realtime/hubLease.ts': { statements: 95, branches: 95, functions: 95, lines: 95 },
          'src/api/client.ts': { statements: 90, branches: 90, functions: 75, lines: 90 },
        },
      },
    },
  }
})
