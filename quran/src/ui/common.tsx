import { useEffect, useRef, useState, type ReactNode } from 'react';
import { APP_NAME } from '../config';
import { arDigits, channelOf, clock, type Ayah, type Clip, type Lesson } from '../core/quran';
import { planToday } from '../core/model';
import { useStore } from '../data/store';
import { back } from './router';
import { SCENES } from './scenes';
import { setArt, useArt } from './look';

export function useTitle(t: string) {
  useEffect(() => {
    document.title = t ? `${t} · ${APP_NAME}` : APP_NAME;
  }, [t]);
}

export const noDot = (s: string) => s.replace(/\.$/, '');

export const Scene = ({ name, className = '' }: { name: string; className?: string }) => (
  <span className={`scene ${className}`} aria-hidden="true">
    <svg viewBox="0 0 320 240" preserveAspectRatio="xMidYMid slice" dangerouslySetInnerHTML={{ __html: SCENES[name] }} />
  </span>
);

/** نسخة التجربة فقط: شكلان لأقسام السورة. */
export function TryLook() {
  const art = useArt();
  return (
    <div className="try">
      <div className="seg" role="group" aria-label="شكل الأقسام">
        {[false, true].map((v) => (
          <button key={String(v)} type="button" aria-pressed={art === v} onClick={() => setArt(v)}>
            {v ? '2. برسوم نضرة' : '1. بلا رسوم'}
          </button>
        ))}
      </div>
    </div>
  );
}

const ICONS = {
  home: 'M12 6.6C9.8 5 6.9 4.6 3.6 4.9v9.3c3.3-.3 6.2.1 8.4 1.7 2.2-1.6 5.1-2 8.4-1.7V4.9c-3.3-.3-6.2.1-8.4 1.7zM12 6.6v9.3M5.5 20.5L12 15.9l6.5 4.6',
  waqfat: 'M12 1.8l2.8 3.5 4.4-.5-.5 4.4 3.5 2.8-3.5 2.8.5 4.4-4.4-.5-2.8 3.5-2.8-3.5-4.4.5.5-4.4L1.8 12l3.5-2.8-.5-4.4 4.4.5z',
  mine: 'M5 3.5h14v17H7a2 2 0 01-2-2zM5 18.5a2 2 0 012-2h12M8.8 9.8l2.3 2.3 4.3-4.6',
  search: 'M11 4.500a6.5 6.5 0 100 13 6.5 6.5 0 000-13zM16 16l4.5 4.5',
  back: 'M9 5l7 7-7 7',
};
export const Icon = ({ name }: { name: keyof typeof ICONS }) => (
  <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
    <path d={ICONS[name]} />
  </svg>
);

export type Tab = 'home' | 'waqfat' | 'mine';
export function Nav({ active }: { active: Tab }) {
  const { data } = useStore();
  const due = planToday(data.items, data.settings.pace, new Date()).reviews.length > 0;
  const item = (k: Tab, href: string, label: string, dot = false) => (
    <a href={href} aria-current={active === k ? 'page' : undefined}>
      <Icon name={k} />
      {label}
      {dot && (
        <i className="nav-dot">
          <span className="sr-only">، عندك صفحات للمراجعة</span>
        </i>
      )}
    </a>
  );
  return (
    <nav className="nav" aria-label="التنقل">
      {item('home', '#/', 'السور')}
      {item('waqfat', '#/waqfat', 'وقفات')}
      {item('mine', '#/hifz', 'الحفظ', due)}
    </nav>
  );
}

export const Back = ({ to }: { to: string }) => (
  <button type="button" className="back" aria-label="رجوع" onClick={() => back(to)}>
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path d={ICONS.back} />
    </svg>
  </button>
);

/** رأس بلا رسم: زر الرجوع والعنوان. */
export const Head = ({ to, title }: { to: string; title: string }) => (
  <div className="page-head" style={{ justifyContent: 'flex-start' }}>
    <Back to={to} />
    <h1 className="h-head">{title}</h1>
  </div>
);

/** رأس القسم أو الموضوع أو الوقفة: بمشهد كما في نضرة، أو بلا رسم. */
export function PageBody({ to, scene, title, children }: { to: string; scene: string; title: string; children: ReactNode }) {
  const art = useArt();
  return (
    <main>
      {art && <Top to={to} scene={scene} />}
      <div className="pad" style={{ paddingTop: art ? 20 : 0, paddingBottom: 28 }}>
        {art ? <h1 className="h-head">{title}</h1> : <Head to={to} title={title} />}
        {children}
      </div>
    </main>
  );
}

