import { createContext, useContext, useDeferredValue, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { resultCount } from '../core/arabic';
import { hadithById } from '../core/content';
import { searchAll, type SearchHit, type SnippetPart } from '../core/search';
import { seerahItem } from '../core/seerah';
import { Screen, useShow } from './common';
import { currentQuery, rememberQuery } from './router';
import { Scene } from './Scene';
import { sceneOf, type SceneName } from './scenes';
import { sunnahScene } from './sunnahScenes';

const PAGE = 30;

const sceneFor = (h: SearchHit): SceneName =>
  h.kind === 'hadith' ? sceneOf(hadithById(h.id)!.n) : h.path.startsWith('/sunnah/') ? sunnahScene(Number(h.path.split('/')[2])) : (seerahItem(h.id)!.scene as SceneName);

function Marked({ parts }: { parts: SnippetPart[] }) {
  const show = useShow();
  return parts.map((p, i) => (p.hit ? <mark key={i}>{show(p.t)}</mark> : show(p.t)));
}

function Rows({ hits, onOpen }: { hits: SearchHit[]; onOpen: () => void }) {
  const [limit, setLimit] = useState(PAGE);
  return (
    <>
      {hits.slice(0, limit).map((h) => (
        <a key={h.id} href={`#${h.path}`} className="lib-row found" onClick={onOpen}>
          <Scene name={sceneFor(h)} className="thumb" />
          <span className="lib-t">
            <em>{h.place}</em>
            <b>
              <Marked parts={h.title} />
            </b>
            <small>
              <span>
                <Marked parts={h.snippet} />
              </span>
            </small>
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

/** ما يبحث فيه المربع أولًا، ثم يُظهر الباقي تحته. */
export interface Scope {
  has: (h: SearchHit) => boolean;
  /** عنوان نتائج هذا القسم، وعنوان ما عداه. */
  here: string;
  rest: string;
}

export const itemsScope = (items: { id: string }[], title: string): Scope => {
  const ids = new Set(items.map((i) => i.id));
  return { has: (h) => ids.has(h.id), here: `في «${title}»`, rest: 'في بقية نضرة' };
};

function Results({ q, scope, onOpen }: { q: string; scope?: Scope; onOpen: () => void }) {
  const { hits, partial } = useMemo(() => searchAll(q), [q]);
  const here = scope ? hits.filter(scope.has) : hits;
  const rest = scope ? hits.filter((h) => !scope.has(h)) : [];
  if (!hits.length)
    return (
      <div style={{ paddingTop: 20 }}>
        <h2 className="h-head">لم نجد هذه الكلمة</h2>
        <p style={{ margin: '6px 0 0', fontSize: 13.5, lineHeight: 1.8 }} className="muted">
          جرّب كلمة واحدة أقصر. وإن كنت تبحث عن حديث ليس عندنا، فابحث عنه في الدرر السنية. وغيابه هنا لا يعني أنه ضعيف.
        </p>
        <a className="btn outline h58" style={{ marginTop: 22 }} href={`https://dorar.net/hadith/search?q=${encodeURIComponent(q.trim())}`} target="_blank" rel="noopener noreferrer">
          ابحث في الدرر السنية
        </a>
      </div>
    );
  return (
    <>
      <p className="muted small" style={{ margin: '4px 0 0' }} role="status">
        {partial ? 'لا شيء يجمع كلماتك كلها. هذه أقرب النتائج.' : resultCount(hits.length)}
      </p>
      {here.length > 0 && (
        <section>
          {scope && <h2 className="day-h">{scope.here}</h2>}
          <Rows key={q} hits={here} onOpen={onOpen} />
        </section>
      )}
      {rest.length > 0 && (
        <section>
          <h2 className="day-h">{scope!.rest}</h2>
          <Rows key={q} hits={rest} onOpen={onOpen} />
        </section>
      )}
    </>
  );
}

interface FinderProps {
  placeholder: string;
  scope?: Scope;
  /** ما فوق المربع. يختفي مع الكتابة لتظهر النتائج فوق لوحة المفاتيح. */
  top?: ReactNode;
  children: ReactNode;
  /** المربع الذي تفتحه العدسة: زره يغلقه. */
  onClose?: () => void;
}

/** مربع البحث في الصفحة نفسها: اكتب فتحل النتائج محلها، وامسح فتعود كما كانت. */
export function Finder({ placeholder, scope, top, children, onClose }: FinderProps) {
  const [q, setQ] = useState(currentQuery);
  const input = useRef<HTMLInputElement>(null);
  const before = useRef(0);
  const later = useDeferredValue(q);
  const on = !!q.trim();

  // زر «السيرة» في الشريط يعيد الصفحة نفسها بلا كلمة
  useEffect(() => {
    const sync = () => setQ(currentQuery());
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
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
  const clear = () => {
    type('');
    rememberQuery('');
    if (onClose) onClose();
    else input.current?.focus({ preventScroll: true });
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
          <input
            ref={input}
            type="search"
            className="search"
            aria-label={placeholder}
            placeholder={placeholder}
            value={q}
            onChange={(e) => type(e.target.value)}
            autoComplete="off"
            autoCorrect="off"
            enterKeyHint="search"
          />
          {(q || onClose) && (
            <button type="button" className="search-clear" aria-label={onClose ? 'أغلق البحث' : 'امسح البحث'} onClick={clear}>
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <path d="M7 7l10 10M17 7L7 17" />
              </svg>
            </button>
          )}
        </form>
      </div>
      {on ? (
        <div className="pad grow" style={{ paddingTop: 6, paddingBottom: 24 }}>
          {later.trim() && <Results q={later} scope={scope} onOpen={() => rememberQuery(q)} />}
        </div>
      ) : (
        children
      )}
    </>
  );
}

const OpenFind = createContext<() => void>(() => {});

/** صفحة عدستها في رأسها، تفتح مربع البحث فوقها دون مغادرتها. */
export function LensScreen({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(() => !!currentQuery());
  const show = () => {
    // iOS لا يفتح لوحة المفاتيح إلا أثناء اللمسة نفسها
    flushSync(() => setOpen(true));
    window.scrollTo(0, 0);
    document.querySelector<HTMLInputElement>('.find input')?.focus();
  };
  return (
    <Screen>
      <OpenFind.Provider value={show}>
        {open ? (
          <Finder placeholder="ابحث في نضرة كلها" onClose={() => setOpen(false)}>
            {children}
          </Finder>
        ) : (
          children
        )}
      </OpenFind.Provider>
    </Screen>
  );
}

export function SearchLink() {
  const open = useContext(OpenFind);
  return (
    <button type="button" className="back search-link" aria-label="بحث" onClick={open}>
      <svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true">
        <path d="M10.8 4.3a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.6 15.6l4.6 4.6" />
      </svg>
    </button>
  );
}
