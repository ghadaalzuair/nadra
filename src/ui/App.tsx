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
import { Reminder } from './screens/Reminder';
import { Review } from './screens/Review';
import { KnowPart, SeerahPage, SiraKnow, SiraLive, WorshipPart } from './screens/Seerah';
import { Search } from './screens/Search';
import { Settings } from './screens/Settings';
import { SiraFollow, SiraHome, SunnahChapter } from './screens/Sira';
import { Source } from './screens/Source';
import { SunnahPage } from './screens/SunnahPage';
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

  if (route === '/' || route === '') return started ? <SiraHome /> : <Welcome />;
  if (route === '/welcome') return <Welcome />;
  if (route === '/sira') return <SiraHome />;
  if (route === '/sira/follow') return <SiraFollow />;
  if (route === '/sira/know') return <SiraKnow />;
  if (route === '/sira/live') return <SiraLive />;
  if (route === '/library') return <Library initial={q.get('q') ?? ''} />;
  if (route === '/search') return <Search initial={q.get('q') ?? ''} />;
  // «اليوم» حُذفت، وروابطها القديمة تفتح «حفظي»
  if (route === '/mine' || route === '/today') return <Mine saved={Number(q.get('saved'))} />;
  if (route === '/known') return <Known />;
  if (route === '/review') return <Review />;
  if (route === '/settings') return <Settings />;
  if (route === '/reminder') return <Reminder fromSettings={q.get('from') === 'settings'} />;
  if (route === '/about/sources') return <AboutSources />;
  if (route === '/about/privacy') return <AboutPrivacy />;
  if (route === '/about/contact') return <AboutContact />;
  let m;
  if ((m = match('/sira/follow/:c', route))) return <SunnahChapter c={Number(m.c)} />;
  if ((m = match('/sira/know/:n', route))) return <KnowPart n={Number(m.n)} />;
  if ((m = match('/sira/worship/:n', route))) return <WorshipPart n={Number(m.n)} />;
  if ((m = match('/sira/item/:id', route))) return <SeerahPage key={m.id} id={m.id} />;
  if ((m = match('/sunnah/:n', route))) return <SunnahPage key={m.n} n={Number(m.n)} />;
  if ((m = match('/h/:n/source', route))) return <Source n={Number(m.n)} />;
  if ((m = match('/h/:n', route))) return <HadithPage key={m.n} n={Number(m.n)} />;
  if ((m = match('/memorize/:n', route)))
    return <Memorize key={path} n={Number(m.n)} from={q.get('from')} startLevel={Math.min(3, Math.max(0, Number(q.get('start') ?? 0) || 0))} relearn={q.get('relearn') === '1'} />;
  return <NotFound />;
}
