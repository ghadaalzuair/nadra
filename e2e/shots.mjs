// يصوّر كل صفحة بمقاس الجوال (390×844) لمقارنتها بصور التصميم.
// التشغيل: npm run build && npx vite preview --port 4173 ثم node e2e/shots.mjs [رابط]
import { chromium } from '@playwright/test';
import { mkdir, readFile } from 'node:fs/promises';

const BASE = process.argv[2] || 'http://localhost:4173/nadra/';
const OUT = 'shots';
await mkdir(OUT, { recursive: true });
const content = JSON.parse(await readFile('src/content/hadiths.json', 'utf8'));
const byN = (n) => content.items.find((h) => h.n === n);

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'ar', timezoneId: 'Asia/Riyadh' });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

const emptyCard = (due) => ({ due, stability: 0, difficulty: 0, scheduled_days: 0, learning_steps: 0, reps: 0, lapses: 0, state: 0, last_review: null });

async function seed(data) {
  await page.evaluate(async (data) => {
    const db = await new Promise((res, rej) => {
      const r = indexedDB.open('nadra', 1);
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
    const tx = db.transaction(['items', 'events', 'reflections', 'kv'], 'readwrite');
    for (const s of ['items', 'events', 'reflections', 'kv']) tx.objectStore(s).clear();
    for (const it of data.items) tx.objectStore('items').put(it);
    for (const e of data.events || []) tx.objectStore('events').add(e);
    for (const r of data.reflections || []) tx.objectStore('reflections').add(r);
    tx.objectStore('kv').put(data.settings, 'settings');
    await new Promise((res) => (tx.oncomplete = res));
    db.close();
  }, data);
}

const settings = (p = {}) => ({
  pace: 10, fontSize: 24, diacritics: true, reminder: { on: true, time: '21:00', pausedUntil: null, sequence: 1 },
  reminderAsked: true, welcomed: true, createdAt: new Date().toISOString(), ...p,
});
const item = (n, p = {}) => ({
  hid: byN(n).id, textHash: '', status: 'review', startedAt: new Date().toISOString(), memorizedAt: new Date(Date.now() - 864e5).toISOString(),
  known: false, progress: null, card: emptyCard(new Date(Date.now() - 3600e3).toISOString()), ...p,
});

async function open(hash) {
  await page.goto(BASE + '#' + hash);
  await page.reload();
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(250);
}
async function reload() {
  await page.reload();
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(250);
}
const shot = (name, full = false) => page.screenshot({ path: `${OUT}/${name}.png`, fullPage: full });

// 01 البداية (أول فتح)
await open('/');
await shot('01-welcome');

// 02 اليوم وفيه ثلاث مراجعات
const future = new Date(Date.now() + 5 * 864e5).toISOString();
await seed({
  items: [item(1), item(3), item(7), item(5, { card: emptyCard(future) })],
  settings: settings(),
});
await open('/today');
await shot('02-today');

// 03 الحديث
await open('/h/13');
await shot('03-hadith');
await shot('03-hadith-full', true);

// 04 الحفظ، الخطوة 2
await open('/memorize/13');
await page.getByRole('button', { name: 'أخفِ كلمات أكثر' }).click();
await page.waitForTimeout(150);
await shot('04-memorize');

// 05 المراجعة
await open('/today');
await page.getByRole('button', { name: /ابدأ المراجعة/ }).click();
await page.waitForTimeout(200);
await shot('05-review-1-ask');
await page.getByRole('button', { name: 'اكشف النص' }).click();
await page.waitForTimeout(150);
await shot('05-review-2-rate');
await page.getByRole('button', { name: /بطلاقة/ }).click();
await page.waitForTimeout(200);
await shot('05-review-3-done');

// 06 المصدر
await open('/h/13/source');
await shot('06-source');

// 07 الخاطرة
await seed({ items: [item(13, { card: emptyCard(new Date(Date.now() + 864e5).toISOString()) })], settings: settings() });
await open('/reflect/13?first=0');
await shot('07-reflection');

// 08 المكتبة
await seed({
  items: [item(1), item(3), item(7), item(13, { status: 'learning', card: null, memorizedAt: null, progress: { segment: 0, level: 1 } })],
  events: [{ hid: byN(1).id, at: new Date().toISOString(), localDate: '2026-12-25', choice: 'fluent', rating: 3, elapsedDays: 31, scheduledDays: 60, due: future, stable: true, algorithm: 'x' }],
  settings: settings(),
});
await open('/library');
await shot('08-library');

// 09 أحاديثي
await page.evaluate(async (hid) => {
  const db = await new Promise((res) => {
    const r = indexedDB.open('nadra', 1);
    r.onsuccess = () => res(r.result);
  });
  const tx = db.transaction('reflections', 'readwrite');
  tx.objectStore('reflections').add({ hid, text: 'خاطرة تجربة للتصوير', prompt: 'ما الذي ستعمل به من هذا الحديث اليوم؟', at: new Date(Date.now() - 2 * 864e5).toISOString() });
  await new Promise((r) => (tx.oncomplete = r));
}, byN(13).id);
await open('/mine');
await shot('09-my-hadith');

// 10 ما حفظته من قبل
await seed({ items: [], settings: settings({ reminderAsked: false }) });
await open('/known');
for (const n of [1, 2, 3]) await page.getByRole('button', { name: byN(n).shortName }).click();
await shot('10-known-before');

// 11 التذكير
await open('/reminder?first=1');
await shot('11-reminder-1-ask');
await page.getByRole('button', { name: 'ليس الآن' }).click();
await page.waitForTimeout(150);
await shot('11-reminder-2-done-no');

// 12 حديث غير موجود
await open('/library');
await page.getByLabel('ابحث بكلمة تتذكرها، بلا تشكيل').fill('السواك');
await page.waitForTimeout(150);
await shot('12-not-found');
await page.getByLabel('ابحث بكلمة تتذكرها، بلا تشكيل').fill('');

// 13 الإعدادات
await seed({ items: [item(1)], settings: settings() });
await open('/settings');
await shot('13-settings', true);

// صفحات إضافية: الحالة الفارغة، حديث طويل، عن نضرة
await seed({ items: [], settings: settings({ reminderAsked: false }) });
await open('/today');
await shot('20-today-empty');
await open('/h/2');
await shot('21-hadith-long');
await open('/memorize/2');
await shot('22-memorize-long-segment');
for (const [k, n] of [['sources', '23'], ['privacy', '24'], ['contact', '25']]) {
  await open('/about/' + k);
  await shot(`${n}-about-${k}`, true);
}
await page.setViewportSize({ width: 320, height: 640 });
await open('/today');
await shot('30-today-320');
await open('/h/13');
await shot('31-hadith-320');
await page.setViewportSize({ width: 1280, height: 900 });
await open('/library');
await shot('32-library-desktop');

console.log(errors.length ? 'ERRORS:\n' + errors.join('\n') : 'no console errors');
await browser.close();
