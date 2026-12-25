// تجربة: مستخدم حفظ نسخة قديمة من حديث (رقم قديم في الموسوعة ونص قديم)، ثم نزل تحديث.
// المتوقع: يبقى حفظه ومراجعاته وخواطره، ويُنبَّه في صفحة اليوم، ويعيد حفظ المقطع المتغيّر وحده.
// التشغيل: node e2e/migrate.mjs [رابط]
import { chromium } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const BASE = process.argv[2] || 'http://localhost:4173/nadra/';
const former = JSON.parse(await readFile('src/content/former.json', 'utf8')).items;
const content = JSON.parse(await readFile('src/content/hadiths.json', 'utf8')).items;
const hash = (s) => {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
};
const old9 = former.find((f) => f.n === 9);
const old7 = former.find((f) => f.n === 7);
const new9 = content.find((h) => h.n === 9);
const new7 = content.find((h) => h.n === 7);

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ar', timezoneId: 'Asia/Riyadh' });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
const step = (s) => console.log('✓', s);
const btn = (name) => page.getByRole('button', { name, exact: true });

await page.goto(BASE);
await page.getByRole('button', { name: 'ابدأ', exact: true }).waitFor();
const day = 864e5;
const card = (due) => ({ due, stability: 3, difficulty: 5, scheduled_days: 3, learning_steps: 0, reps: 2, lapses: 0, state: 2, last_review: new Date(Date.now() - 2 * day).toISOString() });
const future = new Date(Date.now() + 20 * day).toISOString();
await page.evaluate(async ({ old9, old7, h9, h7, card9, card7 }) => {
  const db = await new Promise((res, rej) => {
    const r = indexedDB.open('nadra', 1);
    r.onupgradeneeded = () => {
      const d = r.result;
      d.createObjectStore('items', { keyPath: 'hid' });
      d.createObjectStore('events', { keyPath: 'id', autoIncrement: true }).createIndex('hid', 'hid');
      d.createObjectStore('reflections', { keyPath: 'id', autoIncrement: true }).createIndex('hid', 'hid');
      d.createObjectStore('kv');
    };
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
  const tx = db.transaction(['items', 'events', 'reflections', 'kv'], 'readwrite');
  const now = new Date().toISOString();
  tx.objectStore('items').put({ hid: old9.id, textHash: h9, status: 'review', startedAt: now, memorizedAt: now, known: false, progress: null, card: card9 });
  tx.objectStore('items').put({ hid: old7.id, textHash: h7, status: 'review', startedAt: now, memorizedAt: now, known: false, progress: null, card: card7 });
  tx.objectStore('events').add({ hid: old9.id, at: now, localDate: '2026-12-24', choice: 'fluent', rating: 3, elapsedDays: 1, scheduledDays: 20, due: card9.due, stable: false, algorithm: 'x' });
  tx.objectStore('reflections').add({ hid: old9.id, text: 'خاطرة على النسخة القديمة', prompt: 'ما الذي ستعمل به من هذا الحديث اليوم؟', at: now });
  tx.objectStore('kv').put({ pace: 10, fontSize: 24, diacritics: true, reminder: { on: false, time: '21:00', pausedUntil: null, sequence: 0 }, reminderAsked: true, welcomed: true, createdAt: now }, 'settings');
  await new Promise((r) => (tx.oncomplete = r));
  db.close();
}, { old9, old7, h9: hash(old9.hadeeth), h7: hash(old7.hadeeth), card9: card(future), card7: card(future) });
await page.goto(BASE + '#/today');
await page.reload();
await page.getByText(`تغيّر لفظ «${new9.shortName}» في الموسوعة.`).waitFor();
assert.equal(await page.getByText(new7.shortName).count(), 0, 'حديث 7 تغيّر رقمه فقط وسطر راويه، فلا تنبيه له');
await page.screenshot({ path: 'shots/40-today-text-changed.png' });
step('بعد التحديث: تنبيه في صفحة اليوم لحديث 9 الذي تغيّر لفظه، ولا تنبيه لحديث 7 الذي لم يتغيّر لفظه');

// البيانات انتقلت إلى الأرقام الجديدة
const ids = await page.evaluate(async () => {
  const db = await new Promise((res) => {
    const r = indexedDB.open('nadra', 1);
    r.onsuccess = () => res(r.result);
  });
  const get = (s) => new Promise((res) => {
    const q = db.transaction(s).objectStore(s).getAll();
    q.onsuccess = () => res(q.result);
  });
  const [items, events, reflections] = [await get('items'), await get('events'), await get('reflections')];
  db.close();
  return { items: items.map((i) => [i.hid, i.card?.due, i.textChange?.kind ?? null]), events: events.map((e) => e.hid), reflections: reflections.map((r) => r.hid) };
});
assert.deepEqual(ids.items.map((x) => x[0]).sort(), [new7.id, new9.id].sort());
assert.deepEqual(ids.events, [new9.id]);
assert.deepEqual(ids.reflections, [new9.id]);
assert.ok(ids.items.every((x) => x[1] === future), 'موعد المراجعة باقٍ كما هو');
step('الحفظ والمراجعة والخاطرة انتقلت إلى الرقم الجديد، وموعد المراجعة باقٍ');

await page.getByRole('link', { name: 'الأحاديث', exact: true }).click();
const row9 = page.locator('.lib-row', { hasText: new9.shortName });
assert.equal((await row9.locator('.lib-s').innerText()).trim(), 'حُفظ');
await page.getByRole('link', { name: 'حفظي', exact: true }).click();
await page.getByText('خاطرة على النسخة القديمة').waitFor();
step('المكتبة تعرضه محفوظًا، والخاطرة في «أحاديثي»');

await page.getByRole('link', { name: 'اليوم', exact: true }).click();
await btn('أعد حفظ ما تغيّر').click();
await page.getByText('تغيّر لفظه في الموسوعة').waitFor();
await page.screenshot({ path: 'shots/41-relearn.png' });
let guard = 0;
while (!page.url().includes('/today') && guard++ < 50) {
  await btn('أخفِ كلمات أكثر').or(btn('تذكّرته كاملًا')).first().waitFor();
  if (await btn('أخفِ كلمات أكثر').isVisible()) await btn('أخفِ كلمات أكثر').click();
  else await btn('تذكّرته كاملًا').click();
  await page.waitForTimeout(120);
}
await page.waitForURL(/#\/today/);
await page.waitForTimeout(200);
assert.equal(await page.getByText('تغيّر لفظ').count(), 0);
const due9 = await page.evaluate(async (id) => {
  const db = await new Promise((res) => {
    const r = indexedDB.open('nadra', 1);
    r.onsuccess = () => res(r.result);
  });
  const it = await new Promise((res) => {
    const q = db.transaction('items').objectStore('items').get(id);
    q.onsuccess = () => res(q.result);
  });
  db.close();
  return it.card.due;
}, new9.id);
const tomorrow = new Date();
tomorrow.setHours(0, 0, 0, 0);
tomorrow.setDate(tomorrow.getDate() + 1);
assert.equal(new Date(due9).getTime(), tomorrow.getTime());
step('أعاد حفظ المقطع المتغيّر بخطواته الأربع، فزال التنبيه، وموعد مراجعته غدًا');

await page.reload();
await page.waitForTimeout(400);
assert.equal(await page.getByText('تغيّر لفظ').count(), 0);
step('بعد إعادة الفتح لا يعود التنبيه');

assert.deepEqual(errors, []);
console.log('\nنجحت تجربة تغيّر الحديث، ولا أخطاء في الصفحة.');
await browser.close();
