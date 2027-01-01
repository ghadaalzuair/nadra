// حالة التطبيق: كل تغيير يُكتب في الجهاز أولًا ثم يظهر.
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { DEFAULT_SETTINGS, previousAt, type PageItem, type Settings, type UserData } from '../core/model';
import { cardAfterMemorizing, cardForKnown, isDue, isSuccess, review, type Choice, type ReviewEvent } from '../core/schedule';
import * as DB from './db';

export type GradeResult = { kind: 'memorized' | 'again' | 'reviewed' | 'practice'; due: string | null };

interface Store {
  ready: boolean;
  /** تعذّر الحفظ في الجهاز: يعمل التطبيق، ولا يبقى شيء بعد إغلاقه */
  volatile: boolean;
  data: UserData;
  grade: (page: number, c: Choice) => Promise<GradeResult>;
  markKnown: (pages: number[]) => Promise<void>;
  forget: (page: number) => Promise<void>;
  updateSettings: (p: Partial<Settings>) => Promise<void>;
  restore: (d: UserData) => Promise<void>;
  wipe: () => Promise<void>;
}
const empty: UserData = { items: [], events: [], settings: DEFAULT_SETTINGS };
const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [volatile, setVolatile] = useState(false);
  const [data, setData] = useState(empty);

  useEffect(() => {
    DB.loadAll()
      .then(setData)
      .catch(() => setVolatile(true))
      .finally(() => setReady(true));
    DB.requestPersistence();
  }, []);

  const save = async (f: () => Promise<void>) => {
    if (volatile) return;
    await f();
  };
  const put = async (list: PageItem[], ev?: ReviewEvent) => {
    await save(() => DB.putItems(list, ev));
    const pages = new Set(list.map((i) => i.page));
    setData((d) => ({ ...d, items: [...d.items.filter((i) => !pages.has(i.page)), ...list], events: ev ? [...d.events, ev] : d.events }));
  };

  const grade: Store['grade'] = async (page, c) => {
    const now = new Date();
    const it = data.items.find((i) => i.page === page);
    if (it?.status === 'review' && it.card) {
      // مراجعة قبل موعدها تمرين لا يغيّر الموعد
      if (!isDue(it.card, now)) return { kind: 'practice', due: it.card.due };
      const r = review(it.card, c, now, previousAt(it, data.events), page);
      await put([{ ...it, card: r.card }], r.event);
      return { kind: 'reviewed', due: r.card.due };
    }
    const base: PageItem = it ?? { page, status: 'learning', startedAt: now.toISOString(), memorizedAt: null, known: false, card: null };
    if (!isSuccess(c)) {
      await put([base]);
      return { kind: 'again', due: null };
    }
    const card = cardAfterMemorizing(now);
    await put([{ ...base, status: 'review', memorizedAt: now.toISOString(), card }]);
    return { kind: 'memorized', due: card.due };
  };

  const value: Store = {
    ready,
    volatile,
    data,
    grade,
    markKnown: async (pages) => {
      const now = new Date();
      const at = now.toISOString();
      await put(
        pages
          .filter((p) => data.items.find((i) => i.page === p)?.status !== 'review')
          .map((page) => ({ page, status: 'review' as const, startedAt: at, memorizedAt: at, known: true, card: cardForKnown(now) })),
      );
    },
    forget: async (page) => {
      await save(() => DB.removeItem(page));
      setData((d) => ({ ...d, items: d.items.filter((i) => i.page !== page) }));
    },
    updateSettings: async (p) => {
      const s = { ...data.settings, ...p };
      await save(() => DB.saveSettings(s));
      setData((d) => ({ ...d, settings: s }));
    },
    restore: async (d) => {
      await save(() => DB.replaceAll(d));
      setData(d);
    },
    wipe: async () => {
      await save(() => DB.replaceAll(null));
      setData(empty);
    },
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useStore = () => useContext(Ctx)!;
