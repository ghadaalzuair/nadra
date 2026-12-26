import { useState } from 'react';
import { ago } from '../../core/arabic';
import { statusOf } from '../../core/model';
import { SUNAN, chapterOf, sayingOf, sunnahByNumber, sunnahNumber } from '../../core/sunnah';
import { SUNNAH_CLIPS } from '../../core/seerah';
import { useStore } from '../../data/store';
import { ClipCard } from '../Clip';
import { Screen, usePageColor, useShow, useTitle } from '../common';
import { back, go } from '../router';
import { Scene, SceneTop } from '../Scene';
import { sunnahScene } from '../sunnahScenes';
import { NotFound } from './NotFound';

const PROMPT = 'ما الذي وقفتُ عنده؟';
const PLAIN = ['الفعل', 'القول', 'الفعل والقول'];

export function SunnahPage({ n }: { n: number }) {
  usePageColor('#FFFFFF');
  const s = sunnahByNumber(n);
  useTitle(s?.title ?? '');
  const { data, item, startLearning, saveReflection } = useStore();
  const show = useShow();
  const [text, setText] = useState('');
  const [msg, setMsg] = useState('');
  if (!s) return <NotFound />;
  const next = SUNAN[SUNAN.indexOf(s) + 1];
  const notes = data.reflections.filter((r) => r.hid === s.id || r.hid.startsWith(`${s.id}/`)).sort((a, b) => b.at.localeCompare(a.at));
  const source = s.facts.find(([k]) => k.startsWith('المصدر'))![1];

  const memorize = async (hid: string, num: number) => {
    if (!item(hid)) await startLearning(hid);
    go(`/memorize/${num}`);
  };
  const save = async () => {
    if (!text.trim()) return;
    try {
      await saveReflection(s.id, text.trim(), PROMPT);
      setText('');
      setMsg('حُفظت في جوالك.');
    } catch {
      setMsg('لم تُحفظ. نصك باقٍ هنا، أعد المحاولة.');
    }
  };

  return (
    <Screen>
      <SceneTop name={sunnahScene(n)}>
        <button type="button" className="pill" onClick={() => back(`/sira/follow/${chapterOf(s)}`)}>
          رجوع
        </button>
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
          <p className="muted" style={{ margin: '12px 0 16px', fontSize: 13.5, lineHeight: 1.7 }}>
            لم يراجعه مختص بعد. طوبق النص على نسخة رقمية من الكتاب.
          </p>
        </details>
        <h2 className="extra-h" style={{ marginTop: 24 }}>
          {PROMPT}
        </h2>
        <textarea className="reflect-area" style={{ minHeight: 116, marginTop: 10 }} aria-label={PROMPT} placeholder="اكتب ما خطر لك، ولا يراه غيرك" value={text} onChange={(e) => setText(e.target.value)} maxLength={4000} />
        <button type="button" className="btn outline h58" style={{ marginTop: 10 }} onClick={save} disabled={!text.trim()}>
          احفظ التأمل
        </button>
        {msg && (
          <p className="status-msg" role="status">
            {msg}
          </p>
        )}
        {notes.map((r) => (
          <p key={r.id ?? r.at} className="note" style={{ whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>
            {r.text}
            <small className="muted" style={{ display: 'block', fontSize: 13.5 }}>
              {ago(r.at, new Date())}
            </small>
          </p>
        ))}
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
    </Screen>
  );
}
