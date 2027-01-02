// يأخذ رسوم نضرة نفسها ويبدّل درجات العنابي بدرجات الزمردي، ويكتب src/ui/scenes.ts
// الاستعمال من مجلد quran: node scripts/scenes.mjs <مجلد src/ui في نضرة>
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const dir = process.argv[2];
// ترتيب الدرجات كما في نضرة، لكنها مفتوحة جدًا بطلب صاحبة التطبيق
const MAP = {
  '#3e0418': '#3fa87d',
  '#5e0a22': '#57b18a',
  '#7d0e2c': '#6ab995',
  '#8a1233': '#72bd9a',
  '#9c1237': '#7bc1a0',
  '#a81c40': '#83c4a5',
  '#b5294b': '#8cc9ab',
  '#c8405c': '#9bd0b5',
  '#d9637a': '#add9c3',
  '#e38f8a': '#c2e3d2',
  '#e8a79c': '#cee9db',
  '#f0a08f': '#cde8da',
  '#f3b9ae': '#daeee3',
  '#f6cfc6': '#e5f4ec',
  '#fbdcd3': '#edf8f2',
  '#fff6f2': '#fffdf8',
  '#ffe9d9': '#fdf6e6',
};
// ما خلفيته غامقة في نضرة يُقلب: خلفية فاتحة ورسم أخضر
const FLIP = {
  '#3e0418': '#f0f9f4',
  '#5e0a22': '#def1e7',
  '#7d0e2c': '#cee9db',
  '#8a1233': '#c7e5d6',
  '#9c1237': '#bfe1cf',
  '#a81c40': '#b7ddca',
  '#b5294b': '#afd9c4',
  '#c8405c': '#a1d2ba',
  '#d9637a': '#8ec9ac',
  '#e38f8a': '#78bf9e',
  '#e8a79c': '#6ab995',
  '#f0a08f': '#6cba96',
  '#f3b9ae': '#5db38d',
  '#f6cfc6': '#4eae85',
  '#fbdcd3': '#43aa7f',
  '#fff6f2': '#3fa87d',
  '#ffe9d9': '#3fa87d',
};
const DARK = ['book', 'compass', 'shield', 'lantern', 'stars', 'moon', 'mat', 'rain', 'dates'];
const USED = ['book', 'palm', 'sunrise', 'arches', 'compass', 'straight', 'shield', 'UHD', 'lantern', 'stars', 'heart', 'scales', 'path', 'dates', 'clearing', 'fork', 'anchor', 'moon', 'mat', 'steps', 'sprout', 'olive', 'door', 'rain', 'jug'];
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'scenes-'));
const load = async (f) => {
  const s = fs.readFileSync(path.join(dir, f), 'utf8').replace(/^import .*$/gm, '').replace(/^export type .*$/gm, '').replace(/^export const (sceneOf|sceneSvg|sunnahScene|CHAPTER_SCENES|BY_N)[\s\S]*$/m, '');
  fs.writeFileSync(path.join(tmp, f), s + '\nexport { ART };\n');
  return (await import(path.join(tmp, f))).ART;
};
const all = { ...(await load('sunnahScenes.ts')), ...(await load('scenes.ts')) };
const miss = new Set();
const lines = USED.map((k) => {
  const v = all[k];
  if (!v) throw new Error('رسم مفقود ' + k);
  const svg = (typeof v === 'function' ? v() : v).replace(/#[0-9a-f]{6}\b/g, (h) => (DARK.includes(k) ? FLIP : MAP)[h] ?? (miss.add(h), h));
  return ` ${JSON.stringify(k)}: ${JSON.stringify(svg)},`;
});
if (miss.size) console.log('ألوان بلا مقابل', [...miss]);
fs.writeFileSync('src/ui/scenes.ts', `// رسوم نضرة نفسها بالزمردي، يبنيها scripts/scenes.mjs. بلا أشخاص ولا تمثيل للغيب.\nexport const SCENES: Record<string, string> = {\n${lines.join('\n')}\n};\n`);
