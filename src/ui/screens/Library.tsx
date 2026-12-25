import { useEffect, useState } from 'react';
import { HADITHS, searchHadiths } from '../../core/content';
import { STATUS_LABEL, statusOf } from '../../core/model';
import { useStore } from '../../data/store';
import { Nav, Screen, usePageColor, useTitle } from '../common';
import { go } from '../router';
import { Scene } from '../Scene';
import { sceneOf } from '../scenes';

const Q_KEY = 'nadra.libraryQuery';

export function Library({ initial }: { initial: string }) {
  usePageColor('#FFFFFF');
  useTitle('الأحاديث');
  const { data } = useStore();
  const [q, setQ] = useState(() => initial || sessionStorage.getItem(Q_KEY) || '');
  useEffect(() => {
    sessionStorage.setItem(Q_KEY, q);
  }, [q]);
  const items = searchHadiths(q, HADITHS);
  const byHid = new Map(data.items.map((i) => [i.hid, i]));

  return (
    <Screen>
      <div className="pad" style={{ paddingTop: 56 }}>
        <h1 className="h-head">
          الأحاديث
        </h1>
        <label htmlFor="q" style={{ display: 'block', margin: '14px 0 8px', fontSize: 15 }} className="muted">
          ابحث بكلمة تتذكرها، بلا تشكيل
        </label>
        <input id="q" type="search" className="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="مثال: النصيحة" autoComplete="off" enterKeyHint="search" />
      </div>
      <div className="pad grow" style={{ paddingTop: 14, paddingBottom: 24 }}>
        {items.map((h) => (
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
        {items.length === 0 && (
          <div style={{ paddingTop: 20 }}>
            <h2 className="h-head">
              لم نجده في مجموعتنا
            </h2>
            <p style={{ margin: '6px 0 0', fontSize: 15, lineHeight: 1.8 }} className="muted">
              مجموعتنا صغيرة حتى الآن، وهذا لا يعني أن الحديث ضعيف. جرّب كلمة واحدة من نصه، أو ابحث عنه في الدرر السنية.
            </p>
            <a
              className="btn h58"
              style={{ marginTop: 22 }}
              href={`https://dorar.net/hadith/search?q=${encodeURIComponent(q.trim())}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              ابحث في الدرر السنية
            </a>
            <button type="button" className="link-btn" style={{ marginTop: 6 }} onClick={() => setQ('')}>
              امسح البحث
            </button>
          </div>
        )}
      </div>
      <Nav active="library" />
    </Screen>
  );
}

export function libraryGo(q: string) {
  go(`/library?q=${encodeURIComponent(q)}`);
}
