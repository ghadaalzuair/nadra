import type { ReactNode } from 'react';
import logo from '../../assets/logo-red-for-white.svg';
import { CONTENT_FETCHED_AT, HADITHS } from '../../core/content';
import { REPO_URL } from '../../config';
import { Screen, usePageColor, useTitle } from '../common';
import { back } from '../router';

function Page({ title, children }: { title: string; children: ReactNode }) {
  usePageColor('#FFFFFF');
  useTitle(title);
  return (
    <Screen>
      <div className="pad" style={{ paddingTop: 44 }}>
        <button type="button" className="toplink" onClick={() => back('/settings')}>
          رجوع
        </button>
        <h1 className="h-head" style={{ fontSize: 38, lineHeight: 1.4 }}>
          {title}
        </h1>
      </div>
      <div className="pad prose grow" style={{ paddingTop: 12, paddingBottom: 40 }}>
        {children}
      </div>
    </Screen>
  );
}

const date = (iso: string) =>
  new Date(iso).toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', { year: 'numeric', month: 'long', day: 'numeric' });

export function AboutSources() {
  const byText = HADITHS.filter((h) => h.match === 'text');
  return (
    <Page title="مصادرنا وطريقة التحقق">
      <img src={logo} alt="نضرة" width={150} height={97} style={{ display: 'block', margin: '0 0 18px' }} />
      <p>
        <b>لم يراجع هذا المحتوى مختص بعد.</b> كل نص حديث ودرجته وتخريجه وشرحه ومعاني كلماته في نضرة منقولة حرفيًا من{' '}
        <a href="https://hadeethenc.com" target="_blank" rel="noopener noreferrer">
          موسوعة الأحاديث النبوية HadeethEnc.com
        </a>
        ، بلا تعديل ولا إكمال ولا تصحيح.
      </p>
      <h2>المجموعة</h2>
      <p>
        الأربعون النووية، وعددها {HADITHS.length} حديثًا. نُقلت مرة واحدة في {date(CONTENT_FETCHED_AT)}، وتبقى في جوالك فيعمل التطبيق بلا إنترنت.
      </p>
      <h2>كيف طابقنا كل حديث</h2>
      <p>
        بحثنا في الموسوعة بعبارة من الحديث، وقبلنا النسخة التي يحتوي نصها العبارة وتذكر مراجعها في الموسوعة شروح الأربعين النووية. وإن
        وُجدت أكثر من نسخة اخترنا الأكمل حقولًا.
      </p>
      {byText.length > 0 && (
        <p>
          وهذه لم نجد لها نسخة تذكر مراجعها شروح الأربعين، فقبلناها لأن نصها يطابق العبارة بوضوح:{' '}
          {byText.map((h, i) => (
            <span key={h.id}>
              {i > 0 ? '، ' : ''}
              <a href={`#/h/${h.n}`}>الحديث {h.n}</a>
            </span>
          ))}
          .
        </p>
      )}
      <h2>ما لا نعرضه</h2>
      <p>ما لا تعطيه الموسوعة لا نعرضه ولا نخترعه، مثل رقم الصفحة أو الطبعة إذا لم تذكرهما، واسم المراجع والمعتمِد.</p>
      <p>تمارين الحفظ تخفي كلمات الحديث نفسه، ولا تعرض نصًا محرّفًا أبدًا.</p>
      <h2>المراجعة</h2>
      <p>
        مواعيد المراجعة بخوارزمية FSRS بهدف أن تتذكر تسعين في المئة مما حفظت. يثبت الحديث إذا تذكّرته بعد 30 يومًا أو أكثر من المراجعة السابقة.
      </p>
      <p>
        رأيت خطأً؟ افتح الحديث ثم «المصدر» ثم «أبلغ عن خطأ»، أو راسلنا. وتجد كل حديث في صفحته على الموسوعة من رقمه في صفحة المصدر.
      </p>
    </Page>
  );
}

export function AboutPrivacy() {
  return (
    <Page title="الخصوصية">
      <p>نضرة بلا تسجيل ولا حسابات ولا إعلانات ولا أدوات تتبّع.</p>
      <h2>ما يبقى في جوالك</h2>
      <ul>
        <li>ما حفظته، ومواعيد مراجعته، ونتيجة كل مراجعة.</li>
        <li>خواطرك.</li>
        <li>إعداداتك: الوقت اليومي وحجم الخط والتشكيل ووقت التذكير.</li>
      </ul>
      <p>هذا كله محفوظ في المتصفح على جوالك فقط، ولا يُرسل إلى أي مكان. لا نستطيع نحن ولا غيرنا رؤيته.</p>
      <h2>النسخة الاحتياطية</h2>
      <p>
        «حفظ نسخة احتياطية» ينشئ ملفًا فيه بياناتك كلها وخواطرك، غير مشفّر. احفظه في مكان آمن، ولا ترسله لأحد لا تريده أن يقرأ خواطرك.
      </p>
      <h2>التذكير</h2>
      <p>التذكير موعد يومي تضيفه بنفسك إلى تقويم جوالك. لا يظهر فيه نص أي حديث، ولا نعرف نحن متى تفتح التطبيق.</p>
      <h2>الروابط الخارجية</h2>
      <p>لا يتصل التطبيق بأي موقع إلا إذا لمست رابطًا بنفسك، مثل الموسوعة أو الدرر السنية أو صفحة البلاغات.</p>
      <h2>حذف بياناتك</h2>
      <p>من الإعدادات، «حذف كل بياناتي» يحذفها من جوالك فعلًا بعد تأكيدك. ولا يمكن استرجاعها إلا من نسخة احتياطية.</p>
    </Page>
  );
}

export function AboutContact() {
  return (
    <Page title="راسلنا">
      <p>لملاحظة أو خطأ في نص أو درجة أو شرح، اكتب لنا في صفحة البلاغات. تحتاج حسابًا في GitHub لتكتب فيها.</p>
      <a className="btn h58" href={`${REPO_URL}/issues/new`} target="_blank" rel="noopener noreferrer" style={{ marginTop: 8 }}>
        اكتب لنا
      </a>
      <p style={{ marginTop: 18 }} className="muted">
        إذا كان الخطأ في حديث بعينه، فالأسهل أن تفتحه ثم «المصدر» ثم «أبلغ عن خطأ»، فيصلنا رقمه تلقائيًا.
      </p>
    </Page>
  );
}
