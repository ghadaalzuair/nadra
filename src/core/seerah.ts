// «أعرفه» و«أعيش معه»: نصوص من زاد المعاد، ومعها موضع شرحها في دروس المسجد الحرام.
// المقطع موضع بداية ونهاية في درس على يوتيوب. لا ننسخ المقطع ولا نرفعه.

import raw from '../content/seerah.json';

export interface Clip {
  v: string;
  from: number;
  to: number;
  lesson: number;
  about: string;
}

export interface SeerahItem {
  id: string;
  title: string;
  scene: string;
  /** v النص، p موضعه في الكتاب، u مساره في الشاملة. */
  texts: { v: string; p: string; u: string }[];
  clip: Clip;
}

export interface SeerahPart {
  title: string;
  scene?: string;
  items: SeerahItem[];
}

const file = raw as unknown as {
  series: { title: string; by: string; place: string; list: string };
  know: SeerahPart[];
  live: SeerahPart[];
  sunan: Record<string, Clip>;
};

export const SERIES = file.series;
export const KNOW = file.know;
export const LIVE = file.live;
export const SUNNAH_CLIPS = file.sunan;

const itemsOf = (parts: SeerahPart[]) => parts.flatMap((p) => p.items);
export const KNOW_ITEMS = itemsOf(KNOW);
export const LIVE_ITEMS = itemsOf(LIVE);

export const seerahItem = (id: string) => [...KNOW_ITEMS, ...LIVE_ITEMS].find((i) => i.id === id);
export const isLive = (i: SeerahItem) => i.id.startsWith('LIV');
export const knowPartOf = (i: SeerahItem) => KNOW.findIndex((p) => p.items.includes(i));

/** التالي بالترتيب: في «أعيش معه» بترتيب الأحداث، وفي «أعرفه» داخل الباب نفسه. */
export function nextItem(i: SeerahItem): SeerahItem | undefined {
  const list = isLive(i) ? LIVE_ITEMS : KNOW[knowPartOf(i)].items;
  return list[list.indexOf(i) + 1];
}

/** controls=0 يخفي شريط الدرس الكامل، فلا يظهر إلا المقطع. */
export const embedUrl = (c: Clip, origin: string) =>
  `https://www.youtube-nocookie.com/embed/${c.v}?start=${c.from}&end=${c.to}&autoplay=1&controls=0&playsinline=1&rel=0&hl=ar&enablejsapi=1&origin=${encodeURIComponent(origin)}`;

export function clipLength(c: Clip): string {
  const s = c.to - c.from;
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
