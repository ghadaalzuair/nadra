import { useState } from 'react';
import { whenDue } from '../../core/arabic';
import { hadithByN } from '../../core/content';
import { REFLECTION_PROMPT, useStore } from '../../data/store';
import { Screen, usePageColor, useTitle } from '../common';
import { go } from '../router';
import { NotFound } from './NotFound';

export function Reflect({ n, first }: { n: number; first: boolean }) {
  usePageColor('#FCE9E3');
  useTitle('الخاطرة');
  const h = hadithByN(n);
  const { item, data, saveReflection } = useStore();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  if (!h) return <NotFound />;
  const due = item(h.id)?.card?.due;

  const next = () => go(data.settings.reminderAsked ? '/today' : `/reminder?first=${first ? 1 : 0}`, { replace: true });
  const save = async () => {
    if (!text.trim()) return next();
    setBusy(true);
    await saveReflection(h.id, text.trim());
    next();
  };

  return (
    <Screen className="pink">
      <div className="pad" style={{ paddingTop: 64, paddingBottom: 40, display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
        <p style={{ margin: 0, fontSize: 17, lineHeight: 1.7 }} className="muted">
          حفظت الحديث.{due ? ` موعد مراجعته ${whenDue(due, new Date())}.` : ''}
        </p>
        <h1 className="h-head" style={{ margin: '16px 0 0', fontSize: 44, lineHeight: 1.45 }}>
          {REFLECTION_PROMPT}
        </h1>
        <label htmlFor="note" style={{ margin: '28px 0 10px', fontSize: 16 }} className="muted">
          خاطرتك، ولا يراها غيرك
        </label>
        <textarea
          id="note"
          className="reflect-area"
          placeholder="اكتب ما خطر لك"
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={4000}
        />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12, marginTop: 20 }}>
          <button type="button" className="btn h58" onClick={save} disabled={busy}>
            احفظها
          </button>
          <button type="button" className="btn outline h58" onClick={next}>
            تخطَّ
          </button>
        </div>
      </div>
    </Screen>
  );
}
