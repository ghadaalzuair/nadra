import logo from '../../assets/logo-white-for-red.svg';
import { useStore } from '../../data/store';
import { Screen, usePageColor, useTitle } from '../common';
import { go } from '../router';
import { Scene } from '../Scene';

export function Welcome() {
  usePageColor('#9C1237');
  useTitle('');
  const { updateSettings } = useStore();

  const start = async () => {
    await updateSettings({ welcomed: true });
    go('/today');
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
        <p style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 600, lineHeight: 1.7 }}>مكان واحد تعيش فيه مع نبيك ﷺ كل يوم.</p>
        <ul className="idea">
          <li>
            <Scene name="hdy13" className="" />
            تعمل بسنّته في كل حال
          </li>
          <li>
            <Scene name="book" className="" />
            تحفظ حديثه بلفظه، وليبقَ معك
          </li>
          <li>
            <Scene name="SRH" className="" />
            تعرف سيرته، ويُضاف بابها بعد توثيقه
          </li>
        </ul>
        <button type="button" className="btn white h58" onClick={start}>
          ابدأ
        </button>
        <button type="button" className="btn outline-white h58" onClick={known}>
          حفظت أحاديث من قبل
        </button>
        <p style={{ margin: '12px 0 0', fontSize: 13.5, lineHeight: 1.6, textAlign: 'center', color: '#FFDCD3' }}>
          بلا تسجيل. كل ما تحفظه يبقى في جوالك.
        </p>
      </div>
    </Screen>
  );
}
