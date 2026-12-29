import { readFileSync } from 'node:fs';
import path from 'node:path';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from '@/helpers/tests';
import { applyChromeColors, isHomePath } from './chrome';

const html = readFileSync(path.join(process.cwd(), 'index.html'), 'utf8');
const inlineScript = html.match(/<script id="chrome-colors">([\s\S]*?)<\/script>/)![1];

const root = document.documentElement;
const themeColor = () =>
  document.querySelector('meta[name="theme-color"]')!.getAttribute('content');

describe('chrome colours', () => {
  beforeEach(() => {
    document.head.innerHTML = '<meta name="theme-color" content="" />';
    root.removeAttribute('style');
    localStorage.clear();
  });

  it.each([
    ['/', 'dark'],
    ['/home', 'light'],
    ['/home/', 'dark'],
    ['/songs/index', 'dark'],
    ['/song/1', 'light'],
  ])('index.html script matches the app on %s (%s)', (pathname, scheme) => {
    window.history.replaceState(null, '', pathname);
    localStorage.setItem('mantine-color-scheme-value', scheme);
    new Function(inlineScript)();
    const beforePaint = [themeColor(), root.style.backgroundColor];
    expect(themeColor()).toMatch(/^#/);
    expect(root).toHaveAttribute('data-mantine-color-scheme', scheme);

    applyChromeColors(isHomePath(pathname) ? 'home' : 'library', scheme === 'dark');
    expect(beforePaint).toEqual([themeColor(), root.style.backgroundColor]);
  });

  it('matches the fixed Android bottom bar to the night home page', () => {
    const config = readFileSync(path.join(process.cwd(), 'vite.config.mjs'), 'utf8');
    applyChromeColors('home', true);
    const canvas = root.style.backgroundColor;
    root.style.backgroundColor = config.match(/theme_color: '(#\w+)'/)![1];
    expect(root.style.backgroundColor).toBe(canvas);
  });

  it('follows the current page and presentation mode', async () => {
    const user = userEvent.setup();
    renderApp('/song/1');
    expect(themeColor()).toBe('#f8fafd');
    await user.click(screen.getAllByRole('button', { name: /present/i })[0]);
    expect(themeColor()).toBe('#0a2147');
  });
});
