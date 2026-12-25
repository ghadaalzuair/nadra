// يجلب الأربعين النووية من موسوعة الأحاديث النبوية HadeethEnc مرة واحدة،
// ويحفظها حرفيًا في src/content/hadiths.json. التطبيق لا يتصل بالموسوعة وقت التشغيل.
//
// طريقة المطابقة:
// 1. نبحث في الموسوعة بعبارة قصيرة (scripts/nawawi-queries.json).
// 2. نقبل النتيجة فقط إذا احتوى نصها العبارة، وكانت مراجعها في الموسوعة تذكر «الأربعين النووية».
//    فإن لم توجد نسخة تذكر مراجعُها الأربعين، نقبل مطابقة النص للعبارة، ونذكر ذلك في التقرير.
// 3. إذا وُجدت أكثر من نسخة مقبولة: النسخة المختارة في prefer إن كانت بين النتائج
//    (سلسلة الموسوعة الخاصة بالأربعين النووية، اختيرت بمقارنة لفظها بكتاب الأربعين النووية)،
//    وإلا الأكمل حقولًا (معاني الكلمات ثم الفوائد)، ثم الأقدم رقمًا.
// 5. أي حديث تغيّر رقمه أو نصه عن الملف السابق تُحفظ نسخته السابقة حرفيًا في src/content/former.json،
//    ليعرف التطبيق ما حفظه المستخدم من قبل فلا يضيع حفظه، ويعرف المقطع الذي تغيّر.
// 6. name (الاسم القصير) من التطبيق وليس من الموسوعة، ويُكتب في shortName.
// 4. ما لا يطابق بوضوح يُترك خارج التطبيق ويُذكر في التقرير.
//
// التشغيل: node scripts/fetch-content.mjs

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const API = 'https://hadeethenc.com/api/v1';
const SITE = 'https://hadeethenc.com/ar/browse/hadith/';

const norm = (s) =>
  String(s || '')
    .replace(/[ً-ٰٟـ]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[^ء-ي0-9 ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const NAWAWI_REF = /الأربعين(?: حديثا)? النووية|الأربعين النووية|الأربعون النووية/;

async function getJson(url, tries = 4) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { headers: { accept: 'application/json' } });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const t = await r.text();
      return t.trim() === '' || t.trim() === '""' ? null : JSON.parse(t);
    } catch (e) {
      if (i === tries - 1) throw e;
      await new Promise((res) => setTimeout(res, 1500 * (i + 1)));
    }
  }
}

const search = (phrase) =>
  getJson(`${API}/hadeeths/search/?language=ar&phrase=${encodeURIComponent(phrase)}`);
const one = (id) => getJson(`${API}/hadeeths/one/?language=ar&id=${encodeURIComponent(id)}`);

const cache = new Map();
async function full(id) {
  if (!cache.has(id)) cache.set(id, await one(id));
  return cache.get(id);
}

const { queries } = JSON.parse(await readFile(path.join(root, 'scripts/nawawi-queries.json'), 'utf8'));
const fetchedAt = new Date().toISOString();
const out = [];
const report = [];

