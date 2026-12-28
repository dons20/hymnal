import styles from './Home.module.scss';
import { Helmet } from '@dr.pogodin/react-helmet';
import {
  IconAdjustments,
  IconArrowRight,
  IconBook,
  IconHeart,
  IconListNumbers,
  IconMoon,
  IconSun,
} from '@tabler/icons-react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import Results, { resultCount } from '@/components/Songs/Results';
import { clampNumber, numeric, useResults } from '@/components/Songs/search';
import SearchBox from '@/components/Songs/SearchBox';
import { useMainContext } from '@/utils/context';

type Props = {
  dark: boolean;
  toggleTheme: () => void;
  onSettings: () => void;
  onPresent: (song: Song) => void;
};

export default function Home({ dark, toggleTheme, onSettings, onPresent }: Props) {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { songs } = useMainContext();
  const query = clampNumber(params.get('query') ?? '', songs.length);
  const results = useResults(query, false);
  const searching = !!query.trim();
  const searchUrl = `/search?query=${encodeURIComponent(query.trim())}`;
  function submit() {
    if (numeric(query) && results.length) {
      navigate(`/song/${results[0].song.number}`, { state: { backLabel: 'Home' } });
    } else if (searching) navigate(searchUrl);
  }
  return (
    <main className={`scroller ${styles.home}`} data-searching={searching}>
      <Helmet>
        <title>Hymns for All Times | Home</title>
      </Helmet>
      <div className={styles.backdrop} aria-hidden="true">
        <svg viewBox="0 0 1440 260" preserveAspectRatio="none">
          {[0, 1, 2, 3, 4].map((n) => (
            <path
              key={n}
              transform={`translate(0 ${n * 16})`}
              d="M-20 26 C410 265 710 202 1060 90 S1440 102 1480 130"
            />
          ))}
        </svg>
        {['♫', '♪', '♩', '♪', '♫', '♩'].map((note, i) => (
          <span key={i}>{note}</span>
        ))}
      </div>
      <div className={styles.utilities}>
        <button
          type="button"
          aria-label="Toggle color scheme"
          title={dark ? 'Light mode' : 'Dark mode'}
          onClick={toggleTheme}
        >
          {dark ? <IconSun /> : <IconMoon />}
        </button>
        <button type="button" aria-label="Settings" title="Settings" onClick={onSettings}>
          <IconAdjustments />
        </button>
      </div>
      <div className={styles.content}>
        <div className={styles.emblem} aria-hidden="true">
          <IconBook />
        </div>
        <h1>Hymns for All Times</h1>
        <p>Discover and explore beautiful hymns for worship and reflection</p>
        <div className={styles.search}>
          <SearchBox
            query={query}
            onChange={(value) => setParams(value ? { query: value } : {}, { replace: true })}
            onEnter={submit}
            label="Search by hymn number, title or words"
            quickNumbers
          />
          {searching && (
            <div className={styles.matches}>
              <Results
                results={results.slice(0, 4)}
                query={query}
                saved={false}
                home
                onPresent={onPresent}
                onClear={() => navigate('/songs/index')}
              />
              <span className="visuallyHidden" role="status">
                {resultCount(results.length, false)}
              </span>
              {results.length > 4 && (
                <Link to={searchUrl}>
                  View all {results.length} results <IconArrowRight />
                </Link>
              )}
            </div>
          )}
        </div>
        <nav aria-label="Library">
          <Link to="/songs/index" className="primary">
            <IconListNumbers />
            Index
          </Link>
          <Link to="/songs/favourites" className="outline">
            <IconHeart />
            Favourites
          </Link>
        </nav>
      </div>
    </main>
  );
}
