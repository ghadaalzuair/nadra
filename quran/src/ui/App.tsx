import { useEffect } from 'react';
import { AYAT, pageKey, pageOf, SECTIONS, surahOf, TOPICS } from '../core/quran';
import { useStore } from '../data/store';
import { Nav, TryColors, type Tab } from './common';
import { Hifz, HifzSurah, PageScreen, ReciteRange } from './Hifz';
import { match, query, useRoute } from './router';
import { Settings } from './Settings';
import { Home, ReadPage, SectionPage, SurahPage, TopicPage } from './Surahs';
import { WaqfaPage, Waqfat } from './Waqfat';

export const NotFound = () => (
  <main className="pad" style={{ paddingTop: 40 }}>
    <h1 className="h-head">هذه الصفحة غير موجودة</h1>
    <a className="btn" style={{ marginTop: 20 }} href="#/">
      إلى السور
    </a>
  </main>
);

function screen(path: string): [Tab, React.ReactNode] {
  const p = path.split('?')[0];
  if (p === '/') return ['home', <Home />];
  if (p === '/waqfat') return ['waqfat', <Waqfat />];
  if (p === '/hifz') return ['mine', <Hifz />];
  if (p === '/settings') return ['mine', <Settings />];
  let m = match('/surah/:n', path);
  if (m && surahOf(Number(m.n))) return ['home', <SurahPage key={m.n} n={Number(m.n)} />];
  m = match('/hifz/:n', path);
  if (m && surahOf(Number(m.n))) return ['mine', <HifzSurah key={m.n} n={Number(m.n)} />];
  m = match('/read/:s/:p', path);
  const rp = m && surahOf(Number(m.s)) && pageOf(pageKey(Number(m.s), Number(m.p)));
  if (rp) return ['home', <ReadPage key={rp.key} p={rp} />];
  m = match('/section/:i', path);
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
  const { ready, data } = useStore();
  const path = useRoute();
  const a = query(path).get('a');
  // من البحث أو الوقفة إلى الآية نفسها. الرجوع يعيد الموضع السابق من الموجّه.
  useEffect(() => {
    if (!ready || !a) return;
    const n = Number(a);
    const el = [...document.querySelectorAll<HTMLElement>('.part[id]')].filter((e) => Number(e.id.slice(1)) <= n).at(-1);
    requestAnimationFrame(() => window.scrollY < 1 && el?.scrollIntoView());
  }, [ready, a, path]);
  useEffect(() => {
    document.documentElement.style.setProperty('--ayah-size', `${data.settings.fontSize}px`);
  }, [data.settings.fontSize]);
  if (!ready) return null;
  const [tab, body] = screen(path);
  return (
    <div className="screen">
      {body}
      {__PREVIEW__ && <TryColors />}
      <Nav active={tab} />
    </div>
  );
}
