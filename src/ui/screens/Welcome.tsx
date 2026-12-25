import logo from '../../assets/logo-white-for-red.svg';
import { HADITHS } from '../../core/content';
import { useStore } from '../../data/store';
import { Screen, usePageColor, useTitle } from '../common';
import { go } from '../router';

export function Welcome() {
  usePageColor('#9C1237');
  useTitle('');
  const { updateSettings } = useStore();

  const start = async () => {
    await updateSettings({ welcomed: true });
    go(`/h/${HADITHS[0].n}`);
  };
  const known = async () => {
    await updateSettings({ welcomed: true });
    go('/known');
  };

  return (
    <Screen className="red on-red welcome">
      <div className="welcome-logo">
        <h1 style={{ margin: 0 }}>
          <img src={logo} alt="نضرة" width={320} height={206} style={{ display: 'block', width: 'min(320px, 100%)', height: 'auto' }} />
        </h1>
      </div>
      <div className="pad" style={{ paddingBottom: 44, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <p style={{ margin: '0 0 24px', fontSize: 17, lineHeight: 1.7 }}>احفظ حديث النبي ﷺ بلفظه، وليبقَ معك.</p>
        <button type="button" className="btn white h58" onClick={start}>
          أبدأ من جديد
        </button>
        <button type="button" className="btn outline-white h58" onClick={known}>
          حفظت من قبل وأريد التثبيت
        </button>
        <p style={{ margin: '12px 0 0', fontSize: 13.5, lineHeight: 1.6, textAlign: 'center', color: '#FFDCD3' }}>
          بلا تسجيل. كل ما تحفظه يبقى في جوالك.
        </p>
      </div>
    </Screen>
  );
}
