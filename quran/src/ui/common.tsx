import { useEffect, useRef, useState, type ReactNode } from 'react';
import { APP_NAME } from '../config';
import { arDigits, channelOf, clock, PAGES, type Ayah, type Clip, type Lesson } from '../core/quran';
import { planToday } from '../core/model';
import { useStore } from '../data/store';
import { back } from './router';
import { SCENES } from './scenes';

export function useTitle(t: string) {
  useEffect(() => {
    document.title = t ? `${t} · ${APP_NAME}` : APP_NAME;
  }, [t]);
}

export const noDot = (s: string) => s.replace(/\.$/, '');

export const Scene = ({ name, children }: { name: string; children?: ReactNode }) => (
  <span className="ti" aria-hidden="true">
    <svg viewBox="0 0 320 240" preserveAspectRatio="xMidYMid slice" dangerouslySetInnerHTML={{ __html: SCENES[name] }} />
    {children}
  </span>
);

const ICONS = {
  home: 'M12 6.6C9.8 5 6.9 4.6 3.6 4.9v9.3c3.3-.3 6.2.1 8.4 1.7 2.2-1.6 5.1-2 8.4-1.7V4.9c-3.3-.3-6.2.1-8.4 1.7zM12 6.6v9.3M5.5 20.5L12 15.9l6.5 4.6',
  waqfat: 'M12 1.8l2.8 3.5 4.4-.5-.5 4.4 3.5 2.8-3.5 2.8.5 4.4-4.4-.5-2.8 3.5-2.8-3.5-4.4.5.5-4.4L1.8 12l3.5-2.8-.5-4.4 4.4.5z',
  mine: 'M5 3.5h14v17H7a2 2 0 01-2-2zM5 18.5a2 2 0 012-2h12M8.8 9.8l2.3 2.3 4.3-4.6',
  settings: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.800a2.2 2.2 0 100 4.4 2.2 2.2 0 000-4.400zM9 14.800a2.2 2.2 0 100 4.4 2.2 2.2 0 000-4.400z',
  search: 'M11 4.500a6.5 6.5 0 100 13 6.5 6.5 0 000-13zM16 16l4.5 4.5',
  back: 'M9 5l7 7-7 7',
};
export const Icon = ({ name }: { name: keyof typeof ICONS }) => (
  <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
    <path d={ICONS[name]} />
  </svg>
);

export type Tab = 'home' | 'waqfat' | 'mine';
export function Nav({ active }: { active: Tab }) {
  const { data } = useStore();
  const due = planToday(data.items, PAGES.map((p) => p.n), data.settings.pace, new Date()).reviews.length > 0;
  const item = (k: Tab, href: string, label: string, dot = false) => (
    <a href={href} aria-current={active === k ? 'page' : undefined}>
      <Icon name={k} />
      {label}
      {dot && (
        <i className="dot">
          <span className="sr">، عندك صفحات للمراجعة</span>
        </i>
      )}
    </a>
  );
  return (
    <nav className="nav" aria-label="التنقل">
      {item('home', '#/', 'السور')}
      {item('waqfat', '#/waqfat', 'وقفات')}
      {item('mine', '#/mine', 'حفظي', due)}
    </nav>
  );
}

export const Back = ({ to, pale }: { to: string; pale?: boolean }) => (
  <button type="button" className={pale ? 'back pale' : 'back'} aria-label="رجوع" onClick={() => back(to)}>
    <Icon name="back" />
  </button>
);

/** رأس الصفحات الداخلية: مساحة زرقاء تحتها بلاط. */
export const Cob = ({ to, children }: { to: string; children: ReactNode }) => (
  <header className="cobw">
    <Back to={to} />
    <div className="cob">{children}</div>
    <div className="tb s" />
  </header>
);

/** مسافة بعد علامة الربع، والنص نفسه لا يتغير. */
export const show = (t: string) => t.replace('۞', '۞\u00a0');

export const AyahNo = ({ n }: { n: number }) => <span className="an">{'\u00a0' + arDigits(n)}</span>;

export function Ayat({ list }: { list: Ayah[] }) {
  const { data } = useStore();
  return (
    <p className="q" style={{ fontSize: data.settings.fontSize }}>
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
    <span>
      <b>{title}</b>
      <span className="src">{by}</span>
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
          <button type="button" className="link" onClick={() => setOn(false)}>
            إغلاق
          </button>
        </div>
      </div>
    );
  const body = (
    <>
      <Scene name={scene}>
        <i>
          <svg viewBox="0 0 24 24">
            <path d="M8 5v14l11-7z" fill="currentColor" />
          </svg>
        </i>
        <em>{clock(seconds)}</em>
      </Scene>
      {text}
    </>
  );
  if (__PREVIEW__)
    return (
      <a className="clip" href={`https://www.youtube.com/watch?v=${v}`} target="_blank" rel="noopener noreferrer">
        {body}
      </a>
    );
  return (
    <>
      <button type="button" className="clip" onClick={() => (navigator.onLine ? setOn(true) : setOff(true))}>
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
