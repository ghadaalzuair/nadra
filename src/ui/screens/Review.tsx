import { useEffect, useState } from 'react';
import { whenDue } from '../../core/arabic';
import { textById } from '../../core/memorizable';
import { isSaying } from '../../core/sunnah';
import { relearnNow, type Choice } from '../../core/schedule';
import { splitToken, tokenize } from '../../core/text';
import { readSession, useStore, writeSession } from '../../data/store';
import { Screen, usePageColor, useShow, useTitle } from '../common';
import { go } from '../router';
import { Scene, SceneTop } from '../Scene';
import { sceneOf } from '../scenes';

const GRADES: { c: Choice; t: string; n: string; msg: string }[] = [
  { c: 'fluent', t: 'بطلاقة', n: 'يبتعد موعده', msg: 'أحسنت' },
  { c: 'slip', t: 'بخطأ بسيط', n: 'يبتعد قليلًا', msg: 'قريب جدًا' },
  { c: 'part', t: 'نسيت جزءًا', n: 'يعود غدًا', msg: 'نعيد هذا الجزء' },
  { c: 'forgot', t: 'لم أتذكره', n: 'نعيده الآن', msg: 'نبدأ معه من جديد' },
];

function afterText(c: Choice, due: string): string {
  const when = whenDue(due, new Date());
  switch (c) {
    case 'fluent':
      return `سيعود إليك بعد مدة أطول، ${when}.`;
    case 'slip':
      return `سيعود إليك ${when} لتثبيت الموضع.`;
    case 'part':
      return 'تعيد الآن حفظ ما نسيته وبعض كلماته مخفية، ثم يعود إليك غدًا.';
    case 'forgot':
      return 'النسيان طبيعي. نعيد حفظه بهدوء، ثم يعود غدًا.';
  }
}

export function Review() {
  const [session, setSession] = useState(readSession);
  const [step, setStep] = useState<'ask' | 'show' | 'done'>('ask');
  const [hint, setHint] = useState(false);
  const [result, setResult] = useState<{ c: Choice; due: string } | null>(null);
  const { applyReview } = useStore();
  const show = useShow();
  usePageColor(step === 'ask' ? '#9C1237' : '#FFFFFF');
  useTitle('المراجعة');

  const valid = session && session.index < session.queue.length;
  useEffect(() => {
    if (!valid) {
      writeSession(null);
      go('/mine', { replace: true });
    }
  }, [valid]);
  if (!valid) return null;

  const hid = session.queue[session.index];
  const h = textById(hid);
  const counter = `${session.index + 1} من ${session.queue.length}`;
  const advance = () => {
    const s = { ...session, index: session.index + 1 };
    writeSession(s);
    return s;
  };
  const showNext = (s: typeof session) => {
    if (s.index >= s.queue.length) {
      writeSession(null);
      return go('/mine', { replace: true });
    }
    setSession(s);
    setStep('ask');
    setHint(false);
    setResult(null);
    window.scrollTo(0, 0);
  };

  if (!h) {
    queueMicrotask(() => showNext(advance()));
    return null;
  }

  const pick = async (c: Choice) => {
    const ev = await applyReview(hid, c);
    setResult({ c, due: ev.due });
    setStep('done');
    window.scrollTo(0, 0);
  };

  const cont = () => {
    const s = advance();
    const c = result?.c;
    if (c && relearnNow(c)) return go(`/memorize/${h.n}?from=review&start=${c === 'part' ? 1 : 0}`, { replace: true });
    showNext(s);
  };

  const firstWords = tokenize(h.body.trim())
    .map((t) => splitToken(t).core)
    .filter(Boolean)
    .slice(0, 2)
    .join(' ');

  const top = (
    <div className="topbar" style={{ fontSize: 13.5 }}>
      <button type="button" className="toplink inherit" onClick={() => go('/mine', { replace: true })}>
        توقّف هنا
      </button>
      <span>{counter}</span>
    </div>
  );

  if (step === 'ask') {
    return (
      <Screen className="red on-red">
        <div className="pad" style={{ paddingTop: 44, paddingBottom: 40, display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
          {top}
          <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 8, padding: '24px 0' }}>
            {/* مشهد واحد لكل الأحاديث هنا، حتى لا يذكّر الرسم بشيء من النص */}
            <Scene name="moon" className="ask-scene" />
            <p style={{ margin: 0, fontSize: 14.5, color: '#FFDCD3' }}>{isSaying(h.n) ? 'سمّع ما يقوله ﷺ' : 'سمّع حديث'}</p>
            <h1 className="h-head review-title">{h.shortName}</h1>
            <p className="hadith-text" style={{ minHeight: 44 }}>
              {hint ? `${show(firstWords)} …` : ''}
            </p>
          </div>
          <button type="button" className="btn white" onClick={() => setStep('show')}>
            اكشف النص
          </button>
          <button type="button" className="link-btn" style={{ minHeight: 46, marginTop: 8, color: '#fff', fontSize: 14 }} onClick={() => setHint(true)}>
            ذكّرني بأول كلمة
          </button>
        </div>
      </Screen>
    );
  }

  if (step === 'show') {
    return (
      <Screen>
        <div className="pad" style={{ paddingTop: 44, paddingBottom: 40, display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
          {top}
          <p className="hadith-text" style={{ marginTop: 26 }}>
            {show(h.body.trim())}
          </p>
          <div style={{ flexGrow: 1, minHeight: 32 }} />
          <h2 className="h-head" style={{ margin: '0 0 6px' }}>
            كيف كان تذكّرك؟
          </h2>
          {GRADES.map((g) => (
            <button key={g.c} type="button" className="grade" onClick={() => pick(g.c)}>
              <span>{g.t}</span>
              <span className="grade-n">{g.n}</span>
            </button>
          ))}
        </div>
      </Screen>
    );
  }

  const g = GRADES.find((x) => x.c === result?.c)!;
  return (
    <Screen>
      <SceneTop name={sceneOf(h.n)} />
      <div className="pad" style={{ paddingTop: 12, paddingBottom: 40, display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
        {top}
        <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', gap: 8, paddingTop: 14 }}>
          <h1 className="h-head">
            {g.msg}
          </h1>
          <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.75 }} className="muted">
            {afterText(g.c, result!.due)}
          </p>
        </div>
        <button type="button" className="btn" onClick={cont}>
          متابعة
        </button>
      </div>
    </Screen>
  );
}
