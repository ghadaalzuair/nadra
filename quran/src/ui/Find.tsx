// مربع البحث كما في نضرة: اكتب فتحل النتائج محل الصفحة، وامسح فتعود كما كانت.
import { useDeferredValue, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { search, type Hit, type Piece } from '../core/search';
import { Scene } from './common';
import { useArt } from './look';
import { currentQuery, rememberQuery, ROUTE_EVENT } from './router';

const PAGE = 30;
const Marked = ({ parts }: { parts: Piece[] }) =>
  parts.map((p, i) => (
    <span key={i}>
      {i > 0 && ' '}
      {p.hit ? <mark>{p.t}</mark> : p.t}
    </span>
  ));

function Rows({ hits, onOpen }: { hits: Hit[]; onOpen: () => void }) {
  const art = useArt();
  const [limit, setLimit] = useState(PAGE);
  return (
    <>
      {hits.slice(0, limit).map((h) => (
        <a key={h.id} href={h.href} className="lib-row found" onClick={onOpen}>
          {art && h.scene && <Scene name={h.scene} className="thumb" />}
          <span className="lib-t">
            <em>{h.place}</em>
            {h.ayah ? (
              <span className="q" style={{ display: 'block' }}>
                <Marked parts={h.ayah} />
              </span>
            ) : (
              <b>
                <Marked parts={h.title} />
              </b>
            )}
          </span>
        </a>
      ))}
      {hits.length > limit && (
        <button type="button" className="link-btn" style={{ marginTop: 10 }} onClick={() => setLimit(limit + PAGE)}>
          أظهر المزيد
        </button>
      )}
    </>
  );
}

export interface Scope { has: (h: Hit) => boolean; here: string; rest: string }

export function resultCount(n: number): string {
  if (n === 1) return 'نتيجة واحدة';
  if (n === 2) return 'نتيجتان';
  return n % 100 >= 3 && n % 100 <= 10 ? `${n} نتائج` : `${n} نتيجة`;
}

const HEADS: [string, (h: Hit) => boolean][] = [
  ['السور', (h) => h.kind === 'surah'],
  ['المواضيع والوقفات', (h) => h.kind === 'section' || h.kind === 'topic' || h.kind === 'waqfa'],
  ['الآيات', (h) => h.kind === 'ayah'],
];

function Results({ q, scope, onOpen }: { q: string; scope?: Scope; onOpen: () => void }) {
  const hits = useMemo(() => search(q), [q]);
  if (!hits.length)
    return (
      <div style={{ paddingTop: 20 }}>
        <h2 className="h-head">لم نجد هذه الكلمة</h2>
        <p style={{ margin: '6px 0 0', fontSize: 13.5, lineHeight: 1.8 }} className="muted">
          جرّب كلمة واحدة أقصر، أو اسم السورة ورقم الآية مثل «البقرة 255».
        </p>
      </div>
    );
  const groups: [string, Hit[]][] = scope
    ? [
        [scope.here, hits.filter(scope.has)],
        [scope.rest, hits.filter((h) => !scope.has(h))],
      ]
    : HEADS.map(([t, f]) => [t, hits.filter(f)]);
  return (
    <>
      <p className="muted small" style={{ margin: '4px 0 0' }} role="status">
        {resultCount(hits.length)}
      </p>
      {groups.map(
        ([t, list]) =>
          list.length > 0 && (
            <section key={t}>
              <h2 className="day-h">{t}</h2>
              <Rows key={q} hits={list} onOpen={onOpen} />
            </section>
          ),
      )}
    </>
  );
}

interface Props {
  placeholder: string;
  scope?: Scope;
  /** ما فوق المربع. يختفي مع الكتابة لتظهر النتائج فوق لوحة المفاتيح. */
  top?: ReactNode;
  children: ReactNode;
  /** نتائج خاصة بالصفحة بدل البحث العام. */
  results?: (q: string) => ReactNode;
}

export function Finder({ placeholder, scope, top, children, results }: Props) {
  const [q, setQ] = useState(currentQuery);
  const input = useRef<HTMLInputElement>(null);
  const before = useRef(0);
  const later = useDeferredValue(q);
  const on = !!q.trim();

  useEffect(() => {
    const sync = () => setQ(currentQuery());
    window.addEventListener(ROUTE_EVENT, sync);
    return () => window.removeEventListener(ROUTE_EVENT, sync);
  }, []);
  // العودة من نتيجة تُبقي الكلمة ومكانها
  useEffect(() => {
    const t = setTimeout(() => rememberQuery(q), 400);
    return () => clearTimeout(t);
  }, [q]);

  const type = (v: string) => {
    if (!on) before.current = window.scrollY;
    flushSync(() => setQ(v));
    if (v.trim()) window.scrollTo(0, 0);
    else if (on) window.scrollTo(0, before.current);
  };
  return (
    <>
      {!on && top}
      <div className="find pad">
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            input.current?.blur();
          }}
        >
          <svg className="find-lens" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <path d="M10.8 4.3a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.6 15.6l4.6 4.6" />
          </svg>
          <input ref={input} type="search" className="search" aria-label={placeholder} placeholder={placeholder} value={q} onChange={(e) => type(e.target.value)} autoComplete="off" autoCorrect="off" enterKeyHint="search" />
          {q && (
            <button
              type="button"
              className="search-clear"
              aria-label="امسح البحث"
              onClick={() => {
                type('');
                rememberQuery('');
                input.current?.focus({ preventScroll: true });
              }}
            >
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <path d="M7 7l10 10M17 7L7 17" />
              </svg>
            </button>
          )}
        </form>
      </div>
      {on ? (
        <div className="pad grow" style={{ paddingTop: 6, paddingBottom: 24 }}>
          {later.trim() && (results ? results(later) : <Results q={later} scope={scope} onOpen={() => rememberQuery(q)} />)}
        </div>
      ) : (
        children
      )}
    </>
  );
}
