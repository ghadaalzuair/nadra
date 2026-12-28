// تجربة الاستخدام كاملًا في متصفح حقيقي بمقاس الجوال:
// أول فتح ← حفظ أول حديث ← التذكير ← مراجعة الغد ← النسخ والحذف والاسترجاع ← بلا إنترنت.
// التشغيل: node e2e/flow.mjs [رابط]
import { chromium } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const BASE = process.argv[2] || 'http://localhost:4173/nadra/';
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ar', timezoneId: 'Asia/Riyadh', acceptDownloads: true });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
const step = (s) => console.log('✓', s);
const t0 = new Date('2026-12-25T09:00:00+03:00');
await page.clock.install({ time: t0 });

const btn = (name) => page.getByRole('button', { name, exact: true });

// 1. أول فتح
await page.goto(BASE);
await page.getByRole('button', { name: 'ابدأ', exact: true }).waitFor();
step('أول فتح يعرض صفحة البداية');

// 2. «ابدأ» يفتح السيرة، ومن «حفظي» أول حديث
await btn('ابدأ').click();
await page.waitForURL(/#\/sira/);
assert.equal(await page.getByRole('navigation').getByRole('link').count(), 3);
await page.getByRole('link', { name: 'حفظي', exact: true }).click();
await page.getByRole('button', { name: /ابدأ أول حديث/ }).click();
await page.getByRole('link', { name: /المصدر/ }).waitFor();
assert.match(await page.url(), /#\/h\/1$/);
step('ثلاثة أقسام، ومن «حفظي» الحديث الأول بلا أسئلة');

// إخفاء التشكيل يعمل
const textWith = await page.locator('p.hadith-text').innerText();
await btn('إخفاء التشكيل').click();
await btn('إظهار التشكيل').waitFor();
const textWithout = await page.locator('p.hadith-text').innerText();
assert.ok(/[ً-ْ]/.test(textWith) && !/[ً-ْ]/.test(textWithout));
await btn('إظهار التشكيل').click();
await btn('إخفاء التشكيل').waitFor();
step('زر التشكيل يخفي ويُظهر');

// المصدر
await page.getByRole('link', { name: /المصدر/ }).click();
await page.getByText('لم يراجعه مختص بعد.').waitFor();
await page.getByText('رقمه في الموسوعة').waitFor();
await btn('رجوع إلى الحديث').click();
await page.getByRole('button', { name: 'احفظ هذا الحديث' }).waitFor();
step('صفحة المصدر وتنبيه «لم يراجعه مختص بعد»');

// 3. الحفظ أربع خطوات لكل مقطع
await btn('احفظ هذا الحديث').click();
let guard = 0;
while (!page.url().includes('/mine?saved=') && guard++ < 200) {
  await btn('أخفِ كلمات أكثر').or(btn('تذكّرته كاملًا')).or(btn('احفظها')).first().waitFor();
  if (page.url().includes('/mine?saved=')) break;
  if (await btn('أخفِ كلمات أكثر').isVisible()) {
    await btn('أخفِ كلمات أكثر').click();
  } else {
    // في الخطوة الأخيرة: المس كلمة مخفية لتظهر، ثم «تذكّرته كاملًا»
    const hidden = page.locator('.word.hid.closed').first();
    if (await hidden.count()) {
      await hidden.click();
      assert.equal(await page.locator('.word.hid.open').count() > 0, true);
    }
    await btn('تذكّرته كاملًا').click();
  }
  await page.waitForTimeout(120);
}
assert.ok(page.url().includes('/mine?saved=1'));
await page.getByText('موعد مراجعته غدًا').waitFor();
step('الحفظ بخطواته الأربع، ثم «موعد مراجعته غدًا»');

// 4. لا أسئلة ولا مربعات كتابة بعد الحفظ
assert.equal(await page.locator('textarea').count(), 0);
await page.goto(BASE + '#/sunnah/1');
await page.getByRole('heading', { level: 1 }).waitFor();
assert.equal(await page.locator('textarea').count(), 0);
step('لا مربعات كتابة بعد الحفظ ولا في صفحة السنّة');
// خاطرة من نسخة سابقة تبقى في البيانات
await page.evaluate(async () => {
  const db = await new Promise((res) => { const r = indexedDB.open('nadra', 1); r.onsuccess = () => res(r.result); });
  const [hid] = await new Promise((res) => { const r = db.transaction('items').objectStore('items').getAllKeys(); r.onsuccess = () => res(r.result); });
  const tx = db.transaction('reflections', 'readwrite');
  tx.objectStore('reflections').add({ hid, text: 'أصحّح نيتي قبل عملي.', prompt: '', at: new Date().toISOString() });
  await new Promise((r) => (tx.oncomplete = r));
  db.close();
});
await page.reload();

// 5. التذكير من الإعدادات، وملف التقويم
await page.goto(BASE + '#/reminder?from=settings');
await page.getByRole('button', { name: /^الصباح/ }).click();
await btn('15').click();
const dl = page.waitForEvent('download');
await btn('ذكّرني').click();
const ics = await readFile(await (await dl).path(), 'utf8');
assert.ok(ics.includes('RRULE:FREQ=DAILY') && ics.includes('T060000'));
await page.getByText(/نذكّرك غدًا، 6:00 ص/).waitFor();
step('«ذكّرني» ينزّل ملف تقويم يومي في 6:00 ص');
await page.goto(BASE + '#/mine');
await page.getByText('الحديث التالي').waitFor();
assert.equal(await page.getByRole('button', { name: /ابدأ المراجعة/ }).count(), 0);
step('حفظي: لا مراجعة اليوم، والحديث التالي معروض');

// 6. اليوم التالي: المراجعة
await page.clock.setSystemTime(new Date('2026-12-26T09:00:00+03:00'));
await page.reload();
await page.getByText('حان وقت مراجعتها').waitFor();
await page.getByRole('button', { name: /ابدأ المراجعة/ }).click();
await btn('ذكّرني بأول كلمة').click();
await btn('اكشف النص').click();
await page.getByRole('button', { name: /بطلاقة/ }).click();
await page.getByText('أحسنت').waitFor();
await btn('متابعة').click();
await page.waitForURL(/#\/mine/);
await page.getByText('الحديث التالي').waitFor();
assert.equal(await page.getByRole('button', { name: /ابدأ المراجعة/ }).count(), 0);
step('مراجعة الغد: كشف النص، «بطلاقة»، ثم يبتعد موعده');

// 7. المكتبة والبحث بلا تشكيل
await page.getByRole('link', { name: 'الأحاديث', exact: true }).click();
await page.getByLabel('ابحث في الأحاديث').fill('النصيحة');
await page.getByRole('link', { name: 'الحديث 7' }).waitFor();
await page.getByLabel('ابحث في الأحاديث').fill('السواك');
await page.getByRole('heading', { name: 'في السيرة' }).waitFor();
await btn('امسح البحث').click();
assert.equal(await page.locator('.lib-row').count(), 42);
assert.equal((await page.locator('.lib-row').first().locator('.lib-s').innerText()).trim(), 'حُفظ');
step('البحث بلا تشكيل، وما ليس في الأحاديث يظهر من السيرة، والمكتبة فيها 42 حديثًا');

// 8. أحاديثي والنسخة الاحتياطية
await page.getByRole('link', { name: 'حفظي', exact: true }).click();
await page.getByText('أصحّح نيتي قبل عملي.').waitFor();
const dl2 = page.waitForEvent('download');
await page.getByRole('link', { name: 'الإعدادات' }).click();
await btn('حفظ نسخة احتياطية').click();
const backupPath = await (await dl2).path();
const backup = JSON.parse(await readFile(backupPath, 'utf8'));
assert.equal(backup.app, 'nadra');
assert.equal(backup.data.items.length, 1);
assert.equal(backup.data.events.length, 1);
assert.equal(backup.data.reflections.length, 1);
step('النسخة الاحتياطية فيها الحفظ والمراجعة والخاطرة');

// 9. الإعدادات: حجم الخط، والوقت اليومي
const sizeBefore = await page.locator('.sample').evaluate((e) => getComputedStyle(e).fontSize);
await page.getByRole('button', { name: 'تكبير الخط' }).click();
await page.waitForTimeout(200);
const sizeAfter = await page.locator('.sample').evaluate((e) => getComputedStyle(e).fontSize);
assert.notEqual(sizeBefore, sizeAfter);
await page.getByRole('switch', { name: 'التشكيل' }).click();
await page.waitForTimeout(200);
assert.ok(!/[ً-ْ]/.test(await page.locator('.sample').innerText()));
await page.getByRole('switch', { name: 'التشكيل' }).click();
await btn('5 دقائق').click();
await page.locator('button[aria-pressed="true"]', { hasText: '5 دقائق' }).waitFor({ timeout: 5000 });
await page.reload();
await page.locator('button[aria-pressed="true"]', { hasText: '5 دقائق' }).waitFor({ timeout: 5000 });
assert.equal(await page.locator('.sample').evaluate((e) => getComputedStyle(e).fontSize), sizeAfter);
step('حجم الخط والتشكيل والوقت اليومي تتغير وتُحفظ');

// ملف تالف لا يغيّر شيئًا
const chooser = page.waitForEvent('filechooser');
await btn('استرجاع نسخة').click();
await (await chooser).setFiles({ name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from('{"app":"nadra","format":1,"data":{"items":[{}]}}') });
await page.getByText('هذا الملف ليس نسخة صالحة من نضرة، ولم يتغيّر شيء.').waitFor();
step('الملف التالف يُرفض ولا يغيّر شيئًا');

// 10. حذف كل البيانات بعد تأكيد
await btn('حذف كل بياناتي').click();
await btn('أبقِ بياناتي').click();
await btn('حذف كل بياناتي').click();
await btn('احذفها').click();
await page.getByRole('button', { name: 'ابدأ', exact: true }).waitFor();
step('الحذف بعد التأكيد يعيد إلى البداية');

// 11. الاسترجاع
await btn('ابدأ').click();
await page.waitForURL(/#\/sira/);
await page.goto(BASE + '#/settings');
await btn('استرجاع نسخة').waitFor();
const chooser2 = page.waitForEvent('filechooser');
await btn('استرجاع نسخة').click();
await (await chooser2).setFiles(backupPath);
await btn('استرجعها').click();
await page.getByText('استرجعنا نسختك.').waitFor();
await page.goto(BASE + '#/mine');
await page.getByText('أصحّح نيتي قبل عملي.').waitFor();
await page.getByText('أراجعها').waitFor();
step('الاسترجاع يعيد الحفظ والخاطرة');

// 12. «حفظت من قبل»
await page.goto(BASE + '#/known');
await page.locator('.pick').nth(0).click();
await page.locator('.pick').nth(1).click();
await btn('راجع الحديثين').click();
await page.getByText('1 من 2').waitFor();
await btn('اكشف النص').click();
await page.getByRole('button', { name: /لم أتذكره/ }).click();
await page.getByText('نبدأ معه من جديد').waitFor();
await btn('متابعة').click();
await page.waitForURL(/memorize/);
await page.getByText('الخطوة 1 من 4').waitFor();
step('«لم أتذكره» يعيد حفظه الآن');

// 13. بلا إنترنت
await page.goto(BASE);
await page.waitForFunction(() => navigator.serviceWorker?.controller);
await ctx.setOffline(true);
await page.reload();
await page.getByRole('link', { name: 'الأحاديث', exact: true }).click();
await page.getByRole('link', { name: /النصيحة/ }).click();
await page.getByRole('link', { name: /المصدر/ }).waitFor();
const fontsOk = await page.evaluate(async () => {
  await document.fonts.ready;
  return ['IBM Plex Sans Arabic', 'Noto Naskh Arabic', 'Markazi Text'].map((f) => document.fonts.check(`16px "${f}"`, 'ع'));
});
assert.deepEqual(fontsOk, [true, true, true]);
const page2 = await ctx.newPage();
await page2.goto(BASE + '#/mine');
await page2.getByRole('link', { name: 'الأحاديث', exact: true }).waitFor();
await ctx.setOffline(false);
step('يعمل بلا إنترنت بعد أول فتح، والخطوط محفوظة');

assert.deepEqual(errors, []);
console.log('\nكل الخطوات نجحت، ولا أخطاء في الصفحة.');
await browser.close();
