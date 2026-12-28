import { statusOf } from '../../core/model';
import { SUNAN, chapterOf, sayingOf, sunnahByNumber, sunnahNumber } from '../../core/sunnah';
import { SUNNAH_CLIPS } from '../../core/seerah';
import { useStore } from '../../data/store';
import { ClipCard } from '../Clip';
import { Points } from '../Learn';
import { Back, Nav, usePageColor, useShow, useTitle } from '../common';
import { LensScreen, SearchLink } from '../Find';
import { back, go } from '../router';
import { Scene, SceneTop } from '../Scene';
import { sunnahScene } from '../sunnahScenes';
import { NotFound } from './NotFound';

const PLAIN = ['الفعل', 'القول', 'الفعل والقول'];

export function SunnahPage({ n }: { n: number }) {
  usePageColor('#FFFFFF');
  const s = sunnahByNumber(n);
  useTitle(s?.title ?? '');
  const { data, item, startLearning } = useStore();
  const show = useShow();
  if (!s) return <NotFound />;
  const next = SUNAN[SUNAN.indexOf(s) + 1];
  const source = s.facts.find(([k]) => k.startsWith('المصدر'))![1];

  const memorize = async (hid: string, num: number) => {
    if (!item(hid)) await startLearning(hid);
    go(`/memorize/${num}`);
  };

  return (
    <LensScreen>
      <SceneTop name={sunnahScene(n)}>
        <Back onClick={() => back(`/sira/follow/${chapterOf(s)}`)} />
        <SearchLink />
      </SceneTop>
      <div className="pad grow" style={{ paddingTop: 20, paddingBottom: 30 }}>
        <h1 className="h-head">{s.title}</h1>
        {s.texts.map((t, i) => {
          const h = sayingOf(s, i);
          const st = h ? statusOf(item(h.id), data.events) : null;
          return (
            <section key={t.k} className={t.say ? 'say' : ''}>
              {!PLAIN.includes(t.k) && <h2 className="extra-h say-k">{t.k}</h2>}
              <p className={t.say ? 'hadith-text' : 'act'}>{show(t.v)}</p>
              {h && (
                <button type="button" className="btn h58" style={{ marginTop: 14 }} onClick={() => memorize(h.id, h.n)}>
                  {st === 'new' ? 'احفظه' : st === 'learning' ? 'أكمل حفظه' : 'تمرّن على حفظه'}
                </button>
              )}
            </section>
          );
        })}
        {s.practice && (
          <div className="practice">
            <small>تطبيق مقترح، وليس من النص</small>
            <b>{s.practice}</b>
          </div>
        )}
        {SUNNAH_CLIPS[s.id]?.points && <Points points={SUNNAH_CLIPS[s.id].points!} />}
        {SUNNAH_CLIPS[s.id] && <ClipCard clip={SUNNAH_CLIPS[s.id]} scene={sunnahScene(n)} />}
        <details className="facts">
          <summary>
            {source}
            <span>الراوي والدرجة</span>
          </summary>
          {s.facts.map(([k, v]) => (
            <div key={k} className="src-row">
              <span className="muted">{k}</span>
              <span className="src-val">{v}</span>
            </div>
          ))}
          <div className="src-row">
            <span className="muted">افتح الموضع</span>
            <span className="src-val">
              {s.places.map(([t, u]) => (
                <a key={u} href={`https://shamela.ws/book/${u}`} target="_blank" rel="noopener noreferrer" style={{ marginInlineStart: 14 }}>
                  {t}
                </a>
              ))}
            </span>
          </div>
          <p className="muted" style={{ margin: '12px 0 16px', fontSize: 12.5, lineHeight: 1.7 }}>
            لم يراجعه مختص بعد. طوبق النص على نسخة رقمية من الكتاب.
          </p>
        </details>
        {next && (
          <a href={`#/sunnah/${sunnahNumber(next)}`} className="next-row">
            <Scene name={sunnahScene(sunnahNumber(next))} className="next-scene" />
            <span>
              <small className="muted">التالي</small>
              <b>{next.title}</b>
            </span>
          </a>
        )}
      </div>
      <Nav active="sira" />
    </LensScreen>
  );
}
