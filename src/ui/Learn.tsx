import { boldParts, type ConceptMap } from '../core/seerah';

/** ما بين ** ** مُبرز. */
const Marked = ({ s }: { s: string }) => <>{boldParts(s).map((x, i) => (i % 2 ? <b key={i}>{x}</b> : x))}</>;

/** الخلاصة: جمل قصيرة، والمهم فيها مُبرز. */
export function Points({ points }: { points: string[] }) {
  return (
    <ul className="points" aria-label="الخلاصة">
      {points.map((p) => (
        <li key={p}>
          <Marked s={p} />
        </li>
      ))}
    </ul>
  );
}

/** خريطة المفاهيم والرسوم. كلها نص مقروء لقارئ الشاشة، بلا صور. */
export function MapCard({ map }: { map: ConceptMap }) {
  const max = Math.max(...map.items.map((i) => i.n ?? 0));
  const List = map.kind === 'tree' || map.kind === 'bars' || map.kind === 'names' || (map.kind === 'cards' && !map.ordered) ? 'ul' : 'ol';
  return (
    <figure className={`cmap ${map.kind}${map.ordered ? ' ordered' : ''}`}>
      {map.stats && (
        <dl className="cmap-stats">
          {map.stats.map((x) => (
            <div key={x.t}>
              <dd>{x.n}</dd>
              <dt>{x.t}</dt>
            </div>
          ))}
        </dl>
      )}
      <figcaption>{map.title}</figcaption>
      {map.root && <div className="cmap-root">{map.root}</div>}
      <List className={`cmap-${map.kind}`}>
        {map.items.map((i) => (
          <li key={`${i.w ?? ''}${i.t}`} className={i.g ? 'first' : i.hi ? 'hi' : undefined}>
            {i.g && <span className="cmap-g">{i.g}</span>}
            {i.w && <span className="cmap-w">{i.w}</span>}
            <strong>{i.t}</strong>
            {i.n !== undefined && (
              <span className="cmap-bar">
                <i style={{ width: `${(i.n / max) * 100}%` }} aria-hidden="true" />
                <em>{i.n}</em>
              </span>
            )}
            {i.s && (
              <small>
                <Marked s={i.s} />
              </small>
            )}
          </li>
        ))}
      </List>
      {map.note && <p className="cmap-note">{map.note}</p>}
    </figure>
  );
}
