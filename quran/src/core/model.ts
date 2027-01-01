// بيانات المستخدم. تشير إلى الصفحة برقمها في مصحف المدينة، ولا تنسخ نصًا.
import { isDue, type ReviewEvent, type StoredCard } from './schedule';

export type Pace = 5 | 10 | 15 | 30;
export const PACES: Pace[] = [5, 10, 15, 30];

export interface PageItem {
  page: number;
  status: 'learning' | 'review';
  startedAt: string;
  memorizedAt: string | null;
  known: boolean; // حُفظت قبل التطبيق
  card: StoredCard | null;
}

export interface Settings {
  pace: Pace;
  fontSize: number;
  reminder: { on: boolean; time: string; sequence: number };
}
export const FONT_MIN = 17;
export const FONT_MAX = 29;
export const DEFAULT_SETTINGS: Settings = { pace: 15, fontSize: 21, reminder: { on: false, time: '21:00', sequence: 0 } };

export interface UserData { items: PageItem[]; events: ReviewEvent[]; settings: Settings }

/** 0 لم تُحفظ بعد، 1 أراجعها، 2 ثبتت (تذكّرها بعد 30 يومًا أو أكثر من المراجعة السابقة). */
export function stateOf(item: PageItem | undefined, events: ReviewEvent[]): 0 | 1 | 2 {
  if (!item || item.status === 'learning') return 0;
  const last = lastEvent(item.page, events);
  return last?.stable ? 2 : 1;
}

export function lastEvent(page: number, events: ReviewEvent[]): ReviewEvent | undefined {
  let last: ReviewEvent | undefined;
  for (const e of events) if (e.page === page && (!last || e.at > last.at)) last = e;
  return last;
}

/** أساس حساب «ثبتت»: آخر مراجعة أو وقت الحفظ. ما حُفظ قبل التطبيق لا نعرف وقته. */
export function previousAt(item: PageItem, events: ReviewEvent[]): Date | null {
  const t = lastEvent(item.page, events)?.at ?? (item.known ? null : item.memorizedAt);
  return t ? new Date(t) : null;
}

/** تقدير: مراجعة الصفحة نحو 3 دقائق. */
export const PAGE_MINUTES = 3;

export function planToday(items: PageItem[], pages: number[], pace: Pace, now: Date) {
  const due = items
    .filter((i) => i.status === 'review' && i.card && isDue(i.card, now) && pages.includes(i.page))
    .sort((a, b) => a.card!.due.localeCompare(b.card!.due) || a.page - b.page);
  const reviews = due.slice(0, Math.max(1, Math.floor(pace / PAGE_MINUTES))).map((i) => i.page).sort((a, b) => a - b);
  const learning = items.filter((i) => i.status === 'learning' && pages.includes(i.page)).sort((a, b) => a.page - b.page)[0];
  const next = learning?.page ?? pages.find((p) => !items.some((i) => i.page === p)) ?? null;
  return { reviews, postponed: due.length - reviews.length, next, continuing: !!learning };
}
