import { useState } from 'react';
import { SERIES, clipLength, embedUrl, watchUrl, type Clip } from '../core/seerah';
import { Scene } from './Scene';
import type { SceneName } from './scenes';

/** مقطع الشاهد من الدرس. لا يتصل بيوتيوب إلا بعد لمس زر التشغيل. */
export function ClipCard({ clip, scene }: { clip: Clip; scene: SceneName }) {
  const [on, setOn] = useState(false);
  return (
    <section className="clip" aria-label="مقطع الشرح">
      {on ? (
        <iframe className="clip-frame" src={embedUrl(clip)} title={clip.about} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
      ) : (
        <button type="button" className="clip-frame" onClick={() => setOn(true)} aria-label={`شغّل المقطع: ${clip.about}`}>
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
        {SERIES.by}، {SERIES.title}، الدرس {clip.lesson}
      </small>
      <a href={watchUrl(clip)} target="_blank" rel="noopener noreferrer">
        افتحه في يوتيوب
      </a>
    </section>
  );
}
