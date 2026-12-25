// حالة التطبيق: تُحمَّل من الجهاز، وكل تغيير يُكتب في الجهاز أولًا ثم يظهر.

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { HADITHS } from '../core/content';
import { textById } from '../core/memorizable';
import { afterRelearn, migrate } from '../core/migrate';
import { DEFAULT_SETTINGS, previousReviewAt, type LearningItem, type Settings, type UserData } from '../core/model';
import { cardAfterMemorizing, cardForKnown, review, type Choice, type ReviewEvent } from '../core/schedule';
import * as DB from './db';

export const REFLECTION_PROMPT = 'ما الذي ستعمل به من هذا الحديث اليوم؟';

interface Store {
  ready: boolean;
  data: UserData;
  item: (hid: string) => LearningItem | undefined;
  startLearning: (hid: string) => Promise<void>;
  saveProgress: (hid: string, segment: number, level: number) => Promise<void>;
  finishMemorizing: (hid: string) => Promise<{ firstTime: boolean; due: string | null }>;
  markKnown: (hids: string[]) => Promise<void>;
  applyReview: (hid: string, choice: Choice) => Promise<ReviewEvent>;
  saveReflection: (hid: string, text: string, prompt?: string) => Promise<void>;
  updateSettings: (patch: Partial<Settings>) => Promise<Settings>;
  restore: (data: UserData) => Promise<void>;
  wipe: () => Promise<void>;
  finishRelearn: (hid: string) => Promise<void>;
  ackTextChange: (hid: string) => Promise<void>;
}

