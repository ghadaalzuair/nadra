import { useEffect } from 'react';
import { AYAT, pageOf, SECTIONS, TOPICS } from '../core/quran';
import { useStore } from '../data/store';
import { Nav, type Tab } from './common';
import { Mine, PageScreen, ReciteRange } from './Mine';
import { match, query, useRoute } from './router';
import { Settings } from './Settings';
import { Home, SectionPage, SurahPage, TopicPage } from './Surahs';
import { WaqfaPage, Waqfat } from './Waqfat';

export const NotFound = () => (
  <main className="pad top end">
    <h1 className="title">هذه الصفحة غير موجودة</h1>
    <a className="btn" href="#/">
      إلى السور
    </a>
  </main>
);

function screen(path: string): [Tab, React.ReactNode] {
  const p = path.split('?')[0];
  if (p === '/') return ['home', <Home />];
  if (p === '/surah') return ['home', <SurahPage />];
  if (p === '/waqfat') return ['waqfat', <Waqfat />];
  if (p === '/mine') return ['mine', <Mine />];
  if (p === '/settings') return ['mine', <Settings />];
  let m = match('/section/:i', path);
  if (m && SECTIONS[Number(m.i)]) return ['home', <SectionPage i={Number(m.i)} />];
  m = match('/topic/:id', path);
  const t = m && TOPICS.find((x) => x.id === m!.id);
  if (t) return ['home', <TopicPage key={t.id} t={t} />];
  m = match('/waqfa/:n', path);
  if (m) return ['waqfat', <WaqfaPage n={Number(m.n)} />];
  m = match('/page/:n', path);
  if (m && pageOf(Number(m.n))) return ['mine', <PageScreen key={m.n} n={Number(m.n)} />];
  m = match('/recite/:r', path);
  const r = m && /^(\d+)-(\d+)$/.exec(m.r);
  if (r && Number(r[1]) >= 1 && Number(r[1]) <= Number(r[2]) && Number(r[2]) <= AYAT.length) return ['home', <ReciteRange key={r[0]} f={Number(r[1])} t={Number(r[2])} />];
  return ['home', <NotFound />];
}

export function App() {
  const { ready } = useStore();
  const path = useRoute();
  const a = query(path).get('a');
  // من البحث أو الوقفة إلى الآية نفسها. الرجوع يعيد الموضع السابق من الموجّه.
  useEffect(() => {
    if (!ready || !a) return;
    const n = Number(a);
    const el = [...document.querySelectorAll<HTMLElement>('.part[id]')].filter((e) => Number(e.id.slice(1)) <= n).at(-1);
    requestAnimationFrame(() => window.scrollY < 1 && el?.scrollIntoView());
  }, [ready, a, path]);
  if (!ready) return null;
  const [tab, body] = screen(path);
  return (
    <div className="app">
      {body}
      <Nav active={tab} />
    </div>
  );
}
