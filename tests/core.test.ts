import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import raw from '../src/content/hadiths.json';
import { HADITHS, searchHadiths } from '../src/core/content';
import { parseBackup, makeBackup } from '../src/core/backup';
import { buildIcs, fold } from '../src/core/ics';
import { DEFAULT_SETTINGS, FONT_MIN, readingSize, statusOf, type LearningItem, type UserData } from '../src/core/model';
import { planToday } from '../src/core/plan';
import { addDays, cardAfterMemorizing, cardForKnown, isDue, ratingFor, review, startOfDay } from '../src/core/schedule';
import { hiddenAt, normalizeForSearch, segment, splitIntro, splitToken, stripMarks, tokenize } from '../src/core/text';
import * as DB from '../src/data/db';
import { sceneOf, sceneSvg } from '../src/ui/scenes';

describe('المحتوى', () => {
  it('فيه 42 حديثًا بأرقام 1 إلى 42، ولكل حديث رقم ورابط وتاريخ جلب', () => {
    expect(HADITHS.length).toBe(42);
    expect(HADITHS.map((h) => h.n)).toEqual(Array.from({ length: 42 }, (_, i) => i + 1));
    for (const h of HADITHS) {
      expect(h.id).toMatch(/^\d+$/);
      expect(h.url).toBe(`https://hadeethenc.com/ar/browse/hadith/${h.id}`);
      expect(Date.parse(h.fetchedAt)).not.toBeNaN();
      expect(h.hadeeth.length).toBeGreaterThan(20);
      expect(h.grade.length).toBeGreaterThan(0);
    }
  });

  it('لا يتكرر حديث', () => {
    expect(new Set(HADITHS.map((h) => h.id)).size).toBe(42);
  });

  it('سطر الراوي مع النص يساوي الأصل حرفيًا', () => {
    for (const h of (raw as { items: { hadeeth: string; hadeeth_intro: string }[] }).items) {
      const { intro, body } = splitIntro(h.hadeeth, h.hadeeth_intro);
      expect(intro + body).toBe(h.hadeeth);
    }
  });
});

describe('المقاطع', () => {
  it('مجموع المقاطع يساوي النص الأصلي حرفيًا في كل الأحاديث', () => {
    for (const h of HADITHS) {
      expect(h.segments.join('')).toBe(h.body);
      expect(tokenize(h.body).join('')).toBe(h.body);
      for (const s of h.segments) expect(s.length).toBeGreaterThan(0);
    }
  });

  it('الحديث القصير مقطع واحد، والطويل أكثر من مقطع', () => {
    const short = HADITHS.find((h) => h.words <= 30)!;
    expect(short.segments.length).toBe(1);
    const long = HADITHS.reduce((a, b) => (b.words > a.words ? b : a));
    expect(long.segments.length).toBeGreaterThan(1);
  });

  it('تقسيم الكلمة لا يغيّر حروفها', () => {
    for (const h of HADITHS)
      for (const t of tokenize(h.body)) {
        const p = splitToken(t);
        expect(p.pre + p.core + p.post).toBe(t);
      }
  });

  it('خطوات الإخفاء: لا شيء، ثم قليل، ثم أكثر، ثم الكل', () => {
    const count = (l: number) => Array.from({ length: 9 }, (_, i) => hiddenAt(l, i)).filter(Boolean).length;
    expect([0, 1, 2, 3].map(count)).toEqual([0, 3, 6, 9]);
  });
});

describe('البحث بلا تشكيل', () => {
  it('يطابق كلمة بلا تشكيل في نص مشكول', () => {
    const h = HADITHS[6];
    const word = stripMarks(tokenize(h.body).map((t) => splitToken(t).core).filter(Boolean)[1]);
    expect(searchHadiths(word).map((x) => x.id)).toContain(h.id);
  });

  it('يوحّد الهمزات والتاء المربوطة والألف المقصورة', () => {
    expect(normalizeForSearch('النَّصِيحَةُ')).toBe(normalizeForSearch('النصيحه'));
    expect(normalizeForSearch('إِنَّمَا')).toBe('انما');
    expect(normalizeForSearch('عَلَى')).toBe('علي');
  });

  it('بحث بلا نتيجة يعطي قائمة فارغة، والبحث الفارغ يعطي الكل', () => {
    expect(searchHadiths('كلمةغيرموجودةابدا')).toEqual([]);
    expect(searchHadiths('  ').length).toBe(42);
  });
});

