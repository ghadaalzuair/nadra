import { useState } from 'react';
import { topicOf, WAQFAT } from '../core/quran';
import { AyahNo, Scene, Top, useTitle } from './common';
import { NotFound } from './App';
import { Finder } from './Find';

const TAGS = ['الكل', ...new Set(WAQFAT.map((w) => w.tag))];
let kept = 'الكل'; // يبقى الاختيار عند الرجوع من الوقفة

export function Waqfat() {
  useTitle('وقفات');
  const [tag, setTag] = useState(kept);
  return (
    <main>
      <Finder
        placeholder="ابحث في الوقفات"
        scope={{ has: (h) => h.kind === 'waqfa', here: 'في الوقفات', rest: 'في القرآن' }}
        top={
          <div className="pad" style={{ paddingTop: 'calc(20px + env(safe-area-inset-top))' }}>
            <h1 className="h-head">وقفات</h1>
            <p className="sub">ماذا قال العلماء في الآية، وكيف نعيشها</p>
          </div>
        }
      >
        <div className="tags">
          {TAGS.map((t) => (
            <button key={t} type="button" aria-pressed={t === tag} onClick={() => setTag((kept = t))}>
              {t}
            </button>
          ))}
        </div>
        <div className="pad" style={{ paddingBottom: 24 }}>
          {WAQFAT.filter((w) => tag === 'الكل' || w.tag === tag).map((w) => (
            <a className="lib-row" key={w.n} href={`#/waqfa/${w.n}`}>
              <Scene name={w.s} className="thumb" />
              <span className="lib-t">
                <b>{w.t}</b>
                <small>
                  <span>آل عمران {w.n}</span>
                  <span className="kind">{w.tag}</span>
                </small>
              </span>
            </a>
          ))}
        </div>
      </Finder>
    </main>
  );
}

export function WaqfaPage({ n }: { n: number }) {
  const w = WAQFAT.find((x) => x.n === n);
  useTitle(w?.t ?? '');
  if (!w) return <NotFound />;
  return (
    <main>
      <Top to="/waqfat" scene={w.s} />
      <div className="pad" style={{ paddingTop: 20, paddingBottom: 28 }}>
        <h1 className="h-head">{w.t}</h1>
        <p className="sub">آل عمران، الآية {w.n}</p>
        <p className="q" style={{ marginTop: 12 }}>
          {w.a}
          <AyahNo n={w.n} />
        </p>
        <h2 className="extra-h" style={{ marginTop: 16 }}>
          معناها
        </h2>
        <p className="extra-p" style={{ marginTop: 4 }}>
          {w.m}
        </p>
        <p className="src">التفسير الميسر</p>
        <h2 className="extra-h" style={{ marginTop: 22 }}>
          قال العلماء
        </h2>
        <p className="quote">{w.q}</p>
        <p className="src" style={{ marginTop: 8 }}>
          {w.by}، {w.pg}
        </p>
        <div className="practice">
          <h2 className="extra-h">كيف أعيشها</h2>
          <ul className="do">
            {w.do.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
          <small style={{ marginTop: 12 }}>تطبيق مقترح، وليس من كلام العلماء.</small>
        </div>
        <div className="stack">
          <a className="btn outline" href={`#/topic/${topicOf(w.n).id}?a=${w.n}`}>
            تفسير الآية ومقطعها
          </a>
        </div>
      </div>
    </main>
  );
}
