/// <reference lib="webworker" />
// عامل الخدمة: يحفظ التطبيق كله في الجهاز ليعمل بلا إنترنت بعد أول فتح.
// لا يحفظ أي بيانات للمستخدم؛ بياناته في IndexedDB ولا يمسها التحديث.

import { cleanupOutdatedCaches, createHandlerBoundToURL, precacheAndRoute } from 'workbox-precaching';
import { NavigationRoute, registerRoute } from 'workbox-routing';
import { buildIcs } from './core/ics';

declare const self: ServiceWorkerGlobalScope & { __WB_MANIFEST: (string | { url: string; revision: string | null })[] };

self.skipWaiting();
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

cleanupOutdatedCaches();
precacheAndRoute(self.__WB_MANIFEST);

// ملف التقويم يُولَّد هنا بلا إنترنت (يحتاجه آيفون ليعرض «إضافة إلى التقويم»).
registerRoute(
  ({ url }) => url.origin === self.location.origin && url.pathname.endsWith('/reminder.ics'),
  async ({ url }) => {
    const time = url.searchParams.get('time') ?? '21:00';
    const ok = /^([01]\d|2[0-3]):[0-5]\d$/.test(time);
    const now = new Date(url.searchParams.get('now') ?? Date.now());
    const after = url.searchParams.get('after');
    const body = buildIcs({
      time: ok ? time : '21:00',
      now: Number.isNaN(now.getTime()) ? new Date() : now,
      appUrl: new URL(self.registration.scope).href,
      sequence: Number(url.searchParams.get('seq') ?? 0) || 0,
      startAfter: after ? new Date(after) : undefined,
    });
    return new Response(body, {
      headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Content-Disposition': 'inline; filename="nadra-reminder.ics"' },
    });
  },
);

registerRoute(new NavigationRoute(createHandlerBoundToURL('index.html')));