describe('جدولة المراجعة', () => {
  const now = new Date('2026-12-25T10:00:00');

  it('الاختيارات تطابق جدول CLAUDE.md', () => {
    expect(ratingFor('fluent')).toBe(3); // Good
    expect(ratingFor('slip')).toBe(2); // Hard
    expect(ratingFor('part')).toBe(1); // Again
    expect(ratingFor('forgot')).toBe(1); // Again
  });

  it('بعد الحفظ موعد المراجعة الأولى غدًا', () => {
    const c = cardAfterMemorizing(now);
    expect(new Date(c.due).getTime()).toBe(startOfDay(addDays(now, 1)).getTime());
    expect(isDue(c, now)).toBe(false);
    expect(isDue(c, addDays(now, 1))).toBe(true);
  });

  it('بطلاقة يبعد الموعد أكثر من خطأ بسيط، والنسيان يعيده غدًا', () => {
    const c = cardForKnown(now);
    const good = review(c, 'fluent', now, null, 'x');
    const hard = review(c, 'slip', now, null, 'x');
    const again = review(c, 'part', now, null, 'x');
    const forgot = review(c, 'forgot', now, null, 'x');
    expect(new Date(good.card.due) > new Date(hard.card.due)).toBe(true);
    expect(new Date(hard.card.due) > now).toBe(true);
    for (const r of [again, forgot]) expect(new Date(r.card.due).getTime()).toBe(startOfDay(addDays(now, 1)).getTime());
  });

  it('المراجعات المتتالية بطلاقة تبعد الموعد كل مرة', () => {
    let c = cardForKnown(now);
    let t = now;
    let prevGap = 0;
    for (let i = 0; i < 5; i++) {
      const r = review(c, 'fluent', t, null, 'x');
      const gap = new Date(r.card.due).getTime() - t.getTime();
      expect(gap).toBeGreaterThan(prevGap);
      prevGap = gap;
      c = r.card;
      t = new Date(r.card.due);
    }
  });

  it('«ثبت» فقط إذا تذكّره بعد 30 يومًا أو أكثر من المراجعة السابقة', () => {
    const c = cardForKnown(now);
    const t29 = addDays(now, 29);
    const t30 = addDays(now, 30);
    expect(review(c, 'fluent', t29, now, 'x').event.stable).toBe(false);
    expect(review(c, 'fluent', t30, now, 'x').event.stable).toBe(true);
    expect(review(c, 'slip', t30, now, 'x').event.stable).toBe(true);
    expect(review(c, 'part', t30, now, 'x').event.stable).toBe(false);
    const item: LearningItem = { hid: 'x', textHash: '', status: 'review', startedAt: now.toISOString(), memorizedAt: now.toISOString(), known: false, progress: null, card: c };
    expect(statusOf(item, [review(c, 'fluent', t30, now, 'x').event])).toBe('stable');
    expect(statusOf(item, [review(c, 'fluent', t29, now, 'x').event])).toBe('memorized');
  });

  it('اليوم لا يعرض أكثر من الوقت المختار، ويؤجل الباقي', () => {
    const items: LearningItem[] = HADITHS.slice(0, 20).map((h) => ({
      hid: h.id, textHash: h.hash, status: 'review', startedAt: now.toISOString(), memorizedAt: now.toISOString(), known: true, progress: null, card: cardForKnown(now),
    }));
    const p5 = planToday(items, HADITHS, 5, now);
    const p15 = planToday(items, HADITHS, 15, now);
    expect(p5.reviews.length).toBeGreaterThan(0);
    expect(p5.reviews.length).toBeLessThan(p15.reviews.length);
    expect(p5.reviews.length + p5.postponed).toBe(20);
    expect(p5.minutes).toBeLessThanOrEqual(5);
    expect(p5.next?.n).toBe(21);
  });
});

