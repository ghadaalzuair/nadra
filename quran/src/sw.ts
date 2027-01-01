/// <reference lib="webworker" />
// يحفظ التطبيق كله في الجهاز ليعمل بلا إنترنت بعد أول فتح. بيانات المستخدم في IndexedDB ولا يمسها.
import { cleanupOutdatedCaches, createHandlerBoundToURL, precacheAndRoute } from 'workbox-precaching';
import { NavigationRoute, registerRoute } from 'workbox-routing';
import { buildIcs } from './core/ics';

declare const self: ServiceWorkerGlobalScope & { __WB_MANIFEST: (string | { url: string; revision: string | null })[] };

self.skipWaiting();
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
cleanupOutdatedCaches();
precacheAndRoute(self.__WB_MANIFEST);

// آيفون يعرض «إضافة إلى التقويم» من رابط، فيُولَّد الملف هنا بلا إنترنت.
registerRoute(
  ({ url }) => url.origin === self.location.origin && url.pathname.endsWith('/reminder.ics'),
  async ({ url }) => {
    const t = url.searchParams.get('time') ?? '';
    const now = new Date(url.searchParams.get('now') ?? '');
    const body = buildIcs({
      time: /^([01]\d|2[0-3]):[0-5]\d$/.test(t) ? t : '21:00',
      now: Number.isNaN(now.getTime()) ? new Date() : now,
      appUrl: self.registration.scope,
      sequence: Number(url.searchParams.get('seq')) || 0,
    });
    return new Response(body, { headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Content-Disposition': 'inline; filename="reminder.ics"' } });
  },
);
registerRoute(new NavigationRoute(createHandlerBoundToURL('index.html')));
