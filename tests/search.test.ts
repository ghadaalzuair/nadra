import { describe, expect, it } from 'vitest';
import { HADITHS } from '../src/core/content';
import { mark, queryWords, searchAll } from '../src/core/search';
import { KNOW_ITEMS, LIVE_ITEMS, WORSHIP_ITEMS } from '../src/core/seerah';
import { SUNAN } from '../src/core/sunnah';

const ids = (q: string) => searchAll(q).hits.map((h) => h.id);
const text = (p: { t: string }[]) => p.map((x) => x.t).join('');

describe('البحث في كل نضرة', () => {
  it('كل مادة وسنّة وحديث يصل إليها البحث بعنوانها', () => {
    for (const x of [...KNOW_ITEMS, ...LIVE_ITEMS, ...WORSHIP_ITEMS, ...SUNAN]) expect(ids(x.title), x.title).toContain(x.id);
    for (const h of HADITHS) expect(ids(h.shortName), h.shortName).toContain(h.id);
  }, 30_000);
  it('يجمع السيرة والهدي والأحاديث في نتيجة واحدة', () => {
    expect(new Set(searchAll('الصلاة').hits.map((h) => h.kind))).toEqual(new Set(['sira', 'follow', 'hadith']));
  });
  it('الأقرب أولًا: العنوان قبل غيره', () => {
    expect(ids('خديجة')[0]).toBe('KNW-05');
    expect(ids('غزوة بدر')[0]).toBe('LIV-23');
    expect(ids('قصة سلمان').length).toBeGreaterThan(5);
  });
  it('بلا فرق بين التشكيل والهمزات والتاء و«ال»', () => {
    expect(ids('الهِجْرَةُ')).toEqual(ids('الهجره'));
    expect(ids('ابو بكر')).toEqual(ids('أبو بكر'));
    expect(ids('المؤاخاة')).toEqual(ids('مؤاخاه'));
  });
  it('الحال: النوم والسفر وغيرهما', () => {
    for (const q of ['النوم', 'السفر', 'الطعام', 'الكرب', 'المطر', 'الخروج', 'الكسوف']) expect(searchAll(q).hits.some((h) => h.kind === 'follow'), q).toBe(true);
  });
  it('لا يخلط كلمة بأخرى تحويها في وسطها', () => {
    expect(mark('الأطفال الصغار', ['غار']).some((p) => p.hit)).toBe(false);
    expect(mark('في غار حراء', ['غار']).find((p) => p.hit)?.t).toBe('غار');
  });
  it('كلمات لا تجتمع تعطي أقرب النتائج، وكلمة لا وجود لها لا تعطي شيئًا', () => {
    const r = searchAll('سلمان زززز');
    expect(r.partial).toBe(true);
    expect(r.hits.length).toBeGreaterThan(0);
    expect(searchAll('زززز').hits).toEqual([]);
    expect(searchAll('  ').hits).toEqual([]);
  });
  it('«إسلام عمر» تصل إلى يوم أسلم عمر، و«مساجد» إلى المسجد', () => {
    expect(ids('قصة إسلام عمر').slice(0, 4)).toContain('LIV-99');
    expect(ids('مساجد')).toContain('LIV-18');
  });
  it('الكلمات العامة تُترك إن كان معها أوضح منها', () => {
    expect(queryWords('قصة إسلام عمر')).toEqual(['اسلام', 'عمر']);
    expect(queryWords('الله')).toEqual(['الله']);
  });
  it('التعليم لا يغيّر حرفًا من النص', () => {
    for (const h of HADITHS) expect(text(mark(h.hadeeth, ['الله']))).toBe(h.hadeeth);
  });
});
