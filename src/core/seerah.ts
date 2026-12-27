// «أعرفه» و«أعيش معه»: نصوص من زاد المعاد والصحيحين ومختصر الشمائل، ومعها موضع شرحها في دروس مصورة.
// الخلاصات والخرائط من صياغتنا، وما بين ** ** هو المهم.
// المقطع موضع بداية ونهاية في درس على يوتيوب. لا ننسخ المقطع ولا نرفعه.

import raw from '../content/seerah.json';
import { normalizeForSearch, searchWords } from './text';

export interface Clip {
  v: string;
  from: number;
  to: number;
  lesson: number;
  /** سلسلة غير شرح زاد المعاد، وعنوانها في others. */
  series?: string;
  about: string;
  /** خلاصة مقاطع السنن. خلاصة المواد الأخرى في المادة نفسها. */
  points?: string[];
}

/** t العنوان، s شرح قصير، w الزمن أو المكان في خط الأحداث، n العدد في الأعمدة. */
export interface MapNode {
  t: string;
  s?: string;
  w?: string;
  n?: number;
  /** الأهم بين الأسماء. */
  hi?: boolean;
  /** عنوان مجموعة يبدأ عند هذا العنصر. */
  g?: string;
}

export interface ConceptMap {
  kind: 'tree' | 'line' | 'steps' | 'chain' | 'bars' | 'cards' | 'names';
  title: string;
  root?: string;
  stats?: { n: number; t: string }[];
  /** الترتيب مقصود، فتظهر أرقامه. */
  ordered?: boolean;
  /** خلاف أو تنبيه يُذكر تحت الرسم. */
  note?: string;
  items: MapNode[];
  src: { p: string; u: string }[];
}

export interface SeerahItem {
  id: string;
  title: string;
  scene: string;
  /** v النص، p موضعه في الكتاب، u مساره في الشاملة. */
  texts: { v: string; p: string; u: string }[];
  points: string[];
  map?: ConceptMap;
  /** بلا مقطع إن لم نصل إلى تفريغ الدرس. */
  clip?: Clip;
  /** مقطع ثانٍ للموضع نفسه، يظهر أصغر تحت الأول. */
  more?: Clip;
}

export interface SeerahPart {
  title: string;
  scene?: string;
  items: SeerahItem[];
}

interface Series {
  title: string;
  by: string;
  /** «الدرس» إن غاب. */
  unit?: string;
}

const file = raw as unknown as {
  series: Series & { place: string; list: string };
  others: Record<string, Series>;
  /** رقم الكتاب في الشاملة، ثم اسمه وطبعته. */
  books: Record<string, string>;
  know: SeerahPart[];
  live: SeerahPart[];
  worship: SeerahPart[];
  sunan: Record<string, Clip>;
};

export const SERIES = file.series;
export const OTHER_SERIES = Object.values(file.others);
export const seriesOf = (c: Clip): Series => (c.series ? file.others[c.series] : SERIES);
/** ضيف البودكاست مدرب لا شيخ، فلا نأخذ منه الخلاصة، بل من الكتاب. */
export const byScholar = (c?: Clip) => !!c && !seriesOf(c).unit;
export const bookOf = (u: string) => file.books[u.split('/')[0]];
export const BOOKS = Object.values(file.books);
export const KNOW = file.know;
export const LIVE = file.live;
/** عباداته ﷺ، تُعرض مع السنن في «أقتدي به». */
export const WORSHIP = file.worship;
export const SUNNAH_CLIPS = file.sunan;

const itemsOf = (parts: SeerahPart[]) => parts.flatMap((p) => p.items);
export const KNOW_ITEMS = itemsOf(KNOW);
export const LIVE_ITEMS = itemsOf(LIVE);
export const WORSHIP_ITEMS = itemsOf(WORSHIP);
const ALL = [...KNOW_ITEMS, ...LIVE_ITEMS, ...WORSHIP_ITEMS];

export const seerahItem = (id: string) => ALL.find((i) => i.id === id);
export const isLive = (i: SeerahItem) => i.id.startsWith('LIV');
const partIn = (parts: SeerahPart[], i: SeerahItem) => parts.findIndex((p) => p.items.includes(i));

/** الصفحة التي فيها المادة. */
export function listPath(i: SeerahItem): string {
  if (isLive(i)) return '/sira/live';
  const w = partIn(WORSHIP, i);
  return w >= 0 ? `/sira/worship/${w}` : `/sira/know/${partIn(KNOW, i)}`;
}

/** التالي بالترتيب: في «أعيش معه» بترتيب الأحداث، وفي غيره داخل الباب نفسه. */
export function nextItem(i: SeerahItem): SeerahItem | undefined {
  const list = isLive(i) ? LIVE_ITEMS : [...KNOW, ...WORSHIP].find((p) => p.items.includes(i))!.items;
  return list[list.indexOf(i) + 1];
}

/** الذكر والحديث داخل النص: ما بين «» من أربع كلمات فأكثر. */
export const quotesOf = (i: SeerahItem) =>
  i.texts.flatMap((t) => [...t.v.matchAll(/«([^»]+)»/g)].map((m) => m[1])).filter((q) => q.split(' ').length > 3);

/** يقسم النقطة عند ** **: المواضع الفردية هي المهم. */
export const boldParts = (s: string) => s.split('**');

/** بحث في العبادات بالكلمة، بلا تشكيل ولا «ال». */
export function searchWorship(q: string): SeerahItem[] {
  const words = searchWords(q);
  return WORSHIP.flatMap((p) =>
    p.items.filter((i) => {
      const all = normalizeForSearch([p.title, i.title, ...i.texts.map((t) => t.v), ...i.points].join(' ').replaceAll('**', ''));
      return words.every((w) => all.includes(w));
    }),
  );
}

/** controls=0 يخفي شريط الدرس الكامل، فلا يظهر إلا المقطع. */
export const embedUrl = (c: Clip, origin: string) =>
  `https://www.youtube-nocookie.com/embed/${c.v}?start=${c.from}&end=${c.to}&autoplay=1&controls=0&playsinline=1&rel=0&hl=ar&enablejsapi=1&origin=${encodeURIComponent(origin)}`;

export function clipLength(c: Clip): string {
  const s = c.to - c.from;
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
