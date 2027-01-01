import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { AXES, AYAT, CLIPS, hiddenAt, groups, LESSONS, pageKey, PAGES, pagesOf, parts, SECTIONS, SURAHS, TEXT, TOPICS, WAQFAT } from '../src/core/quran';
import { search } from '../src/core/search';
import { makeBackup, parseBackup } from '../src/core/backup';
import { buildIcs } from '../src/core/ics';
import { DEFAULT_SETTINGS, planToday, stateOf, type PageItem, type UserData } from '../src/core/model';
import { addDays, cardAfterMemorizing, cardForKnown, isDue, review } from '../src/core/schedule';
import { SCENES } from '../src/ui/scenes';
import * as DB from '../src/data/db';

const now = new Date(2027, 0, 1, 20);
const item = (page: number): PageItem => ({ page, status: 'review', startedAt: now.toISOString(), memorizedAt: now.toISOString(), known: true, card: cardForKnown(now) });

const K = (page: number) => pageKey(3, page);

describe('المحتوى', () => {
  it('السورة 200 آية بنصها وتفسيرها وصفحاتها 50 إلى 76', () => {
    expect(AYAT.map((a) => a.n)).toEqual(Array.from({ length: 200 }, (_, i) => i + 1));
    expect(AYAT.every((a) => a.t && a.p && a.m)).toBe(true);
    expect(pagesOf(3).map((p) => p.n)).toEqual(Array.from({ length: 27 }, (_, i) => 50 + i));
    expect(SURAHS.length).toBe(114);
    expect(SURAHS.reduce((a, s) => a + s.ayat, 0)).toBe(6236);
  });
  it('القرآن كله: كل سورة بعدد آياتها، وكل آية بنصها وتفسيرها، في 604 صفحات', () => {
    expect(TEXT.map((s) => s.length)).toEqual(SURAHS.map((s) => s.ayat));
    expect(TEXT.flat().every((a) => a.t && a.p && a.m)).toBe(true);
    expect(new Set(TEXT.flat().map((a) => a.page)).size).toBe(604);
    for (const [i, s] of TEXT.entries()) {
      expect(pagesOf(i + 1).flatMap((p) => p.ayat)).toEqual(s);
      expect(groups(s).flat()).toEqual(s);
    }
    expect(new Set(PAGES.flat().map((p) => p.key)).size).toBe(PAGES.flat().length);
    expect(SURAHS.filter((s) => s.place === 'مكية').length).toBe(86);
    expect(SURAHS.filter((s) => s.place === 'مدنية').length).toBe(28);
  });
  it('الموضوعات تغطي السورة بلا فجوة ولا تكرار، وأجزاؤها تساويها', () => {
    expect(TOPICS.length).toBe(53);
    expect(TOPICS.flatMap((t) => parts(t).flatMap((p) => p.ayat.map((a) => a.n)))).toEqual(AYAT.map((a) => a.n));
    expect(AXES.flatMap((a) => a.s)).toEqual(SECTIONS.map((_, i) => i));
  });
  it('كل آية لها مقطع قصير أو درس كامل، ولا مقطع مكرر', () => {
    const has = (n: number) => CLIPS.some((c) => c.a.includes(n)) || LESSONS.some((l) => n >= l.a[0] && n <= l.a[1]);
    expect(AYAT.filter((a) => !has(a.n)).map((a) => a.n)).toEqual([]);
    expect(new Set(CLIPS.map((c) => c.v)).size).toBe(CLIPS.length);
    expect(new Set(CLIPS.flatMap((c) => c.a)).size).toBe(CLIPS.flatMap((c) => c.a).length);
    expect(CLIPS.every((c) => c.s < 18 * 60)).toBe(true);
  });
  it('كل رسم موجود، وآية الوقفة جزء من نص الآية', () => {
    for (const s of ['makki', 'madani', ...SECTIONS.map((x) => x.icon), ...WAQFAT.map((w) => w.s)]) expect(SCENES[s]).toBeTruthy();
    for (const w of WAQFAT) expect(AYAT[w.n - 1].t.endsWith(w.a)).toBe(true);
  });
});

