import { useMemo } from 'react';
import { favouriteKeys } from '@/data/catalogue';
import { useMainContext } from '@/utils/context';

export const numeric = (input: string) => /^\d+$/.test(input.trim());

export function clampNumber(input: string, maximum: number) {
  return numeric(input) && Number(input) > maximum ? String(maximum) : input;
}

export function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function indexSongs(songs: Song[]) {
  return songs.map((song) => ({
    song,
    title: normalize(song.title),
    lines: [...song.verse, song.chorus]
      .join('\n')
      .split('\n')
      .map((text) => ({ text, normalized: normalize(text) })),
  }));
}

export type Filters = { letter: string; range: string };
export type Result = { song: Song; rank: number; line?: string };

export function search(
  index: ReturnType<typeof indexSongs>,
  query: string,
  {
    letter,
    range,
    alphabetical,
    favourites,
  }: Partial<Filters> & { alphabetical?: boolean; favourites?: number[] } = {}
) {
  const term = normalize(query);
  const number = numeric(query) ? Number(query) : null;
  const results: Result[] = [];
  if (!term && query.trim()) return results;

  for (const { song, title, lines } of index) {
    if (song.aliasOf && number === null) continue;
    if (favourites && !favouriteKeys(song).some((key) => favourites.includes(key))) continue;
    if (letter && !title.startsWith(letter)) continue;
    if (range && Math.floor((song.number - 1) / 100) !== Number(range)) continue;

    if (number !== null) {
      if (song.number === number) results.push({ song, rank: 0 });
    } else if (title.includes(term)) {
      results.push({ song, rank: !term || title === term ? 0 : title.startsWith(term) ? 1 : 2 });
    } else {
      const line = lines.find((item) => item.normalized.includes(term));
      if (line) results.push({ song, rank: 3, line: line.text });
    }
  }
  return results.sort(
    (a, b) =>
      a.rank - b.rank ||
      (alphabetical ? a.song.title.localeCompare(b.song.title) : a.song.number - b.song.number)
  );
}

export function useResults(query: string, saved: boolean, filters?: Filters, alphabetical = false) {
  const { songs, favourites } = useMainContext();
  const index = useMemo(() => indexSongs(songs), [songs]);
  const only = saved ? favourites : undefined;
  return useMemo(
    () => search(index, query, { ...filters, alphabetical, favourites: only }),
    [index, query, filters, alphabetical, only]
  );
}
