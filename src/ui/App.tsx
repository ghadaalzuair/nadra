import { useEffect } from 'react';
import { readingSize } from '../core/model';
import { useStore } from '../data/store';
import { match, query, useRoute } from './router';
import { AboutContact, AboutPrivacy, AboutSources } from './screens/About';
import { HadithPage } from './screens/HadithPage';
import { Known } from './screens/Known';
import { Library } from './screens/Library';
import { Memorize } from './screens/Memorize';
import { Mine } from './screens/Mine';
import { NotFound } from './screens/NotFound';
import { Reflect } from './screens/Reflect';
import { Reminder } from './screens/Reminder';
import { Review } from './screens/Review';
import { KnowPart, SeerahPage, SiraKnow, SiraLive } from './screens/Seerah';
import { Settings } from './screens/Settings';
import { SiraFollow, SiraHome, SunnahChapter } from './screens/Sira';
import { Source } from './screens/Source';
import { SunnahPage } from './screens/SunnahPage';
import { Today } from './screens/Today';
import { Welcome } from './screens/Welcome';

export function App() {
  const { ready, data } = useStore();
  const path = useRoute();

  useEffect(() => {
    document.documentElement.style.setProperty('--hadith-size', `${readingSize(data.settings.fontSize)}px`);
  }, [data.settings.fontSize]);

  if (!ready) return null;
  const q = query(path);
  const route = path.split('?')[0];
  const started = data.settings.welcomed || data.items.length > 0;

  if (route === '/' || route === '') return started ? <Today /> : <Welcome />;
  if (route === '/welcome') return <Welcome />;
  if (route === '/today') return <Today />;
  if (route === '/sira') return <SiraHome />;
  if (route === '/sira/follow') return <SiraFollow />;
  if (route === '/sira/know') return <SiraKnow />;
  if (route === '/sira/live') return <SiraLive />;
  if (route === '/library') return <Library initial={q.get('q') ?? ''} />;
  if (route === '/mine') return <Mine />;
  if (route === '/known') return <Known />;
  if (route === '/review') return <Review />;
  if (route === '/settings') return <Settings />;
  if (route === '/reminder') return <Reminder first={q.get('first') === '1'} fromSettings={q.get('from') === 'settings'} />;
  if (route === '/about/sources') return <AboutSources />;
  if (route === '/about/privacy') return <AboutPrivacy />;
  if (route === '/about/contact') return <AboutContact />;
  let m;
  if ((m = match('/sira/follow/:c', route))) return <SunnahChapter c={Number(m.c)} />;
  if ((m = match('/sira/know/:n', route))) return <KnowPart n={Number(m.n)} />;
  if ((m = match('/sira/item/:id', route))) return <SeerahPage key={m.id} id={m.id} />;
  if ((m = match('/sunnah/:n', route))) return <SunnahPage key={m.n} n={Number(m.n)} />;
  if ((m = match('/h/:n/source', route))) return <Source n={Number(m.n)} />;
  if ((m = match('/h/:n', route))) return <HadithPage key={m.n} n={Number(m.n)} />;
  if ((m = match('/memorize/:n', route)))
    return <Memorize key={path} n={Number(m.n)} from={q.get('from')} startLevel={Math.min(3, Math.max(0, Number(q.get('start') ?? 0) || 0))} relearn={q.get('relearn') === '1'} />;
  if ((m = match('/reflect/:n', route))) return <Reflect n={Number(m.n)} first={q.get('first') === '1'} />;
  return <NotFound />;
}
