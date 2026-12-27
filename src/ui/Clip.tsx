import { useEffect, useRef, useState } from 'react';
import { clipLength, embedUrl, seriesOf, type Clip } from '../core/seerah';
import { Scene } from './Scene';
import type { SceneName } from './scenes';

const PLAYER = 'https://www.youtube-nocookie.com';

/** المقطع وحده: المشغّل بلا شريط الدرس الكامل، ويُغلق عند نهاية المقطع. لا يتصل بيوتيوب إلا بعد اللمس. */
export function ClipCard({ clip, scene, small }: { clip: Clip; scene: SceneName; small?: boolean }) {
  const [on, setOn] = useState(false);
  const { by, title, unit = 'الدرس' } = seriesOf(clip);
  const [seen, setSeen] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (!on) return;
    const end = () => {
      setOn(false);
      setSeen(true);
    };
    const hear = (e: MessageEvent) => {
      if (e.origin !== PLAYER || e.source !== frame.current?.contentWindow) return;
      try {
        const info = JSON.parse(e.data).info;
        if (info?.playerState === 0 || info?.currentTime >= clip.to) end();
      } catch {
        // رسالة ليست من واجهة المشغّل
      }
    };
    window.addEventListener('message', hear);
    return () => window.removeEventListener('message', hear);
  }, [on, clip.to]);

  return (
    <section className={small && !on ? 'clip clip-small' : 'clip'} aria-label="مقطع الشرح">
      {on ? (
        <iframe
          ref={frame}
          className="clip-frame"
          src={embedUrl(clip, location.origin)}
          title={clip.about}
          allow="autoplay; encrypted-media; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
          onLoad={() => frame.current?.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: clip.v }), PLAYER)}
        />
      ) : (
        <button type="button" className="clip-frame" onClick={() => setOn(true)} aria-label={`${seen ? 'أعد المقطع' : 'شغّل المقطع'}: ${clip.about}`}>
          <Scene name={scene} className="fill" />
          <span className="clip-play" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="26" height="26">
              <path d="M8 5v14l11-7z" fill="currentColor" />
            </svg>
          </span>
          <span className="clip-len">{clipLength(clip)}</span>
        </button>
      )}
      <b>{clip.about}</b>
      <small className="muted">
        {by}، {title}، {unit} {clip.lesson}
      </small>
    </section>
  );
}
