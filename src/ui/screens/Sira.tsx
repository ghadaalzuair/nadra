import muhammad from '../../assets/muhammad-white-for-red.svg';
import { CHAPTERS, SUNAN, SUNNAH_PENDING, sunnahNumber, type Sunnah } from '../../core/sunnah';
import { LIVE_ITEMS, WORSHIP } from '../../core/seerah';
import { Back, Nav, Screen, usePageColor, useTitle } from '../common';
import { Finder, itemsScope, type Scope } from '../Find';
import { back } from '../router';
import { Scene, SceneTop } from '../Scene';
import type { SceneName } from '../scenes';
import { CHAPTER_SCENES, sunnahScene } from '../sunnahScenes';
import { NotFound } from './NotFound';
import { countLabel } from './Seerah';

const itemsLabel = (n: number) => (n === 2 ? 'سنّتان' : n <= 10 ? `${n} سنن` : `${n} سنّة`);

const DOORS: { href: string; scene: SceneName; title: string; text: string }[] = [
  { href: '#/sira/follow', scene: 'hdy13', title: 'أقتدي به', text: 'هديه في يومه وعبادته' },
  { href: '#/sira/know', scene: 'KHS', title: 'أعرفه', text: 'نسبه وأهل بيته، وأخلاقه وأصحابه' },
  { href: '#/sira/live', scene: 'SRH', title: 'أعيش معه', text: `${LIVE_ITEMS.length} حدثًا، من مولده إلى وفاته` },
];

const HOME_SCOPE: Scope = { has: (h) => h.kind !== 'hadith', here: 'في السيرة', rest: 'في الأحاديث' };
const FOLLOW_SCOPE: Scope = { has: (h) => h.kind === 'follow', here: 'في «أقتدي به»', rest: 'في بقية نضرة' };

export function SiraHome() {
  usePageColor('#FFFFFF', '#9C1237');
  useTitle('السيرة');
  return (
    <Screen>
      <Finder
        placeholder="ابحث في السيرة كلها"
        scope={HOME_SCOPE}
        top={
          <header className="sira-hero">
            <h1 aria-label="محمد صلى الله عليه وسلم">
              <img src={muhammad} alt="" width={230} height={182} />
              <span aria-hidden="true">ﷺ</span>
            </h1>
            <p>سيرة حبيب القلب وأمين الوحي</p>
          </header>
        }
      >
        <div className="pad grow" style={{ paddingTop: 10, paddingBottom: 24, display: 'grid', gap: 12, alignContent: 'start' }}>
          {DOORS.map((d) => (
            <a key={d.href} href={d.href} className="door">
              <Scene name={d.scene} className="door-scene" />
              <span>
                <b>{d.title}</b>
                <small>{d.text}</small>
              </span>
            </a>
          ))}
        </div>
      </Finder>
      <Nav active="sira" />
    </Screen>
  );
}

export function SunnahRow({ s }: { s: Sunnah }) {
  return (
    <a href={`#/sunnah/${sunnahNumber(s)}`} className="lib-row">
      <Scene name={sunnahScene(sunnahNumber(s))} className="thumb" />
      <span className="lib-t">
        <b>{s.title}</b>
        <small className="one-line">{s.texts[0].v}</small>
      </span>
    </a>
  );
}

export function SiraFollow() {
  usePageColor('#FFFFFF');
  useTitle('أقتدي به');
  return (
    <Screen>
      <Finder
        placeholder="ابحث في «أقتدي به»"
        scope={FOLLOW_SCOPE}
        top={
          <div className="pad" style={{ paddingTop: 18 }}>
            <Back onClick={() => back('/sira')} />
            <h1 className="h-head">في أي حال أنت؟</h1>
          </div>
        }
      >
        <div className="pad grow" style={{ paddingTop: 12, paddingBottom: 24 }}>
          <h2 className="day-h" style={{ marginTop: 6 }}>
            في يومه
          </h2>
          <ChapterTiles />
          <h2 className="day-h">في عبادته</h2>
          <div className="tiles">
            {WORSHIP.map((p, i) => (
              <a key={p.title} href={`#/sira/worship/${i}`} className="tile">
                <Scene name={p.scene as SceneName} className="tile-scene" />
                <b>{p.title}</b>
                <small>{countLabel(p.items.length)}</small>
              </a>
            ))}
          </div>
          <p className="muted" style={{ margin: '24px 0 0', fontSize: 12.5, lineHeight: 1.8 }}>
            لم يُجمع بعد: {SUNNAH_PENDING.join('، ')}.
          </p>
        </div>
      </Finder>
      <Nav active="sira" />
    </Screen>
  );
}

export function ChapterTiles() {
  return (
    <div className="tiles">
      {CHAPTERS.map((c, i) => (
        <a key={c.title} href={`#/sira/follow/${i}`} className="tile">
          <Scene name={CHAPTER_SCENES[i] ?? 'moon'} className="tile-scene" />
          <b>{c.title}</b>
          <small>{itemsLabel(c.items.length)}</small>
        </a>
      ))}
    </div>
  );
}

export function SunnahChapter({ c }: { c: number }) {
  const ch = CHAPTERS[c];
  usePageColor('#FFFFFF');
  useTitle(ch?.title ?? '');
  if (!ch) return <NotFound />;
  return (
    <Screen>
      <Finder
        placeholder={`ابحث في «${ch.title}»`}
        scope={itemsScope(ch.items, ch.title)}
        top={
          <>
            <SceneTop name={CHAPTER_SCENES[c] ?? 'moon'}>
              <Back onClick={() => back('/sira/follow')} />
            </SceneTop>
            <div className="pad" style={{ paddingTop: 18 }}>
              <h1 className="h-head">{ch.title}</h1>
            </div>
          </>
        }
      >
        <div className="pad grow" style={{ paddingBottom: 24 }}>
          {ch.items.map((s) => (
            <SunnahRow key={s.id} s={s} />
          ))}
        </div>
      </Finder>
      <Nav active="sira" />
    </Screen>
  );
}
