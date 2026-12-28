import { HADITHS } from '../../core/content';
import { STATUS_LABEL, statusOf } from '../../core/model';
import { useStore } from '../../data/store';
import { Nav, Screen, usePageColor, useTitle } from '../common';
import { Finder, type Scope } from '../Find';
import { Scene } from '../Scene';
import { sceneOf } from '../scenes';

const SCOPE: Scope = { has: (h) => h.kind === 'hadith', here: 'في الأحاديث', rest: 'في السيرة' };

export function Library() {
  usePageColor('#FFFFFF');
  useTitle('الأحاديث');
  const { data } = useStore();
  const byHid = new Map(data.items.map((i) => [i.hid, i]));

  return (
    <Screen>
      <Finder
        placeholder="ابحث في الأحاديث"
        scope={SCOPE}
        top={
          <div className="pad" style={{ paddingTop: 18 }}>
            <h1 className="h-head">الأحاديث</h1>
          </div>
        }
      >
        <div className="pad grow" style={{ paddingBottom: 24 }}>
          {HADITHS.map((h) => (
            <a key={h.id} href={`#/h/${h.n}`} className="lib-row">
              <Scene name={sceneOf(h.n)} className="thumb" />
              <span className="lib-t">
                <b>{h.shortName}</b>
                <small>
                  <span className="lib-n">{h.n}</span>
                  <span className="lib-s">{STATUS_LABEL[statusOf(byHid.get(h.id), data.events)]}</span>
                </small>
              </span>
            </a>
          ))}
        </div>
      </Finder>
      <Nav active="library" />
    </Screen>
  );
}
