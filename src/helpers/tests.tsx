import { useState } from 'react';
import { HelmetProvider } from '@dr.pogodin/react-helmet';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { MantineProvider } from '@mantine/core';
import App from '@/App';
import { SongsDB } from '@/data/songs';
import { MainContextProvider } from '@/utils/context';

export function renderApp(path = '/', songs: Song[] = SongsDB, saved: number[] = []) {
  function Library() {
    const [favourites, setFavourites] = useState(saved);
    const pwa = {
      isInstallable: false,
      isOffline: false,
      isUpdateAvailable: false,
      installPrompt: null,
      installApp: vi.fn(),
      updateApp: vi.fn(),
    };
    return (
      <MainContextProvider value={{ songs, favourites, setFavourites, pwa }}>
        <App />
      </MainContextProvider>
    );
  }
  return render(
    <HelmetProvider>
      <MantineProvider>
        <MemoryRouter initialEntries={[path]} useTransitions={false}>
          <Library />
        </MemoryRouter>
      </MantineProvider>
    </HelmetProvider>
  );
}
