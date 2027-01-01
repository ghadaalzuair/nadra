// محتوى السور، والبحث فيه. النص يُعرض كما جاء من مصدره، والتطبيع للبحث فقط.
import surahs from '../content/surahs.json';
import s3 from '../content/surah-3.json';
import raw from '../content/quran.json';

export interface Surah { n: number; name: string; ayat: number; place: string }
export interface Ayah { n: number; page: number; t: string; p: string; m: string }
export interface Topic { id: string; sec: number; f: number; t: number; title: string }
export interface Section { icon: string; name: string; title: string; topics: Topic[] }
export interface Clip { a: number[]; v: string; s: number; ch: string }
export interface Lesson { n: number; a: [number, number]; v: string; s: number }
export interface Waqfa { s: string; tag: string; t: string; n: number; a: string; m: string; q: string; by: string; pg: string; do: string[] }

export const SURAHS = surahs as Surah[];
/** السورة التي لها مواضيع ومقاطع ووقفات. */
export const SURAH = 3;
/** آيات كل سورة بالترتيب. */
export const TEXT: Ayah[][] = (raw as [number, string, string, string][][]).map((s) => s.map(([page, t, p, m], i) => ({ n: i + 1, page, t, p, m })));
export const AYAT = TEXT[SURAH - 1];
export const surahOf = (n: number): Surah | undefined => SURAHS[n - 1];
export const ALM = s3.alm;
export const AXES = s3.axes as { t: string; d: string; s: number[] }[];
export const SECTIONS: Section[] = s3.secs.map((x, i) => ({ ...x, topics: x.topics.map((t, k) => ({ ...t, id: `${i}-${k}`, sec: i })) }));
export const TOPICS = SECTIONS.flatMap((s) => s.topics);
export const CLIPS = s3.clips as Clip[];
export const LESSONS = s3.lessons as Lesson[];
export const WAQFAT = s3.waq as Waqfa[];

const CHANNELS: Record<string, string> = {
  c: 'قناة «الشيخ الدكتور عثمان الخميس تفسير القرآن الكريم»',
  o: 'القناة الرسمية للشيخ',
  x: 'قناة أخرى على يوتيوب',
  y: 'قناة «فوائد الكتاب والسنة»',
};
export const channelOf = (c: Clip) => CHANNELS[c.ch];

export const ayah = (n: number) => AYAT[n - 1];
export const topicOf = (n: number) => TOPICS.find((t) => n >= t.f && n <= t.t)!;
export const sectionSpan = (i: number): [number, number] => [SECTIONS[i].topics[0].f, SECTIONS[i].topics.at(-1)!.t];

/** أجزاء الموضوع: آية وحدها، أو آيتان إذا كان مقطعهما واحدًا. */
export function parts(t: { f: number; t: number }): { ayat: Ayah[]; clip: Clip | null }[] {
  const out: { ayat: Ayah[]; clip: Clip | null }[] = [];
  for (let n = t.f; n <= t.t; ) {
    const clip = CLIPS.find((c) => c.a.includes(n)) ?? null;
    const end = clip ? Math.min(t.t, Math.max(...clip.a)) : n;
    out.push({ ayat: AYAT.slice(n - 1, end), clip });
    n = end + 1;
  }
  return out;
}

export const lessonsOf = (t: { f: number; t: number }) => LESSONS.filter((l) => l.a[0] <= t.t && l.a[1] >= t.f);

/** صفحة من مصحف المدينة، أو ما فيها من السورة إذا جمعت أكثر من سورة. */
export interface Page { key: number; s: number; n: number; ayat: Ayah[] }
export const pageKey = (s: number, page: number) => s * 1000 + page;
export const PAGES: Page[][] = TEXT.map((list, i) =>
  [...new Set(list.map((a) => a.page))].map((n) => ({ key: pageKey(i + 1, n), s: i + 1, n, ayat: list.filter((a) => a.page === n) })),
);
export const pagesOf = (s: number) => PAGES[s - 1];
const BY_KEY = new Map(PAGES.flat().map((p) => [p.key, p]));
export const pageOf = (key: number) => BY_KEY.get(key);
export const spanOf = (p: Page) => range(p.ayat[0].n, p.ayat.at(-1)!.n);

/** الآيات التي فسّرها الكتاب معًا تُعرض معًا. */
export function groups(list: Ayah[]): Ayah[][] {
  const out: Ayah[][] = [];
  for (const a of list) {
    const g = out.at(-1);
    if (g && g[0].m === a.m) g.push(a);
    else out.push([a]);
  }
  return out;
}

export const arDigits = (n: number) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);

/** «الآية 92»، «الآيتان 35 و36»، «الآيات 33 إلى 37» */
export function range(f: number, t: number): string {
  if (f === t) return `الآية ${f}`;
  if (t === f + 1) return `الآيتان ${f} و${t}`;
  return `الآيات ${f} إلى ${t}`;
}

export const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/**
 * الكلمات المخفية في التسميع: 0 لا شيء، 1 القليل (كلمة من خمس)، 2 أكثر (كلمة من كلمتين)، 3 الكل.
 */
export function hiddenAt(level: number, i: number): boolean {
  return level >= 3 || (level === 2 && i % 2 === 1) || (level === 1 && i % 5 === 3);
}

export function fold(s: string): string {
  return s
    .replace(/[\u064B-\u065F\u0670\u0640\u06D6-\u06ED\u200C-\u200F]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[^ء-ي0-9\s]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
