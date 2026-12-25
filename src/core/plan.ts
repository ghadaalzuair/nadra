// خطة اليوم: مراجعات اليوم داخل الوقت المختار، ثم حديث جديد. الزائد يؤجَّل بهدوء.

import type { Hadith } from './content';
import type { LearningItem, Pace } from './model';
import { isDue } from './schedule';

/** تقدير بالدقائق لمراجعة حديث واحد. */
export function reviewMinutes(words: number): number {
  return Math.min(4, Math.max(1, 0.8 + words / 40));
}

/** تقدير بالدقائق لحفظ حديث جديد. */
export function learnMinutes(words: number): number {
  return Math.min(15, Math.max(3, 2 + words / 12));
}

export interface TodayPlan {
  reviews: LearningItem[]; // ما يُعرض اليوم
  postponed: number; // ما أُجّل بهدوء
  minutes: number; // تقدير مدة المراجعة
  next: Hadith | null; // الحديث الجديد أو الذي بدأ حفظه
  continuing: boolean; // هل الحديث التالي بدأ حفظه من قبل
}

export function planToday(
  items: LearningItem[],
  hadiths: Hadith[],
  pace: Pace,
  now: Date,
): TodayPlan {
  const words = new Map(hadiths.map((h) => [h.id, h.words]));
  const order = new Map(hadiths.map((h) => [h.id, h.n]));
  const due = items
    .filter((i) => i.status === 'review' && i.card && isDue(i.card, now) && words.has(i.hid))
    .sort((a, b) => a.card!.due.localeCompare(b.card!.due) || (order.get(a.hid) ?? 0) - (order.get(b.hid) ?? 0));
  const reviews: LearningItem[] = [];
  let minutes = 0;
  for (const it of due) {
    const m = reviewMinutes(words.get(it.hid) ?? 20);
    if (reviews.length > 0 && minutes + m > pace) break;
    reviews.push(it);
    minutes += m;
  }
  const started = new Set(items.map((i) => i.hid));
  const learning = items.find((i) => i.status === 'learning' && words.has(i.hid));
  const next = learning
    ? hadiths.find((h) => h.id === learning.hid) ?? null
    : hadiths.find((h) => !started.has(h.id)) ?? null;
  return {
    reviews,
    postponed: due.length - reviews.length,
    minutes: Math.max(1, Math.round(minutes)),
    next,
    continuing: !!learning,
  };
}
