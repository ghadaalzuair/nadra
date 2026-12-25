import { useState } from 'react';
import { whenDue } from '../../core/arabic';
import { textByN } from '../../core/memorizable';
import { isSaying } from '../../core/sunnah';
import { REFLECTION_PROMPT, useStore } from '../../data/store';
import { Screen, usePageColor, useTitle } from '../common';
import { go } from '../router';
import { SceneTop } from '../Scene';
import { sceneOf } from '../scenes';
import { NotFound } from './NotFound';

export function Reflect({ n, first }: { n: number; first: boolean }) {
  usePageColor('#FFFFFF');
  useTitle('الخاطرة');
  const h = textByN(n);
  const { item, data, saveReflection } = useStore();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  if (!h) return <NotFound />;
  const due = item(h.id)?.card?.due;

  const next = () => go(data.settings.reminderAsked ? '/today' : `/reminder?first=${first ? 1 : 0}`, { replace: true });
  const save = async () => {
    if (!text.trim()) return next();
    setBusy(true);
    await saveReflection(h.id, text.trim(), isSaying(h.n) ? 'متى ستقوله اليوم؟' : undefined);
    next();
  };

  return (
    <Screen>
      <SceneTop name={sceneOf(h.n)} />
      <div className="pad" style={{ paddingTop: 20, paddingBottom: 40, display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
        <p style={{ margin: 0, fontSize: 15.5, lineHeight: 1.7 }} className="muted">
          {isSaying(h.n) ? 'حفظته.' : 'حفظت الحديث.'}{due ? ` موعد مراجعته ${whenDue(due, new Date())}.` : ''}
        </p>
        <h1 className="h-head" style={{ margin: '6px 0 0' }}>
          {isSaying(h.n) ? 'متى ستقوله اليوم؟' : REFLECTION_PROMPT}
        </h1>
        <label htmlFor="note" style={{ margin: '18px 0 8px', fontSize: 15 }} className="muted">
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
