import { useEffect, useMemo, useState } from 'react';
import { textByN } from '../../core/memorizable';
import { isSaying, sunnahNumber, sunnahOfSaying } from '../../core/sunnah';
import { hiddenAt, splitToken, tokenize } from '../../core/text';
import { useStore } from '../../data/store';
import { Screen, usePageColor, useShow, useTitle } from '../common';
import { go } from '../router';
import { Scene } from '../Scene';
import { sceneOf } from '../scenes';
import { NotFound } from './NotFound';

const TITLES = ['اقرأه بتمهّل', 'أكمل ما اختفى', 'بقي القليل', 'سمّعه من حفظك'];
const HINTS = [
  'ردّده مرتين أو ثلاثًا، ثم انتقل.',
  'اقرأه كاملًا. المس الكلمة إن نسيتها.',
  'حاول قبل أن تلمس. المحاولة هي التي تثبّت.',
  'قله كاملًا، ثم المس الكلمات لتتأكد.',
];

export function Memorize({ n, from, startLevel, relearn = false }: { n: number; from: string | null; startLevel: number; relearn?: boolean }) {
  usePageColor('#FFFFFF');
  const h = textByN(n);
  useTitle(h ? `حفظ: ${h.shortName}` : '');
  const { item, saveProgress, finishMemorizing, startLearning, finishRelearn } = useStore();
  const show = useShow();
  const it = h ? item(h.id) : undefined;
  const segs = h?.segments ?? [];
  const multi = segs.length > 1;
  // إعادة حفظ ما تغيّر لفظه في الموسوعة: المقاطع المتغيّرة وحدها، ثم الحديث مجتمعًا.
  const changed = relearn && it?.status === 'review' && it.textChange?.kind === 'words' ? it.textChange.segments.filter((i) => i < segs.length) : null;
  const order = changed && changed.length ? changed : null;

  const initial = order
    ? { segment: order[0], level: 0 }
    : it?.status === 'learning' && it.progress && from !== 'review'
      ? it.progress
      : { segment: 0, level: startLevel };
  const [si, setSi] = useState(Math.min(initial.segment, segs.length));
  const [level, setLevel] = useState(initial.level);
  const [seen, setSeen] = useState<Record<number, boolean>>({});

  useEffect(() => {
    if (h && !it) startLearning(h.id);
  }, [h, it, startLearning]);

  const joining = multi && si >= segs.length;
  const text = joining ? h?.body ?? '' : segs[si] ?? '';
  const lv = joining ? 3 : level;

  const tokens = useMemo(() => {
    let w = 0;
    return tokenize(text.trim()).map((t) => {
      const p = splitToken(t);
      return { ...p, wi: p.core ? w++ : -1 };
    });
  }, [text]);

  if (!h) return <NotFound />;

  const moveTo = (s: number, l: number) => {
    setSi(s);
    setLevel(l);
    setSeen({});
    saveProgress(h.id, s, l);
    window.scrollTo(0, 0);
  };

  const done = async () => {
    if (order) {
      const p = order.indexOf(si);
      if (!joining && p >= 0 && p < order.length - 1) return moveTo(order[p + 1], 0);
      if (multi && !joining) return moveTo(segs.length, 3);
      await finishRelearn(h.id);
      return go('/today', { replace: true });
    }
    if (!joining && si < segs.length - 1) return moveTo(si + 1, 0);
    if (multi && !joining) return moveTo(segs.length, 3);
    if (from === 'review') return go('/review', { replace: true });
    const wasReview = it?.status === 'review';
    const res = await finishMemorizing(h.id);
    if (wasReview) return go(isSaying(h.n) ? `/sunnah/${sunnahNumber(sunnahOfSaying(h.n)!)}` : `/h/${h.n}`, { replace: true });
    go(`/reflect/${h.n}?first=${res.firstTime ? 1 : 0}`, { replace: true });
  };

  const stop = () => go(from === 'review' ? '/review' : '/today', { replace: true });

  return (
    <Screen>
      <div className="pad" style={{ paddingTop: 44, paddingBottom: 40, display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
        <div className="topbar">
          <button type="button" className="toplink" onClick={stop}>
            توقّف هنا
          </button>
          <span style={{ fontSize: 15 }} className="muted">
            {joining ? 'المقاطع مجتمعة' : `الخطوة ${lv + 1} من 4`}
          </span>
        </div>
        {order && !multi && (
          <p style={{ margin: '14px 0 0', fontSize: 15 }} className="muted">
            تغيّر لفظه في الموسوعة
          </p>
        )}
        {multi && !joining && (
          <p style={{ margin: '14px 0 0', fontSize: 15 }} className="muted">
            المقطع {si + 1} من {segs.length}
            {order ? '، تغيّر لفظه في الموسوعة' : ''}
          </p>
        )}
        <div className="mem-head" style={{ marginTop: (multi && !joining) || order ? 4 : 16 }}>
          <h1 className="h-head">{joining ? 'سمّعه كاملًا' : TITLES[lv]}</h1>
          <Scene name={sceneOf(h.n)} className="thumb" />
        </div>
        <p style={{ margin: '6px 0 0', fontSize: 15.5, lineHeight: 1.7, minHeight: 52 }} className="muted">
          {joining ? 'قله من أوله إلى آخره، ثم المس الكلمات لتتأكد.' : HINTS[lv]}
        </p>
        <div className="words grow" style={{ padding: '24px 0' }}>
          {tokens.map((t, i) => {
            if (!t.core) return <span key={i} className="punct">{show(t.pre)}</span>;
            const hid = hiddenAt(lv, t.wi);
            const open = !!seen[t.wi];
            return (
              <span key={i} style={{ display: 'inline-flex', alignItems: 'baseline' }}>
                {t.pre.trim() && <span className="punct">{show(t.pre.trim())}</span>}
                <button
                  type="button"
                  className={`word${hid ? ` hid ${open ? 'open' : 'closed'}` : ''}`}
                  aria-label={hid && !open ? 'كلمة مخفية، المس لإظهارها' : undefined}
                  onClick={() => hid && setSeen({ ...seen, [t.wi]: !open })}
                  tabIndex={hid ? 0 : -1}
                >
                  {show(t.core)}
                </button>
                {t.post.trim() && <span className="punct">{show(t.post.trim())}</span>}
              </span>
            );
          })}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {lv < 3 ? (
            <button type="button" className="btn" onClick={() => moveTo(si, lv + 1)}>
              أخفِ كلمات أكثر
            </button>
          ) : (
            <button type="button" className="btn" onClick={done}>
              تذكّرته كاملًا
            </button>
          )}
          <button type="button" className="link-btn" style={{ minHeight: 48, fontSize: 15.5 }} onClick={() => (joining ? setSeen(Object.fromEntries(tokens.filter((t) => t.core).map((t) => [t.wi, true]))) : moveTo(si, 0))}>
            أعد إظهار النص
          </button>
        </div>
      </div>
    </Screen>
  );
}
