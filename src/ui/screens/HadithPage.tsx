import { hadithByN } from '../../core/content';
import { useStore } from '../../data/store';
import { Back, usePageColor, useShow, useTitle } from '../common';
import { LensScreen, SearchLink } from '../Find';
import { back, go } from '../router';
import { SceneTop } from '../Scene';
import { sceneOf } from '../scenes';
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
    <LensScreen>
      <SceneTop name={sceneOf(h.n)}>
        <Back onClick={() => back('/library')} />
        <button type="button" className="pill" onClick={() => updateSettings({ diacritics: !marks })}>
          {marks ? 'إخفاء التشكيل' : 'إظهار التشكيل'}
        </button>
        <SearchLink />
      </SceneTop>
      <div className="pad" style={{ paddingTop: 20, paddingBottom: 26 }}>
        <h1 className="h-head">{h.shortName}</h1>
        <p style={{ margin: '0 0 16px', fontSize: 12.5 }} className="muted">
          الحديث {h.n}
        </p>
        {h.intro && (
          <p style={{ margin: '0 0 12px', fontSize: 13.5, lineHeight: 1.7 }} className="muted">
            {show(h.intro.trim())}
          </p>
        )}
        <p className="hadith-text">{show(h.body.trim())}</p>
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
        <p style={{ margin: 0, fontSize: 12.5, lineHeight: 1.6 }} className="muted">
          من موسوعة الأحاديث النبوية HadeethEnc.com
        </p>
        <div style={{ flexGrow: 1 }} />
        <div className="sticky-cta">
          <button type="button" className="btn" onClick={memorize}>
            {it?.status === 'review' ? 'تمرّن على حفظه' : it?.status === 'learning' ? 'أكمل حفظه' : 'احفظ هذا الحديث'}
          </button>
        </div>
      </div>
    </LensScreen>
  );
}
