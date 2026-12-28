import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { hadithById } from '../../core/content';
import { resultCount } from '../../core/arabic';
import { searchAll, type SearchHit, type SearchKind, type SnippetPart } from '../../core/search';
import { seerahItem } from '../../core/seerah';
import { Nav, Screen, usePageColor, useShow, useTitle } from '../common';
import { rememberQuery } from '../router';
import { Scene } from '../Scene';
import { sceneOf, type SceneName } from '../scenes';
import { sunnahScene } from '../sunnahScenes';

const KINDS: [SearchKind, string][] = [
  ['sira', 'السيرة'],
  ['follow', 'أقتدي به'],
  ['hadith', 'الأحاديث'],
];
const EXAMPLES = ['خديجة', 'الهجرة', 'النوم', 'الصلاة', 'أبو بكر', 'الجنة', 'السفر', 'بلال'];
const PAGE = 40;

const sceneFor = (h: SearchHit): SceneName =>
  h.kind === 'hadith' ? sceneOf(hadithById(h.id)!.n) : h.path.startsWith('/sunnah/') ? sunnahScene(Number(h.path.split('/')[2])) : (seerahItem(h.id)!.scene as SceneName);

function Marked({ parts }: { parts: SnippetPart[] }) {
  const show = useShow();
  return parts.map((p, i) => (p.hit ? <mark key={i}>{show(p.t)}</mark> : show(p.t)));
}

export function Search({ initial }: { initial: string }) {
  usePageColor('#FFFFFF');
  useTitle('البحث');
  const [q, setQ] = useState(initial);
  const [kind, setKind] = useState<SearchKind | null>(null);
  const [limit, setLimit] = useState(PAGE);
  const input = useRef<HTMLInputElement>(null);
  const later = useDeferredValue(q);
  const { hits, partial } = useMemo(() => searchAll(later), [later]);
  const shown = kind && hits.some((h) => h.kind === kind) ? kind : null;
  const list = shown ? hits.filter((h) => h.kind === shown) : hits;

  // العودة من نتيجة تُبقي الكلمة ومكانها، والفتح من جديد يبدأ بالكتابة
  useEffect(() => {
    if (!initial) input.current?.focus();
  }, [initial]);
  useEffect(() => {
    const t = setTimeout(() => rememberQuery('/search', q), 400);
    return () => clearTimeout(t);
  }, [q]);

  const type = (v: string) => {
    setQ(v);
    setLimit(PAGE);
    window.scrollTo(0, 0);
  };
  const ask = (v: string) => {
    type(v);
    rememberQuery('/search', v);
  };

  return (
    <Screen>
      <div className="search-head pad">
        <h1 className="sr-only">البحث</h1>
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            input.current?.blur();
          }}
        >
          <input ref={input} type="search" className="search" aria-label="ابحث في نضرة كلها" placeholder="ابحث في نضرة كلها" value={q} onChange={(e) => type(e.target.value)} autoComplete="off" autoCorrect="off" enterKeyHint="search" />
          {q && (
            <button
              type="button"
              className="search-clear"
              aria-label="امسح البحث"
              onClick={() => {
                ask('');
                input.current?.focus();
              }}
            >
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <path d="M7 7l10 10M17 7L7 17" />
              </svg>
            </button>
          )}
        </form>
        {hits.length > 0 && (
          <div className="chips" role="group" aria-label="أين تبحث؟">
            <button type="button" aria-pressed={!shown} onClick={() => setKind(null)}>
              الكل
            </button>
            {KINDS.map(([k, label]) => {
              const n = hits.filter((h) => h.kind === k).length;
              return (
                n > 0 && (
                  <button key={k} type="button" aria-pressed={shown === k} onClick={() => setKind(k)}>
                    {label} <span>{n}</span>
                  </button>
                )
              );
            })}
          </div>
        )}
      </div>
      <div className="pad grow" style={{ paddingTop: 6, paddingBottom: 24 }}>
        {!q.trim() ? (
          <>
            <p className="muted" style={{ margin: '10px 0 0', fontSize: 14, lineHeight: 1.8 }}>
              اكتب كلمة تتذكرها، بلا تشكيل. البحث في السيرة وهديه ﷺ والأحاديث معًا.
            </p>
            <h2 className="day-h">جرّب</h2>
            <div className="chips wrap">
              {EXAMPLES.map((e) => (
                <button key={e} type="button" onClick={() => ask(e)}>
                  {e}
                </button>
              ))}
            </div>
          </>
        ) : list.length ? (
          <>
            <p className="muted small" style={{ margin: '4px 0 0' }} role="status">
              {partial ? 'لا شيء يجمع كلماتك كلها. هذه أقرب النتائج.' : resultCount(list.length)}
            </p>
            {list.slice(0, limit).map((h) => (
              <a key={h.id} href={`#${h.path}`} className="lib-row found" onClick={() => rememberQuery('/search', q)}>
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
            {list.length > limit && (
              <button type="button" className="link-btn" style={{ marginTop: 10 }} onClick={() => setLimit(limit + PAGE)}>
                أظهر المزيد
              </button>
            )}
          </>
        ) : (
          later === q && (
            <div style={{ paddingTop: 20 }}>
              <h2 className="h-head">لم نجد هذه الكلمة</h2>
              <p style={{ margin: '6px 0 0', fontSize: 13.5, lineHeight: 1.8 }} className="muted">
                جرّب كلمة واحدة أقصر. وإن كنت تبحث عن حديث ليس عندنا، فابحث عنه في الدرر السنية.
              </p>
              <a className="btn outline h58" style={{ marginTop: 22 }} href={`https://dorar.net/hadith/search?q=${encodeURIComponent(q.trim())}`} target="_blank" rel="noopener noreferrer">
                ابحث في الدرر السنية
              </a>
            </div>
          )
        )}
      </div>
      <Nav active="search" />
    </Screen>
  );
}