describe('النسخة الاحتياطية والاسترجاع', () => {
  const now = new Date('2026-12-25T10:00:00');
  const sampleData = (): UserData => {
    const c = cardAfterMemorizing(now);
    const r = review(c, 'fluent', addDays(now, 1), now, HADITHS[0].id);
    return {
      items: [{ hid: HADITHS[0].id, textHash: HADITHS[0].hash, status: 'review', startedAt: now.toISOString(), memorizedAt: now.toISOString(), known: false, progress: null, card: r.card }],
      events: [r.event],
      reflections: [{ hid: HADITHS[0].id, text: 'خاطرة', prompt: 'ما الذي ستعمل به من هذا الحديث اليوم؟', at: now.toISOString() }],
      settings: { ...DEFAULT_SETTINGS, pace: 15, welcomed: true, reminderAsked: true, createdAt: now.toISOString() },
    };
  };

  it('ما يُحفظ يُسترجع كما هو', () => {
    const d = sampleData();
    const r = parseBackup(JSON.stringify(makeBackup(d, now)));
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.data).toEqual(d);
  });

  it('الملف التالف يُرفض', () => {
    const good = JSON.stringify(makeBackup(sampleData(), now));
    expect(parseBackup('ليس ملفًا').ok).toBe(false);
    expect(parseBackup('{}').ok).toBe(false);
    expect(parseBackup(good.slice(0, good.length / 2)).ok).toBe(false);
    expect(parseBackup(good.replace('"fluent"', '"wrong"')).ok).toBe(false);
    expect(parseBackup(good.replace('"pace":15', '"pace":7')).ok).toBe(false);
    expect(parseBackup(JSON.stringify({ ...makeBackup(sampleData(), now), app: 'other' })).ok).toBe(false);
  });

  it('الاسترجاع في الجهاز يستبدل البيانات كلها، والملف التالف لا يغيّر شيئًا', async () => {
    const d = sampleData();
    await DB.replaceAll(d);
    const before = await DB.loadAll();
    expect(before.items).toEqual(d.items);
    expect(before.events.length).toBe(1);
    expect(before.reflections[0].text).toBe('خاطرة');
    expect(before.settings.pace).toBe(15);

    // ملف تالف: لا نصل إلى الاستبدال أصلًا
    const bad = parseBackup('{"app":"nadra","format":1,"data":{"items":[{}]}}');
    expect(bad.ok).toBe(false);
    expect(await DB.loadAll()).toEqual(before);

    await DB.deleteEverything();
    const after = await DB.loadAll();
    expect(after.items).toEqual([]);
    expect(after.events).toEqual([]);
    expect(after.reflections).toEqual([]);
  });
});

describe('التذكير بالتقويم', () => {
  it('ينشئ موعدًا يوميًا في الوقت المختار بلا نص حديث', () => {
    const ics = buildIcs({ time: '21:00', now: new Date('2026-12-25T10:00:00'), appUrl: 'https://example.org/nadra/', sequence: 1 });
    expect(ics).toContain('RRULE:FREQ=DAILY');
    expect(ics).toContain('DTSTART:20261225T210000');
    expect(ics).toContain('BEGIN:VALARM');
    for (const h of HADITHS.slice(0, 5)) expect(ics).not.toContain(h.title);
    for (const line of ics.split('\r\n')) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
  });

  it('إذا فات الوقت اليوم يبدأ غدًا، والإجازة تؤخره أسبوعًا', () => {
    expect(buildIcs({ time: '06:00', now: new Date('2026-12-25T10:00:00'), appUrl: 'x', sequence: 0 })).toContain('DTSTART:20261226T060000');
    expect(
      buildIcs({ time: '06:00', now: new Date('2026-12-25T10:00:00'), appUrl: 'x', sequence: 2, startAfter: new Date('2027-01-01T10:00:00') }),
    ).toContain('DTSTART:20270102T060000');
  });

  it('طي الأسطر الطويلة لا يغيّر محتواها', () => {
    const l = 'DESCRIPTION:' + 'نضرة '.repeat(40);
    expect(fold(l).replace(/\r\n /g, '')).toBe(l);
  });
});

import { FORMER, changedSegments, migrate, afterRelearn, wordsOf } from '../src/core/migrate';
import { numberRuns } from '../src/core/content';
import { hashText } from '../src/core/model';

describe('الأسماء القصيرة', () => {
  it('لكل حديث اسم قصير، ولا يتكرر', () => {
    for (const h of HADITHS) expect(h.shortName.length).toBeGreaterThan(1);
    expect(new Set(HADITHS.map((h) => h.shortName)).size).toBe(42);
    expect(HADITHS[0].shortName).toBe('النية');
    expect(HADITHS[41].shortName).toBe('سعة المغفرة');
  });
  it('البحث يشمل الاسم والنص', () => {
    expect(searchHadiths('حديث جبريل').map((h) => h.n)).toContain(2);
    expect(searchHadiths('النصيحه').map((h) => h.n)).toContain(7);
  });
});

