import { useState } from 'react';
import { APP_NAME } from '../config';
import { stateOf } from '../core/model';
import { ALM, AXES, CLIPS, lessonsOf, PAGES, parts, range, search, SECTIONS, sectionSpan, SURAH, SURAHS, TOPICS, topicOf, WAQFAT, type Surah, type Topic } from '../core/quran';
import { useStore } from '../data/store';
import { Ayat, ClipCard, Cob, Icon, LessonCard, noDot, Scene, useTitle } from './common';
import { currentQuery, rememberQuery } from './router';

const count = (n: number) => (n === 2 ? 'موضوعان' : n > 10 ? `${n} موضوعًا` : `${n} مواضيع`);

const SurahRow = ({ s }: { s: Surah }) => {
  const body = (
    <>
      <span className="in">
        <em>{s.n}</em>
        <b>{s.name}</b>
        <small>
          {s.place}، {s.ayat} آية
        </small>
      </span>
      <span className="ln" />
    </>
  );
  return s.n === SURAH ? (
    <a className="on" href="#/surah">
      {body}
    </a>
  ) : (
    <div>{body}</div>
  );
};

const SectionRow = ({ i }: { i: number }) => {
  const x = SECTIONS[i];
  return (
    <a className="row" href={`#/section/${i}`}>
      <Scene name={x.icon} />
      <span className="t">
        <b>{noDot(x.title)}</b>
        <span className="sub">
          {i === 9 ? '' : `${x.name}، `}
          {range(...sectionSpan(i))}
          <br />
          {count(x.topics.length)}
        </span>
      </span>
    </a>
  );
};

const Leaf = ({ t }: { t: Topic }) => (
  <a href={`#/topic/${t.id}`}>
    <span>{noDot(t.title)}</span>
    <em>{t.f === t.t ? t.f : `${t.f} إلى ${t.t}`}</em>
  </a>
);

function Results({ q }: { q: string }) {
  const r = search(q);
  if (!r) return null;
  const [surahs, ayat] = [r.surahs, r.ayat.slice(0, 20)];
  const empty = !surahs.length && !r.secs.length && !r.topics.length && !ayat.length && !r.waq.length;
  if (empty) return <p className="sub none">لا توجد نتيجة بهذا اللفظ. جرّب اسم السورة أو كلمة من الآية.</p>;
  return (
    <>
      {surahs.length > 0 && (
        <>
          <h2 className="sec">السور</h2>
          <div className="l4">
            {surahs.map((s) => (
              <SurahRow key={s.n} s={s} />
            ))}
          </div>
        </>
      )}
      {r.secs.length > 0 && <h2 className="sec">مقاصد آل عمران</h2>}
      {r.secs.map((i) => (
        <SectionRow key={i} i={i} />
      ))}
      {r.topics.length > 0 && (
        <>
          <h2 className="sec">مواضيع الآيات</h2>
          <div className="lf">
            {r.topics.map((t) => (
              <Leaf key={t.id} t={t} />
            ))}
          </div>
        </>
      )}
      {ayat.length > 0 && <h2 className="sec">الآيات</h2>}
      {ayat.map((a) => (
        <a key={a.n} className="found" href={`#/topic/${topicOf(a.n).id}?a=${a.n}`}>
          <span className="q">{a.t}</span>
          <span className="sub">آل عمران، الآية {a.n}</span>
        </a>
      ))}
      {r.ayat.length > 20 && <p className="sub none">ظهرت أول 20 آية من {r.ayat.length}. اكتب كلمة أخرى لتقريب النتيجة.</p>}
      {r.waq.length > 0 && <h2 className="sec">وقفات</h2>}
      {r.waq.map((i) => (
        <a key={i} className="row" href={`#/waqfa/${WAQFAT[i].n}`}>
          <Scene name={WAQFAT[i].s} />
          <span className="t">
            <b>{WAQFAT[i].t}</b>
            <span className="sub">آل عمران {WAQFAT[i].n}</span>
          </span>
        </a>
      ))}
    </>
  );
}

