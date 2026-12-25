// النسخة الاحتياطية: ملف JSON يُحفظ ويُسترجع. الملف التالف يُرفض كله ولا يغيّر شيئًا.

import { CHOICES, type ReviewEvent, type StoredCard } from './schedule';
import { DEFAULT_SETTINGS, FONT_MAX, FONT_MIN, type LearningItem, type Reflection, type Settings, type UserData } from './model';

export const BACKUP_APP = 'nadra';
export const BACKUP_FORMAT = 1;

export interface BackupFile {
  app: typeof BACKUP_APP;
  format: number;
  exportedAt: string;
  data: UserData;
}

export function makeBackup(data: UserData, now: Date): BackupFile {
  return { app: BACKUP_APP, format: BACKUP_FORMAT, exportedAt: now.toISOString(), data };
}

export function backupFileName(now: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `nadra-backup-${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}.json`;
}

class Invalid extends Error {}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const str = (v: unknown, f: string) => {
  if (typeof v !== 'string') throw new Invalid(f);
  return v;
};
const strOrNull = (v: unknown, f: string) => (v === null || v === undefined ? null : str(v, f));
const num = (v: unknown, f: string) => {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw new Invalid(f);
  return v;
};
const bool = (v: unknown, f: string) => {
  if (typeof v !== 'boolean') throw new Invalid(f);
  return v;
};
const date = (v: unknown, f: string) => {
  const s = str(v, f);
  if (Number.isNaN(Date.parse(s))) throw new Invalid(f);
  return s;
};

function card(v: unknown): StoredCard | null {
  if (v === null || v === undefined) return null;
  if (!isObj(v)) throw new Invalid('card');
  return {
    due: date(v.due, 'card.due'),
    stability: num(v.stability, 'card.stability'),
    difficulty: num(v.difficulty, 'card.difficulty'),
    scheduled_days: num(v.scheduled_days, 'card.scheduled_days'),
    learning_steps: num(v.learning_steps ?? 0, 'card.learning_steps'),
    reps: num(v.reps, 'card.reps'),
    lapses: num(v.lapses, 'card.lapses'),
    state: num(v.state, 'card.state'),
    last_review: v.last_review === null || v.last_review === undefined ? null : date(v.last_review, 'card.last_review'),
  };
}

function item(v: unknown): LearningItem {
  if (!isObj(v)) throw new Invalid('item');
  const status = v.status;
  if (status !== 'learning' && status !== 'review') throw new Invalid('item.status');
  let progress: LearningItem['progress'] = null;
  if (v.progress !== null && v.progress !== undefined) {
    if (!isObj(v.progress)) throw new Invalid('item.progress');
    progress = { segment: num(v.progress.segment, 'segment'), level: num(v.progress.level, 'level') };
  }
  return {
    hid: str(v.hid, 'item.hid'),
    textHash: str(v.textHash ?? '', 'item.textHash'),
    status,
    startedAt: date(v.startedAt, 'item.startedAt'),
    memorizedAt: v.memorizedAt === null || v.memorizedAt === undefined ? null : date(v.memorizedAt, 'item.memorizedAt'),
    known: bool(v.known ?? false, 'item.known'),
    progress,
    card: card(v.card),
    ...(v.textChange ? { textChange: textChange(v.textChange) } : {}),
  };
}

function textChange(v: unknown): LearningItem['textChange'] {
  if (v === null || v === undefined) return null;
  if (!isObj(v) || (v.kind !== 'words' && v.kind !== 'marks') || !Array.isArray(v.segments)) throw new Invalid('item.textChange');
  return { kind: v.kind, segments: v.segments.map((x) => num(x, 'textChange.segment')), at: date(v.at, 'textChange.at') };
}

function event(v: unknown): ReviewEvent {
  if (!isObj(v)) throw new Invalid('event');
  const choice = v.choice;
  if (typeof choice !== 'string' || !(CHOICES as string[]).includes(choice)) throw new Invalid('event.choice');
  return {
    hid: str(v.hid, 'event.hid'),
    at: date(v.at, 'event.at'),
    localDate: str(v.localDate, 'event.localDate'),
    choice: choice as ReviewEvent['choice'],
    rating: num(v.rating, 'event.rating'),
    elapsedDays: num(v.elapsedDays, 'event.elapsedDays'),
    scheduledDays: num(v.scheduledDays, 'event.scheduledDays'),
    due: date(v.due, 'event.due'),
    stable: bool(v.stable, 'event.stable'),
    algorithm: str(v.algorithm, 'event.algorithm'),
  };
}

function reflection(v: unknown): Reflection {
  if (!isObj(v)) throw new Invalid('reflection');
  return { hid: str(v.hid, 'r.hid'), text: str(v.text, 'r.text'), prompt: str(v.prompt, 'r.prompt'), at: date(v.at, 'r.at') };
}

function settings(v: unknown): Settings {
  if (!isObj(v)) throw new Invalid('settings');
  const pace = v.pace;
  if (pace !== 5 && pace !== 10 && pace !== 15) throw new Invalid('settings.pace');
  const fontSize = num(v.fontSize, 'settings.fontSize');
  if (fontSize < FONT_MIN || fontSize > FONT_MAX) throw new Invalid('settings.fontSize');
  const r = v.reminder;
  if (!isObj(r)) throw new Invalid('settings.reminder');
  const time = str(r.time, 'reminder.time');
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) throw new Invalid('reminder.time');
  return {
    pace,
    fontSize,
    diacritics: bool(v.diacritics, 'settings.diacritics'),
    reminder: {
      on: bool(r.on, 'reminder.on'),
      time,
      pausedUntil: strOrNull(r.pausedUntil, 'reminder.pausedUntil'),
      sequence: num(r.sequence ?? 0, 'reminder.sequence'),
    },
    reminderAsked: bool(v.reminderAsked, 'settings.reminderAsked'),
    welcomed: bool(v.welcomed ?? true, 'settings.welcomed'),
    createdAt: str(v.createdAt ?? DEFAULT_SETTINGS.createdAt, 'settings.createdAt'),
  };
}

export type ParseResult = { ok: true; data: UserData } | { ok: false; reason: string };

/** يتحقق من الملف كله قبل أي تغيير. */
export function parseBackup(text: string): ParseResult {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return { ok: false, reason: 'not-json' };
  }
  try {
    if (!isObj(json) || json.app !== BACKUP_APP) throw new Invalid('app');
    if (json.format !== BACKUP_FORMAT) throw new Invalid('format');
    const d = json.data;
    if (!isObj(d) || !Array.isArray(d.items) || !Array.isArray(d.events) || !Array.isArray(d.reflections)) throw new Invalid('data');
    const items = d.items.map(item);
    const ids = new Set(items.map((i) => i.hid));
    if (ids.size !== items.length) throw new Invalid('duplicate items');
    return {
      ok: true,
      data: { items, events: d.events.map(event), reflections: d.reflections.map(reflection), settings: settings(d.settings) },
    };
  } catch (e) {
    return { ok: false, reason: e instanceof Error ? e.message : 'invalid' };
  }
}
