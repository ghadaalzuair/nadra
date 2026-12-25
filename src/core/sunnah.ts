// هديه ﷺ في يومه وأحواله: مواد مرقّمة من ملف المحتوى، كما هي.
// القول الذي يُحفظ في كل مادة يصير «نصًا للحفظ» يدخل الحفظ والمراجعة نفسيهما مع الأحاديث.

import raw from '../content/sunnah.json';
import type { Hadith } from './content';
import { hashText } from './model';
import { normalizeForSearch, segment, wordCount } from './text';

export interface SunnahText {
  k: string;
  v: string;
  say: boolean;
}

export interface Sunnah {
  id: string;
  title: string;
  texts: SunnahText[];
  facts: [string, string][];
  practice: string;
  places: [string, string][];
}

const file = raw as unknown as { chapters: { title: string; items: Sunnah[] }[]; pending: string[] };

export const CHAPTERS = file.chapters;
export const SUNNAH_PENDING = file.pending;
export const SUNAN: Sunnah[] = CHAPTERS.flatMap((c) => c.items);

export const sunnahNumber = (s: Sunnah) => Number(s.id.split('-')[1]);
export const sunnahByNumber = (n: number) => SUNAN.find((s) => sunnahNumber(s) === n);
export const chapterOf = (s: Sunnah) => CHAPTERS.findIndex((c) => c.items.includes(s));

/** أرقام نصوص السنن تبدأ من 1000 حتى لا تختلط بأرقام الأحاديث: 1000 + رقم المادة × 10 + ترتيب القول. */
export const SAYING_BASE = 1000;
export const isSaying = (n: number) => n >= SAYING_BASE;
export const sunnahOfSaying = (n: number) => sunnahByNumber(Math.floor((n - SAYING_BASE) / 10));

/** ما بين القوسين «» هو نص القول. أقل من ثلاث كلمات لا يحتاج خطوات حفظ. */
function sayingsOf(s: Sunnah): Hadith[] {
  return s.texts.flatMap((t, i) => {
    const m = t.say ? /«([^»]+)»/.exec(t.v) : null;
    if (!m || wordCount(m[1]) < 3) return [];
    const says = s.texts.filter((x) => x.say).length;
    const n = SAYING_BASE + sunnahNumber(s) * 10 + i;
    const body = m[1];
    return [
      {
        n,
        id: `${s.id}/${i}`,
        shortName: says > 1 ? `${s.title}: ${t.k.replace(/^القول /, '')}` : s.title,
        title: s.title,
        hadeeth: body,
        hadeeth_intro: '',
        intro: '',
        body,
        segments: segment(body),
        words: wordCount(body),
        hash: hashText(body),
        search: normalizeForSearch(`${s.title} ${body}`),
        url: '',
        fetchedAt: '',
        attribution: '',
        grade: '',
        explanation: '',
        hints: [],
        words_meanings: [],
        reference: '',
        match: 'text',
      },
    ];
  });
}

export const SAYINGS: Hadith[] = SUNAN.flatMap(sayingsOf);
export const sayingOf = (s: Sunnah, textIndex: number) => SAYINGS.find((h) => h.id === `${s.id}/${textIndex}`);

/** سنّة الأسبوع: بترتيب المواد من أسبوع 20 ديسمبر 2026، ويبدأ الأسبوع يوم الأحد. */
export function sunnahOfWeek(now: Date): Sunnah {
  const list = SUNAN.filter((s) => s.practice && !s.practice.startsWith('للمعرفة'));
  const days = (Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - Date.UTC(2026, 11, 20)) / 86_400_000;
  const w = Math.floor(days / 7);
  return list[((w % list.length) + list.length) % list.length];
}

/** بحث بالحال، بلا تشكيل ولا «ال». */
export function searchSunan(q: string): Sunnah[] {
  const parts = normalizeForSearch(q)
    .split(' ')
    .filter(Boolean)
    .map((w) => (w.length > 4 ? w.replace(/^(وال|بال|لل|ال)/, '') : w));
  return SUNAN.map((s) => {
    const head = normalizeForSearch(`${s.title} ${CHAPTERS[chapterOf(s)].title}`);
    const all = `${head} ${normalizeForSearch([...s.texts.map((t) => `${t.k} ${t.v}`), s.practice, ...s.facts.map((f) => f[1])].join(' '))}`;
    return { s, score: parts.every((p) => all.includes(p)) ? 1 + parts.filter((p) => head.includes(p)).length : 0 };
  })
    .filter((x) => x.score)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.s);
}
