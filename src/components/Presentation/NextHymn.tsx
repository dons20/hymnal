import { useLayoutEffect, useRef, useState } from 'react';
import styles from './NextHymn.module.scss';
import {
  IconArrowLeft,
  IconCornerDownLeft,
  IconHeart,
  IconListSearch,
  IconX,
} from '@tabler/icons-react';
import { useWindowEvent } from '@mantine/hooks';
import { useMainContext } from '@/utils/context';
import Results, { resultCount } from '../Songs/Results';
import { numeric, useResults } from '../Songs/search';
import SearchBox from '../Songs/SearchBox';

type Props = {
  song: Song;
  onResume: () => void;
  onLeave: () => void;
  onStart: (song: Song) => void;
};

function Lookup({
  initial,
  onBack,
  onStart,
}: {
  initial: string;
  onBack: () => void;
  onStart: (song: Song) => void;
}) {
  const [query, setQuery] = useState(initial);
  const [saved, setSaved] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const results = useResults(query, saved);
  useLayoutEffect(() => {
    input.current?.focus();
  }, []);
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
          ref={input}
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

export default function NextHymn({ song, onResume, onLeave, onStart }: Props) {
  const { songs } = useMainContext();
  const [query, setQuery] = useState('');
  const [browsing, setBrowsing] = useState(false);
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
    if (!browsing) {
      input.current?.focus();
      input.current?.select();
    }
  }, [browsing]);

  useWindowEvent('keydown', (event) => {
    if (event.key === 'Escape' || event.key === 'PageUp') {
      event.preventDefault();
      if (browsing && event.key === 'Escape') setBrowsing(false);
      else onResume();
    }
  });

  function submit() {
    if (disabled) return;
    if (exact) onStart(exact);
    else setBrowsing(true);
  }

  return (
    <main className={styles.chooser}>
      <div className={styles.header}>
        <button type="button" onClick={onResume}>
          <IconArrowLeft />
          Return to hymn
        </button>
        <button
          type="button"
          title="Leave presentation"
          aria-label="Leave presentation"
          onClick={onLeave}
        >
          <IconX />
        </button>
      </div>
      {browsing ? (
        <Lookup initial={value} onBack={() => setBrowsing(false)} onStart={onStart} />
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
      <div className={styles.prior}>
        <b>{song.number}</b>
        {song.title}
      </div>
    </main>
  );
}
