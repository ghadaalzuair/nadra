// المحتوى: يُقرأ من ملف JSON جُلب مرة واحدة من HadeethEnc. لا اتصال بالموسوعة وقت التشغيل.

import raw from '../content/hadiths.json';
import { hashText } from './model';
import { normalizeForSearch, segment, splitIntro, wordCount } from './text';

export interface RawHadith {
  n: number;
  id: string;
  url: string;
  fetchedAt: string;
  title: string;
  hadeeth: string;
  hadeeth_intro: string;
  attribution: string;
  grade: string;
  explanation: string;
  hints: string[];
  words_meanings: { word: string; meaning: string }[];
  reference: string;
  match: 'reference' | 'text';
}

export interface Hadith extends RawHadith {
  intro: string;
  body: string;
  segments: string[];
  words: number;
  hash: string;
  search: string;
}

interface ContentFile {
  source: string;
  fetchedAt: string;
  collection: string;
  items: RawHadith[];
}

const file = raw as unknown as ContentFile;

export const CONTENT_FETCHED_AT = file.fetchedAt;

export const HADITHS: Hadith[] = file.items
  .slice()
  .sort((a, b) => a.n - b.n)
  .map((h) => {
    const { intro, body } = splitIntro(h.hadeeth, h.hadeeth_intro);
    return {
      ...h,
      intro,
      body,
      segments: segment(body),
      words: wordCount(body),
      hash: hashText(h.hadeeth),
      search: normalizeForSearch(`${h.title} ${h.hadeeth}`),
    };
  });

const byId = new Map(HADITHS.map((h) => [h.id, h]));
const byN = new Map(HADITHS.map((h) => [h.n, h]));

export const hadithById = (id: string) => byId.get(id);
export const hadithByN = (n: number) => byN.get(n);

/** بحث بلا تشكيل في العنوان والنص. */
export function searchHadiths(q: string, list: Hadith[] = HADITHS): Hadith[] {
  const key = normalizeForSearch(q);
  if (!key) return list;
  const parts = key.split(' ');
  return list.filter((h) => parts.every((p) => h.search.includes(p)));
}

/** سطر من التخريج: اسم الكتاب ثم ما بعده كما هو. */
export function referenceLines(reference: string): { book: string; rest: string }[] {
  return reference
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const i = l.indexOf('(');
      if (i > 0) return { book: l.slice(0, i).trim(), rest: l.slice(i).trim() };
      return { book: l, rest: '' };
    });
}
