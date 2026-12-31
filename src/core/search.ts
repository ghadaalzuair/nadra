// بحث واحد في كل ما في نضرة: السيرة، وهديه في يومه وعبادته، والأحاديث.
// كله على الجهاز، بلا تشكيل ولا فرق بين الهمزات، والكلمات من ملفات المحتوى نفسها.

import { HADITHS } from './content';
import { KNOW, LIVE, SUNNAH_CLIPS, WORSHIP, type SeerahItem } from './seerah';
import { CHAPTERS, sunnahNumber } from './sunnah';
import { normalizeForSearch } from './text';

export type SearchKind = 'sira' | 'follow' | 'hadith';

interface Field {
  weight: number;
  text: string;
}

interface Doc {
  id: string;
  kind: SearchKind;
  title: string;
  /** أين هو في التطبيق. */
  place: string;
  path: string;
  fields: Field[];
}

export interface SnippetPart {
  t: string;
  hit: boolean;
}

export interface SearchHit {
  id: string;
  kind: SearchKind;
  title: SnippetPart[];
  place: string;
  path: string;
  snippet: SnippetPart[];
}

const plain = (s: string) => s.replaceAll('**', '');

function seerahDoc(i: SeerahItem, kind: SearchKind, place: string): Doc {
  const map = i.map ? [i.map.title, i.map.root, i.map.note, ...i.map.items.flatMap((m) => [m.g, m.w, m.t, m.s])] : [];
  return {
    id: i.id,
    kind,
    title: i.title,
    place,
    path: `/sira/item/${i.id}`,
    fields: [
      { weight: 10, text: i.title },
      ...i.points.map((p) => ({ weight: 5, text: plain(p) })),
      { weight: 4, text: plain(map.filter(Boolean).join('، ')) },
      ...[i.clip, i.more].flatMap((c) => (c ? [{ weight: 4, text: c.about }] : [])),
      ...i.texts.map((t) => ({ weight: 3, text: t.v })),
      { weight: 2, text: place },
    ],
  };
}

function build(): Doc[] {
  return [
    ...KNOW.flatMap((p) => p.items.map((i) => seerahDoc(i, 'sira', p.title))),
    ...LIVE.flatMap((p) => p.items.map((i) => seerahDoc(i, 'sira', p.title))),
    ...CHAPTERS.flatMap((c) =>
      c.items.map((s): Doc => {
        const clip = SUNNAH_CLIPS[s.id];
        return {
          id: s.id,
          kind: 'follow',
          title: s.title,
          place: c.title,
          path: `/sunnah/${sunnahNumber(s)}`,
          fields: [
            { weight: 10, text: s.title },
            { weight: 5, text: s.practice },
            ...s.texts.map((t) => ({ weight: 5, text: t.v })),
            ...(clip?.points ?? []).map((p) => ({ weight: 4, text: plain(p) })),
            ...(clip ? [{ weight: 4, text: clip.about }] : []),
            { weight: 2, text: s.facts.map((f) => f[1]).join('، ') },
            { weight: 4, text: c.title },
          ],
        };
      }),
    ),
    ...WORSHIP.flatMap((p) => p.items.map((i) => seerahDoc(i, 'follow', p.title))),
    ...HADITHS.map(
      (h): Doc => ({
        id: h.id,
        kind: 'hadith',
        title: h.shortName,
        place: `الحديث ${h.n}`,
        path: `/h/${h.n}`,
        fields: [
          { weight: 10, text: h.shortName },
          { weight: 5, text: h.hadeeth },
          { weight: 5, text: h.title },
          { weight: 1, text: h.explanation },
        ],
      }),
    ),
  ];
}

/** صور الكلمة: كما هي، وبلا «ال»، وبلا حرف العطف أو الجر المتصل بها. */
const formsOf = new Map<string, string[]>();
function forms(word: string): string[] {
  const known = formsOf.get(word);
  if (known) return known;
  const out = [word];
  const the = word.replace(/^(?:[وفبك]?ال|و?لل)/, '');
  if (the !== word && the.length >= 2) out.push(the);
  if (/^[وفبلك]/.test(word) && word.length >= 4) out.push(word.slice(1));
  formsOf.set(word, out);
  return out;
}

const noAlef = (w: string) => w.replaceAll('ا', '');

/**
 * 3 الكلمة نفسها، 2 تبدأ بها، 1 تزيد عليها حرفًا أو حرفين، 0 غيرها.
 * loose: تقبل أيضًا ما لا يفرقه إلا الألف، مثل: أسلم وإسلام، ومسجد ومساجد.
 */
function closeness(word: string, wanted: string, loose = false): number {
  let best = 0;
  forms(word).forEach((f, k) => {
    if (f === wanted) best = Math.max(best, k < 2 ? 3 : 2);
    else if (wanted.length >= 2 && f.startsWith(wanted)) best = Math.max(best, 2);
    else if (f.length >= 4 && wanted.length - f.length <= 2 && wanted.startsWith(f)) best = Math.max(best, 1);
    else if (loose && f.length >= 4 && wanted.length >= 4 && f.length !== wanted.length && noAlef(f) === noAlef(wanted)) best = Math.max(best, 1);
  });
  return best;
}

