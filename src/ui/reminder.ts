// يسلّم ملف التقويم للجوال. على آيفون نفتح رابطًا يولّده عامل الخدمة داخل التطبيق
// (يعمل بلا إنترنت) ليعرض النظام «إضافة إلى التقويم». وعلى غيره ننزّل الملف.

import { buildIcs } from '../core/ics';
import { APP_URL } from '../config';
import { downloadFile, isIOS } from './common';

export function deliverReminder(opts: { time: string; sequence: number; startAfter?: Date }) {
  const now = new Date();
  if (isIOS() && navigator.serviceWorker?.controller) {
    const q = new URLSearchParams({ time: opts.time, seq: String(opts.sequence), now: now.toISOString() });
    if (opts.startAfter) q.set('after', opts.startAfter.toISOString());
    const url = `${import.meta.env.BASE_URL}reminder.ics?${q}`;
    const w = window.open(url, '_blank');
    if (w) return;
    window.location.href = url;
    return;
  }
  const ics = buildIcs({ time: opts.time, now, appUrl: APP_URL, sequence: opts.sequence, startAfter: opts.startAfter });
  downloadFile('nadra-reminder.ics', 'text/calendar;charset=utf-8', ics);
}
