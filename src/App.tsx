import { useLayoutEffect, useRef, useState } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation, useNavigate } from 'react-router';
import { useFullscreenElement, useWindowEvent } from '@mantine/hooks';
import Header from '@/components/Header';
import Presentation from '@/components/Presentation';
import Settings from '@/components/Settings';
import { usePreferences } from '@/components/Settings/usePreferences';
import SongDisplay from '@/components/Songs/SongDisplay';
import SongList from '@/components/Songs/SongList';
import Home from '@/pages/Home';

function LibraryLayout({ onSettings }: { onSettings: () => void }) {
  return (
    <>
      <div className="margins" aria-hidden="true" />
      <Header onSettings={onSettings} />
      <div className="book">
        <Outlet />
      </div>
    </>
  );
}

export default function App() {
  const preferences = usePreferences();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [presenting, setPresenting] = useState<Song | null>(null);
  const { ref, fullscreen, toggle } = useFullscreenElement<HTMLDivElement>();
  const trigger = useRef<HTMLElement | null>(null);
  const listScroll = useRef({ key: '', top: 0 });
  const location = useLocation();
  const navigate = useNavigate();

  // The request must happen within the original tap, including on mobile.
  function toggleFullscreen() {
    // Embedded viewers may disallow fullscreen. The stage still fills the viewport.
    toggle().catch(() => {});
  }

  function present(song: Song) {
    trigger.current = document.activeElement as HTMLElement;
    setPresenting(song);
    if (!fullscreen) toggleFullscreen();
  }

  function leave(song?: Song) {
    if (fullscreen) toggleFullscreen();
    setPresenting(null);
    setSettingsOpen(false);
    if (song && presenting?.number !== song.number && /^\/songs?\/\d+/.test(location.pathname)) {
      navigate(`/song/${song.number}`, { replace: true, state: location.state });
    }
  }

  useWindowEvent('popstate', () => {
    if (presenting || settingsOpen) leave();
  });

  useLayoutEffect(() => {
    if (!presenting) {
      trigger.current?.focus({ preventScroll: true });
      trigger.current = null;
    }
  }, [presenting]);

  const openSettings = () => setSettingsOpen(true);
  const list = <SongList key={location.pathname} onPresent={present} scroll={listScroll} />;
  const home = (
    <Home
      dark={preferences.libraryDark}
      toggleTheme={preferences.toggleLibrary}
      onSettings={openSettings}
      onPresent={present}
    />
  );
  const reader = <SongDisplay onPresent={present} />;
  const theme = presenting
    ? preferences.projectionLight
      ? 'light'
      : 'projection'
    : preferences.libraryDark
      ? 'night'
      : 'light';

  return (
    <div className="hymnal" ref={ref} style={preferences.style} data-theme={theme}>
      <div
        className="library"
        data-background={preferences.background}
        inert={!!presenting}
        aria-hidden={!!presenting}
      >
        <Routes>
          <Route path="/" element={home} />
          <Route path="/home" element={home} />
          <Route element={<LibraryLayout onSettings={openSettings} />}>
            <Route path="/songs" element={list} />
            <Route path="/songs/index" element={list} />
            <Route path="/songs/favourites" element={list} />
            <Route path="/search/*" element={list} />
            <Route path="/song/:songID" element={reader} />
            <Route path="/songs/:songID" element={reader} />
          </Route>
          <Route path="/favourites/*" element={<Navigate to="/songs/favourites" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
      {presenting && (
        <Presentation
          initialSong={presenting}
          preferences={preferences}
          fullscreen={fullscreen}
          toggleFullscreen={toggleFullscreen}
          onSettings={openSettings}
          settingsOpen={settingsOpen}
          onLeave={leave}
        />
      )}
      {settingsOpen && (
        <Settings
          preferences={preferences}
          presenting={!!presenting}
          onClose={() => setSettingsOpen(false)}
        />
      )}
    </div>
  );
}
