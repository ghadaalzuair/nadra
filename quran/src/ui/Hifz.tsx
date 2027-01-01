import { useMemo, useState } from 'react';
import { planToday, stateOf, type UserData } from '../core/model';
import { AYAT, fold, hiddenAt, pageOf, PAGES, pagesOf, range, spanOf, SURAHS, surahOf, type Ayah, type Page, type Surah } from '../core/quran';
import { AYAT_COUNT, firstWords } from '../core/search';
import { isDue, type Choice } from '../core/schedule';
import { useStore, type GradeResult } from '../data/store';
import { AyahNo, Back, kindScene, Scene, show, useTitle } from './common';
import { Finder } from './Find';
import { ayatCount, pagesCount, plural } from './Surahs';
import { back, go } from './router';

const STATE = ['لم تُحفظ بعد', 'حفظتها', 'ثبتت'];
const label = (p: Page) => `${surahOf(p.s)!.name}، ${spanOf(p)}`;

/** حالة كل صفحة محفوظة: 1 حُفظت، 2 ثبتت. */
const statesOf = (d: UserData) => new Map(d.items.map((i) => [i.page, stateOf(i, d.events)] as const).filter(([, v]) => v > 0));
type States = ReturnType<typeof statesOf>;
const ayatDone = (s: number, st: States) => pagesOf(s).reduce((n, p) => n + (st.has(p.key) ? p.ayat.length : 0), 0);

const SurahRow = ({ s, st }: { s: Surah; st: States }) => {
  const done = ayatDone(s.n, st);
  return (
    <a className="lib-row" href={`#/hifz/${s.n}`}>
      <Scene name={kindScene(s.place)} className="thumb" />
      <span className="lib-t">
        <b>{s.name}</b>
        <small>
          <span className="lib-n">{s.n}</span>
          <span className="kind">{s.place}</span>
          <span>{!done ? ayatCount(s.ayat) : done === s.ayat ? 'حفظتها كاملة' : `حفظت ${done} من ${s.ayat} آية`}</span>
        </small>
        {done > 0 && (
          <span className="bar">
            <i style={{ width: `${Math.max(4, (done / s.ayat) * 100)}%` }} />
          </span>
        )}
      </span>
    </a>
  );
};

const SHOW = ['كل السور', 'بدأتها', 'أتممتها'];
let kept = SHOW[0];

export function Hifz() {
  useTitle('الحفظ');
  const { data, volatile } = useStore();
  const [only, setOnly] = useState(kept);
  const st = useMemo(() => statesOf(data), [data]);
  const done = useMemo(() => SURAHS.map((s) => ayatDone(s.n, st)), [st]);
  const plan = planToday(data.items, data.settings.pace, new Date());
  const list = SURAHS.filter((s, i) => only === SHOW[0] || (only === SHOW[1] ? done[i] > 0 && done[i] < s.ayat : done[i] === s.ayat));
  const ayat = done.reduce((a, b) => a + b, 0);
  const firm = PAGES.flat().reduce((n, p) => n + (st.get(p.key) === 2 ? p.ayat.length : 0), 0);
  return (
    <main>
      <Finder
        placeholder="ابحث عن سورة"
        results={(q) => {
          const found = SURAHS.filter((s) => fold(s.name).includes(fold(q).replace(/^سوره /, '')) || String(s.n) === fold(q));
          return found.length ? found.map((s) => <SurahRow key={s.n} s={s} st={st} />) : <p className="sub" style={{ paddingTop: 16 }}>لا توجد سورة بهذا الاسم.</p>;
        }}
        top={
          <div className="pad page-head">
            <h1 className="h-head">الحفظ</h1>
            <a className="toplink" href="#/settings">
              الإعدادات
            </a>
          </div>
        }
      >
        <div className="pad" style={{ paddingTop: 6, paddingBottom: 24 }}>
          {volatile && <p className="note" style={{ margin: '0 0 14px' }}>هذا المتصفح لا يسمح بالحفظ في الجهاز، فلن يبقى تقدمك بعد الإغلاق.</p>}
          {plan.reviews.length > 0 && (
            <section className="card">
              <h2 className="card-h">
                حان وقت مراجعتها<small>{plural(plan.reviews.length, 'موضع واحد', 'موضعان', 'مواضع', 'موضعًا')}</small>
              </h2>
              <p className="sub" style={{ margin: '0 0 14px' }}>
                {plan.reviews.slice(0, 2).map((k) => label(pageOf(k)!)).join('، ثم ')}
                {plan.reviews.length > 2 && '، ثم البقية'}
              </p>
              <a className="btn" href={`#/page/${plan.reviews[0]}`}>
                ابدأ المراجعة
              </a>
            </section>
          )}
          {ayat > 0 ? (
            <dl className="stats">
              <div>
                <dt>سور أتممتها</dt>
                <dd>{done.filter((n, i) => n === SURAHS[i].ayat).length}</dd>
              </div>
              <div>
                <dt>آيات حفظتها</dt>
                <dd>{ayat}</dd>
              </div>
              <div>
                <dt>آيات ثبتت</dt>
                <dd>{firm}</dd>
              </div>
            </dl>
          ) : (
            <p className="sub" style={{ margin: '0 0 4px' }}>
              اختر السورة، ثم حدد داخلها ما حفظته.
            </p>
          )}
          {ayat > 0 && (
            <>
              <p className="muted small" style={{ margin: '10px 0 0' }}>
                من {AYAT_COUNT} آية في القرآن. تثبت الآية إذا تذكرتها بعد 30 يومًا من آخر مراجعة.
              </p>
              <div className="seg" style={{ marginTop: 16 }} role="group" aria-label="أي السور تظهر">
                {SHOW.map((t) => (
                  <button key={t} type="button" aria-pressed={t === only} onClick={() => setOnly((kept = t))}>
                    {t}
                  </button>
                ))}
              </div>
            </>
          )}
          <div style={{ paddingTop: 4 }}>
            {list.map((s) => (
              <SurahRow key={s.n} s={s} st={st} />
            ))}
            {!list.length && <p className="sub" style={{ paddingTop: 16 }}>لا توجد سورة هنا بعد.</p>}
          </div>
        </div>
      </Finder>
    </main>
  );
}

