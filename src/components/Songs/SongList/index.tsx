import { RefObject, useLayoutEffect, useMemo, useRef, useState } from 'react';
import styles from './SongList.module.scss';
import { Helmet } from '@dr.pogodin/react-helmet';
import { IconAdjustmentsHorizontal } from '@tabler/icons-react';
import { useLocation, useNavigate, useSearchParams } from 'react-router';
import { useMediaQuery, useWindowEvent } from '@mantine/hooks';
import { useMainContext } from '@/utils/context';
import Results, { resultCount } from '../Results';
import { clampNumber, Filters, useResults } from '../search';
import SearchBox from '../SearchBox';
import FiltersDialog from './FiltersDialog';

export default function SongList({
  onPresent,
  scroll,
}: {
  onPresent: (song: Song) => void;
  scroll: RefObject<{ key: string; top: number }>;
}) {
  const compact = useMediaQuery('(max-width: 360px)');
  const { songs } = useMainContext();
  const { pathname, key } = useLocation();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [filtering, setFiltering] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const saved = pathname === '/songs/favourites';
  const query = clampNumber(params.get('query') ?? '', songs.length);
  const alphabetical = params.get('sort') === 'alpha';
  const filters = useMemo(
    () => ({
      letter: params.get('letter') ?? '',
      range: params.get('range') ?? '',
    }),
    [params]
  );
  const filtered = !!(filters.letter || filters.range);
  const results = useResults(query, saved, filters, alphabetical);

  function update(changes: Record<string, string>) {
    const next = new URLSearchParams(params);
    for (const [name, value] of Object.entries(changes)) {
      if (value) next.set(name, value);
      else next.delete(name);
    }
    setParams(next, { replace: true });
  }

  function apply(filtersToApply: Filters) {
    update(filtersToApply);
    setFiltering(false);
  }

  function openFirst() {
    if (results.length) {
      navigate(`/song/${results[0].song.number}`, { state: { fromList: true, saved } });
    }
  }

  useLayoutEffect(() => {
    const element = list.current!;
    element.scrollTop = scroll.current.key === key ? scroll.current.top : 0;
    return () => {
      scroll.current = { key, top: element.scrollTop };
    };
  }, [key, scroll]);

  useWindowEvent('keydown', (event) => {
    if (event.ctrlKey || event.altKey || event.metaKey || !/^\d$/.test(event.key)) return;
    if (
      input.current?.closest('[inert]') ||
      (event.target instanceof Element && event.target.closest('input,select,dialog'))
    ) {
      return;
    }
    event.preventDefault();
    input.current?.focus();
    update({ query: event.key });
  });

  return (
    <main className={styles.sheet}>
      <Helmet>
        <title>{`Hymns for All Times | ${saved ? 'Favourites' : 'Hymns'}`}</title>
      </Helmet>
      <h1 className="visuallyHidden">{saved ? 'Favourites' : 'Hymns'}</h1>
      <div className={styles.tools}>
        <SearchBox
          ref={input}
          label="Search by hymn number, title or words"
          placeholder={compact ? 'Number, title or words' : 'Hymn number, title or words'}
          query={query}
          onChange={(value) => update({ query: value })}
          onEnter={openFirst}
        />
        <button
          type="button"
          className={`outline ${styles.filter}`}
          title="Filters"
          aria-label="Filters"
          aria-pressed={filtered}
          onClick={() => setFiltering(true)}
        >
          <IconAdjustmentsHorizontal />
          <span>Filters</span>
        </button>
      </div>
      <div className={styles.sort}>
        <span role="status">
          {resultCount(results.length, saved)}
          {filtered ? ' filtered' : ''}
        </span>
        <select
          aria-label="Sort hymns"
          value={alphabetical ? 'alpha' : ''}
          onChange={(e) => update({ sort: e.target.value })}
        >
          <option value="">By number</option>
          <option value="alpha">Alphabetical</option>
        </select>
      </div>
      <Results
        ref={list}
        results={results}
        saved={saved}
        query={query}
        onPresent={onPresent}
        onClear={() => navigate('/songs/index')}
      />
      {filtering && (
        <FiltersDialog filters={filters} apply={apply} onClose={() => setFiltering(false)} />
      )}
    </main>
  );
}
