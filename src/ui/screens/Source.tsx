import type { ReactNode } from 'react';
import { hadithByN, numberRuns, referenceLines } from '../../core/content';
import { usePageColor, useTitle } from '../common';
import { LensScreen, SearchLink } from '../Find';
import { back } from '../router';
import { SceneTop } from '../Scene';
import { sceneOf } from '../scenes';
import { NotFound } from './NotFound';
import { REPO_URL } from '../../config';

export function Source({ n }: { n: number }) {
  usePageColor('#FFFFFF');
  const h = hadithByN(n);
  useTitle(h ? `مصدر: ${h.shortName}` : '');
  if (!h) return <NotFound />;
  const fetched = new Date(h.fetchedAt).toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', { year: 'numeric', month: 'long', day: 'numeric' });
  const report =
    `${REPO_URL}/issues/new?title=` +
    encodeURIComponent(`خطأ في الحديث ${h.n} (HadeethEnc ${h.id})`) +
    '&body=' +
    encodeURIComponent(`الحديث: ${h.title}\nرقمه في الموسوعة: ${h.id}\n${h.url}\n\nما الخطأ؟\n`);

  return (
    <LensScreen>
      <SceneTop name={sceneOf(h.n)}>
        <button type="button" className="pill" onClick={() => back(`/h/${h.n}`)}>
          رجوع إلى الحديث
        </button>
        <SearchLink />
      </SceneTop>
      <div className="pad" style={{ paddingTop: 20, paddingBottom: 6 }}>
        <h1 className="h-head">
          {h.grade}
        </h1>
        {h.attribution && (
          <p style={{ margin: '6px 0 0', fontSize: 14, lineHeight: 1.7 }} className="muted">
            {h.attribution}
          </p>
        )}
      </div>
      <div className="pad" style={{ paddingTop: 10, display: 'flex', flexDirection: 'column', fontSize: 14, lineHeight: 1.6 }}>
        {referenceLines(h.reference).map((r, i) => (
          <div key={i} className="src-row">
            <span className="muted">{r.book}</span>
            {r.rest && <b className="src-val">{ltr(r.rest)}</b>}
          </div>
        ))}
        <div className="src-row">
          <span className="muted">رقمه في الموسوعة</span>
          <a className="src-val" href={h.url} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 600 }}>
            {h.id}
          </a>
        </div>
        <div className="src-row">
          <span className="muted">نُقل منها في</span>
          <b className="src-val">{fetched}</b>
        </div>
        <p style={{ margin: '18px 0 0', fontSize: 13.5, lineHeight: 1.75 }}>
          <b style={{ fontWeight: 600 }}>لم يراجعه مختص بعد.</b> النص والدرجة والتخريج والشرح منقولة حرفيًا من{' '}
          <a href="https://hadeethenc.com" target="_blank" rel="noopener noreferrer">
            HadeethEnc.com
          </a>
          ، موسوعة الأحاديث النبوية.
        </p>
      </div>
      <div style={{ flexGrow: 1, minHeight: 24 }} />
      <div className="pad" style={{ paddingBottom: 40 }}>
        <a className="btn outline" style={{ minHeight: 46, fontSize: 14 }} href={report} target="_blank" rel="noopener noreferrer">
          أبلغ عن خطأ
        </a>
      </div>
    </LensScreen>
  );
}

/** أرقام الجزء والصفحة مثل «(1/ 12)» تُعرض من اليسار كما كُتبت، بلا تغيير في النص. */
function ltr(text: string): ReactNode[] {
  return numberRuns(text).map((p, i) =>
    p.ltr ? (
      <bdi key={i} dir="ltr">
        {p.text}
      </bdi>
    ) : (
      p.text
    ),
  );
}
