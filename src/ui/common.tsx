import { useEffect, type ReactNode } from 'react';
import { stripMarks } from '../core/text';
import { useSettings } from '../data/store';

/** لون الصفحة وشريط المتصفح. */
export function usePageColor(bg: string, bar: string = bg) {
  useEffect(() => {
    document.body.style.setProperty('--page-bg', bg);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bar);
  }, [bg, bar]);
}

export function useTitle(t: string) {
  useEffect(() => {
    document.title = t ? `${t} · نضرة` : 'نضرة';
  }, [t]);
}

/** نص الحديث كما هو، مع إخفاء التشكيل إن اختاره المستخدم. */
export function useShow() {
  const s = useSettings();
  return (t: string) => (s.diacritics ? t : stripMarks(t));
}

export function Nav({ active }: { active: 'today' | 'sira' | 'library' | 'mine' }) {
  const item = (k: typeof active, href: string, label: string) => (
    <a href={href} aria-current={active === k ? 'page' : undefined}>
      {label}
    </a>
  );
  return (
    <nav className="nav" aria-label="التنقل">
      {item('today', '#/today', 'اليوم')}
      {item('sira', '#/sira', 'السيرة')}
      {item('library', '#/library', 'الأحاديث')}
      {item('mine', '#/mine', 'حفظي')}
    </nav>
  );
}

export function Switch({ on, label, onChange }: { on: boolean; label: string; onChange: (v: boolean) => void }) {
  return (
    <button type="button" role="switch" className="switch" aria-label={label} aria-checked={on} onClick={() => onChange(!on)}>
      <span className="track">
        <span className="knob" />
      </span>
    </button>
  );
}

export function Screen({ className = '', children, label }: { className?: string; children: ReactNode; label?: string }) {
  return (
    <main className={`screen ${className}`} aria-label={label}>
      {children}
    </main>
  );
}

/** ينزّل ملفًا على الجهاز. */
export function downloadFile(name: string, type: string, content: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export const isIOS = () =>
  /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
