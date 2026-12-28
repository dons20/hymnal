import { ReactNode } from 'react';
import { useSongLoader } from '@/components/CustomHooks';
import Loader from '@/components/Loader';
import { usePWA } from '@/hooks/usePWA';
import { MainContextProvider } from '@/utils/context';

export default function MainContext({ children }: { children: ReactNode }) {
  const library = useSongLoader();
  const pwa = usePWA();

  if (!library.songs.length) return <Loader />;

  return <MainContextProvider value={{ ...library, pwa }}>{children}</MainContextProvider>;
}
