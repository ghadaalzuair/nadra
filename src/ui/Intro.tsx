// مقدمة قصيرة عند فتح التطبيق: يُكتب اسم نضرة، وتحته الحديث الذي منه الاسم ومعناه. ثلاث ثوانٍ، ولمسة تتخطاها.

import { useEffect, useState } from 'react';
import logo from '../assets/logo-white-for-red.svg?raw';
import { seerahItem } from '../core/seerah';

const KEY = 'nadra-intro';
const HOLD = 3000;
const FADE = 320;
const VIEW = '-469 -581 2248 1449';

// الشعار نفسه بلا تغيير: الضوء، ثم الحروف وفيها النقاط الأربع أولًا
const [light, ink] = [...logo.matchAll(/<path d="([^"]+)"/g)].map((m) => m[1]);
const parts = ink.split(/(?=M)/);
const DOTS = [parts[3], parts[1], parts[0], parts[2]];
const LETTERS = parts.slice(4).join('');
// مسار القلم فوق الحروف، من اليمين إلى اليسار
const PEN = [
  'M1700 -300C1770 -190 1770 -45 1690 -45L1450 -45C1440 -190 1480 -350 1400 -345L1240 -330C1000 -315 935 -270 935 -45L650 -45',
  'M670 -290C710 -150 740 -40 680 30C600 150 380 300 140 430',
  'M390 -330C300 -330 110 -160 90 -45L380 -45C400 -130 390 -240 385 -330',
];

/** تظهر مع كل فتح، لا مع إعادة التحميل التي يصنعها التحديث بعد الفتح بلحظات. */
function due(): boolean {
  try {
    const last = Number(sessionStorage.getItem(KEY));
    sessionStorage.setItem(KEY, String(Date.now()));
    return !(Date.now() - last < 60_000);
  } catch {
    return true;
  }
}
const SHOW = due();

export function Intro() {
  const [on, setOn] = useState<'in' | 'out' | 'gone'>(SHOW ? 'in' : 'gone');

  useEffect(() => {
    if (on === 'gone') return;
    const t = setTimeout(() => setOn(on === 'in' ? 'out' : 'gone'), on === 'in' ? HOLD : FADE);
    return () => clearTimeout(t);
  }, [on]);

  if (on === 'gone') return null;
  const q = seerahItem('KNW-96')?.texts[0];
  return (
    <button type="button" className={`intro ${on}`} aria-label="تخطَّ المقدمة" onClick={() => setOn('out')}>
      <span className="intro-logo" aria-hidden="true">
        <svg viewBox={VIEW} className="intro-light">
          <defs>
            <linearGradient id="intro-g" gradientUnits="userSpaceOnUse" x1="0" y1="-575" x2="0" y2="862">
              <stop offset="0" stopColor="#fff" stopOpacity=".5" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={light} fill="url(#intro-g)" />
        </svg>
        <svg viewBox={VIEW}>
          <clipPath id="intro-c">
            <path d={LETTERS} />
          </clipPath>
          <g clipPath="url(#intro-c)" fill="none" stroke="#fff" strokeWidth="190">
            {PEN.map((d) => (
              <path key={d} d={d} pathLength={1} className="intro-pen" />
            ))}
          </g>
          <path d={LETTERS} fill="#fff" className="intro-full" />
          {DOTS.map((d) => (
            <path key={d} d={d} fill="#fff" className="intro-dot" />
          ))}
        </svg>
      </span>
      {q && (
        <span className="intro-text">
          <span className="intro-hadith">«{q.v}»</span>
          <span className="intro-mean">دعا ﷺ بنضارة الوجه وحُسنه لمن حفظ حديثه وبلّغه.</span>
          <span className="intro-src">{q.p}</span>
        </span>
      )}
    </button>
  );
}