describe('البحث', () => {
  const ids = (q: string, kind = 'ayah') => search(q).filter((h) => h.kind === kind).map((h) => h.id);
  it('بلا تشكيل، وبالهمزات المختلفة، وبالرقم', () => {
    expect(ids('زين للناس')).toEqual(['a2-13']);
    expect(ids('حَسۡبُنَا')).toContain('a2-172');
    expect(ids('ال عمران', 'surah')).toEqual(['s2']);
    expect(ids('سورة البقرة', 'surah')).toEqual(['s1']);
    expect(ids('البقرة 255')).toEqual(['a1-254']);
    expect(ids('ال عمران الاية ٩٢')).toEqual(['a2-91']);
    expect(ids('٣', 'surah')).toEqual(['s2']);
    expect(ids('زكريا', 'topic').length).toBeGreaterThan(0);
    expect(search('  ')).toEqual([]);
    expect(search('البقرة 999')).toEqual([]);
  });
  it('يُميّز الكلمة نفسها، والنص كما هو', () => {
    const h = search('زين للناس').find((x) => x.kind === 'ayah')!;
    expect(h.ayah!.filter((x) => x.hit).map((x) => x.t)).toEqual([TEXT[2][13].t.split(' ').slice(0, 2).join(' ')]);
    for (const x of search('زكريا').filter((y) => y.kind === 'ayah')) {
      const [, s, i] = /a(\d+)-(\d+)/.exec(x.id)!;
      expect(TEXT[Number(s)][Number(i)].t.endsWith(x.ayah!.map((y) => y.t).join(' ').replace(/^… /, ''))).toBe(true);
      expect(x.ayah!.some((y) => y.hit)).toBe(true);
    }
  });
});

describe('الحفظ والمراجعة', () => {
  it('الإخفاء يزيد مع كل خطوة', () => {
    const c = [0, 1, 2, 3].map((l) => Array.from({ length: 100 }, (_, i) => hiddenAt(l, i)).filter(Boolean).length);
    expect(c).toEqual([0, 20, 50, 100]);
  });
  it('الصفحة الجديدة غدًا، و«نسيت» يعود غدًا، و«بطلاقة» تبتعد', () => {
    const c = cardAfterMemorizing(now);
    expect(isDue(c, now)).toBe(false);
    expect(isDue(c, addDays(now, 1))).toBe(true);
    const d = addDays(now, 1);
    const good = review(c, 'fluent', d, now, 50);
    const bad = review(c, 'forgot', d, now, 50);
    expect(new Date(good.card.due).getTime()).toBeGreaterThan(new Date(bad.card.due).getTime());
    expect(good.event.page).toBe(50);
    expect(good.event.stable).toBe(false);
  });
  it('«ثبتت» بعد 30 يومًا من المراجعة السابقة فقط', () => {
    const it1 = item(50);
    const a = review(it1.card!, 'fluent', now, null, 50);
    expect(stateOf(it1, [a.event])).toBe(1);
    const b = review(a.card, 'fluent', addDays(now, 31), now, 50);
    expect(stateOf(it1, [a.event, b.event])).toBe(2);
    expect(stateOf(undefined, [])).toBe(0);
  });
  it('المراجعات لا تتجاوز الوقت، ولا يُقترح حفظ جديد', () => {
    const p = planToday([50, 51, 52, 53, 54, 55, 56].map((n) => item(K(n))), 15, now);
    expect(p).toEqual({ reviews: [50, 51, 52, 53, 54].map(K), postponed: 2 });
    expect(planToday([], 5, now)).toEqual({ reviews: [], postponed: 0 });
  });
});

describe('البيانات', () => {
  const r = review(item(K(50)).card!, 'slip', now, null, K(50));
  const data: UserData = { items: [item(K(50)), { ...item(K(51)), status: 'learning', card: null, memorizedAt: null }], events: [r.event], settings: DEFAULT_SETTINGS };
  it('النسخة تُحفظ وتُسترجع كما هي، والتالف يُرفض كله', () => {
    const text = JSON.stringify(makeBackup(data, now));
    expect(parseBackup(text)).toEqual(data);
    expect(parseBackup(text.slice(0, -9))).toBeNull();
    expect(parseBackup(text.replace('"page":3051', '"page":3050'))).toBeNull();
    expect(parseBackup(text.replace('"page":3051', '"page":3999'))).toBeNull();
    expect(parseBackup('{"app":"nadra","format":1}')).toBeNull();
  });
  it('تُكتب في الجهاز وتُقرأ وتُحذف', async () => {
    await DB.putItems(data.items, r.event);
    expect((await DB.loadAll()).items.length).toBe(2);
    await DB.replaceAll(data);
    const d = await DB.loadAll();
    expect(d.items).toEqual(data.items);
    expect(d.events.length).toBe(1);
    await DB.replaceAll(null);
    expect((await DB.loadAll()).items).toEqual([]);
  });
  it('التذكير بلا نص آية', () => {
    const ics = buildIcs({ time: '21:00', now, appUrl: 'https://example.org/', sequence: 1 });
    expect(ics).toContain('T210000');
    expect(ics).toContain('SUMMARY:ورد الحفظ');
    expect(ics).not.toContain('نضرة');
  });
});
