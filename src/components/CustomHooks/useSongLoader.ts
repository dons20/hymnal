import { useEffect, useMemo, useState } from 'react';
import localForage from 'localforage';
import { numberedSongs } from '@/data/catalogue';
import { favouritesStore, SongsDB } from '@/helpers';
import hymns from '@/static/hymns.json';
import setDebug from '@/utils/logger';

const dbName = 'Songs';

setDebug();
const { debug } = window;

/**
 * Creates a simple hash from the hymns data for cache invalidation
 */
function createContentHash(data: SongsDB): string {
  const content = JSON.stringify(data.songs);
  let hash = 0;
  for (let i = 0; i < content.length; i++) {
    const char = content.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash &= hash; // Convert to 32-bit integer
  }
  return hash.toString(36);
}

/**
 * Local-first song loader - uses only the bundled hymns.json file
 */
function useSongLoader() {
  const [entries, setEntries] = useState<Song[]>([]);
  const songs = useMemo(() => numberedSongs(entries), [entries]);
  const [favourites, setFavourites] = useState<number[]>([]);
  const [ready, setReady] = useState(false);

  /**
   * Loads songs from the bundled JSON and stores them locally
   */
  async function loadSongs() {
    if (!localForage.config) {
      // If no storage available, just use the hymns directly
      setEntries(hymns.songs);
      return;
    }

    localForage.config({
      name: dbName,
      description: 'Stores the songs db and content hash for cache invalidation',
    });

    try {
      const localSongs = localForage.createInstance({ name: dbName, storeName: 'items' });
      const hashStore = localForage.createInstance({ name: dbName, storeName: 'hash' });

      // Create content hash from current bundled data
      const currentHash = createContentHash(hymns as SongsDB);
      const storedHash = (await hashStore.getItem('value')) as string;

      debug.log(`%cChecking hymns data...`, 'color: #3182ce; font-size: medium;');

      // Check if we have cached songs and if content hasn't changed
      const songsLength = await localSongs.length();
      const hasValidCache = songsLength === hymns.songs.length && storedHash === currentHash;

      if (hasValidCache) {
        // Load from cache - content hasn't changed
        debug.log(`%cLoading songs from local storage...`, 'color: #3182ce; font-size: medium;');
        const songStorage: Song[] = [];
        await localSongs.iterate((value: Song) => {
          songStorage.push(value);
        });

        if (songStorage.length > 0) {
          setEntries(songStorage);
          debug.log(
            `%c${songStorage.length} songs loaded from local storage (cached)`,
            'color: #10b981; font-size: medium;'
          );
          return;
        }
      }

      // Cache is invalid or doesn't exist - refresh from bundled data
      if (storedHash !== currentHash) {
        debug.log(`%cContent changed, refreshing cache...`, 'color: #f59e0b; font-size: medium;');
      } else {
        debug.log(`%cNo cache found, initializing...`, 'color: #3182ce; font-size: medium;');
      }

      // Clear existing cache
      await localSongs.clear();

      // Store new songs and hash
      const storePromises = hymns.songs.map(async (song) =>
        localSongs.setItem(`${song.number - 1}`, song)
      );

      await Promise.all([...storePromises, hashStore.setItem('value', currentHash)]);

      setEntries(hymns.songs);
      debug.log(
        `%c${hymns.songs.length} songs loaded and cached from bundled data`,
        'color: #10b981; font-size: medium;'
      );
    } catch (error) {
      debug.log(`%cError loading songs, using fallback`, 'color: #ef4444; font-size: medium;');
      if (error instanceof Error) debug.info(error.message);

      // Fallback to bundled data
      setEntries(hymns.songs);
    }
  }

  async function loadFavourites() {
    try {
      const localFavourites: number[] = [];
      await favouritesStore().iterate((value: number) => {
        localFavourites.push(value);
      });
      setFavourites(localFavourites);
      debug.log(
        `%c${localFavourites.length} favourites loaded`,
        'color: #8b5cf6; font-size: medium;'
      );
    } catch (e) {
      debug.log('Error obtaining favourites');
      if (e instanceof Error) debug.info(e.message);
    }
  }

  useEffect(() => {
    // Wait for both stores before enabling the favourite buttons.
    Promise.all([loadSongs(), loadFavourites()]).then(() => setReady(true));
  }, []);

  return { songs: ready ? songs : [], favourites, setFavourites };
}

export default useSongLoader;
