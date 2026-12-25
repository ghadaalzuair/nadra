import { hadithByN } from '../../core/content';
import { useStore } from '../../data/store';
import { Screen, usePageColor, useShow, useTitle } from '../common';
import { back, go } from '../router';
import { NotFound } from './NotFound';

export function HadithPage({ n }: { n: number }) {
  usePageColor('#FFFFFF');
  const h = hadithByN(n);
  useTitle(h?.shortName ?? '');
  const { data, item, updateSettings, startLearning } = useStore();
  const show = useShow();
  if (!h) return <NotFound />;
  const it = item(h.id);
  const marks = data.settings.diacritics;

  const memorize = async () => {
    if (!it) await startLearning(h.id);
    go(`/memorize/${h.n}`);
  };

  return (
    <Screen>
      <div className="topbar pad" style={{ paddingTop: 44 }}>
        <button type="button" className="toplink" onClick={() => back('/today')}>
          رجوع
        </button>
        <button type="button" className="toplink" style={{ fontWeight: 500 }} onClick={() => updateSettings({ diacritics: !marks })}>
          {marks ? 'إخفاء التشكيل' : 'إظهار التشكيل'}
        </button>
      </div>
      <div className="pad" style={{ paddingTop: 18, paddingBottom: 26 }}>
        {h.intro && (
          <p style={{ margin: '0 0 12px', fontSize: 16, lineHeight: 1.7 }} className="muted">
            {show(h.intro.trim())}
          </p>
        )}
        <h1 className="hadith-text">{show(h.body.trim())}</h1>
        <a href={`#/h/${h.n}/source`} className="source-row">
          <span style={{ color: 'var(--ink)' }}>
            <b style={{ fontWeight: 600 }}>{h.grade}</b>
            {h.attribution ? `، ${h.attribution}` : ''}
          </span>
          <span style={{ fontWeight: 500, flex: 'none' }}>المصدر</span>
        </a>
      </div>
      <div className="pad hadith-extra">
        {h.words_meanings.length > 0 && (
          <section>
            <h2 className="extra-h">معاني الكلمات</h2>
            {h.words_meanings.map((w, i) => (
              <p key={i} className="extra-p">
                <b style={{ fontWeight: 600 }}>{w.word.trim()}:</b> {w.meaning.trim()}
              </p>
            ))}
          </section>
        )}
        {h.explanation && (
          <section>
            <h2 className="extra-h">الشرح</h2>
            {h.explanation
              .split(/\n+/)
              .filter((p) => p.trim())
              .map((p, i) => (
                <p key={i} className="extra-p">
                  {p.trim()}
                </p>
              ))}
          </section>
        )}
        {h.hints.length > 0 && (
          <section>
            <h2 className="extra-h">من فوائد الحديث</h2>
            <ul className="extra-ul">
              {h.hints.map((p, i) => (
                <li key={i}>{p.trim()}</li>
              ))}
            </ul>
          </section>
        )}
        <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6 }} className="muted">
          من موسوعة الأحاديث النبوية HadeethEnc.com
        </p>
        <div style={{ flexGrow: 1 }} />
        <div className="sticky-cta">
          <button type="button" className="btn" onClick={memorize}>
            {it?.status === 'review' ? 'تمرّن على حفظه' : it?.status === 'learning' ? 'أكمل حفظه' : 'احفظ هذا الحديث'}
          </button>
        </div>
      </div>
    </Screen>
  );
}
