import { describe, expect, it } from 'vitest';
import { HADITHS } from '../src/core/content';
import { MEMORIZABLE } from '../src/core/memorizable';
import { planToday } from '../src/core/plan';
import { CHAPTERS, SAYINGS, SUNAN, searchSunan, sunnahOfSaying, sunnahOfWeek } from '../src/core/sunnah';

describe('السنن', () => {
  it('31 مادة في 8 أبواب، ولكل مادة مصدر وموضع', () => {
    expect(SUNAN).toHaveLength(31);
    expect(CHAPTERS).toHaveLength(8);
    for (const s of SUNAN) {
      expect(s.facts.some(([k]) => k.startsWith('المصدر'))).toBe(true);
      expect(s.places.length).toBeGreaterThan(0);
    }
  });
  it('نص الحفظ جزء حرفي من نص المادة، والمقاطع مجموعها النص', () => {
    for (const h of SAYINGS) {
      expect(sunnahOfSaying(h.n)!.texts.some((t) => t.v.includes(`«${h.body}»`))).toBe(true);
      expect(h.segments.join('')).toBe(h.body);
    }
  });
  it('أرقام فريدة، ولا تختلط السنن بالأحاديث', () => {
    expect(new Set(MEMORIZABLE.map((h) => h.n)).size).toBe(MEMORIZABLE.length);
    expect(new Set(MEMORIZABLE.map((h) => h.id)).size).toBe(MEMORIZABLE.length);
    expect(planToday([], MEMORIZABLE, 10, new Date()).next).toBe(HADITHS[0]);
  });
  it('سنّة الأسبوع ثابتة طوال الأسبوع وتتغير يوم الأحد', () => {
    expect(sunnahOfWeek(new Date(2026, 11, 20)).id).toBe('HDY-01');
    expect(sunnahOfWeek(new Date(2026, 11, 26)).id).toBe('HDY-01');
    expect(sunnahOfWeek(new Date(2026, 11, 27)).id).toBe('HDY-02');
  });
  it('البحث بالحال', () => {
    for (const q of ['النوم', 'السفر', 'الطعام', 'الكرب', 'المطر', 'الخروج']) expect(searchSunan(q).length).toBeGreaterThan(0);
    expect(searchSunan('زززز')).toHaveLength(0);
  });
});
