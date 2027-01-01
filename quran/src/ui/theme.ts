// ألوان للاختيار في نسخة التجربة فقط. تُبدَّل درجة اللون وحدها، ويبقى فاتحها وداكنها كما هو.
import { useSyncExternalStore } from 'react';
import emerald from '../assets/wall/emerald.jpg';
import petrol from '../assets/wall/petrol.jpg';
import violet from '../assets/wall/violet.jpg';
import brown from '../assets/wall/brown.jpg';
import olive from '../assets/wall/olive.jpg';
import look from './themes.json';

export const THEMES = look as { id: string; name: string; h: number; k: number }[];
const WALL: Record<string, string> = { emerald, petrol, violet, brown, olive };

const lin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const gam = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
/** يبقي الإضاءة (OKLCH) ويغيّر اللون. */
export function tint(hex: string, h: number, k: number): string {
  const [r, g, b] = [1, 3, 5].map((i) => lin(parseInt(hex.slice(i, i + 2), 16) / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  for (let c = Math.hypot(A, B) * k; ; c *= 0.95) {
    const [x, y] = [c * Math.cos((h * Math.PI) / 180), c * Math.sin((h * Math.PI) / 180)];
    const [p, q, t] = [L + 0.3963377774 * x + 0.2158037573 * y, L - 0.1055613458 * x - 0.0638541728 * y, L - 0.0894841775 * x - 1.291485548 * y].map((v) => v ** 3);
    const rgb = [4.0767416621 * p - 3.3077115913 * q + 0.2309699292 * t, -1.2684380046 * p + 2.6097574011 * q - 0.3413193965 * t, -0.0041960863 * p - 0.7034186147 * q + 1.707614701 * t];
    if (c < 0.001 || rgb.every((v) => v > -0.0005 && v < 1.0005))
      return `#${rgb.map((v) => Math.round(Math.min(1, Math.max(0, gam(Math.max(0, v)))) * 255).toString(16).padStart(2, '0')).join('')}`;
  }
}

const VARS: Record<string, string> = { '--blue': '#1746a2', '--blue-dark': '#0c2c6c', '--ink': '#10224a', '--ink-2': '#47597d', '--pale': '#ebf2fd', '--line': '#d5e1f4', '--on-blue-2': '#dbe8fc', '--placeholder': '#51657f', '--off': '#6f83a8', '--mark': '#d9e7fc', '--ring': '#9db6dd' };
let now = THEMES[0];
const subs = new Set<() => void>();
export function setTheme(t: (typeof THEMES)[number]) {
  now = t;
  const root = document.documentElement.style;
  for (const [v, hex] of Object.entries(VARS)) root.setProperty(v, tint(hex, t.h, t.k));
  root.setProperty('--wall', `url(${new URL(WALL[t.id], document.baseURI)})`);
  subs.forEach((f) => f());
}
export const useTheme = () =>
  useSyncExternalStore(
    (f) => (subs.add(f), () => subs.delete(f)),
    () => now,
  );
const cache = new Map<string, string>();
export function tintScene(svg: string, name: string): string {
  const key = `${now.id}/${name}`;
  if (!cache.has(key)) cache.set(key, svg.replace(/#[0-9a-f]{6}/g, (x) => tint(x, now.h, now.k)));
  return cache.get(key)!;
}
