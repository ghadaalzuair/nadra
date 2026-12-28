import { useEffect, type ReactNode } from 'react';
import { stripMarks } from '../core/text';
import { MEMORIZABLE } from '../core/memorizable';
import { planToday } from '../core/plan';
import { useSettings, useStore } from '../data/store';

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

const ICONS = {
  // فانوس، وكتاب، وعدسة، وعلامة حفظ
  sira: 'M9.5 5.5h5M12 5.5V3M8 9l1.5-3.5h5L16 9M8 9h8v9H8zM7 21h10M8.5 21v-3M15.5 21v-3M12 11.5c1.3 1.3 1.5 2 1.5 2.6a1.5 1.5 0 0 1-3 0c0-.6.2-1.3 1.5-2.6z',
  library: 'M12 6.5C10.3 5.2 7.8 4.7 4 4.7v13c3.8 0 6.3.5 8 1.8 1.7-1.3 4.2-1.8 8-1.8v-13c-3.8 0-6.3.5-8 1.8zM12 6.5v13',
  search: 'M10.8 4.3a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.6 15.6l4.6 4.6',
  mine: 'M6.5 3.5h11V21L12 17l-5.5 4zM9.3 9.7l2 2 3.5-3.7',
};

/** iOS لا يفتح لوحة المفاتيح إلا أثناء اللمسة نفسها، فنفتحها بحقل مؤقت حتى تظهر صفحة البحث. */
function openKeyboard() {
  const box = document.querySelector<HTMLInputElement>('input.search[aria-label="ابحث في نضرة كلها"]');
  if (box) return box.focus();
  const i = document.createElement('input');
  i.setAttribute('aria-hidden', 'true');
  i.style.cssText = 'position:fixed;top:0;opacity:0;width:1px;height:1px;font-size:16px;border:0;padding:0';
  document.body.appendChild(i);
  i.focus({ preventScroll: true });
  setTimeout(() => i.remove(), 700);
}

/** عدسة البحث في رأس الصفحات التي ليس فيها شريط التنقل. */
export function SearchLink() {
  return (
    <a href="#/search" className="back search-link" aria-label="بحث" onClick={openKeyboard}>
      <svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true">
        <path d={ICONS.search} />
      </svg>
    </a>
  );
}

/** شريط التنقل: ثابت عند نهاية الشاشة، وفيه نقطة إذا حان وقت مراجعة. */
export function Nav({ active }: { active: keyof typeof ICONS }) {
  const { data } = useStore();
  const due = planToday(data.items, MEMORIZABLE, data.settings.pace, new Date()).reviews.length > 0;
  const item = (k: typeof active, label: string, dot = false) => (
    <a href={`#/${k}`} onClick={k === 'search' ? openKeyboard : undefined} aria-current={active === k ? 'page' : undefined}>
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
        <path d={ICONS[k]} />
      </svg>
      {label}
      {dot && (
        <i className="nav-dot">
          <span className="sr-only">، حان وقت مراجعة</span>
        </i>
      )}
    </a>
  );
  return (
    <nav className="nav" aria-label="التنقل">
      {item('sira', 'السيرة')}
      {item('library', 'الأحاديث')}
      {item('mine', 'حفظي', due)}
      {item('search', 'بحث')}
    </nav>
  );
}

/** زر الرجوع: سهم في دائرة، واسمه لقارئ الشاشة. */
export function Back({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="back" aria-label="رجوع" onClick={onClick}>
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <path d="M9 5l7 7-7 7" />
      </svg>
    </button>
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
