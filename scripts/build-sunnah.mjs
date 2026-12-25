// ينقل مواد «هديه في يومه وأحواله» من ملف المحتوى إلى src/content/sunnah.json حرفيًا.
// التشغيل: node scripts/build-sunnah.mjs <هديه اليومي.md> <مواضع-المصادر.json>
import { readFile, writeFile } from 'node:fs/promises';

const [, , mdPath, placesPath] = process.argv;
const md = await readFile(mdPath, 'utf8');
const places = JSON.parse(await readFile(placesPath, 'utf8'));
const META = ['النوع', 'الراوي', 'المصدر', 'الدرجة', 'الخلاف', 'التطبيق', 'مرتبط بـ'];
const chapters = [];
const pending = [];
let item = null;
let last = null;
let inPending = false;
for (const line of md.split('\n').map((l) => l.trimEnd())) {
  if (line.startsWith('## ')) {
    item = null;
    const h = line.slice(3).trim();
    inPending = h.startsWith('أحوال لم تُجمع');
    const m = /^[^:]{2,15}:\s*(.+)/.exec(h);
    if (m && !inPending) chapters.push({ title: m[1], items: [] });
  } else if (line.startsWith('### ')) {
    const m = /^### (HDY-\d+)\s+(.+)/.exec(line);
    if (!m) throw new Error(`عنوان غير مفهوم: ${line}`);
    if (!places[m[1]]) throw new Error(`${m[1]}: لم يُطابَق بمصدره`);
    item = { id: m[1], title: m[2], texts: [], facts: [], practice: '', places: places[m[1]] };
    chapters.at(-1).items.push(item);
  } else if (inPending && line.startsWith('- ')) pending.push(line.slice(2));
  else if (item && line.trimStart().startsWith('- ')) {
    const s = line.trimStart().slice(2);
    const i = s.indexOf(': ');
    if (i < 0) throw new Error(`حقل بلا قيمة: ${line}`);
    const k = s.slice(0, i).trim();
    const v = s.slice(i + 2).trim();
    if (line.startsWith('  ')) {
      last.say = true;
      item.facts.push([`${k} (${last.k.replace(/^إذا /, '')})`, v]);
    } else if (k === 'التطبيق') item.practice = v;
    else if (META.includes(k)) item.facts.push([k, v]);
    else {
      last = { k, v, say: k.startsWith('القول') };
      item.texts.push(last);
    }
  }
}
const items = chapters.flatMap((c) => c.items);
for (const i of items) if (!i.texts.length || !i.facts.some(([k]) => k.startsWith('المصدر'))) throw new Error(`${i.id}: ناقص`);
await writeFile('src/content/sunnah.json', JSON.stringify({ chapters, pending }, null, 1) + '\n');
console.log(items.length, 'مادة،', chapters.length, 'أبواب');
