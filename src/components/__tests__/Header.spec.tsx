import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SongsDB } from '@/data/songs';
import { renderApp } from '@/helpers/tests';

describe('Header', () => {
  afterEach(() => localStorage.clear());
  it('switches only the visible theme and preserves the current section', async () => {
    const user = userEvent.setup();
    renderApp('/song/1');
    const button = (name: string) => screen.getByRole('button', { name });
    const app = screen.getByRole('main').closest('[data-theme]');
    await user.click(button('Switch to dark mode'));
    expect(app).toHaveAttribute('data-theme', 'night');
    await user.click(button('Present'));
    await user.keyboard('{ArrowRight}');
    await user.click(button('Switch to light mode'));
    expect(app).toHaveAttribute('data-theme', 'light');
    expect(screen.getByRole('progressbar', { name: 'Hymn progress' })).toHaveAttribute(
      'aria-valuenow',
      '2'
    );
    await user.keyboard('n2');
    await user.click(button('Switch to dark mode'));
    expect(app).toHaveAttribute('data-theme', 'projection');
    expect(screen.getByRole('searchbox')).toHaveValue('2');
    await user.click(button('Browse hymns'));
    await user.click(button('Switch to light mode'));
    await user.click(button('Leave presentation'));
    expect(app).toHaveAttribute('data-theme', 'night');
    await user.click(button('Settings'));
    expect(button('Library dark mode')).toHaveAttribute('aria-pressed', 'true');
    expect(button('Projection dark mode')).toHaveAttribute('aria-pressed', 'false');
  });

  it('keeps the homepage, index and favourites links separate', async () => {
    const user = userEvent.setup();
    renderApp('/home', SongsDB, [1]);
    await user.click(screen.getByRole('link', { name: 'Favourites' }));
    expect(screen.getByText('1 favourite')).toBeInTheDocument();
    expect(screen.getByText(SongsDB[1].title)).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'Songs' }));
    expect(screen.getByText('5 hymns')).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'Hymns for All Times' }));
    expect(screen.getByRole('heading', { name: 'Hymns for All Times' })).toBeInTheDocument();
  });
  it('shows offline actions directly in library settings', async () => {
    const user = userEvent.setup();
    renderApp('/songs/index');
    await user.click(screen.getByRole('button', { name: 'Settings' }));
    expect(screen.getByRole('heading', { name: 'App and offline storage' })).toBeVisible();
    const clear = screen.getByRole('button', { name: 'Clear song cache' });
    expect(clear).toBeVisible();
    expect(clear.closest('details')).toBeNull();
  });
  it('adds Music to existing preferences and remembers the chosen library background', async () => {
    localStorage.setItem('hymnal-preferences', JSON.stringify({ scale: 120, font: 'Arial' }));
    const user = userEvent.setup();
    const app = renderApp('/songs/index');
    const library = screen.getByRole('main').closest('[data-background]');
    expect(library).toHaveAttribute('data-background', 'music');
    await user.click(screen.getByRole('button', { name: 'Settings' }));
    const background = screen.getByLabelText('Library background');
    expect(background).toHaveDisplayValue('Music');
    for (const [name, value] of [
      ['Endpapers', 'paper'],
      ['Plain', 'plain'],
      ['Stained glass', 'glass'],
    ]) {
      await user.selectOptions(background, name);
      expect(library).toHaveAttribute('data-background', value);
    }
    app.unmount();

    renderApp('/song/1');
    expect(screen.getByRole('main').closest('[data-background]')).toHaveAttribute(
      'data-background',
      'glass'
    );
    await user.click(screen.getByRole('button', { name: 'Settings' }));
    expect(screen.getByLabelText('Reading and projection font')).toHaveValue('Arial');
    expect(screen.getByText('120%')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByLabelText('Library background')).toHaveDisplayValue('Music');
  });
  it('keeps the two themes independent and saves the settings', async () => {
    const user = userEvent.setup();
    const app = renderApp();
    await user.click(screen.getByRole('button', { name: 'Settings' }));
    await user.click(screen.getByRole('button', { name: 'Library dark mode' }));
    expect(screen.getByRole('button', { name: 'Projection dark mode' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    await user.click(screen.getByRole('button', { name: 'Larger lyrics' }));
    await user.selectOptions(screen.getByLabelText('Reading and projection font'), 'Besley');
    await user.click(screen.getByRole('button', { name: 'Done' }));
    expect(screen.getByRole('main').closest('[data-theme]')).toHaveAttribute('data-theme', 'night');
    app.unmount();
    renderApp();
    await user.click(screen.getByRole('button', { name: 'Settings' }));
    expect(screen.getByLabelText('Reading and projection font')).toHaveValue('Besley');
    expect(screen.getByText('110%')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByText('100%')).toBeInTheDocument();
  });
});
