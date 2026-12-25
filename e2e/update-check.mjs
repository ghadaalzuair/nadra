// يتأكد أن البيانات تبقى بعد نزول تحديث: node e2e/update-check.mjs save|check [رابط]
import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
const [mode, BASE = 'https://ghadaalzuair.github.io/nadra/'] = process.argv.slice(2);
const ctx = await chromium.launchPersistentContext(process.env.PROFILE || 'test-results/update-profile', { viewport: { width: 390, height: 844 } });
const page = ctx.pages()[0] || (await ctx.newPage());
await page.goto(BASE);
await page.waitForFunction(() => navigator.serviceWorker?.controller);
const swText = await page.evaluate(async () => (await (await fetch(navigator.serviceWorker.controller.scriptURL)).text()).length);
if (mode === 'save') {
  await page.goto(BASE + '#/known');
  await page.locator('.pick').nth(2).click();
  await page.getByRole('button', { name: 'راجع الحديث', exact: true }).click();
  await page.getByRole('button', { name: 'اكشف النص' }).click();
  await page.getByRole('button', { name: /بطلاقة/ }).click();
  await page.getByText('أحسنت').waitFor();
  console.log('saved; sw size', swText);
} else {
  await page.reload();
  await page.waitForTimeout(3000);
  await page.reload();
  await page.goto(BASE + '#/mine');
  await page.getByText('حفظتها وأراجعها').waitFor();
  const n = await page.locator('.mine-row').nth(1).locator('span').nth(1).innerText();
  const v = await page.evaluate(() => document.querySelector('meta[name="nadra-version"]')?.content);
  console.log('after update: version', v, '| memorized count', n, '| sw size', swText);
  assert.equal(n.trim(), '1');
  assert.equal(v, process.env.EXPECT);
  console.log('البيانات بقيت بعد التحديث');
}
await ctx.close();
