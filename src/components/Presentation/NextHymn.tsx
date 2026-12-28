import { ReactNode, Ref, useLayoutEffect, useRef, useState } from 'react';
import styles from './NextHymn.module.scss';
import {
  IconArrowLeft,
  IconCornerDownLeft,
  IconHeart,
  IconListSearch,
  IconRotate2,
} from '@tabler/icons-react';
import { useWindowEvent } from '@mantine/hooks';
import { useMainContext } from '@/utils/context';
import Results, { resultCount } from '../Songs/Results';
import { numeric, useResults } from '../Songs/search';
import SearchBox from '../Songs/SearchBox';
import TopBar, { SongTitle } from './TopBar';

type Props = {
  song: Song;
  themeToggle: ReactNode;
  onLeave: () => void;
  onStart: (song: Song) => void;
};

function Lookup({
  ref,
  initial,
  onBack,
  onStart,
}: {
  ref: Ref<HTMLInputElement>;
  initial: string;
  onBack: () => void;
  onStart: (song: Song) => void;
}) {
  const [query, setQuery] = useState(initial);
  const [saved, setSaved] = useState(false);
  const list = useRef<HTMLUListElement>(null);
  const results = useResults(query, saved);
  useLayoutEffect(() => {
    list.current!.scrollTop = 0;
  }, [query, saved]);
  return (
    <div className={`panel ${styles.lookup}`}>
      <div className={styles.tools}>
        <button type="button" title="Number entry" aria-label="Number entry" onClick={onBack}>
          <IconArrowLeft />
        </button>
        <SearchBox
          ref={ref}
          label="Search all hymns"
          query={query}
          onChange={setQuery}
          onEnter={() => {
            if (results.length) onStart(results[0].song);
          }}
        />
        <button
          type="button"
          aria-label="Favourites"
          title="Favourites"
          aria-pressed={saved}
          onClick={() => setSaved(!saved)}
        >
          <IconHeart fill={saved ? 'currentColor' : 'none'} />
        </button>
      </div>
      <div className={styles.count} role="status">
        {resultCount(results.length, saved)}
      </div>
      <Results
        ref={list}
        results={results}
        query={query}
        saved={saved}
        chooser
        onPresent={onStart}
        onClear={() => {
          setQuery('');
          setSaved(false);
        }}
      />
    </div>
  );
}

export default function NextHymn({ song, themeToggle, onLeave, onStart }: Props) {
  const { songs } = useMainContext();
  const [query, setQuery] = useState('');
  const [browsing, setBrowsing] = useState(false);
  const chooser = useRef<HTMLElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const value = query.trim();
  const number = numeric(value);
  const exact = number ? songs.find((s) => s.number === Number(value)) : undefined;
  const disabled = !value || (number && !exact);
  const digits = number ? String(Number(value)) : '';
  const message = !value
    ? 'Enter a number or search for a hymn.'
    : (exact?.title ??
      (number ? `No hymn ${value}. Choose 1–${songs.length}.` : 'Search titles and lyrics'));

  useLayoutEffect(() => {
    // Give the new view focus without opening a touch keyboard over it.
    if (window.matchMedia('(pointer: coarse), (max-width: 760px)').matches) {
      chooser.current?.focus({ preventScroll: true });
      return;
    }
    input.current?.focus();
    if (!browsing) input.current?.select();
  }, [browsing]);

  useWindowEvent('keydown', (event) => {
    if (event.key === 'Escape' || event.key === 'PageUp') {
      event.preventDefault();
      if (browsing && event.key === 'Escape') setBrowsing(false);
      else onStart(song);
    }
  });

  function submit() {
    if (disabled) return;
    if (exact) onStart(exact);
    else setBrowsing(true);
  }

  return (
    <main
      className={styles.chooser}
      ref={chooser}
      tabIndex={-1}
      aria-label={browsing ? 'Search hymns' : 'Next hymn'}
    >
      <TopBar themeToggle={themeToggle} onLeave={onLeave}>
        <div className={styles.prior}>
          <SongTitle song={song} />
        </div>
        <button
          type="button"
          aria-label={`Restart hymn ${song.number}`}
          onClick={() => onStart(song)}
        >
          <IconRotate2 />
          <span>
            Restart hymn <span className={styles.number}>{song.number}</span>
          </span>
        </button>
      </TopBar>
      {browsing ? (
        <Lookup ref={input} initial={value} onBack={() => setBrowsing(false)} onStart={onStart} />
      ) : (
        <div className={styles.board}>
          <div className={styles.entry}>
            <h1>Next hymn</h1>
            <SearchBox
              ref={input}
              label="Next hymn number, title or words"
              query={query}
              onChange={setQuery}
              onEnter={submit}
            />
            <div className={styles.match} role="status">
              {message}
            </div>
            <div className={styles.buttons}>
              <button type="button" className="primary" disabled={disabled} onClick={submit}>
                {number || !value ? 'Present' : 'Search'}
                <IconCornerDownLeft />
              </button>
              <button type="button" className="outline" onClick={() => setBrowsing(true)}>
                <IconListSearch />
                Browse hymns
              </button>
            </div>
          </div>
          <div className={styles.digits} aria-hidden="true">
            {Array.from({ length: String(songs.length).length }, (_, i) => (
              <b key={i}>{digits[i]}</b>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
