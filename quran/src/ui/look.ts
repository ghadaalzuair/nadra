// شكل أقسام السورة: برسوم نضرة أو بلا رسوم. الاختيار يظهر في نسخة التجربة فقط.
import { useSyncExternalStore } from 'react';

let art = true;
const subs = new Set<() => void>();
export function setArt(v: boolean) {
  art = v;
  subs.forEach((f) => f());
}
export const useArt = () =>
  useSyncExternalStore(
    (f) => (subs.add(f), () => subs.delete(f)),
    () => art,
  );
