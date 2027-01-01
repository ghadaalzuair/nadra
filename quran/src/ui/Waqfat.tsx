import { useState } from 'react';
import { topicOf, WAQFAT } from '../core/quran';
import { AyahNo, Cob, Scene, useTitle } from './common';
import { NotFound } from './App';

const TAGS = ['الكل', ...new Set(WAQFAT.map((w) => w.tag))];
let kept = 'الكل'; // يبقى الاختيار عند الرجوع من الوقفة

export function Waqfat() {
  useTitle('وقفات');
  const [tag, setTag] = useState(kept);
  return (
    <main>
      <div className="pad top">
        <h1 className="title">وقفات</h1>
        <p className="sub">آيات نقف عندها: ماذا قال العلماء، وكيف نعيشها</p>
      </div>
      <div className="tags">
        {TAGS.map((t) => (
          <button key={t} type="button" aria-pressed={t === tag} onClick={() => setTag((kept = t))}>
            {t}
          </button>
        ))}
      </div>
      <div className="pad end">
        {WAQFAT.filter((w) => tag === 'الكل' || w.tag === tag).map((w) => (
          <a className="wq" key={w.n} href={`#/waqfa/${w.n}`}>
            <Scene name={w.s} />
            <span className="tx">
              <b>{w.t}</b>
              <span className="q">{w.a}</span>
              <span className="sub">آل عمران {w.n}</span>
            </span>
          </a>
        ))}
      </div>
    </main>
  );
}

export function WaqfaPage({ n }: { n: number }) {
  const w = WAQFAT.find((x) => x.n === n);
  useTitle(w?.t ?? '');
  if (!w) return <NotFound />;
  return (
    <main>
      <Cob to="/waqfat">
        <p className={w.a.length > 220 ? 'q small' : 'q'}>
          {w.a}
          <AyahNo n={w.n} />
        </p>
        <p className="sub">آل عمران، الآية {w.n}</p>
      </Cob>
      <div className="pad end" style={{ paddingTop: 20 }}>
        <h1 className="title">{w.t}</h1>
        <p className="lab">معناها</p>
        <p className="body">{w.m}</p>
        <p className="src">التفسير الميسر</p>
        <p className="lab" style={{ marginTop: 20 }}>
          قال العلماء
        </p>
        <p className="quote say">{w.q}</p>
        <p className="src">
          {w.by}، {w.pg}
        </p>
        <div className="card" style={{ marginTop: 22 }}>
          <h2>كيف أعيشها</h2>
          <ul className="do">
            {w.do.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
          <p className="src" style={{ marginTop: 12 }}>
            تطبيق مقترح، وليس من كلام العلماء.
          </p>
        </div>
        <a className="btn o" href={`#/topic/${topicOf(w.n).id}?a=${w.n}`}>
          تفسير الآية ومقطعها
        </a>
      </div>
    </main>
  );
}
