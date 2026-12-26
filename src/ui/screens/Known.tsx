import { useState } from 'react';
import { reviewButton } from '../../core/arabic';
import { HADITHS } from '../../core/content';
import { useStore, writeSession } from '../../data/store';
import { Screen, usePageColor, useTitle } from '../common';
import { go } from '../router';
import { Scene } from '../Scene';
import { sceneOf } from '../scenes';

export function Known() {
  usePageColor('#FFFFFF');
  useTitle('ما حفظته من قبل');
  const { data, markKnown } = useStore();
  const already = new Set(data.items.filter((i) => i.status === 'review').map((i) => i.hid));
  const [on, setOn] = useState<string[]>([]);
  const n = on.length;

  const start = async () => {
    await markKnown(on);
    const due = on.filter((hid) => !already.has(hid));
    if (due.length === 0) return go('/mine', { replace: true });
    writeSession({ queue: due, index: 0, from: 'known' });
    go('/review', { replace: true });
  };

  return (
    <Screen>
      <div className="pad" style={{ paddingTop: 18 }}>
        <h1 className="h-head">
          أي هذه الأحاديث حفظت؟
        </h1>
        <p style={{ margin: '8px 0 0', fontSize: 13.5, lineHeight: 1.8 }} className="muted">
          اختر ما تذكره ولو قليلًا. سنراجعها معك، ونبدأ بما نسيته.
        </p>
      </div>
      <div className="pad grow" style={{ paddingTop: 18, paddingBottom: 16 }}>
        {HADITHS.filter((h) => !already.has(h.id)).map((h) => {
          const y = on.includes(h.id);
          return (
            <button
              key={h.id}
              type="button"
              className="pick"
              aria-pressed={y}
              onClick={() => setOn(y ? on.filter((x) => x !== h.id) : [...on, h.id])}
            >
              <Scene name={sceneOf(h.n)} className="thumb" />
              <span className="pick-t">{h.shortName}</span>
              <span style={{ fontSize: 12.5, color: 'var(--red)', flex: 'none' }}>{y ? 'حفظته' : ''}</span>
            </button>
          );
        })}
      </div>
      <div className="pad sticky-bottom" style={{ paddingBottom: 30 }}>
        {n > 0 ? (
          <button type="button" className="btn h58" onClick={start}>
            {reviewButton(n)}
          </button>
        ) : (
          <p style={{ margin: '0 0 4px', fontSize: 13.5, lineHeight: 1.8 }} className="muted">
            اختر حديثًا واحدًا على الأقل.
          </p>
        )}
        <button type="button" className="link-btn" style={{ marginTop: 6 }} onClick={() => go(`/h/${(HADITHS.find((h) => !data.items.some((i) => i.hid === h.id)) ?? HADITHS[0]).n}`, { replace: true })}>
          لا أذكر، أبدأ من جديد
        </button>
      </div>
    </Screen>
  );
}