for (const { n, q, name, prefer } of queries) {
  const seen = new Map();
  for (const phrase of q) {
    const res = (await search(phrase)) || [];
    const key = norm(phrase);
    for (const r of Array.isArray(res) ? res : []) {
      if (norm(r.hadith_text).includes(key) || norm(r.title).includes(key)) seen.set(String(r.id), phrase);
    }
  }
  const cands = [];
  for (const id of seen.keys()) {
    const d = await full(id);
    if (!d || !d.id) continue;
    cands.push({ d, nawawi: NAWAWI_REF.test(d.reference || ''), phrase: seen.get(id) });
  }
  const byRef = cands.filter((c) => c.nawawi);
  const ok = byRef.length ? byRef : cands.slice();
  ok.sort(
    (a, b) =>
      (b.d.words_meanings?.length || 0) - (a.d.words_meanings?.length || 0) ||
      (b.d.hints?.length || 0) - (a.d.hints?.length || 0) ||
      Number(a.d.id) - Number(b.d.id),
  );
  const preferred = prefer ? cands.find((c) => String(c.d.id) === String(prefer)) : null;
  if (prefer && !preferred) console.log(n, 'PREFERRED NOT FOUND', prefer);
  const pick = preferred || ok[0];
  const row = {
    n,
    query: q.join(' / '),
    candidates: cands.map((c) => `${c.d.id}${c.nawawi ? '*' : ''}`).join(' '),
  };
  if (!pick) {
    report.push({ ...row, status: 'لم تُطابق', note: cands.length ? 'وُجدت نتائج لكن مراجعها لا تذكر الأربعين النووية' : 'لا نتيجة للبحث' });
    console.log(n, 'NO MATCH', row.candidates);
    continue;
  }
  const d = pick.d;
  out.push({
    n,
    id: String(d.id),
    url: SITE + d.id,
    fetchedAt,
    shortName: name,
    title: d.title,
    hadeeth: d.hadeeth,
    hadeeth_intro: d.hadeeth_intro ?? '',
    attribution: d.attribution ?? '',
    grade: d.grade ?? '',
    explanation: d.explanation ?? '',
    hints: Array.isArray(d.hints) ? d.hints : [],
    words_meanings: Array.isArray(d.words_meanings) ? d.words_meanings : [],
    reference: d.reference ?? '',
  });
  out[out.length - 1].match = pick.nawawi ? 'reference' : 'text';
  report.push({ ...row, preferred: !!preferred, status: pick.nawawi ? 'طابق' : 'طابق بالنص', note: pick.nawawi ? '' : 'النص يطابق، ومراجعه في الموسوعة لا تذكر شروح الأربعين النووية', id: d.id, title: d.title, grade: d.grade, attribution: d.attribution, others: cands.length - 1 });
  console.log(n, d.id, d.grade, '|', d.title, '| candidates:', row.candidates);
}

await mkdir(path.join(root, 'src/content'), { recursive: true });

// النسخ السابقة: ما تغيّر رقمه أو نصه يُحفظ كما كان، ولا يُحذف شيء من الملف.
const prevPath = path.join(root, 'src/content/hadiths.json');
const formerPath = path.join(root, 'src/content/former.json');
const former = existsSync(formerPath)
  ? JSON.parse(await readFile(formerPath, 'utf8'))
  : { _note: 'نسخ سابقة من نصوص الموسوعة كما كانت في التطبيق، لحماية حفظ المستخدم إذا تغيّر رقم الحديث أو نصه. لا تُعرض.', items: [] };
if (existsSync(prevPath)) {
  const prev = JSON.parse(await readFile(prevPath, 'utf8')).items;
  for (const p of prev) {
    const now = out.find((x) => x.n === p.n);
    if (!now || (now.id === p.id && now.hadeeth === p.hadeeth)) continue;
    if (former.items.some((f) => f.id === p.id && f.hadeeth === p.hadeeth)) continue;
    former.items.push({ n: p.n, id: p.id, url: p.url, fetchedAt: p.fetchedAt, replacedAt: fetchedAt, hadeeth: p.hadeeth, hadeeth_intro: p.hadeeth_intro });
    console.log('former:', p.n, p.id, '→', now.id);
  }
}
await writeFile(formerPath, JSON.stringify(former, null, 2) + '\n');
await writeFile(
  path.join(root, 'src/content/hadiths.json'),
  JSON.stringify({ source: 'HadeethEnc.com', api: API, fetchedAt, collection: 'الأربعون النووية', items: out }, null, 2) + '\n',
);
await writeFile(path.join(root, 'scripts/fetch-report.json'), JSON.stringify(report, null, 2) + '\n');
console.log(`\nحُفظ ${out.length} من ${queries.length}`);
