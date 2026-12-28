// تنقّل بسيط بعلامة # ليعمل على GitHub Pages وبلا إنترنت.

import { useSyncExternalStore } from 'react';

function current(): string {
  const h = window.location.hash.replace(/^#/, '');
  return h.startsWith('/') ? h : '/';
}

function subscribe(cb: () => void) {
  window.addEventListener('hashchange', cb);
  return () => window.removeEventListener('hashchange', cb);
}

export function useRoute(): string {
  return useSyncExternalStore(subscribe, current, () => '/');
}

// لكل صفحة في السجل رقم وموضع تمرير: الجديدة تبدأ من أعلاها، والرجوع يعيد إلى المكان نفسه.
window.history.scrollRestoration = 'manual';
const places = new Map<number, number>();
let at: number = window.history.state?.i ?? 0;
const stamp = (i: number, url?: URL) => window.history.replaceState({ i }, '', url);
stamp(at);
window.addEventListener('scroll', () => places.set(at, window.scrollY), { passive: true });
window.addEventListener('hashchange', () => {
  const known: number | undefined = window.history.state?.i;
  if (known === undefined) {
    at += 1;
    places.delete(at);
    stamp(at);
  } else at = known;
  const y = places.get(at) ?? 0;
  window.scrollTo(0, y);
  // بعد أن تُرسم الصفحة
  if (y) requestAnimationFrame(() => window.scrollTo(0, y));
});

export function go(path: string, opts: { replace?: boolean } = {}) {
  if (opts.replace) {
    const url = new URL(window.location.href);
    url.hash = path;
    places.delete(at);
    stamp(at, url);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  } else window.location.hash = path;
}

/** رجوع إلى الصفحة السابقة داخل التطبيق، وإلا إلى بديل. */
export function back(fallback: string) {
  if (at > 0) window.history.back();
  else go(fallback, { replace: true });
}

/** كلمة البحث في عنوان الصفحة الحالية. */
export const currentQuery = () => query(current()).get('q') ?? '';

/** يحفظ كلمة البحث في عنوان الصفحة نفسها، فيعيدها زر الرجوع. */
export function rememberQuery(q: string) {
  const path = current();
  const rest = query(path);
  if ((rest.get('q') ?? '') === q.trim()) return;
  if (q.trim()) rest.set('q', q.trim());
  else rest.delete('q');
  const url = new URL(window.location.href);
  url.hash = path.split('?')[0] + (rest.size ? `?${rest}` : '');
  stamp(at, url);
}

export function match(pattern: string, path: string): Record<string, string> | null {
  const p = pattern.split('/');
  const a = path.split('?')[0].split('/');
  if (p.length !== a.length) return null;
  const out: Record<string, string> = {};
  for (let i = 0; i < p.length; i++) {
    if (p[i].startsWith(':')) out[p[i].slice(1)] = decodeURIComponent(a[i]);
    else if (p[i] !== a[i]) return null;
  }
  return out;
}

export function query(path: string): URLSearchParams {
  const i = path.indexOf('?');
  return new URLSearchParams(i >= 0 ? path.slice(i + 1) : '');
}
