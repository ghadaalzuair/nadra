// تذكير يومي بملف تقويم (.ics). الموقع بلا خادم لا يستطيع إرسال تذكير وهو مغلق،
// فنضع موعدًا يوميًا في تقويم الجوال نفسه. لا يظهر فيه نص أي حديث.

export const ICS_UID = 'nadra-daily-review@ghadaalzuair.github.io';

function stamp(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}T${p(d.getUTCHours())}${p(d.getUTCMinutes())}${p(d.getUTCSeconds())}Z`;
}

function localStamp(d: Date, hhmm: string): string {
  const p = (n: number) => String(n).padStart(2, '0');
  const [h, m] = hhmm.split(':');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}T${h}${m}00`;
}

/** أول يوم للموعد: اليوم إن لم يفت الوقت، وإلا الغد. startAfter يؤخر البدء (للإجازة). */
export function firstDay(now: Date, hhmm: string, startAfter?: Date): Date {
  const [h, m] = hhmm.split(':').map(Number);
  const d = new Date(startAfter && startAfter > now ? startAfter : now);
  const at = new Date(d);
  at.setHours(h, m, 0, 0);
  if (at <= d) at.setDate(at.getDate() + 1);
  return at;
}

export function buildIcs(opts: { time: string; now: Date; appUrl: string; sequence: number; startAfter?: Date }): string {
  const start = firstDay(opts.now, opts.time, opts.startAfter);
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Nadra//Daily review//AR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${ICS_UID}`,
    `SEQUENCE:${opts.sequence}`,
    `DTSTAMP:${stamp(opts.now)}`,
    `DTSTART:${localStamp(start, opts.time)}`,
    'DURATION:PT10M',
    'RRULE:FREQ=DAILY',
    'SUMMARY:مراجعة نضرة',
    'DESCRIPTION:افتح نضرة لمراجعة أحاديث اليوم.',
    `URL:${opts.appUrl}`,
    'TRANSP:TRANSPARENT',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'DESCRIPTION:مراجعة نضرة',
    'TRIGGER:PT0M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.map(fold).join('\r\n') + '\r\n';
}

/** يطوي السطر عند 75 بايتًا كما يطلب معيار iCalendar. */
export function fold(line: string): string {
  const enc = new TextEncoder();
  const out: string[] = [];
  let cur = '';
  let bytes = 0;
  for (const ch of line) {
    const b = enc.encode(ch).length;
    const limit = out.length === 0 ? 75 : 74;
    if (bytes + b > limit) {
      out.push(cur);
      cur = '';
      bytes = 0;
    }
    cur += ch;
    bytes += b;
  }
  out.push(cur);
  return out.join('\r\n ');
}
