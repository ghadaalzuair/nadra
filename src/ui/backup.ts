import { backupFileName, makeBackup, parseBackup } from '../core/backup';
import type { UserData } from '../core/model';
import { downloadFile } from './common';

export function saveBackup(data: UserData) {
  const now = new Date();
  const { events, reflections } = data;
  const clean: UserData = {
    ...data,
    events: events.map(({ id: _id, ...e }) => e),
    reflections: reflections.map(({ id: _id, ...r }) => r),
  };
  downloadFile(backupFileName(now), 'application/json', JSON.stringify(makeBackup(clean, now), null, 2));
}

/** يقرأ الملف ويتحقق منه كله. لا يغيّر شيئًا إن كان تالفًا. */
export async function readBackupFile(file: File): Promise<{ ok: true; data: UserData } | { ok: false }> {
  if (file.size > 20 * 1024 * 1024) return { ok: false };
  const text = await file.text();
  const r = parseBackup(text);
  return r.ok ? r : { ok: false };
}
