import { useMemo, type ReactNode } from 'react';
import { sceneSvg, type SceneName } from './scenes';

/** مشهد مرسوم. زينة لا تحمل معلومة، فلا يقرؤها قارئ الشاشة. */
export function Scene({ name, className }: { name: SceneName; className: string }) {
  const html = useMemo(() => ({ __html: sceneSvg(name) }), [name]);
  return (
    <span className={`scene ${className}`} aria-hidden="true">
      <svg viewBox="0 0 320 240" preserveAspectRatio="xMidYMid slice" dangerouslySetInnerHTML={html} />
    </span>
  );
}

/** رأس الصفحة: المشهد، وفوقه أزرار الرجوع وما يلزم. */
export function SceneTop({ name, children }: { name: SceneName; children?: ReactNode }) {
  return (
    <div className="scene-top">
      <Scene name={name} className="fill" />
      {children && <div className="scene-bar pad">{children}</div>}
    </div>
  );
}