const Check = () => (
  <i>
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5.500 12.500l4.300 4.300 8.700-9.300" />
    </svg>
  </i>
);

/** السورة من الداخل: حدد ما حفظته، أو افتح الموضع لتحفظه وتسمّعه. */
export function HifzSurah({ n }: { n: number }) {
  const s = surahOf(n)!;
  useTitle(`حفظ سورة ${s.name}`);
  const { data, markKnown, forget } = useStore();
  const st = statesOf(data);
  const pages = pagesOf(n);
  const left = pages.filter((p) => !st.has(p.key)).map((p) => p.key);
  const done = ayatDone(n, st);
  const tick = (p: Page) => {
    if (!st.has(p.key)) return markKnown([p.key]);
    // ما رُوجع من قبل لا يُمحى بلمسة: يُزال من صفحته
    return data.events.some((e) => e.page === p.key) ? go(`/page/${p.key}`) : forget(p.key);
  };
  return (
    <main className="pad" style={{ paddingBottom: 28 }}>
      <div className="page-head" style={{ justifyContent: 'flex-start' }}>
        <Back to="/hifz" />
        <h1 className="h-head">سورة {s.name}</h1>
      </div>
      <p className="sub" style={{ marginTop: 10 }}>
        {s.place}، {ayatCount(s.ayat)}، {pagesCount(pages.length)}
      </p>
      <span className="bar">
        <i style={{ width: `${(done / s.ayat) * 100}%` }} />
      </span>
      <p className="muted small" style={{ margin: '8px 0 0' }} role="status">
        {!done ? 'اضغط الدائرة أمام ما حفظته.' : done === s.ayat ? 'حفظتها كاملة، ثبّتها الله في قلبك.' : `حفظت ${done} من ${s.ayat} آية.`}
      </p>
      {left.length > 1 && (
        <button type="button" className="btn outline" style={{ marginTop: 14 }} onClick={() => markKnown(left)}>
          {done ? 'حفظت بقيتها كذلك' : 'حفظت السورة كاملة'}
        </button>
      )}
      {!left.length && pages.length > 1 && !data.events.some((e) => pages.some((p) => p.key === e.page)) && (
        <button type="button" className="link-btn start" onClick={() => Promise.all(pages.map((p) => forget(p.key)))}>
          تراجع عن تحديد السورة كاملة
        </button>
      )}
      <div style={{ paddingTop: 8 }}>
        {pages.map((p) => (
          <div className="hifz" key={p.key}>
            <button type="button" className="tick" aria-pressed={st.has(p.key)} aria-label={`حفظت ${spanOf(p)}`} onClick={() => tick(p)}>
              <Check />
            </button>
            <a href={`#/page/${p.key}`}>
              <b>{spanOf(p)}</b>
              <span className="q one" style={{ display: 'block' }}>
                {firstWords(p.ayat.map((a) => a.t).join(' '), 7)}
              </span>
              <small>
                الصفحة {p.n}
                {st.has(p.key) && `، ${STATE[st.get(p.key)!]}`}
              </small>
            </a>
          </div>
        ))}
      </div>
      <div className="stack">
        <a className="btn outline" href={`#/surah/${n}`}>
          اقرأ السورة وتفسيرها
        </a>
      </div>
    </main>
  );
}

const LEVELS = ['أخفِ القليل', 'أخفِ أكثر', 'أخفِ الكل'];

