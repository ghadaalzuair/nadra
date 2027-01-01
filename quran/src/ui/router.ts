// تنقّل بسيط بعلامة # ليعمل على GitHub Pages وبلا إنترنت.

import { useSyncExternalStore } from 'react';

// المعاينة داخل صفحة محمية لا تسمح بتغيير الرابط، فنحفظ المسار في الذاكرة.
const trail: { path: string; y: number }[] = [{ path: '/', y: 0 }];
const MOVE = 'preview-move';
export const ROUTE_EVENT = __PREVIEW__ ? MOVE : 'hashchange';
function show(next: () => void, y = 0) {
  next();
  window.dispatchEvent(new Event(MOVE));
  requestAnimationFrame(() => window.scrollTo(0, y));
}
if (__PREVIEW__)
  document.addEventListener('click', (e) => {
    const href = (e.target as Element).closest?.('a')?.getAttribute('href');
    if (!href?.startsWith('#/')) return;
    e.preventDefault();
    go(href.slice(1));
  });

function current(): string {
  if (__PREVIEW__) return trail.at(-1)!.path;
  const h = window.location.hash.replace(/^#/, '');
  return h.startsWith('/') ? h : '/';
}

function subscribe(cb: () => void) {
  const ev = __PREVIEW__ ? MOVE : 'hashchange';
  window.addEventListener(ev, cb);
  return () => window.removeEventListener(ev, cb);
}

export function useRoute(): string {
  return useSyncExternalStore(subscribe, current, () => '/');
}

// لكل صفحة في السجل رقم وموضع تمرير: الجديدة تبدأ من أعلاها، والرجوع يعيد إلى المكان نفسه.
if (!__PREVIEW__) window.history.scrollRestoration = 'manual';
const places = new Map<number, number>();
let at: number = window.history.state?.i ?? 0;
const stamp = (i: number, url?: URL) => {
  if (!__PREVIEW__) window.history.replaceState({ i }, '', url);
};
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
  if (__PREVIEW__) {
    return show(() => {
      if (opts.replace) trail.pop();
      else trail.at(-1)!.y = window.scrollY;
      trail.push({ path, y: 0 });
    });
  }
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
  if (__PREVIEW__) {
    if (trail.length < 2) return go(fallback, { replace: true });
    return show(() => trail.pop(), trail.at(-2)!.y);
  }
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
  const next = path.split('?')[0] + (rest.size ? `?${rest}` : '');
  if (__PREVIEW__) {
    trail.at(-1)!.path = next;
    return;
  }
  const url = new URL(window.location.href);
  url.hash = next;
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