/** رأس الصفحات الداخلية في نضرة: مشهد فوقه زر الرجوع، ثم ورقة بيضاء. */
export const Top = ({ to, scene }: { to?: string; scene?: string }) => (
  <div className={scene ? 'scene-top' : 'scene-top zellij'}>
    {scene && <Scene name={scene} className="fill" />}
    {to && (
      <div className="pad scene-bar">
        <Back to={to} />
      </div>
    )}
  </div>
);

/** مسافة بعد علامة الربع، والنص نفسه لا يتغير. */
export const show = (t: string) => t.replace('۞', '۞\u00a0');

export const AyahNo = ({ n }: { n: number }) => <span className="an">{'\u00a0' + arDigits(n)}</span>;

export function Ayat({ list }: { list: Ayah[] }) {
  return (
    <p className="q">
      {list.map((a) => (
        <span key={a.n}>
          {show(a.t)}
          <AyahNo n={a.n} />{' '}
        </span>
      ))}
    </p>
  );
}

const PLAYER = 'https://www.youtube-nocookie.com';

/** لا يتصل بيوتيوب إلا بعد اللمس، ويُغلق المشغّل عند نهاية المقطع. */
function Player({ v, seconds, title, by, scene }: { v: string; seconds: number; title: string; by: string; scene: string }) {
  const art = useArt();
  const [on, setOn] = useState(false);
  const [off, setOff] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    if (!on) return;
    const hear = (e: MessageEvent) => {
      if (e.origin !== PLAYER || e.source !== frame.current?.contentWindow) return;
      try {
        if (JSON.parse(e.data).info?.playerState === 0) setOn(false);
      } catch {
        /* رسالة أخرى */
      }
    };
    window.addEventListener('message', hear);
    return () => window.removeEventListener('message', hear);
  }, [on]);

  const text = (
    <span className="clip-t">
      <b>{title}</b>
      <small className="muted">{by}</small>
    </span>
  );
  if (on)
    return (
      <div className="playing">
        <iframe
          ref={frame}
          src={`${PLAYER}/embed/${v}?autoplay=1&playsinline=1&rel=0&enablejsapi=1&hl=ar&origin=${encodeURIComponent(location.origin)}`}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          onLoad={() => frame.current?.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: v }), PLAYER)}
        />
        <div className="playrow">
          {text}
          <button type="button" className="link-btn" onClick={() => setOn(false)}>
            إغلاق
          </button>
        </div>
      </div>
    );
  const body = (
    <>
      <span className="clip-frame">
        {art && <Scene name={scene} className="fill" />}
        <span className="clip-play">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M8 5v14l11-7z" fill="currentColor" />
          </svg>
        </span>
        <span className="clip-len">{clock(seconds)}</span>
      </span>
      {text}
    </>
  );
  if (__PREVIEW__)
    return (
      <a className="clip clip-small" href={`https://www.youtube.com/watch?v=${v}`} target="_blank" rel="noopener noreferrer">
        {body}
      </a>
    );
  return (
    <>
      <button type="button" className="clip clip-small" onClick={() => (navigator.onLine ? setOn(true) : setOff(true))}>
        {body}
      </button>
      {off && (
        <p className="src" role="status">
          المقاطع تحتاج إنترنت. التفسير المكتوب يعمل بدونه.
        </p>
      )}
    </>
  );
}

export const ClipCard = ({ clip, scene }: { clip: Clip; scene: string }) => (
  <Player v={clip.v} seconds={clip.s} title={clip.a.length > 1 ? `شرح الآيتين ${clip.a[0]} و${clip.a[1]}` : `شرح الآية ${clip.a[0]}`} by={`عثمان الخميس، ${channelOf(clip)}`} scene={scene} />
);

export const LessonCard = ({ l, scene }: { l: Lesson; scene: string }) => (
  <Player v={l.v} seconds={l.s} title={`الدرس ${l.n}: ${l.a[0] === l.a[1] ? `الآية ${l.a[0]}` : `من الآية ${l.a[0]} إلى ${l.a[1]}`}`} by="عثمان الخميس، القناة الرسمية للشيخ" scene={scene} />
);

export function downloadFile(name: string, type: string, content: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
export const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
