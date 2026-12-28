import { describe, expect, it } from 'vitest';
import { bookOf, KNOW, KNOW_ITEMS, LIVE_ITEMS, SUNNAH_CLIPS, WORSHIP, WORSHIP_ITEMS, boldParts, clipLength, listPath, nextItem, searchWorship, seerahItem, seriesOf } from '../src/core/seerah';
import { SUNAN } from '../src/core/sunnah';
import { sceneSvg, type SceneName } from '../src/ui/scenes';

const all = [...KNOW_ITEMS, ...LIVE_ITEMS, ...WORSHIP_ITEMS];

describe('أعرفه وأعيش معه', () => {
  it('لكل مادة نص وموضع ومشهد، والأرقام فريدة', () => {
    expect(new Set(all.map((i) => i.id)).size).toBe(all.length);
    for (const i of all) {
      expect(sceneSvg(i.scene as SceneName)).toContain('<');
      expect(i.texts.length).toBeGreaterThan(0);
      for (const t of i.texts) {
        expect(bookOf(t.u)).toBeTruthy();
        expect(t.p).toMatch(/^(زاد المعاد [123]\/|مدارج السالكين 4\/|مختصر الشمائل |صحيح (مسلم|البخاري) \d\/|سنن (أبي داود|الترمذي|ابن ماجه) \d\/|مسند أحمد \d+\/|البحر المحيط \d\/)\d+$/);
        expect(t.v).not.toMatch(/صلى الله عليه وسلم|¬/);
      }
    }
  });
  it('المقاطع قصيرة، ولها بداية قبل نهايتها', () => {
    for (const c of [...all.flatMap((i) => [i.clip ?? [], i.more ?? []].flat()), ...Object.values(SUNNAH_CLIPS)]) {
      expect(c.v).toMatch(/^[\w-]{11}$/);
      expect(seriesOf(c)).toBeTruthy();
      expect(c.to - c.from).toBeGreaterThan(20);
      expect(c.to - c.from).toBeLessThan(180);
    }
  });
  it('مقاطع السنن لسنن موجودة', () => {
    for (const id of Object.keys(SUNNAH_CLIPS)) expect(SUNAN.some((s) => s.id === id)).toBe(true);
  });
  it('لكل مادة خلاصة، ولكل نقطة ما يُبرز فيها، والعلامات مغلقة', () => {
    for (const points of [...all.map((i) => i.points), ...Object.values(SUNNAH_CLIPS).map((c) => c.points!)]) {
      expect(points.length).toBeGreaterThan(0);
      expect(points.some((p) => p.includes('**'))).toBe(true);
      for (const p of points) expect(boldParts(p).length % 2).toBe(1);
    }
  });
  it('الخرائط: لكل خريطة موضع، والأعمدة لها أعداد، والعناوين لا تتكرر', () => {
    const maps = all.flatMap((i) => i.map ?? []);
    expect(maps.length).toBeGreaterThan(20);
    for (const m of maps) {
      expect(m.src.length).toBeGreaterThan(0);
      expect(new Set(m.items.map((i) => `${i.w ?? ''}${i.t}`)).size).toBe(m.items.length);
      expect(m.items.every((i) => (m.kind === 'bars') === (i.n !== undefined))).toBe(true);
      expect(m.kind !== 'tree' || !!m.root).toBe(true);
    }
  });
  it('العبادات: لها أبواب، ويصل إليها البحث', () => {
    expect(WORSHIP.every((p) => p.items.length > 0)).toBe(true);
    expect(listPath(WORSHIP[1].items[0])).toBe('/sira/worship/1');
    expect(listPath(KNOW[0].items[0])).toBe('/sira/know/0');
    expect(searchWorship('الكسوف').length).toBeGreaterThan(0);
    expect(nextItem(WORSHIP[0].items[0])).toBe(WORSHIP[0].items[1]);
  });
  it('التالي بترتيب الأحداث، ويقف عند آخر الباب', () => {
    expect(nextItem(seerahItem('LIV-01')!)!.id).toBe('LIV-77');
    expect(nextItem(LIVE_ITEMS[LIVE_ITEMS.length - 1])).toBeUndefined();
    expect(nextItem(KNOW[0].items[KNOW[0].items.length - 1])).toBeUndefined();
  });
  it('المدة بالدقائق والثواني', () => {
    expect(clipLength({ v: '', from: 10, to: 75, lesson: 1, about: '' })).toBe('1:05');
  });
});
