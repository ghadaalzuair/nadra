import { useState } from 'react';
import muhammad from '../../assets/muhammad-white-for-red.svg';
import { CHAPTERS, SUNAN, SUNNAH_PENDING, searchSunan, sunnahNumber, type Sunnah } from '../../core/sunnah';
import { Nav, Screen, usePageColor, useTitle } from '../common';
import { back } from '../router';
import { Scene, SceneTop } from '../Scene';
import type { SceneName } from '../scenes';
import { CHAPTER_SCENES, sunnahScene } from '../sunnahScenes';
import { NotFound } from './NotFound';

const itemsLabel = (n: number) => (n === 2 ? 'سنّتان' : n <= 10 ? `${n} سنن` : `${n} سنّة`);

const DOORS: { href: string; scene: SceneName; title: string; text: string }[] = [
  { href: '#/sira/follow', scene: 'hdy13', title: 'أقتدي به', text: `هديه في يومه وأحواله، ${itemsLabel(SUNAN.length)}` },
  { href: '#/sira/know', scene: 'KHS', title: 'أعرفه', text: 'اسمه ونسبه، أهل بيته، صفاته وأخلاقه. لم يُجمع بعد' },
  { href: '#/sira/live', scene: 'SRH', title: 'أعيش معه', text: 'أحداث السيرة بترتيبها. لم تُجمع بعد' },
];

export function SiraHome() {
  usePageColor('#FFFFFF', '#9C1237');
  useTitle('السيرة');
  return (
    <Screen>
      <header className="sira-hero">
        <h1 aria-label="محمد صلى الله عليه وسلم">
          <img src={muhammad} alt="" width={230} height={182} />
          <span aria-hidden="true">ﷺ</span>
        </h1>
        <p>سيرة حبيب القلب وأمين الوحي</p>
      </header>
      <div className="pad grow" style={{ paddingTop: 22, paddingBottom: 28, display: 'grid', gap: 22, alignContent: 'start' }}>
        {DOORS.map((d) => (
          <a key={d.href} href={d.href} className="door">
            <Scene name={d.scene} className="door-scene" />
            <b>{d.title}</b>
            <small>{d.text}</small>
          </a>
        ))}
      </div>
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
  const [q, setQ] = useState('');
  const found = q.trim() ? searchSunan(q) : null;
  return (
    <Screen>
      <div className="pad" style={{ paddingTop: 30 }}>
        <button type="button" className="toplink" onClick={() => back('/sira')}>
          رجوع
        </button>
        <h1 className="h-head">في أي حال أنت؟</h1>
        <input type="search" className="search" style={{ marginTop: 12 }} aria-label="ابحث بالحال" placeholder="مثال: النوم، السفر، الكرب" value={q} onChange={(e) => setQ(e.target.value)} autoComplete="off" enterKeyHint="search" />
      </div>
      <div className="pad grow" style={{ paddingTop: 18, paddingBottom: 24 }}>
        {found ? (
          found.length ? (
            found.map((s) => <SunnahRow key={s.id} s={s} />)
          ) : (
            <p className="muted" style={{ margin: 0, fontSize: 15.5, lineHeight: 1.8 }}>
              لا توجد سنّة بهذه الكلمة هنا بعد. جرّب كلمة أقصر، مثل: نوم، طعام، سفر.
            </p>
          )
        ) : (
          <>
            <ChapterTiles />
            <p className="muted" style={{ margin: '24px 0 0', fontSize: 14, lineHeight: 1.8 }}>
              لم يُجمع بعد: {SUNNAH_PENDING.join('، ')}.
            </p>
          </>
        )}
      </div>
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
      <SceneTop name={CHAPTER_SCENES[c] ?? 'moon'}>
        <button type="button" className="pill" onClick={() => back('/sira/follow')}>
          رجوع
        </button>
      </SceneTop>
      <div className="pad grow" style={{ paddingTop: 18, paddingBottom: 24 }}>
        <h1 className="h-head" style={{ marginBottom: 6 }}>
          {ch.title}
        </h1>
        {ch.items.map((s) => (
          <SunnahRow key={s.id} s={s} />
        ))}
      </div>
      <Nav active="sira" />
    </Screen>
  );
}

const PENDING: Record<'know' | 'live', { title: string; scene: SceneName; text: string; list: [SceneName, string][] }> = {
  know: {
    title: 'أعرفه',
    scene: 'KHS',
    text: 'هذه أبوابه. لا يظهر فيها شيء قبل مطابقته بمصدره، ولم تُجمع موادها بعد.',
    list: [
      ['ISM', 'اسمه ونسبه وأسماؤه'],
      ['AHL', 'أهل بيته'],
      ['KHQ', 'صفاته الخَلقية'],
      ['KLQ', 'أخلاقه'],
      ['ASH', 'أصحابه وخدمه ومقتنياته'],
      ['KHS', 'خصائصه ودلائل نبوته وحقوقه'],
    ],
  },
  live: {
    title: 'أعيش معه',
    scene: 'SRH',
    text: 'أحداث السيرة حدثًا بعد حدث: متى وأين كان، ومن كان معه، وماذا نتعلم منه. لم تُجمع بعد.',
    list: [],
  },
};

export function SiraPending({ door }: { door: 'know' | 'live' }) {
  const d = PENDING[door];
  usePageColor('#FFFFFF');
  useTitle(d.title);
  return (
    <Screen>
      <SceneTop name={d.scene}>
        <button type="button" className="pill" onClick={() => back('/sira')}>
          رجوع
        </button>
      </SceneTop>
      <div className="pad grow" style={{ paddingTop: 18, paddingBottom: 24 }}>
        <h1 className="h-head">{d.title}</h1>
        <p className="muted" style={{ margin: '4px 0 20px', fontSize: 15.5, lineHeight: 1.8 }}>
          {d.text}
        </p>
        <div className="tiles">
          {d.list.map(([scene, t]) => (
            <div key={t} className="tile soon">
              <Scene name={scene} className="tile-scene" />
              <b>{t}</b>
            </div>
          ))}
        </div>
      </div>
      <Nav active="sira" />
    </Screen>
  );
}
