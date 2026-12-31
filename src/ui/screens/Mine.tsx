import { ago, minutesLabel, whenDue } from '../../core/arabic';
import { hadithById } from '../../core/content';
import { MEMORIZABLE, textById, textByN } from '../../core/memorizable';
import { statusOf } from '../../core/model';
import { planToday } from '../../core/plan';
import { SUNAN, isSaying } from '../../core/sunnah';
import { useStore, writeSession } from '../../data/store';
import { Nav, Screen, usePageColor, useTitle } from '../common';
import { Finder } from '../Find';
import { go } from '../router';
import { Scene } from '../Scene';
import { sceneOf } from '../scenes';

export function Mine({ saved }: { saved?: number }) {
  usePageColor('#FFFFFF');
  useTitle('حفظي');
  const { data, ackTextChange } = useStore();
  const now = new Date();
  const plan = planToday(data.items, MEMORIZABLE, data.settings.pace, now);
  const changes = data.items.filter((i) => i.textChange && hadithById(i.hid));
  const done = saved ? textByN(saved) : undefined;
  const doneDue = done && data.items.find((i) => i.hid === done.id)?.card?.due;
  const learnedAny = data.items.some((i) => i.status === 'review');
  const counts = { learning: 0, memorized: 0, stable: 0 };
  for (const it of data.items) {
    if (!textById(it.hid)) continue;
    const s = statusOf(it, data.events);
    if (s !== 'new') counts[s]++;
  }
  const last = data.reflections.slice().sort((a, b) => b.at.localeCompare(a.at))[0];

  const startReview = () => {
    writeSession({ queue: plan.reviews.map((i) => i.hid), index: 0, from: 'today' });
    go('/review');
  };
  const openNext = () => plan.next && go(plan.continuing || isSaying(plan.next.n) ? `/memorize/${plan.next.n}` : `/h/${plan.next.n}`);

  return (
    <Screen>
      <Finder
        placeholder="ابحث في نضرة كلها"
        top={
          <header className="pad page-head">
            <h1 className="h-head">حفظي</h1>
            <a href="#/settings" className="toplink">
              الإعدادات
            </a>
          </header>
        }
      >
        <div className="pad grow" style={{ paddingTop: 14, paddingBottom: 28 }}>
          {done && doneDue && (
            <p className="status-msg" style={{ margin: '0 0 16px' }} role="status">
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
                  style={{ marginTop: 10 }}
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

          {plan.reviews.length > 0 && (
            <section className="card">
              <h2 className="card-h">
                حان وقت مراجعتها
                <small>{minutesLabel(plan.minutes)}</small>
              </h2>
              <ul className="due">
                {plan.reviews.map((i) => (
                  <li key={i.hid}>
                    <Scene name={sceneOf(textById(i.hid)?.n ?? 0)} className="thumb" />
                    {textById(i.hid)?.shortName}
                  </li>
                ))}
              </ul>
              <button type="button" className="btn" onClick={startReview}>
                ابدأ المراجعة
              </button>
            </section>
          )}
          {plan.next ? (
            <section className="card">
              <h2 className="card-h">{plan.continuing ? 'أكمل حفظه' : learnedAny ? 'الحديث التالي' : 'أول حديث لك'}</h2>
              <Scene name={sceneOf(plan.next.n)} className="card-scene" />
              <b className="card-t">{plan.next.shortName}</b>
              <button type="button" className={`btn${plan.reviews.length ? ' outline' : ''}`} onClick={openNext}>
                {plan.continuing ? 'أكمل حفظه' : learnedAny ? 'احفظه' : 'ابدأ أول حديث'}
              </button>
              {!learnedAny && (
                <button type="button" className="link-btn" style={{ marginTop: 6 }} onClick={() => go('/known')}>
                  حفظت أحاديث من قبل
                </button>
              )}
            </section>
          ) : (
            plan.reviews.length === 0 && (
              <p className="status-msg" style={{ margin: '0 0 16px' }}>
                حفظت كل ما هنا، ولا مراجعة عليك اليوم. ستعود إليك في مواعيدها.
              </p>
            )
          )}

          <dl className="cmap-stats mine-stats">
            {(
              [
                ['أتعلّمها', counts.learning],
                ['أراجعها', counts.memorized],
                ['ثبتت', counts.stable],
              ] as const
            ).map(([t, v]) => (
              <div key={t}>
                <dd>{v}</dd>
                <dt>{t}</dt>
              </div>
            ))}
          </dl>
          <p className="small muted" style={{ margin: 0 }}>
            يثبت الحديث إذا تذكّرته بعد شهر أو أكثر من آخر مراجعة.
          </p>
          {last && (
            <>
              <h2 className="section-h">آخر ما كتبته</h2>
              <p className="extra-p" style={{ whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>
                {last.text}
              </p>
              <p className="small muted" style={{ margin: '4px 0 0' }}>
                {textById(last.hid)?.shortName ?? SUNAN.find((s) => s.id === last.hid)?.title}، {ago(last.at, new Date())}
              </p>
            </>
          )}
        </div>
      </Finder>
      <Nav active="mine" />
    </Screen>
  );
}
