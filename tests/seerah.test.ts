import { describe, expect, it } from 'vitest';
import { KNOW, KNOW_ITEMS, LIVE_ITEMS, SUNNAH_CLIPS, clipLength, nextItem, seerahItem } from '../src/core/seerah';
import { SUNAN } from '../src/core/sunnah';
import { sceneSvg, type SceneName } from '../src/ui/scenes';

const all = [...KNOW_ITEMS, ...LIVE_ITEMS];

describe('أعرفه وأعيش معه', () => {
  it('لكل مادة نص وموضع ومشهد ومقطع، والأرقام فريدة', () => {
    expect(new Set(all.map((i) => i.id)).size).toBe(all.length);
    for (const i of all) {
      expect(sceneSvg(i.scene as SceneName)).toContain('<');
      expect(i.texts.length).toBeGreaterThan(0);
      for (const t of i.texts) {
        expect(t.u).toMatch(/^197\/\d+$/);
        expect(t.p).toMatch(/^زاد المعاد [12]\/\d+$/);
        expect(t.v).not.toMatch(/صلى الله عليه وسلم|¬/);
      }
    }
  });
  it('المقاطع قصيرة، ولها بداية قبل نهايتها', () => {
    for (const c of [...all.map((i) => i.clip), ...Object.values(SUNNAH_CLIPS)]) {
      expect(c.v).toMatch(/^[\w-]{11}$/);
      expect(c.to - c.from).toBeGreaterThan(20);
      expect(c.to - c.from).toBeLessThan(180);
    }
  });
  it('مقاطع السنن لسنن موجودة', () => {
    for (const id of Object.keys(SUNNAH_CLIPS)) expect(SUNAN.some((s) => s.id === id)).toBe(true);
  });
  it('التالي بترتيب الأحداث، ويقف عند آخر الباب', () => {
    expect(nextItem(seerahItem('LIV-01')!)!.id).toBe('LIV-02');
    expect(nextItem(LIVE_ITEMS[LIVE_ITEMS.length - 1])).toBeUndefined();
    expect(nextItem(KNOW[0].items[KNOW[0].items.length - 1])).toBeUndefined();
  });
  it('المدة بالدقائق والثواني', () => {
    expect(clipLength({ v: '', from: 10, to: 75, lesson: 1, about: '' })).toBe('1:05');
  });
});
