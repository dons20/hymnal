// Keep a single set of lyrics in the book and in the offline store. Expand the
// alternate numbers for direct links, previous/next and the presenter keypad.
export function numberedSongs(songs: Song[]): Song[] {
  const entries = [...songs];
  for (const song of songs) {
    if (song.alsoNumbered) {
      const { alsoNumbered, ...original } = song;
      entries.push({ ...original, number: alsoNumbered, aliasOf: song.number });
    }
  }
  return entries.sort((a, b) => a.number - b.number);
}

// Both zero-based keys may already be saved by older installations.
export function favouriteKeys(song: Song) {
  const primary = song.aliasOf ?? song.number;
  const alternate = song.aliasOf ? song.number : song.alsoNumbered;
  return alternate ? [primary - 1, alternate - 1] : [primary - 1];
}
