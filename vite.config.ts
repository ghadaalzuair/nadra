import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: '/nadra/',
  plugins: [
    react(),
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.ts',
      registerType: 'autoUpdate',
      injectRegister: false,
      injectManifest: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,txt}'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
      },
      manifest: {
        id: '/nadra/',
        name: 'نضرة',
        short_name: 'نضرة',
        description: 'احفظ حديث النبي ﷺ بلفظه، وليبقَ معك.',
        lang: 'ar',
        dir: 'rtl',
        start_url: '/nadra/',
        scope: '/nadra/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#9C1237',
        theme_color: '#9C1237',
        icons: [
          { src: 'icon-red-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icon-red-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icon-maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  test: { environment: 'node', include: ['tests/**/*.test.ts'] },
});
