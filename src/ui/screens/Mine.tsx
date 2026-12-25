import { useState } from 'react';
import { ago, stableTitle } from '../../core/arabic';
import { hadithById } from '../../core/content';
import { statusOf } from '../../core/model';
import { useStore } from '../../data/store';
import { Nav, Screen, usePageColor, useTitle } from '../common';
import { saveBackup } from '../backup';

export function Mine() {
  usePageColor('#FFFFFF', '#9C1237');
  useTitle('أحاديثي');
  const { data } = useStore();
  const [msg, setMsg] = useState('');
  const counts = { learning: 0, memorized: 0, stable: 0 };
  for (const it of data.items) {
    if (!hadithById(it.hid)) continue;
    const s = statusOf(it, data.events);
    if (s !== 'new') counts[s]++;
  }
  const last = data.reflections.slice().sort((a, b) => b.at.localeCompare(a.at))[0];

  const backup = () => {
    saveBackup(data);
    setMsg('حُفظت النسخة في ملف على جهازك. احتفظ به في مكان آمن، ففيه خواطرك.');
  };

  return (
    <Screen>
      <div className="pad" style={{ background: 'var(--red)', color: '#fff', paddingTop: 56, paddingBottom: 30 }}>
        <h1 className="h-head" style={{ fontSize: 38, lineHeight: 1.4 }}>
          {stableTitle(counts.stable)}
        </h1>
        <p style={{ margin: '6px 0 0', fontSize: 17, lineHeight: 1.7, color: '#FFDCD3' }}>
          {counts.stable > 0 ? 'تذكّرتها بعد شهر أو أكثر من آخر مراجعة' : 'يثبت الحديث إذا تذكّرته بعد شهر أو أكثر من آخر مراجعة'}
        </p>
      </div>
      <div className="pad grow" style={{ paddingTop: 14, display: 'flex', flexDirection: 'column' }}>
        {(
          [
            ['أتعلّمها', counts.learning],
            ['حفظتها وأراجعها', counts.memorized],
            ['ثبتت', counts.stable],
          ] as const
        ).map(([t, v]) => (
          <div key={t} className="mine-row">
            <span style={{ fontSize: 19, fontWeight: 600 }}>{t}</span>
            <span style={{ fontSize: 16 }} className="muted">
              {v}
            </span>
          </div>
        ))}
        <h2 style={{ margin: '28px 0 8px', fontSize: 18, fontWeight: 600, color: 'var(--red)' }}>آخر خاطرة</h2>
        {last ? (
          <>
            <p style={{ margin: 0, fontSize: 18, lineHeight: 1.8, whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{last.text}</p>
            <p style={{ margin: '4px 0 0', fontSize: 15 }} className="muted">
              {hadithById(last.hid)?.shortName}، {ago(last.at, new Date())}
            </p>
          </>
        ) : (
          <p style={{ margin: 0, fontSize: 17, lineHeight: 1.8 }} className="muted">
            لم تكتب خاطرة بعد. تكتبها بعد حفظ كل حديث، ولا يراها غيرك.
          </p>
        )}
        <div style={{ flexGrow: 1, minHeight: 24 }} />
        {msg && (
          <p className="status-msg" role="status">
            {msg}
          </p>
        )}
        <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 14 }}>
          <button type="button" className="toplink" style={{ minHeight: 48, fontWeight: 500 }} onClick={backup}>
            نسخة احتياطية
          </button>
          <a href="#/settings" className="toplink" style={{ minHeight: 48, fontWeight: 500 }}>
            الإعدادات
          </a>
        </div>
      </div>
      <Nav active="mine" />
    </Screen>
  );
}
