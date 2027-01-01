// يأخذ رسوم نضرة نفسها ويبدّل درجات العنابي بدرجات الزمردي، ويكتب src/ui/scenes.ts
// الاستعمال من مجلد quran: node scripts/scenes.mjs <مجلد src/ui في نضرة>
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const dir = process.argv[2];
// الغامق والفاتح كما في نضرة، والفاتح الأخير عاجي دافئ كما هو فيها
const MAP = {
  '#3e0418': '#04241b', '#5e0a22': '#073b2c', '#7d0e2c': '#095039', '#8a1233': '#0a5a40', '#9c1237': '#0b6a4b', '#a81c40': '#127453',
  '#b5294b': '#218562', '#c8405c': '#359873', '#d9637a': '#58ad8a', '#e38f8a': '#8cc7aa', '#e8a79c': '#a3d3bb', '#f0a08f': '#9fd0b5',
  '#f3b9ae': '#bcdfcc', '#f6cfc6': '#d0e9db', '#fbdcd3': '#e0f1e7', '#fff6f2': '#fffaf0', '#ffe9d9': '#fcf0d9',
};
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
  const svg = (typeof v === 'function' ? v() : v).replace(/#[0-9a-f]{6}\b/g, (h) => MAP[h] ?? (miss.add(h), h));
  return ` ${JSON.stringify(k)}: ${JSON.stringify(svg)},`;
});
if (miss.size) console.log('ألوان بلا مقابل', [...miss]);
fs.writeFileSync('src/ui/scenes.ts', `// رسوم نضرة نفسها بالزمردي، يبنيها scripts/scenes.mjs. بلا أشخاص ولا تمثيل للغيب.\nexport const SCENES: Record<string, string> = {\n${lines.join('\n')}\n};\n`);
