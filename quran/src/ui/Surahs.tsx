import { useState } from 'react';
import { ALM, AXES, groups, lessonsOf, pagesOf, parts, range, SECTIONS, sectionSpan, spanOf, SURAH, surahOf, SURAHS, TEXT, TOPICS, WAQFAT, type Ayah, type Clip, type Page, type Surah, type Topic } from '../core/quran';
import { firstWords } from '../core/search';
import { Ayat, Back, ClipCard, LessonCard, noDot, PageBody, Scene, Top, useTitle } from './common';
import { useArt } from './look';
import { Finder } from './Find';

export const plural = (n: number, one: string, two: string, few: string, many: string) => (n === 1 ? one : n === 2 ? two : n % 100 >= 3 && n % 100 <= 10 ? `${n} ${few}` : `${n} ${n % 100 > 10 ? many : one.split(' ')[0]}`);
export const ayatCount = (n: number) => plural(n, 'آية واحدة', 'آيتان', 'آيات', 'آية');
export const pagesCount = (n: number) => plural(n, 'صفحة واحدة', 'صفحتان', 'صفحات', 'صفحة');
const topicsCount = (n: number) => plural(n, 'موضوع واحد', 'موضوعان', 'مواضيع', 'موضوعًا');

const SurahRow = ({ s }: { s: Surah }) => (
  <a className="lib-row" href={`#/surah/${s.n}`}>
    <span className="num">{s.n}</span>
    <span className="lib-t">
      <b>{s.name}</b>
      <small>
        <span className="kind">{s.place}</span>
        <span>{ayatCount(s.ayat)}</span>
        {s.n === SURAH && <span>مواضيع ومقاطع</span>}
      </small>
    </span>
  </a>
);

const KINDS = ['الكل', 'مكية', 'مدنية'];
let kept = 'الكل'; // يبقى الاختيار عند الرجوع من السورة

export function Home() {
  useTitle('');
  const [kind, setKind] = useState(kept);
  const list = SURAHS.filter((s) => kind === 'الكل' || s.place === kind);
  return (
    <main>
      <Finder
        placeholder="ابحث عن سورة أو آية أو موضوع"
        top={
          <div className="home-top">
            <Top />
            <div className="pad" style={{ paddingTop: 20 }}>
              <h1 className="h-head">سور القرآن</h1>
            </div>
          </div>
        }
      >
        <div className="pad" style={{ paddingTop: 6, paddingBottom: 24 }}>
          <div className="seg" role="group" aria-label="نوع السورة">
            {KINDS.map((k) => (
              <button key={k} type="button" aria-pressed={k === kind} onClick={() => setKind((kept = k))}>
                {k} {k === 'الكل' ? SURAHS.length : SURAHS.filter((s) => s.place === k).length}
              </button>
            ))}
          </div>
          <div style={{ paddingTop: 6 }}>
            {list.map((s) => (
              <SurahRow key={s.n} s={s} />
            ))}
          </div>
        </div>
      </Finder>
    </main>
  );
}

const Leaf = ({ t }: { t: Topic }) => (
  <a className="row-btn leaf" href={`#/topic/${t.id}`}>
    <span>{noDot(t.title)}</span>
    <em>{t.f === t.t ? t.f : `${t.f} إلى ${t.t}`}</em>
  </a>
);

function Sections({ list }: { list: number[] }) {
  const art = useArt();
  const note = (i: number) => `${range(...sectionSpan(i))}`;
  if (!art)
    return list.map((i) => (
      <a key={i} className="lib-row" href={`#/section/${i}`}>
        <span className="num">{i + 1}</span>
        <span className="lib-t">
          <b>{noDot(SECTIONS[i].title)}</b>
          <small>
            <span>{note(i)}</span>
            <span>{topicsCount(SECTIONS[i].topics.length)}</span>
          </small>
        </span>
      </a>
    ));
  if (list.length === 1) {
    const x = SECTIONS[list[0]];
    return (
      <a className="door" href={`#/section/${list[0]}`}>
        <Scene name={x.icon} className="door-scene" />
        <span>
          <b>{noDot(x.title)}</b>
          <small>{note(list[0])}</small>
        </span>
      </a>
    );
  }
  return (
    <div className="tiles">
      {list.map((i) => (
        <a key={i} className="tile" href={`#/section/${i}`}>
          <Scene name={SECTIONS[i].icon} className="tile-scene" />
          <b>{noDot(SECTIONS[i].title)}</b>
          <small>{note(i)}</small>
        </a>
      ))}
    </div>
  );
}

