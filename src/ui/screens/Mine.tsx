import { useState } from 'react';
import { ago, stableTitle } from '../../core/arabic';
import { textById } from '../../core/memorizable';
import { SUNAN } from '../../core/sunnah';
import { statusOf } from '../../core/model';
import { useStore } from '../../data/store';
import { Nav, Screen, usePageColor, useTitle } from '../common';
import { saveBackup } from '../backup';
import { SceneTop } from '../Scene';

export function Mine() {
  usePageColor('#FFFFFF', '#3E0418');
  useTitle('حفظي');
  const { data } = useStore();
  const [msg, setMsg] = useState('');
  const counts = { learning: 0, memorized: 0, stable: 0 };
  for (const it of data.items) {
    if (!textById(it.hid)) continue;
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
      <SceneTop name="stars" />
      <div className="pad" style={{ paddingTop: 20, paddingBottom: 6 }}>
        <h1 className="h-head">
          {stableTitle(counts.stable)}
        </h1>
        <p style={{ margin: '6px 0 0', fontSize: 15.5, lineHeight: 1.7 }} className="muted">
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
            <span style={{ fontSize: 16.5, fontWeight: 600 }}>{t}</span>
            <span style={{ fontSize: 15 }} className="muted">
              {v}
            </span>
          </div>
        ))}
        <h2 style={{ margin: '28px 0 8px', fontSize: 16, fontWeight: 600, color: 'var(--red)' }}>آخر خاطرة</h2>
        {last ? (
          <>
            <p style={{ margin: 0, fontSize: 16, lineHeight: 1.8, whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{last.text}</p>
            <p style={{ margin: '4px 0 0', fontSize: 14 }} className="muted">
              {textById(last.hid)?.shortName ?? SUNAN.find((s) => s.id === last.hid)?.title}، {ago(last.at, new Date())}
            </p>
          </>
        ) : (
          <p style={{ margin: 0, fontSize: 15.5, lineHeight: 1.8 }} className="muted">
            لم تكتب خاطرة بعد. تكتبها بعد الحفظ أو من صفحة أي سنّة، ولا يراها غيرك.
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
