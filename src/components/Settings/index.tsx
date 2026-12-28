import { useState } from 'react';
import styles from './Settings.module.scss';
import {
  IconDatabase,
  IconDownload,
  IconMinus,
  IconMoon,
  IconPlus,
  IconRefresh,
  IconSun,
} from '@tabler/icons-react';
import Dialog from '@/components/Dialog';
import { refreshSongs } from '@/helpers';
import { useMainContext } from '@/utils/context';
import { backgrounds, fonts, usePreferences } from './usePreferences';

function ThemeButton({
  label,
  dark,
  toggle,
}: {
  label: string;
  dark: boolean;
  toggle: () => void;
}) {
  return (
    <div className={styles.control}>
      {label}
      <button
        type="button"
        className="outline"
        aria-label={`${label} dark mode`}
        aria-pressed={dark}
        onClick={toggle}
      >
        {dark ? <IconMoon /> : <IconSun />}
        {dark ? 'Dark' : 'Light'}
      </button>
    </div>
  );
}

function AppOptions() {
  const { pwa } = useMainContext();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  async function refresh() {
    setBusy(true);
    try {
      await refreshSongs();
    } catch {
      setBusy(false);
      setFailed(true);
    }
  }
  return (
    <section className={styles.options} aria-labelledby="offline-heading">
      <h3 id="offline-heading">App and offline storage</h3>
      {pwa.isInstallable && (
        <button type="button" onClick={pwa.installApp}>
          <IconDownload />
          Install app
        </button>
      )}
      {pwa.isUpdateAvailable && (
        <button type="button" onClick={pwa.updateApp}>
          <IconRefresh />
          Update app
        </button>
      )}
      <button type="button" disabled={busy} onClick={refresh}>
        <IconDatabase />
        {busy ? 'Clearing…' : 'Clear song cache'}
      </button>
      {failed && <p role="alert">Couldn’t clear the cache. Try again later.</p>}
    </section>
  );
}

export default function Settings({
  preferences,
  presenting,
  onClose,
}: {
  preferences: ReturnType<typeof usePreferences>;
  presenting: boolean;
  onClose: () => void;
}) {
  const {
    font,
    display,
    background,
    scale,
    libraryDark,
    projectionLight,
    change,
    resize,
    toggleLibrary,
    toggleProjection,
    reset,
  } = preferences;
  return (
    <Dialog title="Settings" onClose={onClose}>
      <label>
        Reading and projection font
        <select
          value={font}
          onChange={(e) => change({ font: e.target.value as keyof typeof fonts })}
        >
          {Object.keys(fonts).map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </label>
      <label>
        Titles and numbers
        <select
          value={display}
          onChange={(e) => change({ display: e.target.value as keyof typeof fonts })}
        >
          {Object.keys(fonts)
            .filter((name) => name !== 'Arial')
            .map((name) => (
              <option key={name}>{name}</option>
            ))}
        </select>
      </label>
      <div className={styles.control}>
        Text size
        <div className={styles.stepper}>
          <button
            type="button"
            aria-label="Smaller lyrics"
            disabled={scale <= 80}
            onClick={() => resize(-10)}
          >
            <IconMinus />
          </button>
          <output>{scale}%</output>
          <button
            type="button"
            aria-label="Larger lyrics"
            disabled={scale >= 150}
            onClick={() => resize(10)}
          >
            <IconPlus />
          </button>
        </div>
      </div>
      {!presenting && (
        <label className="background-choice">
          Library background
          <select
            value={background}
            onChange={(e) => change({ background: e.target.value as keyof typeof backgrounds })}
          >
            {Object.entries(backgrounds).map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
      )}
      <ThemeButton label="Library" dark={libraryDark} toggle={toggleLibrary} />
      <ThemeButton label="Projection" dark={!projectionLight} toggle={toggleProjection} />
      {!presenting && <AppOptions />}
      <div className="actions">
        <button type="button" onClick={reset}>
          Reset
        </button>
        <button type="button" className="primary" onClick={onClose}>
          Done
        </button>
      </div>
    </Dialog>
  );
}