const COMMON = new Set(
  ['في', 'من', 'عن', 'على', 'الى', 'ما', 'ماذا', 'كيف', 'متى', 'اين', 'هل', 'لماذا', 'ليش', 'قصه', 'حديث', 'النبي', 'الرسول', 'رسول', 'الله', 'محمد', 'يوم', 'مع', 'او', 'ثم'].map(normalizeForSearch),
);

/** كلمات السؤال: تُترك «قصة» و«في» وأمثالهما إن كان معها كلمة أوضح. */
export function queryWords(q: string): string[] {
  const all = normalizeForSearch(q).split(' ').filter(Boolean);
  const clear = all.filter((w) => !COMMON.has(w));
  return [...new Set((clear.length ? clear : all).map((w) => (w.length > 4 ? w.replace(/^(?:[وفبك]?ال|لل)/, '') : w)))];
}

interface Indexed extends Doc {
  norm: { weight: number; text: string; line: string; words: string[] }[];
}

let index: Indexed[] | undefined;
const docs = () =>
  (index ??= build().map((d) => ({
    ...d,
    norm: d.fields
      .filter((f) => f.text)
      .map((f) => {
        const line = normalizeForSearch(f.text);
        return { ...f, line, words: [...new Set(line.split(' '))] };
      }),
  })));

/** يعلّم الكلمات الموافقة في النص كما هو، حرفًا بحرف. */
export function mark(text: string, words: string[], loose = false): SnippetPart[] {
  const out: SnippetPart[] = [];
  for (const t of text.match(/\s+|\S+/g) ?? []) {
    const hit = normalizeForSearch(t)
      .split(' ')
      .some((w) => !!w && words.some((q) => closeness(w, q, loose) > 0));
    const last = out[out.length - 1];
    if (last && last.hit === hit) last.t += t;
    else out.push({ t, hit });
  }
  return out;
}

const AROUND = 5;
const SNIPPET_WORDS = 16;

/** موضع الكلمة من النص مع ما حولها. */
function cut(text: string, words: string[], loose: boolean): SnippetPart[] {
  const tokens = text.trim().split(/\s+/);
  const at = tokens.findIndex((t) => mark(t, words, loose).some((p) => p.hit));
  const from = tokens.length <= SNIPPET_WORDS ? 0 : Math.max(0, Math.min(at - AROUND, tokens.length - SNIPPET_WORDS));
  const to = Math.min(tokens.length, from + SNIPPET_WORDS);
  return mark(`${from > 0 ? '… ' : ''}${tokens.slice(from, to).join(' ')}${to < tokens.length ? ' …' : ''}`, words, loose);
}

export interface SearchResult {
  hits: SearchHit[];
  /** لا شيء يجمع الكلمات كلها، فهذه أقرب ما يوافق بعضها. */
  partial: boolean;
}

export function searchAll(q: string): SearchResult {
  const words = queryWords(q);
  if (!words.length) return { hits: [], partial: false };
  const near = run(q, words, true);
  if (words.length > 1) return near;
  // الكلمة الواحدة: ما وافقها أولًا، ثم ما لا يفرقه إلا الألف
  const exact = run(q, words, false);
  const seen = new Set(exact.hits.map((h) => h.id));
  return { ...near, hits: [...exact.hits, ...near.hits.filter((h) => !seen.has(h.id))] };
}

function run(q: string, words: string[], loose: boolean): SearchResult {
  const phrase = normalizeForSearch(q);
  // الكلمة تتكرر في مواد كثيرة، فتُقارن مرة واحدة
  const near = words.map((w) => {
    const seen = new Map<string, number>();
    return (x: string) => {
      let c = seen.get(x);
      if (c === undefined) seen.set(x, (c = closeness(x, w, loose)));
      return c;
    };
  });
  const scored = docs().map((d, order) => {
    let score = 0;
    let found = 0;
    for (const n of near) {
      let best = 0;
      for (const f of d.norm) for (const x of f.words) best = Math.max(best, f.weight * n(x));
      if (best) found++;
      score += best;
    }
    if (found && words.length > 1 && d.norm.some((f) => f.line.includes(phrase))) score += 20;
    if (found && d.norm[0].line === phrase) score += 20;
    return { d, order, score, found };
  });
  const most = Math.max(...scored.map((s) => s.found));
  if (!most) return { hits: [], partial: false };
  const hits = scored
    .filter((s) => s.found === most)
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .map(({ d }): SearchHit => {
      // المقتطف من النص الذي يجمع أكثر الكلمات، بعد العنوان
      const excerpt = () => {
        const count = (f: { words: string[] }) => near.filter((n) => f.words.some((x) => n(x))).length;
        const body = d.norm.slice(1).filter((f) => f.text !== d.place);
        const best = body.reduce((a, b) => (count(b) > count(a) ? b : a), body[0]);
        return cut(best.text, words, loose);
      };
      // لا يُحسبان إلا لما يظهر على الشاشة، فالكتابة تبقى سريعة مهما كثرت النتائج
      let title: SnippetPart[] | undefined;
      let snippet: SnippetPart[] | undefined;
      return {
        id: d.id,
        kind: d.kind,
        place: d.place,
        path: d.path,
        get title() {
          return (title ??= mark(d.title, words, loose));
        },
        get snippet() {
          return (snippet ??= excerpt());
        },
      };
    });
  return { hits, partial: most < words.length };
}