const Basmala = ({ s }: { s: number }) => (s === 1 || s === 9 ? null : <p className="q basmala">{TEXT[0][0].t}</p>);

function PageLinks({ s }: { s: number }) {
  return pagesOf(s).map((p) => (
    <a key={p.n} className="lib-row" href={`#/read/${s}/${p.n}`}>
      <span className="lib-t">
        <b>{spanOf(p)}</b>
        <span className="q one" style={{ display: 'block' }}>
          {firstWords(p.ayat.map((a) => a.t).join(' '), 8)}
        </span>
      </span>
      <small className="muted small">الصفحة {p.n}</small>
    </a>
  ));
}

export function SurahPage({ n }: { n: number }) {
  const s = surahOf(n)!;
  useTitle(s.name);
  const pages = pagesOf(n);
  const scope = { has: (h: { s: number }) => h.s === n, here: `في سورة ${s.name}`, rest: 'في بقية القرآن' };
  return (
    <main>
      <Finder
        placeholder={`ابحث في سورة ${s.name}`}
        scope={scope}
        top={
          <>
            <Top to="/" />
            <div className="pad" style={{ paddingTop: 20 }}>
              <h1 className="h-head">سورة {s.name}</h1>
              <p className="sub">
                السورة {n} في المصحف، {ayatCount(s.ayat)}، {pagesCount(pages.length)}
              </p>
              <p className="sub" style={{ marginBottom: 6 }}>
                <span className="kind">سورة {s.place}</span>، {s.place === 'مكية' ? 'نزلت قبل الهجرة' : 'نزلت بعد الهجرة'}
              </p>
            </div>
          </>
        }
      >
        <div className="pad" style={{ paddingBottom: 28 }}>
          <a className="btn" style={{ marginTop: 6 }} href={`#/hifz/${n}`}>
            احفظ هذه السورة
          </a>
          {n === SURAH ? (
            <>
              <h2 className="day-h">فضلها</h2>
              <p className="extra-p">«اقْرَؤُوا الزَّهْرَاوَيْنِ الْبَقَرَةَ وَسُورَةَ آلِ عِمْرَانَ فَإِنَّهُمَا تَأْتِيَانِ يَوْمَ الْقِيَامَةِ كَأَنَّهُمَا غَمَامَتَانِ»</p>
              <p className="src">صحيح مسلم 804، والحديث له تتمة</p>
              <h2 className="day-h">محور السورة</h2>
              <p className="extra-p">إثبات وحدانية الله تعالى وإقامة الأدلة عليه نقلًا وعقلًا.</p>
              {AXES.map((a) => (
                <section key={a.t}>
                  <h2 className="day-h">
                    {a.t}
                    {a.d && <small>{noDot(a.d)}</small>}
                  </h2>
                  <Sections list={a.s} />
                </section>
              ))}
            </>
          ) : pages.length === 1 ? (
            <>
              <Basmala s={n} />
              <Reading list={pages[0].ayat} />
            </>
          ) : (
            <>
              <h2 className="day-h">الآيات وتفسيرها</h2>
              <PageLinks s={n} />
            </>
          )}
        </div>
      </Finder>
    </main>
  );
}

const Meaning = ({ list }: { list: Ayah[] }) =>
  groups(list).map((g) => (
    <p className="extra-p" key={g[0].n}>
      {g[0].m}
    </p>
  ));

const Reading = ({ list }: { list: Ayah[] }) =>
  groups(list).map((g) => (
    <section className="part" key={g[0].n} id={`a${g[0].n}`}>
      <Ayat list={g} />
      <h3 className="extra-h">التفسير</h3>
      <Meaning list={g} />
      <p className="src">التفسير الميسر</p>
    </section>
  ));

