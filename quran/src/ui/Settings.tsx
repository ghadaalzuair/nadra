import { useRef, useState } from 'react';
import { makeBackup, parseBackup } from '../core/backup';
import { buildIcs } from '../core/ics';
import { FONT_MAX, FONT_MIN, PACES, type UserData } from '../core/model';
import { ayah } from '../core/quran';
import { localDate } from '../core/schedule';
import { useStore } from '../data/store';
import { Ayat, downloadFile, Head, isIOS, useTitle } from './common';

function deliver(time: string, sequence: number) {
  const now = new Date();
  if (isIOS() && navigator.serviceWorker?.controller) {
    const url = `reminder.ics?${new URLSearchParams({ time, seq: String(sequence), now: now.toISOString() })}`;
    if (!window.open(url, '_blank')) window.location.href = url;
    return;
  }
  downloadFile('reminder.ics', 'text/calendar;charset=utf-8', buildIcs({ time, now, appUrl: location.href.split('#')[0], sequence }));
}

const LATER = 'هذا يعمل في التطبيق نفسه، لا في نسخة التجربة.';

export function Settings() {
  useTitle('الإعدادات');
  const { data, updateSettings, restore, wipe } = useStore();
  const s = data.settings;
  const [msg, setMsg] = useState('');
  const [rem, setRem] = useState('');
  const [time, setTime] = useState(s.reminder.time);
  const [pending, setPending] = useState<UserData | null>(null);
  const [del, setDel] = useState(false);
  const file = useRef<HTMLInputElement>(null);

  const remind = async () => {
    if (__PREVIEW__) return setRem(LATER);
    const sequence = s.reminder.sequence + 1;
    await updateSettings({ reminder: { on: true, time, sequence } });
    deliver(time, sequence);
    setRem(`فتحنا لك موعدًا يوميًا لتقويم جوالك، فاختر «إضافة».${s.reminder.on ? ' واحذف الموعد القديم من التقويم إن بقي.' : ''}`);
  };
  const pick = async (f?: File) => {
    if (file.current) file.current.value = '';
    if (!f) return;
    const d = f.size < 20e6 ? parseBackup(await f.text()) : null;
    setPending(d);
    setMsg(d ? '' : 'هذا الملف ليس نسخة صالحة، ولم يتغيّر شيء.');
  };

  return (
    <main className="pad" style={{ paddingBottom: 28 }}>
      <Head to="/hifz" title="الإعدادات" />

      <h2 className="section-h">وقت المراجعة كل يوم</h2>
      <div className="seg four" style={{ marginTop: 8 }}>
        {PACES.map((p) => (
          <button key={p} type="button" aria-pressed={s.pace === p} onClick={() => updateSettings({ pace: p })}>
            {p} {p > 10 ? 'دقيقة' : 'دقائق'}
          </button>
        ))}
      </div>

      <h2 className="section-h">حجم خط الآيات</h2>
      <Ayat list={[ayah(8)]} />
      <div className="two">
        <button type="button" className="btn outline" disabled={s.fontSize <= FONT_MIN} onClick={() => updateSettings({ fontSize: s.fontSize - 2 })}>
          أصغر
        </button>
        <button type="button" className="btn outline" disabled={s.fontSize >= FONT_MAX} onClick={() => updateSettings({ fontSize: s.fontSize + 2 })}>
          أكبر
        </button>
      </div>

      <h2 className="section-h">التذكير</h2>
      <p className="sub">نضع لك موعدًا كل يوم في تقويم جوالك، ولا يظهر فيه نص أي آية.</p>
      <div className="two">
        <input type="time" className="time-in" aria-label="وقت التذكير" value={time} onChange={(e) => e.target.value && setTime(e.target.value)} />
        <button type="button" className="btn" onClick={remind}>
          ذكّرني
        </button>
      </div>
      {rem && (
        <p className="src" role="status">
          {rem}
        </p>
      )}

      <h2 className="section-h">بياناتك</h2>
      <p className="sub">حفظك ومراجعاتك في جوالك فقط.</p>
      <button
        type="button"
        className="row-btn"
        onClick={() => {
          if (__PREVIEW__) return setMsg(LATER);
          downloadFile(`quran-backup-${localDate(new Date())}.json`, 'application/json', JSON.stringify(makeBackup(data, new Date())));
          setMsg('حُفظت النسخة في ملف على جهازك.');
        }}
      >
        حفظ نسخة احتياطية
      </button>
      <button type="button" className="row-btn" onClick={() => file.current?.click()}>
        استرجاع نسخة
      </button>
      <input ref={file} type="file" accept="application/json,.json" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => pick(e.target.files?.[0])} />
      <button type="button" className="row-btn" onClick={() => setDel(true)}>
        احذف كل بياناتي
      </button>
      {pending && (
        <div className="note">
          <p style={{ margin: 0 }}>سيحل ما في الملف محل حفظك ومراجعاتك الحالية.</p>
          <div className="two">
            <button
              type="button"
              className="btn"
              onClick={() =>
                restore(pending)
                  .then(() => setMsg('استرجعنا نسختك.'))
                  .catch(() => setMsg('تعذّر الاسترجاع، ولم يتغيّر شيء.'))
                  .finally(() => setPending(null))
              }
            >
              استرجعها
            </button>
            <button type="button" className="btn outline" onClick={() => setPending(null)}>
              إلغاء
            </button>
          </div>
        </div>
      )}
      {del && (
        <div className="note">
          <p style={{ margin: 0 }}>سيُحذف حفظك ومراجعاتك، ولا ترجع إلا من نسخة احتياطية.</p>
          <div className="two">
            <button type="button" className="btn" onClick={() => setDel(false)}>
              أبقِ بياناتي
            </button>
            <button type="button" className="btn outline" onClick={() => wipe().then(() => (setDel(false), setMsg('حُذفت بياناتك كلها.')))}>
              احذفها
            </button>
          </div>
        </div>
      )}
      {msg && (
        <p className="src" role="status">
          {msg}
        </p>
      )}

      <h2 className="section-h">معنى الاسم</h2>
      <p className="extra-p" style={{ marginTop: 4 }}>
        «يُقَالُ لِصَاحِبِ الْقُرْآنِ: اقْرَأْ، وَارْتَقِ، وَرَتِّلْ كَمَا كُنْتَ تُرَتِّلُ فِي الدُّنْيَا، فَإِنَّ مَنْزِلَكَ عِنْدَ آخِرِ آيَةٍ تَقْرَؤُهَا»
      </p>
      <p className="src">سنن أبي داود 1464</p>

      <h2 className="section-h">المصادر</h2>
      <ul className="do src-list">
        <li>نص القرآن برواية حفص وخطه: مجمع الملك فهد لطباعة المصحف الشريف، نسخة رقمية من quran.ws.</li>
        <li>التفسير: التفسير الميسر، لكل السور.</li>
        <li>أقوال العلماء: تفسير السعدي، وتفسير سورة آل عمران لابن عثيمين، بلفظهما.</li>
        <li>المقاطع للشيخ عثمان الخميس، وتعمل من يوتيوب. الدروس الكاملة من قناته الرسمية، وأكثر المقاطع القصيرة من قناة أخرى تجمع دروسه.</li>
        <li>السور المكية والمدنية كما في مصحف المدينة، وفي بعضها خلاف بين العلماء.</li>
        <li>تقسيم آل عمران من «مواضيع سورة آل عمران».</li>
        <li>عناوين الوقفات و«كيف أعيشها» اقتراح من التطبيق، ولم يراجعها مختص بعد.</li>
      </ul>
    </main>
  );
}
