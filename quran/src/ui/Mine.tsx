import { useMemo, useState } from 'react';
import { planToday, stateOf } from '../core/model';
import { AYAT, hiddenAt, pageOf, PAGES, range, type Ayah } from '../core/quran';
import { isDue, type Choice } from '../core/schedule';
import { useStore, type GradeResult } from '../data/store';
import { AyahNo, Back, Icon, show, useTitle } from './common';
import { back, go } from './router';

const STATE = ['لم تُحفظ بعد', 'أراجعها', 'ثبتت'];
const span = (n: number) => {
  const a = pageOf(n)!.ayat;
  return range(a[0].n, a.at(-1)!.n);
};

export function Mine() {
  useTitle('حفظي');
  const { data, markKnown, volatile } = useStore();
  const [picking, setPicking] = useState<Set<number> | null>(null);
  const states = PAGES.map((p) => stateOf(data.items.find((i) => i.page === p.n), data.events));
  const plan = planToday(data.items, PAGES.map((p) => p.n), data.settings.pace, new Date());
  const done = states.filter(Boolean).length;
  const begin = plan.reviews[0] ?? plan.next;
  const toggle = (n: number) => {
    const s = new Set(picking);
    if (!s.delete(n)) s.add(n);
    setPicking(s);
  };
  return (
    <main className="pad top end">
      <div className="headrow">
        <h1 className="title">حفظي</h1>
        <a className="gear" href="#/settings" aria-label="الإعدادات">
          <Icon name="settings" />
        </a>
      </div>
      {volatile && <p className="note">هذا المتصفح لا يسمح بالحفظ في الجهاز، فلن يبقى تقدمك بعد الإغلاق.</p>}
      <section className="card clear">
        <h2>
          آل عمران
          <small>
            {done} من {PAGES.length} صفحة
          </small>
        </h2>
        <div className="wall">
          {PAGES.map((p, i) => {
            const cls = `s${states[i]} ${!picking && p.n === plan.next ? 'now' : ''} ${picking?.has(p.n) ? 'pick' : ''}`;
            const label = `الصفحة ${p.n}، ${STATE[states[i]]}`;
            return picking ? (
              <button type="button" key={p.n} className={cls} disabled={states[i] > 0} aria-pressed={picking.has(p.n)} aria-label={label} onClick={() => toggle(p.n)}>
                <i />
                <em>{p.n}</em>
              </button>
            ) : (
              <a key={p.n} className={cls} href={`#/page/${p.n}`} aria-label={label}>
                <i />
                <em>{p.n}</em>
              </a>
            );
          })}
        </div>
        {picking ? (
          <>
            <p className="src">اضغط كل صفحة حفظتها من قبل. نراجعها معك على مهل لتثبت.</p>
            <div className="two">
              <button
                type="button"
                className="btn"
                disabled={!picking.size}
                onClick={async () => {
                  await markKnown([...picking]);
                  setPicking(null);
                }}
              >
                أضفها إلى حفظي
              </button>
              <button type="button" className="btn o" onClick={() => setPicking(null)}>
                إلغاء
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="key">
              <span>
                <i className="k2" />
                ثبتت
              </span>
              <span>
                <i className="k1" />
                أراجعها
              </span>
              <span>
                <i className="k0" />
                لم تُحفظ بعد
              </span>
            </div>
            <p className="src">كل صفحة أحفظها بلاطة في الجدار، والأرقام من مصحف المدينة. تثبت الصفحة إذا تذكرتها بعد 30 يومًا من آخر مراجعة.</p>
            {done < PAGES.length && (
              <button type="button" className="link" onClick={() => setPicking(new Set())}>
                حفظت صفحات من قبل؟ أضفها
              </button>
            )}
          </>
        )}
      </section>
      {!picking && (
        <section className="card">
          <h2>
            ورد اليوم<small>{data.settings.pace} دقيقة</small>
          </h2>
          {plan.reviews.length > 0 && (
            <div className="list">
              <span className="lab">أراجع</span>
              {plan.reviews.map((n) => (
                <a key={n} href={`#/page/${n}`}>
                  <b>الصفحة {n}</b>
                  <span className="sub">{span(n)}</span>
                </a>
              ))}
            </div>
          )}
          {plan.next && (
            <div className="list">
              <span className="lab">{plan.continuing ? 'أكمل حفظها' : 'أحفظ'}</span>
              <a href={`#/page/${plan.next}`}>
                <b>الصفحة {plan.next}</b>
                <span className="sub">{span(plan.next)}</span>
              </a>
            </div>
          )}
          {plan.postponed > 0 && <p className="src">بقية المراجعات موزعة على الأيام القادمة.</p>}
          {begin ? (
            <a className="btn" href={`#/page/${begin}`}>
              {plan.reviews.length ? 'ابدأ المراجعة' : 'ابدأ الحفظ'}
            </a>
          ) : (
            <p className="body">حفظت السورة كلها، ولا مراجعة اليوم. الحمد لله.</p>
          )}
        </section>
      )}
    </main>
  );
}

