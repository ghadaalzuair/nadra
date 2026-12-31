// مقدمة قصيرة عند فتح التطبيق: اسم نضرة يشع منه النور، وتحته الحديث الذي منه الاسم ومعناه. ثلاث ثوانٍ، ولمسة تتخطاها.


import { useEffect, useState } from 'react';
import logo from '../assets/logo-white-for-red.svg?raw';
import { seerahItem } from '../core/seerah';

const KEY = 'nadra-intro';
const HOLD = 2800;
const FADE = 320;

// حروف الشعار نفسه بلا تغيير، والضوء حولها
const INK = [...logo.matchAll(/<path d="([^"]+)"/g)][1][1];
const Word = ({ className }: { className: string }) => (
  <svg viewBox="-469 -581 2248 1449" className={className}>
    <path d={INK} />
  </svg>
);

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
        <i className="intro-halo" />
        <Word className="intro-far" />
        <Word className="intro-near" />
        <Word className="intro-word" />
      </span>
      {q && (
        <span className="intro-text">
          <span className="intro-hadith">«{q.v}»</span>
          <span className="intro-mean">دعا ﷺ بنضارة الوجه وحُسنه لمن حفظ حديثه وبلّغه.</span>
        </span>
      )}
    </button>
  );
}
