/**
 * Colours for the area around the app: the system bars and the page canvas behind it.
 *
 * `bar` feeds the `theme-color` meta tag and matches the top of the screen.
 * `canvas` is the `<html>` background and matches the bottom of the screen.
 *
 * Chrome on Android ignores both for the bottom bar of an installed app. It uses the manifest's
 * fixed `theme_color`, so that matches the bottom of the night home page.
 *
 * These follow the tokens in index.scss and the gradients in Home.module.scss. The inline
 * script in index.html repeats the home and library values so they apply before first paint.
 * chrome.spec.ts fails if that script gets out of step.
 */
const chromeColors = {
  home: {
    light: { bar: '#e3f2fd', canvas: '#90caf9' },
    dark: { bar: '#0d2f5c', canvas: '#0a1929' },
  },
  library: {
    light: { bar: '#f8fafd', canvas: '#ffffff' },
    dark: { bar: '#27272b', canvas: '#1d1d20' },
  },
  presentation: {
    light: { bar: '#ffffff', canvas: '#ffffff' },
    dark: { bar: '#0a2147', canvas: '#0a2147' },
  },
};

export type Screen = keyof typeof chromeColors;

export const isHomePath = (pathname: string) => /^\/(home\/?)?$/.test(pathname);

export function applyChromeColors(screen: Screen, dark: boolean) {
  const { bar, canvas } = chromeColors[screen][dark ? 'dark' : 'light'];
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bar);
  document.documentElement.style.backgroundColor = canvas;
}
