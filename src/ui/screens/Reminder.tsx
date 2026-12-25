import { useState } from 'react';
import { formatTime, whenDue } from '../../core/arabic';
import { firstDay } from '../../core/ics';
import type { Pace } from '../../core/model';
import { useStore } from '../../data/store';
import { Screen, usePageColor, useTitle } from '../common';
import { deliverReminder } from '../reminder';
import { go } from '../router';

const TIMES: [string, string][] = [
  ['الصباح', '06:00'],
  ['العصر', '16:30'],
  ['المساء', '21:00'],
];

export function Reminder({ first, fromSettings }: { first: boolean; fromSettings: boolean }) {
  usePageColor('#FFFFFF');
  useTitle('التذكير');
  const { data, updateSettings } = useStore();
  const s = data.settings;
  const preset = TIMES.findIndex((t) => t[1] === s.reminder.time);
  const [t, setT] = useState(preset >= 0 ? preset : s.reminder.on ? -1 : 2);
  const [own, setOwn] = useState(preset < 0 && s.reminder.on ? s.reminder.time : '');
  const [pace, setPace] = useState<Pace>(s.pace);
  const [end, setEnd] = useState<'' | 'yes' | 'no'>('');
  const hadOne = s.reminder.on;
  const time = t < 0 ? own : TIMES[t][1];

  const ok = async () => {
    if (!time) return;
    const seq = s.reminder.sequence + 1;
    await updateSettings({ pace, reminderAsked: true, reminder: { on: true, time, pausedUntil: null, sequence: seq } });
    deliverReminder({ time, sequence: seq });
    setEnd('yes');
  };
  const no = async () => {
    await updateSettings({ pace, reminderAsked: true, reminder: { ...s.reminder, on: hadOne && fromSettings ? s.reminder.on : false } });
    setEnd('no');
  };
  const leave = () => go(fromSettings ? '/settings' : '/today', { replace: true });

  if (end) {
    const startsIn = whenDue(firstDay(new Date(), time).toISOString(), new Date());
    return (
      <Screen>
        <div className="pad" style={{ paddingTop: 56, paddingBottom: 40, display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
          <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <h1 className="h-head" style={{ fontSize: 38, lineHeight: 1.4 }}>
              {end === 'yes' ? `نذكّرك ${startsIn}، ${formatTime(time)}` : 'لن نذكّرك'}
            </h1>
            <p style={{ margin: '8px 0 0', fontSize: 16, lineHeight: 1.8 }} className="muted">
              {end === 'yes'
                ? `فتحنا لك موعدًا يوميًا لتقويم جوالك، فاختر «إضافة» ليصلك التذكير منه.${hadOne ? ' واحذف موعد «مراجعة نضرة» القديم من تقويمك.' : ''} تستطيع تغيير الوقت من الإعدادات.`
                : 'مراجعاتك تنتظرك في صفحة اليوم. وتستطيع تفعيل التذكير من الإعدادات.'}
            </p>
            {end === 'yes' && (
              <button type="button" className="link-btn" style={{ justifyContent: 'flex-start', marginTop: 8 }} onClick={() => deliverReminder({ time, sequence: s.reminder.sequence })}>
                افتح ملف التقويم مرة أخرى
              </button>
            )}
          </div>
          <button type="button" className="btn h58" onClick={leave}>
            {fromSettings ? 'رجوع إلى الإعدادات' : 'إلى صفحة اليوم'}
          </button>
        </div>
      </Screen>
    );
  }

  return (
    <Screen>
      <div className="pad" style={{ paddingTop: 56, paddingBottom: 30, display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
        {fromSettings && (
          <button type="button" className="toplink" style={{ marginTop: -12, alignSelf: 'flex-start' }} onClick={leave}>
            رجوع
          </button>
        )}
        {first && (
          <p style={{ margin: '0 0 4px', fontSize: 16, lineHeight: 1.8 }} className="muted">
            حفظت أول حديث.
          </p>
        )}
        <h1 className="h-head" style={{ fontSize: 38, lineHeight: 1.4 }}>
          {fromSettings ? 'متى نذكّرك بالمراجعة؟' : 'متى نذكّرك بمراجعته؟'}
        </h1>
        <p style={{ margin: '8px 0 0', fontSize: 16, lineHeight: 1.8 }} className="muted">
          نضع لك موعدًا واحدًا كل يوم في تقويم جوالك، ولا يظهر فيه نص أي حديث.
        </p>
        <div style={{ marginTop: 18, borderTop: '1px solid var(--line)' }}>
          {TIMES.map((x, i) => (
            <button
              key={x[1]}
              type="button"
              className="pick time-pick"
              aria-pressed={t === i}
              style={{ minHeight: 60 }}
              onClick={() => {
                setT(i);
                setOwn('');
              }}
            >
              <span>{x[0]}</span>
              <span className="time-h">{formatTime(x[1])}</span>
            </button>
          ))}
          <div className="time-own">
            <label htmlFor="tm" style={{ fontSize: 18, fontWeight: 500 }}>
              وقت آخر
            </label>
            <input
              id="tm"
              type="time"
              value={own}
              onChange={(e) => {
                const v = e.target.value;
                setOwn(v);
                setT(v ? -1 : 2);
              }}
            />
          </div>
        </div>
        <h2 style={{ margin: '28px 0 10px', fontSize: 17, fontWeight: 600 }}>كم دقيقة تناسبك في اليوم؟</h2>
        <div className="seg">
          {([5, 10, 15] as Pace[]).map((p) => (
            <button key={p} type="button" aria-pressed={pace === p} onClick={() => setPace(p)}>
              {p}
            </button>
          ))}
        </div>
        <div style={{ flexGrow: 1, minHeight: 24 }} />
        <button type="button" className="btn h58" onClick={ok} disabled={!time}>
          ذكّرني
        </button>
        <button type="button" className="link-btn" style={{ marginTop: 6 }} onClick={no}>
          ليس الآن
        </button>
      </div>
    </Screen>
  );
}
