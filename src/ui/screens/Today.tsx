import { minutesLabel, weekday, whenDue } from '../../core/arabic';
import { hadithById } from '../../core/content';
import { MEMORIZABLE, textById, textByN } from '../../core/memorizable';
import { isSaying, sunnahNumber, sunnahOfWeek } from '../../core/sunnah';
import { planToday } from '../../core/plan';
import { useStore, writeSession } from '../../data/store';
import { Nav, Screen, usePageColor, useTitle } from '../common';
import { go } from '../router';
import { Scene } from '../Scene';
import { sceneOf } from '../scenes';
import { sunnahScene } from '../sunnahScenes';
import { ChapterTiles } from './Sira';

export function Today({ saved }: { saved?: number }) {
  usePageColor('#FFFFFF');
  useTitle('اليوم');
  const { data, ackTextChange } = useStore();
  const changes = data.items.filter((i) => i.textChange && hadithById(i.hid));
  const now = new Date();
  const plan = planToday(data.items, MEMORIZABLE, data.settings.pace, now);
  const n = plan.reviews.length;
  const week = sunnahOfWeek(now);
  const done = saved ? textByN(saved) : undefined;
  const doneDue = done && data.items.find((i) => i.hid === done.id)?.card?.due;
  const learnedAny = data.items.some((i) => i.status === 'review');

  const startReview = () => {
    writeSession({ queue: plan.reviews.map((i) => i.hid), index: 0, from: 'today' });
    go('/review');
  };
  const openNext = () => plan.next && go(plan.continuing || isSaying(plan.next.n) ? `/memorize/${plan.next.n}` : `/h/${plan.next.n}`);

  return (
    <Screen>
      <div className="pad grow" style={{ paddingTop: 34, paddingBottom: 30 }}>
        {done && doneDue && (
          <p className="status-msg" role="status">
            حفظت «{done.shortName}». موعد مراجعته {whenDue(doneDue, now)}.
          </p>
        )}
        {changes.map((i) => {
          const h = hadithById(i.hid)!;
          const tc = i.textChange!;
          const words = tc.kind === 'words';
          const relearn = words && i.status === 'review';
          const k = tc.segments.length;
          const where = h.segments.length > 1 && k > 0 && k < h.segments.length ? (k === 1 ? ' في مقطع واحد منه' : ` في ${k} من مقاطعه`) : '';
          return (
            <div key={i.hid} className="change-note">
              <p style={{ margin: 0 }}>
                {words ? `تغيّر لفظ «${h.shortName}» في الموسوعة${where}.` : `تغيّر تشكيل «${h.shortName}» في الموسوعة، ولفظه كما هو.`}{' '}
                {relearn ? 'حفظك باقٍ، وتعيد حفظ ما تغيّر وحده.' : words ? 'حفظك باقٍ، ونكمل معك من أول موضع تغيّر.' : 'اقرأه مرة بتشكيله الجديد.'}
              </p>
              <button
                type="button"
                className="btn outline"
                style={{ minHeight: 48, fontSize: 15.5, marginTop: 10 }}
                onClick={async () => {
                  if (relearn) return go(`/memorize/${h.n}?relearn=1`);
                  await ackTextChange(i.hid);
                  if (!words) go(`/h/${h.n}`);
                }}
              >
                {relearn ? 'أعد حفظ ما تغيّر' : words ? 'حسنًا' : 'اقرأه'}
              </button>
            </div>
          );
        })}
        <p style={{ margin: 0, fontSize: 15 }} className="muted">
          {weekday(now)}
        </p>
        <h1 className="h-head">يومك مع النبي ﷺ</h1>
        <p style={{ margin: '2px 0 0', fontSize: 15.5, lineHeight: 1.75 }} className="muted">
          سنّة تعمل بها، وحديث تحفظه، وهديه في كل حال تمر بها.
        </p>

        <h2 className="day-h">اعمل بها هذا الأسبوع</h2>
        <a href={`#/sunnah/${sunnahNumber(week)}`} className="day-card">
          <Scene name={sunnahScene(sunnahNumber(week))} className="" />
          <span className="in" style={{ display: 'block' }}>
            <b>{week.title}</b>
            <small>تطبيق مقترح، وليس من النص</small>
            <p>{week.practice}</p>
          </span>
        </a>

        <h2 className="day-h">{n > 0 ? 'راجع حفظك اليوم' : 'احفظ من حديثه'}</h2>
        {n > 0 ? (
          <>
            <ul style={{ listStyle: 'none', margin: '0 0 16px', padding: 0 }}>
              {plan.reviews.map((i) => (
                <li key={i.hid} className="today-li">
                  <Scene name={sceneOf(textById(i.hid)?.n ?? 0)} className="thumb" />
                  <span>{textById(i.hid)?.shortName}</span>
                </li>
              ))}
            </ul>
            <button type="button" className="btn today-start" onClick={startReview}>
              <span style={{ flex: 'none', whiteSpace: 'nowrap' }}>ابدأ المراجعة</span>
              <span style={{ fontSize: 14, fontWeight: 400 }}>{minutesLabel(plan.minutes)}</span>
            </button>
            {plan.next && (
              <button type="button" className="today-new" style={{ marginTop: 6 }} onClick={openNext}>
                <span style={{ fontSize: 15.5, flex: 'none' }}>{plan.continuing ? 'أو أكمل حفظ' : 'أو احفظ جديدًا'}</span>
                <span className="today-new-title">{plan.next.shortName}</span>
              </button>
            )}
          </>
        ) : plan.next ? (
          <>
            <div className="today-li" style={{ borderBottom: 0, paddingTop: 0 }}>
              <Scene name={sceneOf(plan.next.n)} className="thumb" />
              <span>
                {plan.next.shortName}
                <small className="muted" style={{ display: 'block', fontSize: 14.5, fontWeight: 400 }}>
                  {learnedAny ? 'لا مراجعة عليك اليوم' : 'خطوة خطوة، ثم نذكّرك به قبل أن تنساه'}
                </small>
              </span>
            </div>
            <button type="button" className="btn" onClick={openNext}>
              {plan.continuing ? 'أكمل حفظه' : learnedAny ? 'احفظه' : 'ابدأ أول حديث'}
            </button>
          </>
        ) : (
          <p style={{ margin: 0, fontSize: 16, lineHeight: 1.75 }} className="muted">
            حفظت كل ما هنا، ولا مراجعة عليك اليوم. ستعود إليك في مواعيدها.
          </p>
        )}

        <h2 className="day-h">في أي حال أنت الآن؟</h2>
        <ChapterTiles />
      </div>
      <Nav active="today" />
    </Screen>
  );
}
