// نماذج البيانات الخاصة بالمستخدم. تشير إلى الحديث برقمه في الموسوعة فقط، ولا تنسخ نصه.

import type { ReviewEvent, StoredCard } from './schedule';

export type Pace = 5 | 10 | 15;

export interface LearningItem {
  hid: string; // رقم الحديث في HadeethEnc
  textHash: string; // بصمة النص الذي حُفظ، لمعرفة تغيّره لاحقًا
  status: 'learning' | 'review';
  startedAt: string;
  memorizedAt: string | null;
  known: boolean; // اختاره في «حفظت من قبل»
  /** موضع الحفظ للاستئناف: المقطع والخطوة */
  progress: { segment: number; level: number } | null;
  card: StoredCard | null;
  /** إن تغيّر نص الحديث في الموسوعة بعد أن بدأ حفظه: ما الذي تغيّر، والمقاطع التي يعيد حفظها. */
  textChange?: TextChange | null;
}

export interface TextChange {
  kind: 'words' | 'marks'; // words: تغيّر لفظه، marks: تغيّر تشكيله فقط
  segments: number[]; // أرقام المقاطع المتغيّرة في النص الجديد
  at: string;
}

export interface Reflection {
  id?: number;
  hid: string;
  text: string;
  prompt: string;
  at: string;
}

export interface Settings {
  pace: Pace;
  fontSize: number;
  diacritics: boolean;
  reminder: { on: boolean; time: string; pausedUntil: string | null; sequence: number };
  reminderAsked: boolean;
  welcomed: boolean;
  createdAt: string;
}

export const DEFAULT_SETTINGS: Settings = {
  pace: 10,
  fontSize: 24,
  diacritics: true,
  reminder: { on: false, time: '21:00', pausedUntil: null, sequence: 0 },
  reminderAsked: false,
  welcomed: false,
  createdAt: '',
};

export const FONT_MIN = 18;
export const FONT_MAX = 34;

/**
 * الحجم المعروض من الرقم المحفوظ. صار نص الحديث أصغر في 1.2.0 ثم 1.6.0، وبقي الرقم المحفوظ كما هو
 * حتى يصغر الخط عند من عنده بيانات سابقة، وتبقى نسخه الاحتياطية صالحة.
 */
export const readingSize = (stored: number) => Math.round(stored * 0.75);

export interface UserData {
  items: LearningItem[];
  events: ReviewEvent[];
  reflections: Reflection[];
  settings: Settings;
}

export type HadithStatus = 'new' | 'learning' | 'memorized' | 'stable';

export const STATUS_LABEL: Record<HadithStatus, string> = {
  new: 'جديد',
  learning: 'أتعلّمه',
  memorized: 'حُفظ',
  stable: 'ثبت',
};

/** الحالة تُحسب من البيانات، ولا تُخزّن. «ثبت»: آخر مراجعة نجحت بعد 30 يومًا أو أكثر من سابقتها. */
export function statusOf(item: LearningItem | undefined, events: ReviewEvent[]): HadithStatus {
  if (!item) return 'new';
  if (item.status === 'learning') return 'learning';
  let last: ReviewEvent | undefined;
  for (const e of events) if (e.hid === item.hid && (!last || e.at > last.at)) last = e;
  if (last?.stable) return 'stable';
  return 'memorized';
}

/** وقت آخر مراجعة أو وقت الحفظ: أساس حساب «ثبت». */
export function previousReviewAt(item: LearningItem, events: ReviewEvent[]): Date | null {
  let last: string | null = null;
  for (const e of events) if (e.hid === item.hid && (!last || e.at > last)) last = e.at;
  const t = last ?? item.memorizedAt ?? null;
  return t ? new Date(t) : null;
}

/** بصمة بسيطة للنص (FNV-1a). */
export function hashText(s: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}