export function Home() {
  useTitle('');
  const [q, setQ] = useState(currentQuery);
  const { data } = useStore();
  const done = PAGES.filter((p) => stateOf(data.items.find((i) => i.page === p.n), data.events)).length;
  return (
    <main>
      <div className="tb" />
      <div className="pad">
        <h1 className="word">{APP_NAME}</h1>
        <label className="search">
          <Icon name="search" />
          <input
            type="search"
            value={q}
            placeholder="ابحث عن سورة أو آية أو موضوع"
            aria-label="ابحث عن سورة أو آية أو موضوع"
            onChange={(e) => {
              setQ(e.target.value);
              rememberQuery(e.target.value);
            }}
          />
        </label>
        {q.trim() ? (
          <Results q={q} />
        ) : (
          <>
            <h2 className="sec">السورة التي أدرسها</h2>
            <a className="now1" href="#/surah">
              <span>
                <small>مدنية، 200 آية</small>
                <b>آل عمران</b>
                <small>{done ? `حفظت ${done} من ${PAGES.length} صفحة` : `${PAGES.length} صفحة`}</small>
              </span>
              <span className="pic" />
            </a>
            <h2 className="sec">كل السور</h2>
            <p className="sub">بدأنا بآل عمران، وبقية السور تُضاف بعدها.</p>
            <div className="l4">
              {SURAHS.map((s) => (
                <SurahRow key={s.n} s={s} />
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}

export function SurahPage() {
  useTitle('آل عمران');
  return (
    <main>
      <Cob to="/">
        <h1 className="title">سورة آل عمران</h1>
        <p className="sub">مدنية، السورة 3 في المصحف</p>
      </Cob>
      <div className="pad end">
        <div className="facts">
          <div>
            <b>200</b>آية
          </div>
          <div>
            <b>{PAGES.length}</b>صفحة
          </div>
          <div>
            <b>{CLIPS.length}</b>مقطعًا قصيرًا
          </div>
        </div>
        <p className="lab">فضلها</p>
        <p className="quote">«اقْرَؤُوا الزَّهْرَاوَيْنِ الْبَقَرَةَ وَسُورَةَ آلِ عِمْرَانَ فَإِنَّهُمَا تَأْتِيَانِ يَوْمَ الْقِيَامَةِ كَأَنَّهُمَا غَمَامَتَانِ»</p>
        <p className="src">صحيح مسلم 804، والحديث له تتمة</p>
        <h2 className="sec">محور السورة</h2>
        <p className="body">إثبات وحدانية الله تعالى وإقامة الأدلة عليه نقلًا وعقلًا.</p>
        {AXES.map((a) => (
          <section key={a.t}>
            <div className="ax">
              <h2>
                {a.t}
                <small>{range(sectionSpan(a.s[0])[0], sectionSpan(a.s.at(-1)!)[1])}</small>
              </h2>
              {a.d && <p>{noDot(a.d)}</p>}
            </div>
            {a.s.map((i) => (
              <SectionRow key={i} i={i} />
            ))}
          </section>
        ))}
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
    <main>
      <Cob to="/surah">
        <h1 className="title long">{title}</h1>
        <p className="sub">
          {i === 9 ? 'الخاتمة، ' : `${axis.t}، ${x.name}، `}
          {range(...sectionSpan(i))}
        </p>
      </Cob>
      <div className="pad lf end">
        {x.topics.map((t) => (
          <Leaf key={t.id} t={t} />
        ))}
      </div>
    </main>
  );
}

export function TopicPage({ t }: { t: Topic }) {
  const title = noDot(t.title);
  useTitle(title);
  const icon = SECTIONS[t.sec].icon;
  const list = parts(t);
  const bare = list.filter((p) => !p.clip).length;
  const k = TOPICS.indexOf(t);
  const lessons = lessonsOf(t);
  return (
    <main>
      <Cob to={`/section/${t.sec}`}>
        <h1 className="title long">{title}</h1>
        <p className="sub">{range(t.f, t.t)}</p>
      </Cob>
      <div className="pad end">
        {list.map(({ ayat, clip }) => {
          const [f, l] = [ayat[0].n, ayat.at(-1)!.n];
          const waq = WAQFAT.filter((w) => w.n >= f && w.n <= l);
          return (
            <section className="part" key={f} id={`a${f}`}>
              <h2>{range(f, l)}</h2>
              <Ayat list={ayat} />
              <p className="lab">التفسير</p>
              {ayat.map((a) => (
                <p className="body" key={a.n}>
                  {a.m}
                </p>
              ))}
              {f === 1 && <AlmNote />}
              <p className="src">التفسير الميسر</p>
              {clip && <ClipCard clip={clip} scene={icon} />}
              {waq.map((w) => (
                <a className="link" key={w.n} href={`#/waqfa/${w.n}`}>
                  وقفة مع هذه الآية: {w.t}
                </a>
              ))}
            </section>
          );
        })}
        <section className="part last">
          <h2>{lessons.length > 1 ? 'الدروس الكاملة' : 'الدرس الكامل'}</h2>
          <p className="sub">{bare ? 'الآيات التي ليس تحتها مقطع قصير شرحها الشيخ هنا.' : 'لمن أراد الشرح كله متصلًا.'}</p>
          {lessons.map((l) => (
            <LessonCard key={l.n} l={l} scene={icon} />
          ))}
        </section>
        <a className="btn" href={`#/recite/${t.f}-${t.t}`}>
          سمّع هذه الآيات
        </a>
        {TOPICS[k + 1] && (
          <a className="btn o" href={`#/topic/${TOPICS[k + 1].id}`}>
            الموضوع التالي: {noDot(TOPICS[k + 1].title)}
          </a>
        )}
      </div>
    </main>
  );
}

const AlmNote = () => (
  <>
    <p className="lab">كلامه في أول سورة البقرة</p>
    <p className="body">{ALM}</p>
  </>
);
