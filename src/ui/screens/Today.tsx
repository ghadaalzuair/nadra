import { minutesLabel, waitingTitle, weekday } from '../../core/arabic';
import { HADITHS, hadithById } from '../../core/content';
import { planToday } from '../../core/plan';
import { useStore, writeSession } from '../../data/store';
import { Nav, Screen, usePageColor, useTitle } from '../common';
import { go } from '../router';
import { Scene, SceneTop } from '../Scene';
import { sceneOf } from '../scenes';

export function Today() {
  usePageColor('#FFFFFF', '#7D0E2C');
  useTitle('اليوم');
  const { data, ackTextChange } = useStore();
  const changes = data.items.filter((i) => i.textChange && hadithById(i.hid));
  const now = new Date();
  const plan = planToday(data.items, HADITHS, data.settings.pace, now);
  const n = plan.reviews.length;
  const learnedAny = data.items.some((i) => i.status === 'review');

  const startReview = () => {
    writeSession({ queue: plan.reviews.map((i) => i.hid), index: 0, from: 'today' });
    go('/review');
  };
  const openNext = () => plan.next && go(plan.continuing ? `/memorize/${plan.next.n}` : `/h/${plan.next.n}`);

  return (
    <Screen>
      <SceneTop name={n > 0 ? sceneOf(hadithById(plan.reviews[0].hid)!.n) : plan.next ? sceneOf(plan.next.n) : 'stars'} />
      <div className="pad" style={{ paddingTop: 22, paddingBottom: 28, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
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
        {n > 0 ? (
          <>
            <h1 className="h-head" style={{ margin: '4px 0 0' }}>
              {waitingTitle(n)}
            </h1>
            <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', padding: '14px 0 24px' }}>
              <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                {plan.reviews.map((i) => (
                  <li key={i.hid} className="today-li">
                    <Scene name={sceneOf(hadithById(i.hid)?.n ?? 0)} className="thumb" />
                    <span>{hadithById(i.hid)?.shortName}</span>
                  </li>
                ))}
              </ul>
            </div>
            <button type="button" className="btn today-start" onClick={startReview}>
              <span style={{ flex: 'none', whiteSpace: 'nowrap' }}>ابدأ المراجعة</span>
              <span style={{ fontSize: 14, fontWeight: 400 }}>{minutesLabel(plan.minutes)}</span>
            </button>
          </>
        ) : (
          <>
            <h1 className="h-head" style={{ margin: '4px 0 0' }}>
              {!learnedAny ? 'ابدأ أول حديث' : plan.next ? 'لا مراجعة عليك اليوم' : 'حفظت أحاديث المجموعة كلها'}
            </h1>
            <p style={{ margin: '10px 0 0', fontSize: 16, lineHeight: 1.75 }} className="muted">
              {!learnedAny
                ? 'اقرأه بتمهّل، ثم احفظه خطوة خطوة. نذكّرك بمراجعته حين يقترب نسيانه.'
                : plan.next
                  ? 'ما حفظته ليس موعده اليوم. تستطيع أن تبدأ حديثًا جديدًا.'
                  : 'لا مراجعة عليك اليوم. ستعود إليك الأحاديث في مواعيدها.'}
            </p>
            <div style={{ flexGrow: 1 }} />
            {plan.next && (
              <button type="button" className="btn today-start" onClick={openNext}>
                <span style={{ flex: 'none', whiteSpace: 'nowrap' }}>{plan.continuing ? 'أكمل حفظ' : 'ابدأ'}</span>
                <span className="today-start-title">{plan.next.shortName}</span>
              </button>
            )}
          </>
        )}
      </div>
      {n > 0 && plan.next && (
        <div className="pad" style={{ paddingTop: 18, paddingBottom: 14 }}>
          <button type="button" className="today-new" onClick={openNext}>
            <span style={{ fontSize: 15.5, flex: 'none' }}>{plan.continuing ? 'أو أكمل حفظ' : 'أو ابدأ حديثًا جديدًا'}</span>
            <span className="today-new-title">{plan.next.shortName}</span>
          </button>
        </div>
      )}
      <Nav active="today" />
    </Screen>
  );
}
