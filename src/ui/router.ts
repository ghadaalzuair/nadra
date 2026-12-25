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

let depth = 0;
window.addEventListener('hashchange', () => window.scrollTo(0, 0));

export function go(path: string, opts: { replace?: boolean } = {}) {
  if (opts.replace) {
    const url = new URL(window.location.href);
    url.hash = path;
    window.history.replaceState(window.history.state, '', url);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  } else {
    depth++;
    window.location.hash = path;
  }
}

/** رجوع إلى الصفحة السابقة داخل التطبيق، وإلا إلى بديل. */
export function back(fallback: string) {
  if (depth > 0) {
    depth--;
    window.history.back();
  } else go(fallback, { replace: true });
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
