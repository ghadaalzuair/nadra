import { byScholar, KNOW, LIVE, WORSHIP, bookOf, listPath, nextItem, quotesOf, seerahItem, type SeerahItem, type SeerahPart } from '../../core/seerah';
import { ClipCard } from '../Clip';
import { Finder, LensScreen, SearchLink, itemsScope } from '../Find';
import { MapCard, Points } from '../Learn';
import { Back, Nav, Screen, usePageColor, useShow, useTitle } from '../common';
import { back } from '../router';
import { Scene, SceneTop } from '../Scene';
import type { SceneName } from '../scenes';
import { NotFound } from './NotFound';

export const countLabel = (n: number) => (n === 1 ? 'مادة واحدة' : n === 2 ? 'مادتان' : n <= 10 ? `${n} مواد` : `${n} مادة`);

export function ItemRow({ i }: { i: SeerahItem }) {
  return (
    <a href={`#/sira/item/${i.id}`} className="lib-row">
      <Scene name={i.scene as SceneName} className="thumb" />
      <span className="lib-t">
        <b>{i.title}</b>
        <small className="one-line">{i.points[0].replaceAll('**', '')}</small>
      </span>
    </a>
  );
}

const KNOW_SCOPE = itemsScope(
  KNOW.flatMap((p) => p.items),
  'أعرفه',
);
const LIVE_SCOPE = itemsScope(
  LIVE.flatMap((p) => p.items),
  'أعيش معه',
);

export function SiraKnow() {
  usePageColor('#FFFFFF');
  useTitle('أعرفه');
  return (
    <Screen>
      <Finder
        placeholder="ابحث في «أعرفه»"
        scope={KNOW_SCOPE}
        top={
          <div className="pad" style={{ paddingTop: 18 }}>
            <Back onClick={() => back('/sira')} />
            <h1 className="h-head">أعرفه</h1>
          </div>
        }
      >
        <div className="pad grow" style={{ paddingTop: 12, paddingBottom: 24 }}>
          <div className="tiles">
            {KNOW.map((p, n) =>
              p.items.length ? (
                <a key={p.title} href={`#/sira/know/${n}`} className="tile">
                  <Scene name={p.scene as SceneName} className="tile-scene" />
                  <b>{p.title}</b>
                  <small>{countLabel(p.items.length)}</small>
                </a>
              ) : (
                <div key={p.title} className="tile soon">
                  <Scene name={p.scene as SceneName} className="tile-scene" />
                  <b>{p.title}</b>
                  <small>لم يُجمع بعد</small>
                </div>
              ),
            )}
          </div>
        </div>
      </Finder>
      <Nav active="sira" />
    </Screen>
  );
}

export const KnowPart = ({ n }: { n: number }) => <Part p={KNOW[n]} up="/sira/know" />;
export const WorshipPart = ({ n }: { n: number }) => <Part p={WORSHIP[n]} up="/sira/follow" />;

function Part({ p, up }: { p?: SeerahPart; up: string }) {
  usePageColor('#FFFFFF');
  useTitle(p?.title ?? '');
  if (!p?.items.length) return <NotFound />;
  return (
    <Screen>
      <Finder
        placeholder={`ابحث في «${p.title}»`}
        scope={itemsScope(p.items, p.title)}
        top={
          <>
            <SceneTop name={p.scene as SceneName}>
              <Back onClick={() => back(up)} />
            </SceneTop>
            <div className="pad" style={{ paddingTop: 18 }}>
              <h1 className="h-head">{p.title}</h1>
            </div>
          </>
        }
      >
        <div className="pad grow" style={{ paddingBottom: 24 }}>
          {p.items.map((i) => (
            <ItemRow key={i.id} i={i} />
          ))}
        </div>
      </Finder>
      <Nav active="sira" />
    </Screen>
  );
}

export function SiraLive() {
  usePageColor('#FFFFFF');
  useTitle('أعيش معه');
  return (
    <Screen>
      <Finder
        placeholder="ابحث في «أعيش معه»"
        scope={LIVE_SCOPE}
        top={
          <>
            <SceneTop name="SRH">
              <Back onClick={() => back('/sira')} />
            </SceneTop>
            <div className="pad" style={{ paddingTop: 18 }}>
              <h1 className="h-head">أعيش معه</h1>
              <p className="muted" style={{ margin: '4px 0 0', fontSize: 14, lineHeight: 1.8 }}>
                أحداث السيرة بترتيبها، من مولده ﷺ إلى وفاته.
              </p>
            </div>
          </>
        }
      >
        <div className="pad grow" style={{ paddingBottom: 24 }}>
          {LIVE.map((p) => (
            <section key={p.title}>
              <h2 className="day-h">{p.title}</h2>
              {p.items.map((i) => (
                <ItemRow key={i.id} i={i} />
              ))}
            </section>
          ))}
        </div>
      </Finder>
      <Nav active="sira" />
    </Screen>
  );
}

export function SeerahPage({ id }: { id: string }) {
  const i = seerahItem(id);
  usePageColor('#FFFFFF');
  useTitle(i?.title ?? '');
  const show = useShow();
  if (!i) return <NotFound />;
  const next = nextItem(i);
  const refs = [...i.texts, ...(i.map?.src ?? [])];
  const places = refs.filter((t, k) => refs.findIndex((x) => x.u === t.u) === k);
  const books = [...new Set(places.map((t) => bookOf(t.u)))].join('، و');
  return (
    <LensScreen>
      <SceneTop name={i.scene as SceneName}>
        <Back onClick={() => back(listPath(i))} />
        <SearchLink />
      </SceneTop>
      <div className="pad grow" style={{ paddingTop: 20, paddingBottom: 30 }}>
        <h1 className="h-head">{i.title}</h1>
        <Points points={i.points} />
        {quotesOf(i).map((q) => (
          <blockquote key={q} className="quote">
            {show(q)}
          </blockquote>
        ))}
        {i.map && <MapCard map={i.map} />}
        {i.clip && <ClipCard clip={i.clip} scene={i.scene as SceneName} />}
        {i.more && <ClipCard clip={i.more} scene={i.scene as SceneName} small />}
        <details className="facts">
          <summary>
            نص الكتاب ومصدره
            <span>افتح</span>
          </summary>
          <div className="book-text">
            {i.texts.map((t) => (
              <p key={t.v}>{show(t.v)}</p>
            ))}
          </div>
          <div className="src-row">
            <span className="muted">المصدر</span>
            <span className="src-val">
              {places.map((t) => (
                <a key={t.u} href={`https://shamela.ws/book/${t.u}`} target="_blank" rel="noopener noreferrer" style={{ marginInlineStart: 14, display: 'inline-block' }}>
                  {t.p}
                </a>
              ))}
            </span>
          </div>
          <p className="muted" style={{ margin: '12px 0 16px', fontSize: 12.5, lineHeight: 1.7 }}>
            لم يراجعه مختص بعد. النص منقول بلفظه من {books}، وطوبق على نسخته الرقمية. ما فوقه رتّبناه نحن من الكتاب{byScholar(i.clip) ? ' ومن شرح الشيخ، وليس بلفظهما' : '، وليس بلفظه'}.
          </p>
        </details>
        {next && (
          <a href={`#/sira/item/${next.id}`} className="next-row">
            <Scene name={next.scene as SceneName} className="next-scene" />
            <span>
              <small className="muted">التالي</small>
              <b>{next.title}</b>
            </span>
          </a>
        )}
      </div>
      <Nav active="sira" />
    </LensScreen>
  );
}
