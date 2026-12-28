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

// Keep the original zero-based keys so existing favourites survive upgrades.
let store: LocalForage | undefined;
export function favouritesStore() {
  store ??= localForage.createInstance({ name: 'Songs', storeName: 'Favourites' });
  return store;
}

export function saveFavourite(index: number, saved: boolean) {
  const favourites = favouritesStore();
  return saved ? favourites.setItem(String(index), index) : favourites.removeItem(String(index));
}

export async function refreshSongs() {
  for (const storeName of ['items', 'hash', 'version']) {
    await localForage.createInstance({ name: 'Songs', storeName }).clear();
  }
  window.location.reload();
}
