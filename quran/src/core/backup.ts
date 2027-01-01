// النسخة الاحتياطية ملف JSON. يُفحص كله قبل أي تغيير، والتالف يُرفض ولا يغيّر شيئًا.
import { CHOICES, type ReviewEvent, type StoredCard } from './schedule';
import { pageOf } from './quran';
import { FONT_MAX, FONT_MIN, PACES, type PageItem, type Pace, type Settings, type UserData } from './model';

const APP = 'quran-surahs';
export const makeBackup = (data: UserData, now: Date) => ({ app: APP, format: 1, exportedAt: now.toISOString(), data });

class Invalid extends Error {}
type Obj = Record<string, unknown>;
const need = (ok: boolean, f: string) => {
  if (!ok) throw new Invalid(f);
};
const obj = (v: unknown, f: string): Obj => (need(typeof v === 'object' && v !== null && !Array.isArray(v), f), v as Obj);
const num = (v: unknown, f: string) => (need(typeof v === 'number' && Number.isFinite(v), f), v as number);
const bool = (v: unknown, f: string) => (need(typeof v === 'boolean', f), v as boolean);
const str = (v: unknown, f: string) => (need(typeof v === 'string', f), v as string);
const date = (v: unknown, f: string) => (need(typeof v === 'string' && !Number.isNaN(Date.parse(v)), f), v as string);
const page = (v: unknown) => (need(typeof v === 'number' && !!pageOf(v), 'page'), v as number);

function card(v: unknown): StoredCard {
  const c = obj(v, 'card');
  return {
    due: date(c.due, 'due'),
    stability: num(c.stability, 'stability'),
    difficulty: num(c.difficulty, 'difficulty'),
    scheduled_days: num(c.scheduled_days, 'scheduled_days'),
    learning_steps: num(c.learning_steps, 'learning_steps'),
    reps: num(c.reps, 'reps'),
    lapses: num(c.lapses, 'lapses'),
    state: num(c.state, 'state'),
    last_review: c.last_review === null ? null : date(c.last_review, 'last_review'),
  };
}

function item(v: unknown): PageItem {
  const i = obj(v, 'item');
  need(i.status === 'learning' || i.status === 'review', 'status');
  const status = i.status as PageItem['status'];
  return {
    page: page(i.page),
    status,
    startedAt: date(i.startedAt, 'startedAt'),
    memorizedAt: i.memorizedAt === null ? null : date(i.memorizedAt, 'memorizedAt'),
    known: bool(i.known, 'known'),
    card: status === 'learning' ? null : card(i.card),
  };
}

function event(v: unknown): ReviewEvent {
  const e = obj(v, 'event');
  need((CHOICES as unknown[]).includes(e.choice), 'choice');
  return {
    page: page(e.page),
    at: date(e.at, 'at'),
    localDate: str(e.localDate, 'localDate'),
    choice: e.choice as ReviewEvent['choice'],
    rating: num(e.rating, 'rating'),
    elapsedDays: num(e.elapsedDays, 'elapsedDays'),
    scheduledDays: num(e.scheduledDays, 'scheduledDays'),
    due: date(e.due, 'event.due'),
    stable: bool(e.stable, 'stable'),
    algorithm: str(e.algorithm, 'algorithm'),
  };
}

function settings(v: unknown): Settings {
  const s = obj(v, 'settings');
  need(PACES.includes(s.pace as Pace), 'pace');
  const fontSize = num(s.fontSize, 'fontSize');
  need(fontSize >= FONT_MIN && fontSize <= FONT_MAX, 'fontSize');
  const r = obj(s.reminder, 'reminder');
  const time = str(r.time, 'time');
  need(/^([01]\d|2[0-3]):[0-5]\d$/.test(time), 'time');
  return { pace: s.pace as Pace, fontSize, reminder: { on: bool(r.on, 'on'), time, sequence: num(r.sequence, 'sequence') } };
}

export function parseBackup(text: string): UserData | null {
  try {
    const f = obj(JSON.parse(text), 'file');
    need(f.app === APP && f.format === 1, 'app');
    const d = obj(f.data, 'data');
    need(Array.isArray(d.items) && Array.isArray(d.events), 'data');
    const items = (d.items as unknown[]).map(item);
    need(new Set(items.map((i) => i.page)).size === items.length, 'duplicate');
    return { items, events: (d.events as unknown[]).map(event), settings: settings(d.settings) };
  } catch {
    return null;
  }
}