const LEVELS = ['أخفِ القليل', 'أخفِ أكثر', 'أخفِ الكل'];

function Recite({ ayat }: { ayat: Ayah[] }) {
  const { data } = useStore();
  const [level, setLevel] = useState(0);
  const [shown, setShown] = useState<Set<number>>(new Set());
  const words = useMemo(() => {
    let i = 0;
    return ayat.map((a) => ({ n: a.n, w: a.t.split(' ').map((t) => ({ t, i: i++ })) }));
  }, [ayat]);
  return (
    <>
      <div className="seg">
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
      <p className="src">{level ? 'اضغط الكلمة المخفية لتظهر. واضغط الزر نفسه ليظهر النص كله.' : 'اقرأ حتى تتقن، ثم أخفِ الكلمات شيئًا فشيئًا.'}</p>
      <p className="q words" style={{ fontSize: data.settings.fontSize }}>
        {words.map(({ n, w }) => (
          <span key={n}>
            {w.map(({ t, i }) => (
              <span key={i}>
                {hiddenAt(level, i) && !shown.has(i) ? (
                  <button type="button" className="w h" aria-label="كلمة مخفية" onClick={() => setShown(new Set(shown).add(i))}>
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
  memorized: (d) => `حُفظت الصفحة. نراجعها معك ${when(d)}.`,
  reviewed: (d) => `سجلنا مراجعتك. موعدها القادم ${when(d)}.`,
  practice: (d) => `تمرين طيب، وموعد مراجعتها ${when(d)} كما هو.`,
  again: () => 'لا بأس، أعد قراءتها الآن ثم سمّع مرة أخرى.',
};

export function PageScreen({ n }: { n: number }) {
  const { data, grade, forget } = useStore();
  const p = pageOf(n)!;
  useTitle(`الصفحة ${n}`);
  const it = data.items.find((i) => i.page === n);
  const [res, setRes] = useState<GradeResult | null>(null);
  const [round, setRound] = useState(0);
  const plan = planToday(data.items, PAGES.map((x) => x.n), data.settings.pace, new Date());
  const following = plan.reviews.find((x) => x !== n);
  const rate = async (c: Choice) => {
    setRes(await grade(n, c));
    window.scrollTo(0, 0);
    if (c === 'part' || c === 'forgot') setRound(round + 1);
  };
  return (
    <main className="pad top end">
      <Back to="/mine" pale />
      <h1 className="title">{it?.status === 'review' && isDue(it.card!, new Date()) ? 'مراجعة' : it?.status === 'review' ? 'التسميع' : 'الحفظ'}</h1>
      <p className="sub">
        آل عمران، الصفحة {n}، {span(n)}
      </p>
      {res && (
        <div className="note" role="status">
          <p>{RESULT[res.kind](res.due)}</p>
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
                  راجع الصفحة {following}
                </button>
              )}
              <button type="button" className={following ? 'btn o' : 'btn'} onClick={() => back('/mine')}>
                إلى حفظي
              </button>
            </div>
          )}
        </div>
      )}
      <Recite key={`${n}-${round}`} ayat={p.ayat} />
      {(!res || res.kind === 'again') && (
        <>
          <p className="lab">كيف كان حفظك؟</p>
          {GRADES.map(([c, t]) => (
            <button key={c} type="button" className="grade" onClick={() => rate(c)}>
              {t}
            </button>
          ))}
          {it && (
            <button type="button" className="link" onClick={() => forget(n).then(() => back('/mine'))}>
              أزل هذه الصفحة من حفظي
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
    <main className="pad top end">
      <Back to="/surah" pale />
      <h1 className="title">التسميع</h1>
      <p className="sub">آل عمران، {range(f, t)}</p>
      <Recite ayat={AYAT.slice(f - 1, t)} />
      <button type="button" className="btn" onClick={() => back('/surah')}>
        انتهيت
      </button>
    </main>
  );
}