describe('تغيّر الحديث في الموسوعة', () => {
  const now = new Date('2026-12-25T10:00:00');
  const h3 = HADITHS.find((h) => h.n === 9)!;
  const old3 = FORMER.find((f) => f.n === 9)!;

  it('النسخ السابقة محفوظة لكل حديث تغيّر رقمه', () => {
    expect(FORMER.length).toBeGreaterThanOrEqual(18);
    for (const f of FORMER) expect(HADITHS.find((h) => h.n === f.n)!.id).not.toBe(f.id);
  });

  it('مقارنة اللفظ تتجاهل التشكيل والترقيم', () => {
    expect(wordsOf('إِنَّمَا الأَعْمَالُ، بِالنِّيَّاتِ')).toEqual(['إنما', 'الأعمال', 'بالنيات']);
    expect(changedSegments('«إنما الأعمال بالنيات»', ['إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ'])).toEqual([]);
    expect(changedSegments('أ ب ج د', ['أ ب ', 'د'])).toEqual([1]);
    expect(changedSegments('إنما الأعمال بالنيات', ['إنما الأعمال بالنية'])).toEqual([0]);
  });

  it('الحفظ والمراجعات والخواطر تنتقل إلى الرقم الجديد، والمقطع المتغيّر يُعلَّم', () => {
    const c = cardAfterMemorizing(now);
    const r = review(c, 'fluent', addDays(now, 1), now, old3.id);
    const data: UserData = {
      items: [{ hid: old3.id, textHash: hashText(old3.hadeeth), status: 'review', startedAt: now.toISOString(), memorizedAt: now.toISOString(), known: false, progress: null, card: r.card }],
      events: [r.event],
      reflections: [{ hid: old3.id, text: 'خاطرة', prompt: 'س', at: now.toISOString() }],
      settings: DEFAULT_SETTINGS,
    };
    const m = migrate(data, HADITHS, FORMER, now);
    expect(m.changed).toBe(true);
    const it = m.data.items[0];
    expect(it.hid).toBe(h3.id);
    expect(it.card).toEqual(r.card);
    expect(it.textHash).toBe(h3.hash);
    expect(m.data.events[0].hid).toBe(h3.id);
    expect(m.data.reflections[0].hid).toBe(h3.id);
    expect(it.textChange?.kind).toBe('words');
    expect(it.textChange?.segments.length).toBeGreaterThan(0);
    // مرة ثانية: لا تغيير
    expect(migrate(m.data, HADITHS, FORMER, now).changed).toBe(false);
    // بعد إعادة الحفظ: يزول التنبيه ويعود غدًا على الأكثر
    const done = afterRelearn(it, now);
    expect(done.textChange).toBeNull();
    expect(new Date(done.card!.due).getTime()).toBeLessThanOrEqual(startOfDay(addDays(now, 1)).getTime());
  });

  it('حديث لم يتغيّر لا يُمس', () => {
    const h = HADITHS[0];
    const data: UserData = {
      items: [{ hid: h.id, textHash: h.hash, status: 'review', startedAt: now.toISOString(), memorizedAt: now.toISOString(), known: false, progress: null, card: cardAfterMemorizing(now) }],
      events: [],
      reflections: [],
      settings: DEFAULT_SETTINGS,
    };
    const m = migrate(data, HADITHS, FORMER, now);
    expect(m.changed).toBe(false);
    expect(m.data.items[0].textChange).toBeUndefined();
  });

  it('النسخة الاحتياطية القديمة تُسترجع ثم تنتقل', () => {
    const data: UserData = {
      items: [{ hid: old3.id, textHash: hashText(old3.hadeeth), status: 'learning', startedAt: now.toISOString(), memorizedAt: null, known: false, progress: { segment: 0, level: 2 }, card: null }],
      events: [],
      reflections: [],
      settings: { ...DEFAULT_SETTINGS, createdAt: now.toISOString() },
    };
    const p = parseBackup(JSON.stringify(makeBackup(data, now)));
    expect(p.ok).toBe(true);
    if (!p.ok) return;
    const m = migrate(p.data, HADITHS, FORMER, now);
    expect(m.data.items[0].hid).toBe(h3.id);
    const back = parseBackup(JSON.stringify(makeBackup(m.data, now)));
    expect(back.ok).toBe(true);
  });
});

describe('أرقام التخريج', () => {
  it('تُعلَّم الأرقام ذات الشرطة لتُعرض من اليسار، والنص كما هو', () => {
    const t = '(9/ 22) (6953)، (1/ 6) (1). (ص617)';
    const parts = numberRuns(t);
    expect(parts.map((p) => p.text).join('')).toBe(t);
    expect(parts.filter((p) => p.ltr).map((p) => p.text)).toEqual(['(9/ 22)', '(1/ 6)']);
    for (const h of HADITHS) expect(numberRuns(h.reference).map((p) => p.text).join('')).toBe(h.reference);
  });
});

describe('شكل المشاهد', () => {
  it('لكل حديث مشهده الخاص، بلا تكرار', () => {
    const names = HADITHS.map((h) => sceneOf(h.n));
    expect(new Set(names).size).toBe(HADITHS.length);
    for (const n of names) expect(sceneSvg(n)).not.toMatch(/undefined|NaN/);
  });

  it('الخط يصغر عند من حفظ الحجم السابق، والرقم المحفوظ لا يتغير', () => {
    expect(DEFAULT_SETTINGS.fontSize).toBe(24);
    expect(readingSize(24)).toBe(20);
    expect(readingSize(FONT_MIN)).toBeGreaterThanOrEqual(14);
  });
});
