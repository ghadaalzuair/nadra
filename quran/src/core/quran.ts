// محتوى السور، والبحث فيه. النص يُعرض كما جاء من مصدره، والتطبيع للبحث فقط.
import surahs from '../content/surahs.json';
import s3 from '../content/surah-3.json';

export interface Surah { n: number; name: string; ayat: number; place: string }
export interface Ayah { n: number; page: number; t: string; p: string; m: string }
export interface Topic { id: string; sec: number; f: number; t: number; title: string }
export interface Section { icon: string; name: string; title: string; topics: Topic[] }
export interface Clip { a: number[]; v: string; s: number; ch: string }
export interface Lesson { n: number; a: [number, number]; v: string; s: number }
export interface Waqfa { s: string; tag: string; t: string; n: number; a: string; m: string; q: string; by: string; pg: string; do: string[] }

export const SURAHS = surahs as Surah[];
export const SURAH = 3;
export const AYAT = s3.ayat as Ayah[];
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

export interface Page { n: number; ayat: Ayah[] }
export const PAGES: Page[] = [...new Set(AYAT.map((a) => a.page))].map((n) => ({ n, ayat: AYAT.filter((a) => a.page === n) }));
export const pageOf = (n: number) => PAGES.find((p) => p.n === n);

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

const F = {
  surahs: SURAHS.map((s) => fold(s.name)),
  secs: SECTIONS.map((s) => fold(s.title)),
  topics: TOPICS.map((t) => fold(t.title)),
  ayat: AYAT.map((a) => fold(a.p)),
  waq: WAQFAT.map((w) => fold(`${w.t} ${w.tag}`)),
};

export function search(q: string) {
  const k = fold(q).replace(/^(سوره|الايه|ايه) /, '');
  const none = { surahs: [] as Surah[], secs: [] as number[], topics: [] as Topic[], ayat: [] as Ayah[], waq: [] as number[] };
  if (!k) return null;
  if (/^\d+$/.test(k)) {
    const n = Number(k);
    return { ...none, surahs: SURAHS.filter((s) => s.n === n), ayat: n >= 1 && n <= AYAT.length ? [ayah(n)] : [] };
  }
  const has = (x: string) => x.includes(k);
  const at = <T,>(arr: T[], f: string[]) => arr.filter((_, i) => has(f[i]));
  const long = k.length > 1;
  return {
    surahs: at(SURAHS, F.surahs),
    secs: long ? SECTIONS.map((_, i) => i).filter((i) => has(F.secs[i])) : [],
    topics: long ? at(TOPICS, F.topics) : [],
    ayat: long ? at(AYAT, F.ayat) : [],
    waq: long ? WAQFAT.map((_, i) => i).filter((i) => has(F.waq[i])) : [],
  };
}
