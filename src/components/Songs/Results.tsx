import { memo, Ref } from 'react';
import styles from './Results.module.scss';
import { IconCornerDownLeft } from '@tabler/icons-react';
import { Link } from 'react-router';
import { useMainContext } from '@/utils/context';
import Favourite from './Favourite';
import PresentIcon from './PresentIcon';
import { numeric, Result } from './search';

function highlight(text: string, query: string) {
  const term = query.trim().toLowerCase();
  const start = text.toLowerCase().indexOf(term);
  if (!term || start === -1) return text;
  const end = start + term.length;
  return (
    <>
      {text.slice(0, start)}
      <mark>{text.slice(start, end)}</mark>
      {text.slice(end)}
    </>
  );
}

function ResultRow({
  song,
  line,
  query,
  onPresent,
  chooser,
  backLabel,
}: {
  song: Song;
  line?: string;
  query: string;
  onPresent: (song: Song) => void;
  chooser: boolean;
  backLabel: string;
}) {
  const label = `Present hymn ${song.number}`;
  const alternate = song.alsoNumbered ?? song.aliasOf;
  const content = (
    <>
      <b>{song.number}</b>
      <span>
        {highlight(song.title, query)}
        {alternate && <small>Also hymn {alternate}</small>}
        {line && <small>{highlight(line, query)}</small>}
      </span>
    </>
  );
  return (
    <li className={styles.row}>
      {chooser ? (
        <button type="button" className={styles.open} onClick={() => onPresent(song)}>
          {content}
          <IconCornerDownLeft />
        </button>
      ) : (
        <>
          <Link className={styles.open} to={`/song/${song.number}`} state={{ backLabel }}>
            {content}
          </Link>
          <button
            type="button"
            className={styles.present}
            aria-label={label}
            title={label}
            onClick={() => onPresent(song)}
          >
            <PresentIcon />
          </button>
        </>
      )}
      <Favourite song={song} />
    </li>
  );
}

const Row = memo(ResultRow);

export function resultCount(count: number, saved: boolean) {
  return `${count} ${saved ? 'favourite' : 'hymn'}${count === 1 ? '' : 's'}`;
}

export default function Results({
  ref,
  results,
  query,
  saved,
  chooser = false,
  home = false,
  onPresent,
  onClear,
}: {
  ref?: Ref<HTMLUListElement>;
  results: Result[];
  query: string;
  saved: boolean;
  chooser?: boolean;
  home?: boolean;
  onPresent: (song: Song) => void;
  onClear: () => void;
}) {
  const { songs, favourites } = useMainContext();
  const missing = numeric(query) && Number(query) === 0;
  const empty = saved && !favourites.length;
  return (
    <ul
      className={home ? styles.results : `scroller ${styles.results}`}
      ref={ref}
      aria-label={saved ? 'Favourites' : 'Hymns'}
    >
      {results.map(({ song, line }) => (
        <Row
          key={song.number}
          song={song}
          line={line}
          query={query}
          backLabel={home ? 'Home' : saved ? 'Favourites' : 'Hymns'}
          chooser={chooser}
          onPresent={onPresent}
        />
      ))}
      {!results.length && (
        <li className={styles.empty}>
          <h2>
            {missing ? `No hymn ${query}` : empty ? 'No favourites yet' : 'No matching hymns'}
          </h2>
          <p>
            {missing
              ? `Choose a number from 1 to ${songs.length}.`
              : empty
                ? 'Use the heart beside a hymn to save it here.'
                : 'Try fewer words or clear your filters.'}
          </p>
          <button type="button" className="outline" onClick={onClear}>
            Show all hymns
          </button>
        </li>
      )}
    </ul>
  );
}
