// مقدمة قصيرة عند فتح التطبيق: اسم نضرة مكتوب وحده، ثم يطلع منه شعاع الشعار نفسه، وتحته الحديث الذي منه الاسم ومعناه.
// نحو أربع ثوانٍ ونصف، ولمسة تتخطاها.


import { useEffect, useRef, useState } from 'react';
import logo from '../assets/logo-red-for-white.svg?raw';
import { seerahItem } from '../core/seerah';

const KEY = 'nadra-intro';
const HOLD = 4200;
const FADE = 320;
/** متى يبدأ الشعاع، وكم يأخذ حتى يكتمل. */
const RAY_AT = 750;
const RAY_FOR = 1500;

// الشعار نفسه بلا تغيير: الشعاع ثم الحروف
const [RAY, INK] = [...logo.matchAll(/<path d="([^"]+)"/g)].map((m) => m[1]);
// شعاع الشعار هو الحروف ممتدة في هذا الاتجاه
const DX = -525;
const DY = 958;
const EDGES = INK.split('M')
  .slice(1)
  .flatMap((sub) => {
    const n = (sub.match(/-?[\d.]+/g) ?? []).map(Number);
    const at = (i: number) => [n[(i * 2) % n.length], n[(i * 2 + 1) % n.length]] as const;
    return Array.from({ length: n.length / 2 }, (_, i) => {
      const [a, b] = [at(i), at(i + 1)];
      // اتجاه واحد لكل القطع حتى تتّحد في شكل واحد
      return (b[0] - a[0]) * DY - (b[1] - a[1]) * DX > 0 ? ([a, b] as const) : ([b, a] as const);
    });
  });
/** الشعاع عند جزء من طوله، من صفر إلى واحد. */
const rayPath = (t: number) =>
  EDGES.map(([[x, y], [z, w]]) => `M${x} ${y}L${z} ${w}L${(z + DX * t).toFixed(1)} ${(w + DY * t).toFixed(1)}L${(x + DX * t).toFixed(1)} ${(y + DY * t).toFixed(1)}Z`).join('');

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

  const ray = useRef<SVGPathElement>(null);
  useEffect(() => {
    if (!ray.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const from = performance.now() + RAY_AT;
    let id = 0;
    const step = () => {
      const t = Math.min(1, Math.max(0, (performance.now() - from) / RAY_FOR));
      ray.current?.setAttribute('d', t === 1 ? RAY : rayPath(1 - (1 - t) ** 3));
      if (t < 1) id = requestAnimationFrame(step);
    };
    step();
    return () => cancelAnimationFrame(id);
  }, []);

  if (on === 'gone') return null;
  const q = seerahItem('KNW-96')?.texts[0];
  return (
    <button type="button" className={`intro ${on}`} aria-label="تخطَّ المقدمة" onClick={() => setOn('out')}>
      <span className="intro-logo" aria-hidden="true">
        <i className="intro-halo" />
        <svg viewBox="-469 -581 2248 1449">
          <defs>
            <linearGradient id="intro-ray" gradientUnits="userSpaceOnUse" x1="0" y1="-575" x2="0" y2="862">
              <stop offset="0" stopColor="#9C1237" stopOpacity=".34" />
              <stop offset="1" stopColor="#9C1237" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path ref={ray} d={RAY} fill="url(#intro-ray)" />
          <path d={INK} fill="#9C1237" />
        </svg>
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
