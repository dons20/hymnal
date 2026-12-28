import { readFavourites, saveFavourite } from '@/helpers';

const stored = vi.hoisted(() => new Map<string, number>());

vi.mock('localforage', () => ({
  default: {
    createInstance: () => ({
      iterate: (visit: (index: number) => void) => stored.forEach(visit),
      setItem: (key: string, index: number) => stored.set(key, index),
      removeItem: (key: string) => stored.delete(key),
    }),
  },
}));

describe('Saved hymn numbers', () => {
  beforeEach(() => stored.clear());

  it('keeps a heart saved for the removed copy and combines both old hearts', async () => {
    stored.set('448', 448);
    expect(await readFavourites()).toEqual([443]);
    stored.set('443', 443);
    expect(await readFavourites()).toEqual([443]);
    await saveFavourite(443, false);
    expect(await readFavourites()).toEqual([]);
  });

  it('preserves later songs through reloads and new changes without shifting twice', async () => {
    for (const key of [0, 447, 448, 449, 450, 451, 452, 453, 454]) stored.set(String(key), key);
    const expected = [0, 447, 443, 448, 449, 450, 451, 452, 453];
    expect(await readFavourites()).toEqual(expected);
    expect(await readFavourites()).toEqual(expected);
    await saveFavourite(443, false);
    expect(await readFavourites()).toContain(448);
    await saveFavourite(448, false);
    await saveFavourite(453, false);
    expect(await readFavourites()).toEqual([0, 447, 449, 450, 451, 452]);
    await saveFavourite(448, true);
    await saveFavourite(453, true);
    expect(stored.get('449')).toBe(449);
    expect(stored.get('454')).toBe(454);
    expect(await readFavourites()).not.toContain(443);
  });
});
