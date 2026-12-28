import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SongsDB } from '@/data/songs';
import { renderApp } from '@/helpers/tests';

describe('Header', () => {
  afterEach(() => localStorage.clear());
  it('keeps the homepage, index and favourites links separate', async () => {
    const user = userEvent.setup();
    renderApp('/home', SongsDB, [1]);
    await user.click(screen.getByRole('link', { name: 'Favourites' }));
    expect(screen.getByText('1 favourite')).toBeInTheDocument();
    expect(screen.getByText(SongsDB[1].title)).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'Index' }));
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
