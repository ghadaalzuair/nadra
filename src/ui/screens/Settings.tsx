import { useRef, useState } from 'react';
import { formatTime, paceLabel } from '../../core/arabic';
import { HADITHS } from '../../core/content';
import { FONT_MAX, FONT_MIN, type Pace, type UserData } from '../../core/model';
import { splitToken, tokenize } from '../../core/text';
import { useStore } from '../../data/store';
import { saveBackup, readBackupFile } from '../backup';
import { Screen, Switch, usePageColor, useShow, useTitle } from '../common';
import { deliverReminder } from '../reminder';
import { back, go } from '../router';

/** عينة القراءة: أول جملة من أول حديث في المجموعة، بكلماتها كما هي. */
function sample(): string {
  const out: string[] = [];
  for (const t of tokenize(HADITHS[0]?.body.trim() ?? '')) {
    const p = splitToken(t);
    if (!p.core) continue;
    out.push(p.core);
    if (/[،,.؛:]/.test(p.post) || out.length >= 5) break;
  }
  return out.join(' ');
}

const WEEK = 7 * 86_400_000;

export function Settings() {
  usePageColor('#FFFFFF');
  useTitle('الإعدادات');
  const { data, updateSettings, restore, wipe } = useStore();
  const s = data.settings;
  const show = useShow();
  const [del, setDel] = useState(false);
  const [remNote, setRemNote] = useState('');
  const [dataMsg, setDataMsg] = useState('');
  const [pending, setPending] = useState<UserData | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const paused = !!s.reminder.pausedUntil && new Date(s.reminder.pausedUntil) > new Date();

  const flipReminder = async (on: boolean) => {
    if (on) return go('/reminder?from=settings');
    await updateSettings({ reminder: { ...s.reminder, on: false, pausedUntil: null } });
    setRemNote('أوقفناه هنا. احذف موعد «مراجعة نضرة» من تقويم جوالك ليتوقف التذكير.');
  };

  const pause = async () => {
    const seq = s.reminder.sequence + 1;
    if (paused) {
      await updateSettings({ reminder: { ...s.reminder, pausedUntil: null, sequence: seq } });
      deliverReminder({ time: s.reminder.time, sequence: seq });
      setRemNote('فتحنا لك موعدًا يوميًا يبدأ من جديد. أضفه إلى تقويمك، واحذف الموعد القديم إن بقي.');
    } else {
      const until = new Date(Date.now() + WEEK);
      await updateSettings({ reminder: { ...s.reminder, pausedUntil: until.toISOString(), sequence: seq } });
      deliverReminder({ time: s.reminder.time, sequence: seq, startAfter: until });
      setRemNote('فتحنا لك موعدًا جديدًا يبدأ بعد أسبوع. احذف موعد «مراجعة نضرة» القديم من تقويمك، ثم أضف الجديد.');
    }
  };

  const pickFile = async (f: File | undefined) => {
    if (fileRef.current) fileRef.current.value = '';
    if (!f) return;
    const r = await readBackupFile(f);
    if (!r.ok) {
      setPending(null);
      setDataMsg('هذا الملف ليس نسخة صالحة من نضرة، ولم يتغيّر شيء.');
      return;
    }
    setDataMsg('');
    setPending(r.data);
  };

  const doRestore = async () => {
    if (!pending) return;
    try {
      await restore(pending);
      setDataMsg('استرجعنا نسختك.');
    } catch {
      setDataMsg('تعذّر الاسترجاع، ولم يتغيّر شيء.');
    }
    setPending(null);
  };

  const doDelete = async () => {
    await wipe();
    go('/', { replace: true });
  };

  const setSize = (d: number) => updateSettings({ fontSize: Math.min(FONT_MAX, Math.max(FONT_MIN, s.fontSize + d)) });

  return (
    <Screen>
      <div className="pad" style={{ paddingTop: 44 }}>
        <button type="button" className="toplink" onClick={() => back('/mine')}>
          رجوع
        </button>
        <h1 className="h-head" style={{ fontSize: 38, lineHeight: 1.4 }}>
          الإعدادات
        </h1>
      </div>
      <div className="pad grow" style={{ paddingBottom: 40 }}>
        <h2 className="section-h" style={{ marginTop: 18 }}>
          التذكير
        </h2>
        <div className="row">
          <span>تذكير يومي في تقويمك</span>
          <Switch on={s.reminder.on} label="تذكير يومي" onChange={flipReminder} />
        </div>
        {s.reminder.on && (
          <>
            <div className="row">
              <span>الوقت</span>
              <a href="#/reminder?from=settings" className="toplink" style={{ fontWeight: 500 }}>
                {formatTime(s.reminder.time)}
              </a>
            </div>
            <div className="row">
              <span>
                {paused
                  ? `متوقف حتى ${new Date(s.reminder.pausedUntil!).toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', { day: 'numeric', month: 'long' })}`
                  : 'إجازة من التذكير'}
              </span>
              <button type="button" className="toplink" style={{ fontWeight: 500, fontSize: 17 }} onClick={pause}>
                {paused ? 'أعده الآن' : 'أوقفه أسبوعًا'}
              </button>
            </div>
          </>
        )}
        {remNote && (
          <p className="status-msg" role="status">
            {remNote}
          </p>
        )}

        <h2 className="section-h">وقتك اليومي</h2>
        <div className="seg" style={{ marginTop: 10 }}>
          {([5, 10, 15] as Pace[]).map((p) => (
            <button key={p} type="button" aria-pressed={s.pace === p} style={{ minHeight: 48, fontSize: 16 }} onClick={() => updateSettings({ pace: p })}>
              {paceLabel(p)}
            </button>
          ))}
        </div>

        <h2 className="section-h">القراءة</h2>
        <div className="sample" style={{ fontSize: s.fontSize }}>
          {show(sample())}
        </div>
        <div className="row">
          <span>حجم الخط</span>
          <span style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="size-btn" aria-label="تصغير الخط" disabled={s.fontSize <= FONT_MIN} onClick={() => setSize(-2)} style={{ fontSize: 15 }}>
              أ
            </button>
            <button type="button" className="size-btn" aria-label="تكبير الخط" disabled={s.fontSize >= FONT_MAX} onClick={() => setSize(2)} style={{ fontSize: 23 }}>
              أ
            </button>
          </span>
        </div>
        <div className="row">
          <span>التشكيل</span>
          <Switch on={s.diacritics} label="التشكيل" onChange={(v) => updateSettings({ diacritics: v })} />
        </div>

        <h2 className="section-h">بياناتك</h2>
        <p style={{ margin: 0, fontSize: 16, lineHeight: 1.8 }} className="muted">
          كل شيء محفوظ في جوالك فقط.
        </p>
        <button type="button" className="row-btn" onClick={() => { saveBackup(data); setDataMsg('حُفظت النسخة في ملف على جهازك. احتفظ به في مكان آمن، ففيه خواطرك.'); }}>
          حفظ نسخة احتياطية
        </button>
        <button type="button" className="row-btn" onClick={() => fileRef.current?.click()}>
          استرجاع نسخة
        </button>
        <input ref={fileRef} type="file" accept="application/json,.json" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => pickFile(e.target.files?.[0])} />
        {pending && (
          <div className="note">
            <p style={{ margin: 0 }}>سيحل ما في الملف محل بياناتك الحالية: حفظك ومراجعاتك وخواطرك.</p>
            <div className="two">
              <button type="button" className="btn" style={{ minHeight: 48, fontSize: 16 }} onClick={doRestore}>
                استرجعها
              </button>
              <button type="button" className="btn outline" style={{ minHeight: 48, fontSize: 16, fontWeight: 500, borderWidth: 1 }} onClick={() => setPending(null)}>
                ألغِ
              </button>
            </div>
          </div>
        )}
        {dataMsg && (
          <p className="status-msg" role="status">
            {dataMsg}
          </p>
        )}
        <button type="button" className="row-btn danger" onClick={() => setDel(true)}>
          حذف كل بياناتي
        </button>
        {del && (
          <div className="note">
            <p style={{ margin: 0 }}>سيُحذف حفظك ومراجعاتك وخواطرك، ولا يمكن استرجاعها إلا من نسخة احتياطية.</p>
            <div className="two">
              <button type="button" className="btn" style={{ minHeight: 48, fontSize: 16 }} onClick={() => setDel(false)}>
                أبقِ بياناتي
              </button>
              <button type="button" className="btn outline" style={{ minHeight: 48, fontSize: 16, fontWeight: 500, borderWidth: 1 }} onClick={doDelete}>
                احذفها
              </button>
            </div>
          </div>
        )}

        <h2 className="section-h">عن نضرة</h2>
        <a href="#/about/sources" className="row-btn">
          مصادرنا وطريقة التحقق
        </a>
        <a href="#/about/privacy" className="row-btn">
          الخصوصية
        </a>
        <a href="#/about/contact" className="row-btn">
          راسلنا
        </a>
      </div>
    </Screen>
  );
}
