import { KNOW, LIVE, WORSHIP, listPath, nextItem, quotesOf, seerahItem, type SeerahItem, type SeerahPart } from '../../core/seerah';
import { ClipCard } from '../Clip';
import { MapCard, Points } from '../Learn';
import { Nav, Screen, usePageColor, useShow, useTitle } from '../common';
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

export function SiraKnow() {
  usePageColor('#FFFFFF');
  useTitle('أعرفه');
  return (
    <Screen>
      <div className="pad" style={{ paddingTop: 30 }}>
        <button type="button" className="toplink" onClick={() => back('/sira')}>
          رجوع
        </button>
        <h1 className="h-head">أعرفه</h1>
      </div>
      <div className="pad grow" style={{ paddingTop: 18, paddingBottom: 24 }}>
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
      <SceneTop name={p.scene as SceneName}>
        <button type="button" className="pill" onClick={() => back(up)}>
          رجوع
        </button>
      </SceneTop>
      <div className="pad grow" style={{ paddingTop: 18, paddingBottom: 24 }}>
        <h1 className="h-head" style={{ marginBottom: 6 }}>
          {p.title}
        </h1>
        {p.items.map((i) => (
          <ItemRow key={i.id} i={i} />
        ))}
      </div>
      <Nav active="sira" />
    </Screen>
  );
}

export function SiraLive() {
  usePageColor('#FFFFFF');
  useTitle('أعيش معه');
  return (
    <Screen>
      <SceneTop name="SRH">
        <button type="button" className="pill" onClick={() => back('/sira')}>
          رجوع
        </button>
      </SceneTop>
      <div className="pad grow" style={{ paddingTop: 18, paddingBottom: 24 }}>
        <h1 className="h-head">أعيش معه</h1>
        <p className="muted" style={{ margin: '4px 0 0', fontSize: 15.5, lineHeight: 1.8 }}>
          أحداث السيرة بترتيبها، من مولده ﷺ إلى حجة الوداع.
        </p>
        {LIVE.map((p) => (
          <section key={p.title}>
            <h2 className="day-h">{p.title}</h2>
            {p.items.map((i) => (
              <ItemRow key={i.id} i={i} />
            ))}
          </section>
        ))}
        <p className="muted" style={{ margin: '24px 0 0', fontSize: 14, lineHeight: 1.8 }}>
          لم يُجمع بعد: الغزوات بتفصيلها، وخطبة عرفة، ووفاته ﷺ.
        </p>
      </div>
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
  return (
    <Screen>
      <SceneTop name={i.scene as SceneName}>
        <button type="button" className="pill" onClick={() => back(listPath(i))}>
          رجوع
        </button>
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
            <span className="muted">زاد المعاد لابن القيم</span>
            <span className="src-val">
              {places.map((t) => (
                <a key={t.u} href={`https://shamela.ws/book/${t.u}`} target="_blank" rel="noopener noreferrer" style={{ marginInlineStart: 14 }}>
                  {t.p}
                </a>
              ))}
            </span>
          </div>
          <p className="muted" style={{ margin: '12px 0 16px', fontSize: 13.5, lineHeight: 1.7 }}>
            لم يراجعه مختص بعد. نص الكتاب منقول بلفظه من طبعة عطاءات العلم، وطوبق على نسختها الرقمية. ما فوقه رتّبناه نحن من الكتاب{i.clip ? ' ومن شرح الشيخ' : ''}، وليس بلفظهما.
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
    </Screen>
  );
}