const empty: UserData = { items: [], events: [], reflections: [], settings: DEFAULT_SETTINGS };
const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [data, setData] = useState<UserData>(empty);

  useEffect(() => {
    DB.loadAll()
      .then(loadMigrated)
      .then((d) => {
        setData(d);
        setReady(true);
      })
      .catch(() => setReady(true));
    DB.requestPersistence();
  }, []);

  const item = useCallback((hid: string) => data.items.find((i) => i.hid === hid), [data.items]);

  const setItem = (it: LearningItem) =>
    setData((d) => ({ ...d, items: d.items.some((x) => x.hid === it.hid) ? d.items.map((x) => (x.hid === it.hid ? it : x)) : [...d.items, it] }));

  const current = (hid: string) => data.items.find((i) => i.hid === hid);

  const startLearning = async (hid: string) => {
    if (current(hid)) return;
    const h = textById(hid);
    const it: LearningItem = {
      hid,
      textHash: h?.hash ?? '',
      status: 'learning',
      startedAt: new Date().toISOString(),
      memorizedAt: null,
      known: false,
      progress: { segment: 0, level: 0 },
      card: null,
    };
    await DB.putItem(it);
    setItem(it);
  };

  const saveProgress = async (hid: string, segment: number, level: number) => {
    const it = current(hid);
    if (!it || it.status !== 'learning') return;
    const next = { ...it, progress: { segment, level } };
    await DB.putItem(next);
    setItem(next);
  };

  const finishMemorizing = async (hid: string) => {
    const now = new Date();
    const it = current(hid);
    const firstTime = !data.items.some((i) => i.status === 'review' && !i.known);
    if (it && it.status === 'review') return { firstTime: false, due: it.card?.due ?? null };
    const h = textById(hid);
    const next: LearningItem = {
      hid,
      textHash: h?.hash ?? '',
      status: 'review',
      startedAt: it?.startedAt ?? now.toISOString(),
      memorizedAt: now.toISOString(),
      known: false,
      progress: null,
      card: cardAfterMemorizing(now),
    };
    await DB.putItem(next);
    setItem(next);
    return { firstTime, due: next.card!.due };
  };

  const markKnown = async (hids: string[]) => {
    const now = new Date();
    const list: LearningItem[] = [];
    for (const hid of hids) {
      const it = current(hid);
      if (it?.status === 'review') continue;
      const h = textById(hid);
      list.push({
        hid,
        textHash: h?.hash ?? '',
        status: 'review',
        startedAt: it?.startedAt ?? now.toISOString(),
        memorizedAt: now.toISOString(),
        known: true,
        progress: null,
        card: cardForKnown(now),
      });
    }
    await DB.putItems(list);
    setData((d) => {
      const m = new Map(d.items.map((i) => [i.hid, i]));
      for (const it of list) m.set(it.hid, it);
      return { ...d, items: [...m.values()] };
    });
  };

  const applyReview = async (hid: string, choice: Choice) => {
    const it = current(hid);
    if (!it || !it.card) throw new Error('no card');
    const now = new Date();
    const prev = it.known && !data.events.some((e) => e.hid === hid) ? null : previousReviewAt(it, data.events);
    const res = review(it.card, choice, now, prev, hid);
    const next = { ...it, card: res.card };
    const id = await DB.putItemAndEvent(next, res.event);
    const ev = { ...res.event, id };
    setData((d) => ({ ...d, items: d.items.map((x) => (x.hid === hid ? next : x)), events: [...d.events, ev] }));
    return ev;
  };

  const saveReflection = async (hid: string, text: string, prompt = REFLECTION_PROMPT) => {
    const r = { hid, text, prompt, at: new Date().toISOString() };
    const id = await DB.addReflection(r);
    setData((d) => ({ ...d, reflections: [...d.reflections, { ...r, id }] }));
  };

  const updateSettings = async (patch: Partial<Settings>) => {
    const s: Settings = {
      ...data.settings,
      ...patch,
      createdAt: data.settings.createdAt || new Date().toISOString(),
    };
    await DB.saveSettings(s);
    setData((d) => ({ ...d, settings: s }));
    return s;
  };

  const restore = async (d: UserData) => {
    await DB.replaceAll(d);
    setData(await loadMigrated(await DB.loadAll()));
  };

  const finishRelearn = async (hid: string) => {
    const it = current(hid);
    if (!it) return;
    const next = afterRelearn(it, new Date());
    await DB.putItem(next);
    setItem(next);
  };

  const ackTextChange = async (hid: string) => {
    const it = current(hid);
    if (!it?.textChange) return;
    const next = { ...it, textChange: null };
    await DB.putItem(next);
    setItem(next);
  };

  const wipe = async () => {
    await DB.deleteEverything();
    setData(empty);
  };

  const value: Store = {
    ready,
    data,
    item,
    startLearning,
    saveProgress,
    finishMemorizing,
    markKnown,
    applyReview,
    saveReflection,
    updateSettings,
    restore,
    wipe,
    finishRelearn,
    ackTextChange,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** ينقل البيانات إلى أرقام الأحاديث الحالية ويعلّم ما تغيّر نصه، ويكتب ذلك في الجهاز في معاملة واحدة. */
async function loadMigrated(d: UserData): Promise<UserData> {
  const m = migrate(d, HADITHS);
  if (!m.changed) return d;
  await DB.replaceAll(m.data);
  return DB.loadAll();
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('StoreProvider missing');
  return s;
}

export function useSettings(): Settings {
  return useStore().data.settings;
}

/** جلسة المراجعة الحالية: قائمة الأحاديث وموضعنا فيها. تبقى إن أُغلقت الصفحة وفُتحت. */
export interface Session {
  queue: string[];
  index: number;
  from: 'today' | 'known';
}

const SESSION_KEY = 'nadra.session';

export function readSession(): Session | null {
  try {
    const s = JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null');
    if (s && Array.isArray(s.queue) && typeof s.index === 'number') return s;
  } catch {
    /* لا شيء */
  }
  return null;
}

export function writeSession(s: Session | null) {
  try {
    if (s) sessionStorage.setItem(SESSION_KEY, JSON.stringify(s));
    else sessionStorage.removeItem(SESSION_KEY);
  } catch {
    /* لا شيء */
  }
}

export function useNow(): Date {
  return useMemo(() => new Date(), []);
}
