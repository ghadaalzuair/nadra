// البحث في القرآن كله والمواضيع والوقفات. يُطبّع اللفظ للمطابقة فقط، ويُعرض النص كما هو.
import { fold, SECTIONS, sectionSpan, range, SURAH, SURAHS, TEXT, TOPICS, topicOf, WAQFAT } from './quran';

export interface Piece { t: string; hit: boolean }
export interface Hit {
  id: string;
  kind: 'surah' | 'section' | 'topic' | 'waqfa' | 'ayah';
  s: number;
  href: string;
  scene: string;
  place: string;
  title: Piece[];
  ayah?: Piece[];
}

const AYAH_F = TEXT.map((s) => s.map((a) => ` ${fold(a.p)}`));
const SURAH_F = SURAHS.map((s) => fold(s.name));
const noDot = (t: string) => t.replace(/\.$/, '');
const plain = (t: string): Piece[] => [{ t, hit: false }];
export const ayahHref = (s: number, n: number) => (s === SURAH ? `#/topic/${topicOf(n).id}?a=${n}` : `#/read/${s}/${TEXT[s - 1][n - 1].page}?a=${n}`);

/** كلمات النص التي وقع فيها اللفظ. شكل البحث له كلمات النص نفسها بالترتيب. */
function marked(text: string, forSearch: string, k: string): Piece[] {
  const words = text.split(' ');
  const plainWords = forSearch.split(' ').map(fold);
  if (!k || words.length !== plainWords.length) return plain(text);
  let joined = '';
  const at = plainWords.map((w) => {
    const from = joined.length;
    joined += `${w} `;
    return [from, from + w.length];
  });
  const on = words.map(() => false);
  for (let i = joined.indexOf(k); i >= 0; i = joined.indexOf(k, i + 1)) at.forEach(([a, b], w) => (on[w] ||= a < i + k.length && b > i));
  const out: Piece[] = [];
  words.forEach((w, i) => {
    const last = out.at(-1);
    if (last && last.hit === on[i]) last.t += ` ${w}`;
    else out.push({ t: w, hit: on[i] });
  });
  return out;
}

/** آية طويلة: نعرض ما حول الكلمة. */
function snippet(p: Piece[]): Piece[] {
  const first = p.findIndex((x) => x.hit);
  if (first < 1) return p;
  const before = p[first - 1].t.split(' ');
  return before.length <= 5 ? p : [{ t: `… ${before.slice(-4).join(' ')}`, hit: false }, ...p.slice(first)];
}

const surahHit = (i: number, k: string): Hit => ({ id: `s${i}`, kind: 'surah', s: i + 1, href: `#/surah/${i + 1}`, scene: SURAHS[i].place === 'مكية' ? 'makki' : 'madani', place: `سورة ${SURAHS[i].place}`, title: marked(SURAHS[i].name, SURAHS[i].name, k) });
const ayahHit = (s: number, i: number, k: string): Hit => {
  const a = TEXT[s][i];
  return { id: `a${s}-${i}`, kind: 'ayah', s: s + 1, href: ayahHref(s + 1, a.n), scene: '', place: `${SURAHS[s].name}، الآية ${a.n}`, title: [], ayah: k ? snippet(marked(a.t, a.p, k)) : plain(a.t) };
};

export function search(q: string): Hit[] {
  const k = fold(q).replace(/^(سوره|الايه|ايه) /, '');
  if (!k) return [];
  if (/^\d+$/.test(k)) return SURAHS[Number(k) - 1] ? [surahHit(Number(k) - 1, '')] : [];
  // «البقرة 255»
  const ref = /^(.+?)(?: (?:الايه|ايه))? (\d+)$/.exec(k);
  if (ref) {
    const s = SURAH_F.findIndex((x) => x === ref[1] || x === `ال${ref[1]}`);
    return s >= 0 && TEXT[s][Number(ref[2]) - 1] ? [ayahHit(s, Number(ref[2]) - 1, '')] : [];
  }
  const out: Hit[] = [];
  SURAH_F.forEach((x, i) => x.includes(k) && out.push(surahHit(i, k)));
  if (k.length < 2) return out;
  const inS = `${SURAHS[SURAH - 1].name}، `;
  SECTIONS.forEach((x, i) => fold(x.title).includes(k) && out.push({ id: `c${i}`, kind: 'section', s: SURAH, href: `#/section/${i}`, scene: x.icon, place: inS + range(...sectionSpan(i)), title: marked(noDot(x.title), noDot(x.title), k) }));
  TOPICS.forEach((t) => fold(t.title).includes(k) && out.push({ id: `t${t.id}`, kind: 'topic', s: SURAH, href: `#/topic/${t.id}`, scene: SECTIONS[t.sec].icon, place: inS + range(t.f, t.t), title: marked(noDot(t.title), noDot(t.title), k) }));
  WAQFAT.forEach((w) => fold(`${w.t} ${w.tag}`).includes(k) && out.push({ id: `w${w.n}`, kind: 'waqfa', s: SURAH, href: `#/waqfa/${w.n}`, scene: w.s, place: `وقفة، ${w.tag}`, title: marked(w.t, w.t, k) }));
  AYAH_F.forEach((list, s) => list.forEach((x, i) => x.includes(k) && out.push(ayahHit(s, i, k))));
  return out;
}

export const AYAT_COUNT = TEXT.reduce((n, s) => n + s.length, 0);
export const firstWords = (t: string, n = 6) => {
  const w = t.split(' ');
  return w.length > n ? `${w.slice(0, n).join(' ')} …` : t;
};
