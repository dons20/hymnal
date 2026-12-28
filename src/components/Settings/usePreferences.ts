import { CSSProperties } from 'react';
import { useComputedColorScheme, useMantineColorScheme } from '@mantine/core';
import { useLocalStorage } from '@mantine/hooks';

export const fonts = {
  'Atkinson Hyperlegible Next': 'var(--body-font)',
  Besley: '"Besley Variable", serif',
  Arial: 'Arial, sans-serif',
  'System default': 'system-ui, sans-serif',
};

export const backgrounds = {
  music: 'Music',
  paper: 'Endpapers',
  glass: 'Stained glass',
  plain: 'Plain',
};

type Preferences = {
  font: keyof typeof fonts;
  display: keyof typeof fonts;
  background: keyof typeof backgrounds;
  scale: number;
  projectionLight: boolean;
};

const defaults: Preferences = {
  font: 'Atkinson Hyperlegible Next',
  display: 'Besley',
  background: 'music',
  scale: 100,
  projectionLight: false,
};

export function usePreferences() {
  const [stored, save] = useLocalStorage<Partial<Preferences>>({
    key: 'hymnal-preferences',
    defaultValue: defaults,
    getInitialValueInEffect: false,
  });
  // Keep saved choices when a new preference is added.
  const settings = { ...defaults, ...stored };
  const { setColorScheme } = useMantineColorScheme();
  const libraryDark = useComputedColorScheme('light') === 'dark';
  const change = (patch: Partial<Preferences>) => save({ ...settings, ...patch });
  return {
    ...settings,
    libraryDark,
    change,
    resize: (step: number) => change({ scale: Math.max(80, Math.min(150, settings.scale + step)) }),
    toggleLibrary: () => setColorScheme(libraryDark ? 'light' : 'dark'),
    toggleProjection: () => change({ projectionLight: !settings.projectionLight }),
    reset: () => {
      save(defaults);
      setColorScheme('light');
    },
    style: {
      '--reading': fonts[settings.font],
      '--header-font': fonts[settings.display],
      '--weight': settings.font === 'Besley' ? 500 : 600,
      '--size': settings.scale / 100,
    } as CSSProperties,
  };
}
