// جدولة المراجعة بخوارزمية FSRS (حزمة ts-fsrs) بهدف تذكّر 90%.
// كل مراجعة تُحفظ حدثًا مستقلًا. هذا الملف بلا واجهة، ليُنقل لاحقًا إلى أي منصة.

import { createEmptyCard, fsrs, generatorParameters, Rating, State, type Card, type Grade } from 'ts-fsrs';

export const ALGORITHM = 'fsrs/ts-fsrs@6 r=0.90 short-term=off';
export const STABLE_DAYS = 30;
const DAY = 86_400_000;

const scheduler = fsrs(
  generatorParameters({ request_retention: 0.9, enable_short_term: false, enable_fuzz: false }),
);

/** اختيار المستخدم بعد كشف النص. */
export type Choice = 'fluent' | 'slip' | 'part' | 'forgot';
export const CHOICES: Choice[] = ['fluent', 'slip', 'part', 'forgot'];

/** جدول CLAUDE.md: بطلاقة Good، بخطأ بسيط Hard، نسيت جزءًا Again، لم أتذكره Again ويعاد الآن. */
export function ratingFor(choice: Choice): Grade {
  switch (choice) {
    case 'fluent':
      return Rating.Good;
    case 'slip':
      return Rating.Hard;
    case 'part':
    case 'forgot':
      return Rating.Again;
  }
}

export const isSuccess = (c: Choice) => c === 'fluent' || c === 'slip';
/** «لم أتذكره» يُعاد حفظه الآن. «نسيت جزءًا» يُعاد الجزء المنسي الآن. */
export const relearnNow = (c: Choice) => c === 'forgot' || c === 'part';

/** بطاقة محفوظة بصيغة قابلة للتخزين والنسخ الاحتياطي. */
export interface StoredCard {
  due: string;
  stability: number;
  difficulty: number;
  scheduled_days: number;
  learning_steps: number;
  reps: number;
  lapses: number;
  state: number;
  last_review: string | null;
}

export interface ReviewEvent {
  id?: number;
  hid: string;
  at: string; // وقت المراجعة
  localDate: string; // YYYY-MM-DD بتوقيت الجهاز
  choice: Choice;
  rating: number;
  /** الأيام منذ المراجعة السابقة (أو منذ الحفظ) */
  elapsedDays: number;
  scheduledDays: number;
  due: string;
  /** تذكّره بعد 30 يومًا أو أكثر من المراجعة السابقة */
  stable: boolean;
  algorithm: string;
}

export function toStored(c: Card): StoredCard {
  return {
    due: new Date(c.due).toISOString(),
    stability: c.stability,
    difficulty: c.difficulty,
    scheduled_days: c.scheduled_days,
    learning_steps: c.learning_steps,
    reps: c.reps,
    lapses: c.lapses,
    state: c.state,
    last_review: c.last_review ? new Date(c.last_review).toISOString() : null,
  };
}

export function fromStored(s: StoredCard): Card {
  return {
    due: new Date(s.due),
    stability: s.stability,
    difficulty: s.difficulty,
    scheduled_days: s.scheduled_days,
    learning_steps: s.learning_steps,
    reps: s.reps,
    lapses: s.lapses,
    state: s.state as State,
    last_review: s.last_review ? new Date(s.last_review) : undefined,
  };
}

export function startOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

export function addDays(d: Date, n: number): Date {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

export function localDate(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** بعد الحفظ: بطاقة جديدة موعدها أول الغد. */
export function cardAfterMemorizing(now: Date): StoredCard {
  const c = createEmptyCard(now);
  c.due = startOfDay(addDays(now, 1));
  return toStored(c);
}

/** لما حفظه المستخدم من قبل: بطاقة جديدة تُراجع الآن. */
export function cardForKnown(now: Date): StoredCard {
  return toStored(createEmptyCard(now));
}

/**
 * يطبّق مراجعة واحدة. previousAt: وقت المراجعة السابقة أو وقت الحفظ.
 * «نسيت جزءًا» و«لم أتذكره» يعودان غدًا (Again بلا خطوات قصيرة).
 */
export function review(
  stored: StoredCard,
  choice: Choice,
  now: Date,
  previousAt: Date | null,
  hid: string,
): { card: StoredCard; event: ReviewEvent } {
  const rating = ratingFor(choice);
  const res = scheduler.next(fromStored(stored), now, rating);
  const card = res.card;
  if (rating === Rating.Again) {
    // «يعود غدًا» كما يقول التصميم: أول الغد بالضبط
    card.due = startOfDay(addDays(now, 1));
    card.scheduled_days = 1;
  }
  const elapsedDays = previousAt ? Math.max(0, (now.getTime() - previousAt.getTime()) / DAY) : 0;
  const storedCard = toStored(card);
  return {
    card: storedCard,
    event: {
      hid,
      at: now.toISOString(),
      localDate: localDate(now),
      choice,
      rating,
      elapsedDays: Math.round(elapsedDays * 100) / 100,
      scheduledDays: Math.round(((new Date(card.due).getTime() - now.getTime()) / DAY) * 100) / 100,
      due: storedCard.due,
      stable: isSuccess(choice) && elapsedDays >= STABLE_DAYS,
      algorithm: ALGORITHM,
    },
  };
}

/** هل موعده اليوم أو قبله؟ */
export function isDue(stored: StoredCard, now: Date): boolean {
  return new Date(stored.due).getTime() < startOfDay(addDays(now, 1)).getTime();
}
