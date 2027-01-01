// يبني محتوى السورة من مصادره المطبوعة رقميًا، بلا أي تعديل على النص.
// الاستعمال: node scripts/build-content.mjs <hafs.json> <ar.muyassar.json>
// hafs.json من حزمة @quran.ws/text (نص مجمع الملك فهد، حفص)، والميسّر من @muslimjs/ar.muyassar
import fs from 'node:fs';
import path from 'node:path';
const here = path.dirname(new URL(import.meta.url).pathname);
const J = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const H = J(process.argv[2]), M = J(process.argv[3]);
const N = 3;
const bounds = [...H.ayah_starts, H.words.length];
const marks = new Map();
for (const [w, t] of H.marks) marks.set(w, [...(marks.get(w) ?? []), H.mark_types[t]]);
const word = (i) => {
  const m = marks.get(i) ?? [];
  // النص يحمل علامات الوقف منفصلة عن الكلمة: نعيدها إلى موضعها في المصحف
  const pre = m.filter((x) => x.side === 'before').map((x) => x.sign).join('');
  const post = m.filter((x) => x.side === 'after').map((x) => x.sign).join('');
  return pre + H.words[i] + post;
};
// القرآن كله: لكل سورة آياتها [الصفحة، النص، الإملاء للبحث، التفسير الميسر]
const quran = H.surahs.map((info, s) => {
  const mu = M.surahs[s].ayahs;
  if (mu.length !== info.ayah_count) throw new Error('عدد آيات التفسير ' + (s + 1));
  return Array.from({ length: info.ayah_count }, (_, k) => {
    const a = bounds[info.first_ayah + k], b = bounds[info.first_ayah + k + 1];
    const page = H.page_starts.findLastIndex((p) => a >= p) + 1;
    const ws = [], plain = [];
    for (let i = a; i < b; i++) ws.push(word(i)), plain.push(H.rasm_imlai[i]);
    if (mu[k].numberInSurah !== k + 1 || !mu[k].text.trim()) throw new Error(`التفسير ${s + 1}:${k + 1}`);
    return [page, ws.join(' '), plain.join(' '), mu[k].text.trim()];
  });
});
fs.writeFileSync(path.join(here, '../src/content/quran.json'), JSON.stringify(quran));
const ayat = quran[N - 1].map(([page, t, p, m], k) => ({ n: k + 1, page, t, p, m }));
// «سبق الكلام عليها في أول سورة البقرة»: نضع كلامه هناك
const alm = M.surahs[1].ayahs[0].text.trim();
const { clips, lessons } = J(path.join(here, 'clips-3.json'));
const { axes, secs } = J(path.join(here, 'outline-3.json'));
let next = 1, topics = 0;
for (const s of secs) for (const [f, t] of s[3]) { if (f !== next) throw new Error('فجوة عند ' + f); next = t + 1; topics++; }
if (next !== 201) throw new Error('نقص');
const clean = (s) => s.replace(/\s+[٠-٩]+$/, '');
const waq = [...J(path.join(here, 'waq-old.json')), ...J(path.join(here, 'waq-new.json')).map((w) => ({ ...w, by: 'السعدي، تيسير الكريم الرحمن' }))]
  .map((w) => {
    const words = ayat[w.n - 1].t.split(' ');
    const W = { 35: 'فتقبل', 134: 'والكاظمين', 159: 'وشاورهم', 173: 'فزادهم', 101: 'ومن' }[w.n];
    const from = W ? ayat[w.n - 1].p.split(' ').indexOf(W) : 0;
    if (from < 0) throw new Error('بداية الآية ' + w.n);
    return { s: w.s, tag: w.tag, t: w.t, n: w.n, a: words.slice(from).join(' '), m: w.m ?? ayat[w.n - 1].m, q: w.q, by: w.by, pg: w.pg, do: w.do, was: w.a ? clean(w.a) : undefined };
  })
  .sort((a, b) => a.n - b.n);
for (const w of waq) { if (w.was) console.log(w.n, '|', w.a, '|', w.was); delete w.was; }
const out = {
  alm,
  axes: axes.map(([t, d, s]) => ({ t, d, s })),
  secs: secs.map(([icon, name, title, tp]) => ({ icon, name, title, topics: tp.map(([f, t, title]) => ({ f, t, title })) })),
  clips, lessons, waq,
};
fs.writeFileSync(path.join(here, '../src/content/surah-3.json'), JSON.stringify(out));
console.log('آيات', ayat.length, 'صفحات', ayat[0].page, ayat.at(-1).page, 'موضوعات', topics, 'مقاطع', clips.length, 'وقفات', waq.length, 'حجم', JSON.stringify(out).length);
console.log(ayat[6].t, '\n', ayat[6].p, '\n', ayat[32].t, ayat[0].t, ayat[1].t);
