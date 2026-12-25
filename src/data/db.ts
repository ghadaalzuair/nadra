// التخزين على الجهاز في IndexedDB. اسم القاعدة ثابت، والترقيات تضيف ولا تحذف،
// حتى لا تضيع البيانات عند نزول تحديث للتطبيق.

import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { ReviewEvent } from '../core/schedule';
import { DEFAULT_SETTINGS, type LearningItem, type Reflection, type Settings, type UserData } from '../core/model';

interface NadraDB extends DBSchema {
  items: { key: string; value: LearningItem };
  events: { key: number; value: ReviewEvent; indexes: { hid: string } };
  reflections: { key: number; value: Reflection; indexes: { hid: string } };
  kv: { key: string; value: unknown };
}

export const DB_NAME = 'nadra';
const DB_VERSION = 1;

let dbp: Promise<IDBPDatabase<NadraDB>> | null = null;

export function db(): Promise<IDBPDatabase<NadraDB>> {
  if (!dbp) {
    dbp = openDB<NadraDB>(DB_NAME, DB_VERSION, {
      upgrade(d, oldVersion) {
        if (oldVersion < 1) {
          d.createObjectStore('items', { keyPath: 'hid' });
          const ev = d.createObjectStore('events', { keyPath: 'id', autoIncrement: true });
          ev.createIndex('hid', 'hid');
          const rf = d.createObjectStore('reflections', { keyPath: 'id', autoIncrement: true });
          rf.createIndex('hid', 'hid');
          d.createObjectStore('kv');
        }
        // ترقيات لاحقة تُضاف هنا بشرط: if (oldVersion < 2) {...} ولا تحذف شيئًا.
      },
      blocked() {},
      blocking() {
        // نسخة أحدث من التطبيق تحتاج القاعدة: نغلق اتصالنا لتكمل ترقيتها.
        dbp?.then((x) => x.close());
        dbp = null;
      },
    });
  }
  return dbp;
}

export async function loadAll(): Promise<UserData> {
  const d = await db();
  const [items, events, reflections, settings] = await Promise.all([
    d.getAll('items'),
    d.getAll('events'),
    d.getAll('reflections'),
    d.get('kv', 'settings') as Promise<Settings | undefined>,
  ]);
  return {
    items,
    events,
    reflections,
    settings: { ...DEFAULT_SETTINGS, ...(settings ?? {}), reminder: { ...DEFAULT_SETTINGS.reminder, ...(settings?.reminder ?? {}) } },
  };
}

export async function putItem(it: LearningItem) {
  await (await db()).put('items', it);
}

export async function putItemAndEvent(it: LearningItem, ev: ReviewEvent): Promise<number> {
  const d = await db();
  const tx = d.transaction(['items', 'events'], 'readwrite');
  tx.objectStore('items').put(it);
  const id = await tx.objectStore('events').add(ev);
  await tx.done;
  return id;
}

export async function putItems(list: LearningItem[]) {
  const d = await db();
  const tx = d.transaction('items', 'readwrite');
  for (const it of list) tx.store.put(it);
  await tx.done;
}

export async function addReflection(r: Reflection): Promise<number> {
  return (await db()).add('reflections', r);
}

export async function saveSettings(s: Settings) {
  await (await db()).put('kv', s, 'settings');
}

/** يستبدل كل البيانات في معاملة واحدة: إما تنجح كلها أو لا يتغير شيء. */
export async function replaceAll(data: UserData) {
  const d = await db();
  const tx = d.transaction(['items', 'events', 'reflections', 'kv'], 'readwrite');
  await Promise.all([
    tx.objectStore('items').clear(),
    tx.objectStore('events').clear(),
    tx.objectStore('reflections').clear(),
    tx.objectStore('kv').clear(),
  ]);
  for (const it of data.items) tx.objectStore('items').put(it);
  for (const e of data.events) {
    const { id: _id, ...rest } = e;
    tx.objectStore('events').add(rest as ReviewEvent);
  }
  for (const r of data.reflections) {
    const { id: _id, ...rest } = r;
    tx.objectStore('reflections').add(rest as Reflection);
  }
  tx.objectStore('kv').put(data.settings, 'settings');
  await tx.done;
}

export async function deleteEverything() {
  const d = await db();
  const tx = d.transaction(['items', 'events', 'reflections', 'kv'], 'readwrite');
  await Promise.all([
    tx.objectStore('items').clear(),
    tx.objectStore('events').clear(),
    tx.objectStore('reflections').clear(),
    tx.objectStore('kv').clear(),
  ]);
  await tx.done;
  try {
    localStorage.clear();
    sessionStorage.clear();
  } catch {
    /* لا شيء */
  }
}

/** نطلب من المتصفح ألا يحذف بياناتنا عند امتلاء الذاكرة. */
export async function requestPersistence(): Promise<boolean> {
  try {
    if (navigator.storage?.persisted && (await navigator.storage.persisted())) return true;
    return (await navigator.storage?.persist?.()) ?? false;
  } catch {
    return false;
  }
}