function Recite({ ayat }: { ayat: Ayah[] }) {
  const [level, setLevel] = useState(0);
  const [shown, setShown] = useState<Set<number>>(new Set());
  const words = useMemo(() => {
    let i = 0;
    return ayat.map((a) => ({ n: a.n, w: a.t.split(' ').map((t) => ({ t, i: i++ })) }));
  }, [ayat]);
  return (
    <>
      <div className="seg" style={{ marginTop: 14 }}>
        {LEVELS.map((t, k) => (
          <button
            key={t}
            type="button"
            aria-pressed={level === k + 1}
            onClick={() => {
              setLevel(level === k + 1 ? 0 : k + 1);
              setShown(new Set());
            }}
          >
            {t}
          </button>
        ))}
      </div>
      <p className="src" style={{ marginTop: 8 }}>{level ? 'اضغط الكلمة المخفية لتظهر. واضغط الزر نفسه ليظهر النص كله.' : 'اقرأ حتى تتقن، ثم أخفِ الكلمات شيئًا فشيئًا.'}</p>
      <p className="q words">
        {words.map(({ n, w }) => (
          <span key={n}>
            {w.map(({ t, i }) => (
              <span key={i}>
                {hiddenAt(level, i) && !shown.has(i) ? (
                  <button type="button" className="word hid closed" aria-label="كلمة مخفية" onClick={() => setShown(new Set(shown).add(i))}>
                    {show(t)}
                  </button>
                ) : (
                  <span className="w">{show(t)}</span>
                )}{' '}
              </span>
            ))}
            <AyahNo n={n} />{' '}
          </span>
        ))}
      </p>
    </>
  );
}

const GRADES: [Choice, string][] = [
  ['fluent', 'بطلاقة'],
  ['slip', 'بخطأ بسيط'],
  ['part', 'نسيت جزءًا'],
  ['forgot', 'لم أتذكره'],
];

function when(iso: string | null): string {
  if (!iso) return '';
  const day = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const n = Math.round((day(new Date(iso)) - day(new Date())) / 86_400_000);
  if (n <= 1) return 'غدًا';
  if (n === 2) return 'بعد يومين';
  return n <= 10 ? `بعد ${n} أيام` : `بعد ${n} يومًا`;
}
const RESULT: Record<GradeResult['kind'], (d: string | null) => string> = {
  memorized: (d) => `حُفظت. نراجعها معك ${when(d)}.`,
  reviewed: (d) => `سجلنا مراجعتك. موعدها القادم ${when(d)}.`,
  practice: (d) => `تمرين طيب، وموعد مراجعتها ${when(d)} كما هو.`,
  again: () => 'لا بأس، أعد قراءتها الآن ثم سمّع مرة أخرى.',
};

export function PageScreen({ n }: { n: number }) {
  const { data, grade, forget } = useStore();
  const p = pageOf(n)!;
  useTitle(label(p));
  const it = data.items.find((i) => i.page === n);
  const [res, setRes] = useState<GradeResult | null>(null);
  const [round, setRound] = useState(0);
  const plan = planToday(data.items, data.settings.pace, new Date());
  const following = plan.reviews.find((x) => x !== n);
  const rate = async (c: Choice) => {
    setRes(await grade(n, c));
    window.scrollTo(0, 0);
    if (c === 'part' || c === 'forgot') setRound(round + 1);
  };
  return (
    <main className="pad" style={{ paddingBottom: 28 }}>
      <div className="page-head" style={{ justifyContent: 'flex-start' }}>
        <Back to={`/hifz/${p.s}`} />
        <h1 className="h-head">{it?.status === 'review' && isDue(it.card!, new Date()) ? 'مراجعة' : it?.status === 'review' ? 'التسميع' : 'الحفظ'}</h1>
      </div>
      <p className="sub" style={{ marginTop: 10 }}>
        {label(p)}، الصفحة {p.n}
      </p>
      {res && (
        <div className="note" role="status">
          <p style={{ margin: 0 }}>{RESULT[res.kind](res.due)}</p>
          {res.kind !== 'again' && (
            <div className="two">
              {following && (
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    setRes(null);
                    go(`/page/${following}`, { replace: true });
                  }}
                >
                  التالي: {surahOf(pageOf(following)!.s)!.name}
                </button>
              )}
              <button type="button" className={following ? 'btn outline' : 'btn'} onClick={() => back(`/hifz/${p.s}`)}>
                رجوع إلى السورة
              </button>
            </div>
          )}
        </div>
      )}
      <Recite key={`${n}-${round}`} ayat={p.ayat} />
      {(!res || res.kind === 'again') && (
        <>
          <h2 className="day-h" style={{ marginTop: 20 }}>كيف كان حفظك؟</h2>
          {GRADES.map(([c, t]) => (
            <button key={c} type="button" className="grade" onClick={() => rate(c)}>
              {t}
            </button>
          ))}
          {it && (
            <button type="button" className="link-btn start" onClick={() => forget(n).then(() => back(`/hifz/${p.s}`))}>
              أزلها من حفظي
            </button>
          )}
        </>
      )}
    </main>
  );
}

export function ReciteRange({ f, t }: { f: number; t: number }) {
  useTitle('التسميع');
  return (
    <main className="pad" style={{ paddingBottom: 28 }}>
      <div className="page-head" style={{ justifyContent: 'flex-start' }}>
        <Back to="/surah/3" />
        <h1 className="h-head">التسميع</h1>
      </div>
      <p className="sub" style={{ marginTop: 10 }}>آل عمران، {range(f, t)}</p>
      <Recite ayat={AYAT.slice(f - 1, t)} />
      <button type="button" className="btn" onClick={() => back('/surah/3')}>
        انتهيت
      </button>
    </main>
  );
}
