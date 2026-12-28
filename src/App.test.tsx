import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SongsDB } from '@/data/songs';
import { renderApp } from '@/helpers/tests';

describe('Library routes', () => {
  it.each(['/', '/home', '/home/'])('opens the homepage at %s', (path) => {
    renderApp(path);
    expect(screen.getByRole('heading', { name: 'Hymns for All Times' })).toBeInTheDocument();
    expect(screen.getByRole('searchbox')).toHaveAttribute(
      'placeholder',
      'Search hymns and songs...'
    );
    const browse = screen.getByRole('link', { name: 'Browse All Songs' });
    expect(browse).toHaveAttribute('href', '/songs/index');
    expect(browse.querySelector('svg')).toBeNull();
    expect(screen.queryByRole('banner')).not.toBeInTheDocument();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });
  it('opens an exact number from home and restores the search on return', async () => {
    const user = userEvent.setup();
    renderApp();
    await user.keyboard('999');
    expect(screen.getByRole('searchbox')).toHaveValue('5');
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    await user.keyboard('{Enter}');
    expect(screen.getByRole('heading')).toHaveTextContent(SongsDB[4].title);
    await user.click(screen.getByRole('button', { name: 'Home' }));
    expect(screen.getByRole('searchbox')).toHaveValue('5');
  });
  it('takes a text search from home to the full index', async () => {
    const user = userEvent.setup();
    renderApp();
    await user.type(screen.getByRole('searchbox'), 'redeemed{Enter}');
    expect(screen.getByRole('searchbox')).toHaveValue('redeemed');
    expect(screen.getByRole('button', { name: 'Filters' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Songs' })).toHaveAttribute('aria-current', 'page');
  });
  it.each(['/songs', '/songs/index'])('opens the index at %s', (path) => {
    renderApp(path);
    expect(screen.getByRole('list')).toBeInTheDocument();
    expect(screen.getByText('5 hymns')).toBeInTheDocument();
  });
  it('keeps the library frame in place and only replaces the page on navigation', async () => {
    const user = userEvent.setup();
    renderApp('/songs/index');
    const header = screen.getByRole('banner');
    const index = screen.getByRole('main');
    const frame = index.parentElement;

    await user.keyboard('2');
    expect(screen.getByRole('main')).toBe(index);
    await user.keyboard('{Enter}');
    const reader = screen.getByRole('main');
    expect(reader).not.toBe(index);
    expect(reader.parentElement).toBe(frame);
    await user.click(screen.getByRole('link', { name: 'Next hymn' }));
    expect(screen.getByRole('main')).not.toBe(reader);
    expect(screen.getByRole('main').parentElement).toBe(frame);
    await user.click(screen.getByRole('button', { name: 'Hymns' }));
    expect(screen.getByRole('searchbox')).toHaveValue('2');
    await user.click(screen.getByRole('link', { name: 'Favourites' }));
    expect(screen.getByRole('main').parentElement).toBe(frame);
    expect(screen.getByRole('banner')).toBe(header);
  });
  it('supports old search links and returns to the same results from the reader', async () => {
    const user = userEvent.setup();
    renderApp('/search?query=2');
    expect(screen.getByRole('searchbox')).toHaveValue('2');
    await user.click(screen.getByText(SongsDB[1].title));
    expect(screen.getByRole('heading')).toHaveTextContent(SongsDB[1].title);
    await user.click(screen.getByRole('button', { name: 'Hymns' }));
    expect(screen.getByRole('searchbox')).toHaveValue('2');
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
  });
  it('redirects invalid hymn links to the library', () => {
    renderApp('/song/invalid');
    expect(screen.getByText('5 hymns')).toBeInTheDocument();
  });
});
