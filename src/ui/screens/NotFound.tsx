import { Screen, usePageColor, useTitle } from '../common';
import { SceneTop } from '../Scene';

export function NotFound() {
  usePageColor('#FFFFFF');
  useTitle('غير موجود');
  return (
    <Screen>
      <SceneTop name="path" />
      <div className="pad" style={{ paddingTop: 24, paddingBottom: 40, display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
        <h1 className="h-head">
          لم نجد هذه الصفحة
        </h1>
        <p style={{ margin: '8px 0 0', fontSize: 15, lineHeight: 1.8 }} className="muted">
          ربما تغيّر الرابط. أحاديثك وحفظك كما هي.
        </p>
        <div style={{ flexGrow: 1 }} />
        <a className="btn h58" href="#/today">
          إلى صفحة اليوم
        </a>
      </div>
    </Screen>
  );
}
