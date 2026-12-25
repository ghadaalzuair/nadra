import { minutesLabel, waitingTitle, weekday } from '../../core/arabic';
import { HADITHS, hadithById } from '../../core/content';
import { planToday } from '../../core/plan';
import { useStore, writeSession } from '../../data/store';
import { Nav, Screen, usePageColor, useTitle } from '../common';
import { go } from '../router';

export function Today() {
  usePageColor('#FFFFFF', '#FCE9E3');
  useTitle('اليوم');
  const { data } = useStore();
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
      <div className="pad" style={{ background: 'var(--pink)', paddingTop: 56, paddingBottom: 36, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
        <p style={{ margin: 0, fontSize: 16 }} className="muted">
          {weekday(now)}
        </p>
        {n > 0 ? (
          <>
            <h1 className="h-head" style={{ margin: '4px 0 0', fontSize: 46, lineHeight: 1.35 }}>
              {waitingTitle(n)}
            </h1>
            <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '24px 0' }}>
              <ul style={{ listStyle: 'none', margin: 0, padding: 0, borderTop: '1px solid var(--line-pink)' }}>
                {plan.reviews.map((i) => (
                  <li key={i.hid} className="today-li">
                    {hadithById(i.hid)?.title}
                  </li>
                ))}
              </ul>
            </div>
            <button type="button" className="btn today-start" onClick={startReview}>
              <span style={{ flex: 'none', whiteSpace: 'nowrap' }}>ابدأ المراجعة</span>
              <span style={{ fontSize: 15, fontWeight: 400 }}>{minutesLabel(plan.minutes)}</span>
            </button>
          </>
        ) : (
          <>
            <h1 className="h-head" style={{ margin: '4px 0 0', fontSize: 46, lineHeight: 1.35 }}>
              {!learnedAny ? 'ابدأ أول حديث' : plan.next ? 'لا مراجعة عليك اليوم' : 'حفظت أحاديث المجموعة كلها'}
            </h1>
            <p style={{ margin: '10px 0 0', fontSize: 18, lineHeight: 1.75 }} className="muted">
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
                <span className="today-start-title">{plan.next.title}</span>
              </button>
            )}
          </>
        )}
      </div>
      {n > 0 && plan.next && (
        <div className="pad" style={{ paddingTop: 18, paddingBottom: 14 }}>
          <button type="button" className="today-new" onClick={openNext}>
            <span style={{ fontSize: 17, flex: 'none' }}>{plan.continuing ? 'أو أكمل حفظ' : 'أو ابدأ حديثًا جديدًا'}</span>
            <span className="today-new-title">{plan.next.title}</span>
          </button>
        </div>
      )}
      <Nav active="today" />
    </Screen>
  );
}
