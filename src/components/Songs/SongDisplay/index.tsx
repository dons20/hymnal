import { Fragment } from 'react';
import styles from './SongDisplay.module.scss';
import { Helmet } from '@dr.pogodin/react-helmet';
import { IconArrowLeft, IconChevronLeft, IconChevronRight } from '@tabler/icons-react';
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router';
import { useWindowEvent } from '@mantine/hooks';
import { useMainContext } from '@/utils/context';
import Favourite from '../Favourite';
import PresentIcon from '../PresentIcon';
import { clampNumber } from '../search';

function Chorus({ song }: { song: Song }) {
  return (
    <section className={`${styles.verse} ${styles.refrain}`}>
      <b>Chorus</b>
      {song.chorusParts?.length
        ? song.chorusParts.map(({ part, text }, i) => (
            <div className={styles.part} key={i}>
              <b aria-label={part}>{part === 'soprano' ? 'A' : 'B'}</b>
              <div>{text.trim()}</div>
            </div>
          ))
        : song.chorus.trim()}
    </section>
  );
}

export default function SongDisplay({ onPresent }: { onPresent: (song: Song) => void }) {
  const { songID = '' } = useParams();
  const { songs } = useMainContext();
  const { state } = useLocation();
  const navigate = useNavigate();
  const song = songs.find((s) => s.number === Number(songID));
  function back() {
    if (state?.backLabel || state?.fromList) navigate(-1);
    else navigate('/songs/index');
  }

  useWindowEvent('keydown', (event) => {
    if (event.key === 'Escape' && !document.querySelector('dialog[open], .library[inert]')) back();
  });

  // A bookmark for the former last hymn should still open the end of the book.
  const number = clampNumber(songID, songs.length);
  if (number !== songID) return <Navigate to={`/song/${number}`} replace state={state} />;
  if (!song) return <Navigate to="/songs/index" replace />;

  return (
    <main key={song.number}>
      <Helmet>
        <title>{`Hymns for All Times | ${song.title}`}</title>
      </Helmet>
      <article className={`scroller ${styles.reading}`}>
        <div className={styles.toolbar}>
          <button type="button" onClick={back}>
            <IconArrowLeft />
            {state?.backLabel ?? (state?.saved ? 'Favourites' : 'Hymns')}
          </button>
          <Favourite number={song.number} />
          <button type="button" className="primary" onClick={() => onPresent(song)}>
            <PresentIcon />
            Present
          </button>
        </div>
        <div className={styles.title}>
          <strong>{song.number}</strong>
          <div>
            <h1>{song.title}</h1>
            {song.author && <p>{song.author}</p>}
          </div>
        </div>
        {song.verse.map((verse, i) => (
          <Fragment key={i}>
            <section className={styles.verse}>
              <b>{i + 1}</b>
              <div>{verse.trim()}</div>
            </section>
            {i === 0 && song.chorus && <Chorus song={song} />}
          </Fragment>
        ))}
        <nav className={`actions ${styles.nav}`} aria-label="Hymns">
          {song.number > 1 && (
            <Link to={`/song/${song.number - 1}`} replace state={state}>
              <IconChevronLeft />
              Previous hymn
            </Link>
          )}
          {song.number < songs.length && (
            <Link to={`/song/${song.number + 1}`} replace state={state}>
              Next hymn
              <IconChevronRight />
            </Link>
          )}
        </nav>
      </article>
    </main>
  );
}
