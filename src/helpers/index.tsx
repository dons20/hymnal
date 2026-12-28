import React from 'react';
import localForage from 'localforage';

export type SongsDB = { songs: Song[]; version: string };

/**
 * A helper to create a Context and Provider with no upfront default value, and
 * without having to check for undefined all the time.
 */
export function createCtx<A extends {} | null>() {
  const ctx = React.createContext<A | undefined>(undefined);
  function useCtx() {
    const c = React.useContext(ctx);
    if (c === undefined) throw new Error('useCtx must be inside a Provider with a value');
    return c;
  }
  return [useCtx, ctx.Provider, ctx.Consumer] as const; // 'as const' makes TypeScript infer a tuple
}

// Keep the original zero-based storage keys. Translating at the storage boundary
// lets old and new tabs share favourites without rewriting them on each upgrade.
const removedIndex = 449 - 1;
const retainedIndex = 444 - 1;

let store: LocalForage | undefined;
function favouritesStore() {
  store ??= localForage.createInstance({ name: 'Songs', storeName: 'Favourites' });
  return store;
}

export async function readFavourites() {
  const indexes = new Set<number>();
  await favouritesStore().iterate((key: number) => {
    if (key === removedIndex) indexes.add(retainedIndex);
    else indexes.add(key > removedIndex ? key - 1 : key);
  });
  return [...indexes];
}

export async function saveFavourite(index: number, saved: boolean) {
  const favourites = favouritesStore();
  const key = index >= removedIndex ? index + 1 : index;
  if (saved) {
    await favourites.setItem(String(key), key);
  } else {
    await favourites.removeItem(String(key));
    if (index === retainedIndex) await favourites.removeItem(String(removedIndex));
  }
}

export async function refreshSongs() {
  for (const storeName of ['items', 'hash', 'version']) {
    await localForage.createInstance({ name: 'Songs', storeName }).clear();
  }
  window.location.reload();
}
