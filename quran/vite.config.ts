import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { APP_NAME } from './src/config.ts';

// الروابط كلها نسبية، فيعمل التطبيق في أي مكان يُنشر فيه.
const preview = process.env.PREVIEW === '1';

export default defineConfig({
  base: './',
  define: { __PREVIEW__: JSON.stringify(preview) },
  build: preview ? { outDir: 'dist-preview', modulePreload: false, assetsInlineLimit: (f: string) => f.endsWith('.woff2'), rollupOptions: { output: { format: 'iife' } } } : {},
  plugins: [
    react(),
    // المعاينة داخل صفحة محمية: نص برمجي عادي بدل الوحدات
    preview && { name: 'classic', enforce: 'post' as const, transformIndexHtml: { order: 'post' as const, handler: (h: string) => h.replace(/type="module" crossorigin/g, 'defer').replace(/ crossorigin/g, '') } },
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.ts',
      registerType: 'autoUpdate',
      injectRegister: false,
      injectManifest: { globPatterns: ['**/*.{js,css,html,svg,png,jpg,woff2,txt}'], maximumFileSizeToCacheInBytes: 5 * 1024 * 1024 },
      manifest: {
        name: APP_NAME,
        short_name: APP_NAME,
        description: 'سور القرآن: تفسيرها وعملها وحفظها.',
        lang: 'ar',
        dir: 'rtl',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#FFFFFF',
        theme_color: '#1746A2',
        icons: [192, 512].flatMap((s) => [
          { src: `icon-${s}.png`, sizes: `${s}x${s}`, type: 'image/png', purpose: 'any' as const },
          { src: `icon-${s}.png`, sizes: `${s}x${s}`, type: 'image/png', purpose: 'maskable' as const },
        ]),
      },
    }),
  ],
  test: { environment: 'node', include: ['tests/**/*.test.ts'] },
});
