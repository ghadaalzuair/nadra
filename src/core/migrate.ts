// حماية حفظ المستخدم إذا تغيّر الحديث في الموسوعة:
// 1. إن تغيّر رقم الحديث (اخترنا نسخة أخرى منه) يُنقل الحفظ والمراجعات والخواطر إلى الرقم الجديد.
// 2. إن تغيّر نصه: نقارن النص الذي حفظه بالنص الجديد، ونعلّم المقاطع التي تغيّر لفظها ليعيد حفظها وحدها.
//    إن تغيّر التشكيل وحده نبّهناه فقط.
// لا يُحذف شيء من بيانات المستخدم.

import formerRaw from '../content/former.json';
import type { Hadith } from './content';
import { hashText, type LearningItem, type TextChange, type UserData } from './model';
import { startOfDay, addDays } from './schedule';
import { splitIntro } from './text';

export interface FormerVersion {
  n: number;
  id: string;
  hadeeth: string;
  hadeeth_intro: string;
}

export const FORMER: FormerVersion[] = (formerRaw as unknown as { items: FormerVersion[] }).items;

/** كلمات النص بحروفها فقط: بلا تشكيل ولا علامات ترقيم. لمقارنة اللفظ لا للعرض. */
export function wordsOf(s: string): string[] {
  return s
    .replace(/[ً-ٰٟـ​-‏]/g, '')
    .replace(/[^ء-ي\s]+/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

/**
 * المقاطع التي تغيّر لفظها: كلمة أُضيفت أو تبدّلت فيها، أو كلمة حُذفت من موضع فيها.
 * المقارنة كلمة بكلمة (أطول تتابع مشترك) بين النص القديم والجديد.
 */
export function changedSegments(oldBody: string, segments: string[]): number[] {
  const A = wordsOf(oldBody);
  const segOf: number[] = [];
  const B: string[] = [];
  segments.forEach((s, i) => {
    for (const w of wordsOf(s)) {
      B.push(w);
      segOf.push(i);
    }
  });
  const n = A.length;
  const m = B.length;
  const dp = Array.from({ length: n + 1 }, () => new Int32Array(m + 1));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--) dp[i][j] = A[i] === B[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const hit = new Set<number>();
  const at = (j: number) => segOf[Math.min(j, m - 1)] ?? 0; // المقطع الذي يقع فيه موضع الحذف
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (A[i] === B[j]) {
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      hit.add(at(j)); // كلمة حُذفت
      i++;
    } else {
      hit.add(segOf[j]); // كلمة أُضيفت أو تبدّلت
      j++;
    }
  }
  if (i < n && m > 0) hit.add(segOf[m - 1]);
  for (; j < m; j++) hit.add(segOf[j]);
  return [...hit].sort((a, b) => a - b);
}

const bodyOf = (hadeeth: string, intro: string) => splitIntro(hadeeth, intro).body;

/** يحسب ما تغيّر بين نص حفظه المستخدم (ببصمته) والنص الحالي. */
export function textChangeFor(item: LearningItem, h: Hadith, former: FormerVersion[], now: Date): TextChange | null {
  if (!item.textHash || item.textHash === h.hash) return null;
  const old = former.find((f) => f.n === h.n && hashText(f.hadeeth) === item.textHash);
  if (old && old.hadeeth === h.hadeeth) return null;
  const all = h.segments.map((_, i) => i);
  const segments = old ? changedSegments(bodyOf(old.hadeeth, old.hadeeth_intro), h.segments) : all;
  if (old && segments.length === 0) {
    // اللفظ كما هو. هل تغيّر نص الحديث نفسه أم سطر الراوي فقط؟
    const sameBody = bodyOf(old.hadeeth, old.hadeeth_intro).replace(/\s+/g, ' ').trim() === h.body.replace(/\s+/g, ' ').trim();
    return sameBody ? null : { kind: 'marks', segments: [], at: now.toISOString() };
  }
  return { kind: 'words', segments, at: now.toISOString() };
}

/**
 * ينقل البيانات إلى أرقام الأحاديث الحالية ويعلّم ما تغيّر نصه.
 * changed = هل تغيّر شيء يحتاج كتابة في الجهاز.
 */
export function migrate(data: UserData, hadiths: Hadith[], former: FormerVersion[] = FORMER, now = new Date()): { data: UserData; changed: boolean } {
  const current = new Map(hadiths.map((h) => [h.id, h]));
  const byN = new Map(hadiths.map((h) => [h.n, h]));
  const formerById = new Map<string, number>();
  for (const f of former) if (!current.has(f.id)) formerById.set(f.id, f.n);
  const mapId = (hid: string) => {
    if (current.has(hid)) return hid;
    const n = formerById.get(hid);
    const h = n !== undefined ? byN.get(n) : undefined;
    return h ? h.id : hid;
  };
  let changed = false;

  // 1. الأرقام
  const items = new Map<string, LearningItem>();
  for (const it of data.items) {
    const hid = mapId(it.hid);
    if (hid !== it.hid) changed = true;
    const moved = { ...it, hid };
    const prev = items.get(hid);
    // إن وُجد للحديث سجلّان (القديم والجديد) نُبقي الأتقدم: المحفوظ قبل الذي يُحفظ، ثم الأحدث.
    if (!prev || better(moved, prev)) items.set(hid, moved);
  }
  const events = data.events.map((e) => {
    const hid = mapId(e.hid);
    if (hid !== e.hid) changed = true;
    return hid === e.hid ? e : { ...e, hid };
  });
  const reflections = data.reflections.map((r) => {
    const hid = mapId(r.hid);
    if (hid !== r.hid) changed = true;
    return hid === r.hid ? r : { ...r, hid };
  });

  // 2. النص
  for (const [hid, it] of items) {
    const h = current.get(hid);
    if (!h || !it.textHash || it.textHash === h.hash) continue;
    const tc = textChangeFor(it, h, former, now);
    changed = true;
    const next: LearningItem = { ...it, textHash: h.hash };
    if (tc) {
      // تغيير جديد فوق تغيير لم يُعَد حفظه بعد: نجمع المقاطع
      const prev = it.textChange;
      if (prev && prev.kind === 'words' && tc.kind === 'words') tc.segments = [...new Set([...prev.segments, ...tc.segments])].sort((a, b) => a - b);
      if (prev && prev.kind === 'words' && tc.kind === 'marks') Object.assign(tc, prev);
      next.textChange = tc;
      if (it.status === 'learning' && it.progress && tc.kind === 'words') {
        // يكمل الحفظ من أول مقطع تغيّر إن كان قد تجاوزه
        const first = tc.segments[0] ?? 0;
        const seg = Math.min(it.progress.segment, first, h.segments.length - 1);
        next.progress = seg < it.progress.segment ? { segment: seg, level: 0 } : it.progress;
      }
    }
    items.set(hid, next);
  }

  return { data: { ...data, items: [...items.values()], events, reflections }, changed };
}

function better(a: LearningItem, b: LearningItem): boolean {
  if (a.status !== b.status) return a.status === 'review';
  return (a.memorizedAt ?? a.startedAt) > (b.memorizedAt ?? b.startedAt);
}

/** بعد إعادة حفظ المقاطع المتغيّرة: يُزال التنبيه، ويعود الحديث للمراجعة غدًا على الأكثر. */
export function afterRelearn(it: LearningItem, now: Date): LearningItem {
  const tomorrow = startOfDay(addDays(now, 1)).toISOString();
  const card = it.card && it.card.due > tomorrow ? { ...it.card, due: tomorrow } : it.card;
  return { ...it, textChange: null, card };
}
