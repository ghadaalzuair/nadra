// مقدمة قصيرة عند فتح التطبيق: اسم نضرة حوله نور وردي هادئ، وتحته الحديث الذي منه الاسم ومعناه.
// نحو أربع ثوانٍ ونصف، ولمسة تتخطاها.

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import logo from '../assets/logo-red-for-white.svg?raw';
import { seerahItem } from '../core/seerah';

const KEY = 'nadra-intro';
const HOLD = 4200;
const FADE = 320;

// حروف الشعار نفسه بلا تغيير، والنور حولها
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

  // الحديث ومعناه يبدآن مع كلمة «نضرة» وينتهيان معها، أيًّا كان رسم الخط على الجهاز
  const text = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const fit = () => {
      const box = text.current;
      for (const line of box ? ([...box.children] as HTMLElement[]) : []) {
        line.style.fontSize = '';
        // مرتان: بعض المتصفحات تقرّب عرض الحروف عند كل حجم
        for (let i = 0; i < 2; i++) {
          const size = parseFloat(getComputedStyle(line).fontSize);
          line.style.fontSize = `${(size * box!.clientWidth) / line.offsetWidth}px`;
        }
      }
    };
    fit();
    // قد يصل الخط بعد أول رسم
    document.fonts?.load('400 12px "IBM Plex Sans Arabic"', 'نضر').then(fit, () => {});
    document.fonts?.ready.then(fit);
    addEventListener('resize', fit);
    return () => removeEventListener('resize', fit);
  }, []);

  if (on === 'gone') return null;
  const q = seerahItem('KNW-96')?.texts[0];
  return (
    <button type="button" className={`intro ${on}`} aria-label="تخطَّ المقدمة" onClick={() => setOn('out')}>
      <span className="intro-logo" aria-hidden="true">
        <i className="intro-halo" />
        <Word className="intro-near" />
        <Word className="intro-word" />
      </span>
      {q && (
        <span className="intro-text" ref={text}>
          <span className="intro-hadith">«{q.v}»</span>
          <span className="intro-mean">دعا ﷺ بنضارة الوجه وحُسنه لمن حفظ حديثه وبلّغه.</span>
        </span>
      )}
    </button>
  );
}
