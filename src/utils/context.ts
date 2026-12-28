import { createCtx } from '@/helpers';
import { usePWA } from '@/hooks/usePWA';

export type CTX = {
  songs: Song[];
  favourites: number[];
  setFavourites: React.Dispatch<React.SetStateAction<number[]>>;
  pwa: ReturnType<typeof usePWA>;
};

export const [useMainContext, MainContextProvider] = createCtx<CTX>();
