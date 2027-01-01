// التخزين على الجهاز في IndexedDB. اسم القاعدة ثابت، والترقيات تضيف ولا تحذف.
import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { ReviewEvent } from '../core/schedule';
import { DEFAULT_SETTINGS, type PageItem, type Settings, type UserData } from '../core/model';

interface Schema extends DBSchema {
  items: { key: number; value: PageItem };
  events: { key: number; value: ReviewEvent };
  kv: { key: string; value: unknown };
}
export const DB_NAME = 'quran-surahs';
let dbp: Promise<IDBPDatabase<Schema>> | null = null;

function db() {
  dbp ??= openDB<Schema>(DB_NAME, 1, {
    upgrade(d, old) {
      if (old < 1) {
        d.createObjectStore('items', { keyPath: 'page' });
        d.createObjectStore('events', { keyPath: 'id', autoIncrement: true });
        d.createObjectStore('kv');
      }
      // ترقيات لاحقة هنا بشرط: if (old < 2) {...} ولا تحذف شيئًا.
    },
    blocking() {
      dbp?.then((x) => x.close());
      dbp = null;
    },
  });
  return dbp;
}

const bare = (e: ReviewEvent): ReviewEvent => {
  const { id: _id, ...rest } = e;
  return rest;
};

export async function loadAll(): Promise<UserData> {
  const d = await db();
  const [items, events, s] = await Promise.all([d.getAll('items'), d.getAll('events'), d.get('kv', 'settings') as Promise<Settings | undefined>]);
  return { items, events, settings: { ...DEFAULT_SETTINGS, ...s, reminder: { ...DEFAULT_SETTINGS.reminder, ...s?.reminder } } };
}

export async function putItems(list: PageItem[], ev?: ReviewEvent) {
  const tx = (await db()).transaction(['items', 'events'], 'readwrite');
  for (const it of list) tx.objectStore('items').put(it);
  if (ev) tx.objectStore('events').add(ev);
  await tx.done;
}

/** يزيل الصفحة من الحفظ، ويُبقي سجل مراجعاتها. */
export async function removeItem(page: number) {
  await (await db()).delete('items', page);
}

export async function saveSettings(s: Settings) {
  await (await db()).put('kv', s, 'settings');
}

/** يستبدل كل البيانات في معاملة واحدة: إما تنجح كلها أو لا يتغير شيء. */
export async function replaceAll(data: UserData | null) {
  const tx = (await db()).transaction(['items', 'events', 'kv'], 'readwrite');
  tx.objectStore('items').clear();
  tx.objectStore('events').clear();
  tx.objectStore('kv').clear();
  if (data) {
    for (const it of data.items) tx.objectStore('items').put(it);
    for (const e of data.events) tx.objectStore('events').add(bare(e));
    tx.objectStore('kv').put(data.settings, 'settings');
  }
  await tx.done;
}

export async function requestPersistence() {
  try {
    if (!(await navigator.storage?.persisted?.())) await navigator.storage?.persist?.();
  } catch {
    /* المتصفح لا يدعمه */
  }
}