/** صفحة من المصحف بتفسيرها، للسور التي لم تُقسم إلى مواضيع بعد. */
export function ReadPage({ p }: { p: Page }) {
  const s = surahOf(p.s)!;
  useTitle(`${s.name}، ${spanOf(p)}`);
  const pages = pagesOf(p.s);
  const next = pages[pages.indexOf(p) + 1];
  return (
    <main className="pad" style={{ paddingBottom: 28 }}>
      <div className="page-head" style={{ justifyContent: 'flex-start' }}>
        <Back to={`/surah/${p.s}`} />
        <h1 className="h-head">سورة {s.name}</h1>
      </div>
      <p className="sub" style={{ marginTop: 10 }}>
        {spanOf(p)}، الصفحة {p.n}، {s.place}
      </p>
      {p.ayat[0].n === 1 && <Basmala s={p.s} />}
      <Reading list={p.ayat} />
      <div className="stack">
        {next && (
          <a className="btn" href={`#/read/${p.s}/${next.n}`}>
            التالي: {spanOf(next)}
          </a>
        )}
        <a className="btn outline" href={`#/page/${p.key}`}>
          سمّع هذه الآيات
        </a>
      </div>
    </main>
  );
}

export function SectionPage({ i }: { i: number }) {
  const x = SECTIONS[i];
  const title = noDot(x.title);
  useTitle(title);
  const axis = AXES.find((a) => a.s.includes(i))!;
  return (
    <PageBody to={`/surah/${SURAH}`} scene={x.icon} title={title}>
        <p className="sub">
          {i === 9 ? 'الخاتمة، ' : `${axis.t}، ${x.name}، `}
          {range(...sectionSpan(i))}
        </p>
        <div style={{ paddingTop: 10 }}>
          {x.topics.map((t) => (
            <Leaf key={t.id} t={t} />
          ))}
        </div>
    </PageBody>
  );
}

function Part({ ayat, clip, icon }: { ayat: Ayah[]; clip: Clip | null; icon: string }) {
  const [f, l] = [ayat[0].n, ayat.at(-1)!.n];
  return (
    <section className="part" id={`a${f}`}>
      <Ayat list={ayat} />
      <h2 className="extra-h">التفسير</h2>
      <Meaning list={ayat} />
      {f === 1 && (
        <>
          <h3 className="extra-h">كلامه في أول سورة البقرة</h3>
          <p className="extra-p">{ALM}</p>
        </>
      )}
      <p className="src">التفسير الميسر</p>
      {clip && <ClipCard clip={clip} scene={icon} />}
      {WAQFAT.filter((w) => w.n >= f && w.n <= l).map((w) => (
        <a className="link-btn start" key={w.n} href={`#/waqfa/${w.n}`}>
          وقفة: {w.t}
        </a>
      ))}
    </section>
  );
}

export function TopicPage({ t }: { t: Topic }) {
  const title = noDot(t.title);
  useTitle(title);
  const icon = SECTIONS[t.sec].icon;
  const list = parts(t);
  const bare = list.some((p) => !p.clip);
  const next = TOPICS[TOPICS.indexOf(t) + 1];
  const lessons = lessonsOf(t);
  return (
    <PageBody to={`/section/${t.sec}`} scene={icon} title={title}>
        <p className="sub">آل عمران، {range(t.f, t.t)}</p>
        {list.map((p) => (
          <Part key={p.ayat[0].n} {...p} icon={icon} />
        ))}
        <section className="part">
          <h2 className="part-h">{lessons.length > 1 ? 'الدروس الكاملة' : 'الدرس الكامل'}</h2>
          <p className="sub">{bare ? 'الآيات التي ليس تحتها مقطع قصير شرحها الشيخ هنا.' : 'لمن أراد الشرح كله متصلًا.'}</p>
          {lessons.map((l) => (
            <LessonCard key={l.n} l={l} scene={icon} />
          ))}
        </section>
        <div className="stack">
          {next && (
            <a className="btn" href={`#/topic/${next.id}`}>
              التالي: {noDot(next.title)}
            </a>
          )}
          <a className="btn outline" href={`#/recite/${t.f}-${t.t}`}>
            سمّع هذه الآيات
          </a>
        </div>
    </PageBody>
  );
}
