import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SongsDB } from '@/data/songs';
import { renderApp } from '@/helpers/tests';

describe('Library routes', () => {
  it.each(['/', '/home', '/songs', '/songs/index'])('opens the index at %s', (path) => {
    renderApp(path);
    expect(screen.getByRole('list')).toBeInTheDocument();
    expect(screen.getByText('5 hymns')).toBeInTheDocument();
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
