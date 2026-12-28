import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { indexSongs, search } from '@/components/Songs/search';
import { numberedSongs } from '@/data/catalogue';
import { SongsDB } from '@/data/songs';
import { saveFavourite } from '@/helpers';
import { renderApp } from '@/helpers/tests';
import hymns from '@/static/hymns.json';

vi.mock('@/helpers', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/helpers')>()),
  saveFavourite: vi.fn(),
}));

describe('Hymn index', () => {
  it('lists duplicate lyrics once while keeping every book number searchable', () => {
    const songs = numberedSongs(hymns.songs);
    expect(songs.map((song) => song.number)).toEqual(Array.from({ length: 455 }, (_, i) => i + 1));
    const index = indexSongs(songs);
    const browse = search(index, '');
    expect(browse).toHaveLength(454);
    const lyrics = browse.map(({ song }) =>
      JSON.stringify([song.verse, song.chorus, song.chorusParts])
    );
    expect(new Set(lyrics).size).toBe(browse.length);
    expect(search(index, 'Just when I need Him').map(({ song }) => song.number)).toEqual([444]);
    for (const number of [444, 449]) {
      const results = search(index, String(number));
      expect(results).toHaveLength(1);
      expect(results[0].song).toMatchObject({
        number,
        title: 'Just when I need Him most',
        author: 'William C. Poole',
      });
    }
  });

  it('shares a single heart across both numbers and honours both old favourite keys', async () => {
    const user = userEvent.setup();
    const songs = numberedSongs(hymns.songs);
    renderApp('/songs/favourites', songs, [448]);
    expect(screen.getByText('1 favourite')).toBeInTheDocument();
    expect(screen.getByText('Also hymn 449')).toBeInTheDocument();
    await user.keyboard('449{Enter}');
    expect(screen.getByText(/Also hymn 444/)).toBeInTheDocument();
    const heart = screen.getByRole('button', { name: 'Favourite hymn 449' });
    expect(heart).toHaveAttribute('aria-pressed', 'true');
    await user.click(heart);
    expect(saveFavourite).toHaveBeenCalledWith(448, false);
    expect(saveFavourite).toHaveBeenCalledWith(443, false);
    await user.click(heart);
    expect(saveFavourite).toHaveBeenCalledWith(443, true);
    await user.click(screen.getByRole('button', { name: 'Favourites' }));
    await user.clear(screen.getByRole('searchbox'));
    expect(screen.getByRole('button', { name: 'Favourite hymn 444' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
  });

  it('matches exact numbers and clamps to the final hymn', async () => {
    const user = userEvent.setup();
    renderApp('/songs/index');
    await user.keyboard('999');
    expect(screen.getByRole('searchbox')).toHaveValue('5');
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    await user.keyboard('{Enter}');
    expect(screen.getByRole('heading')).toHaveTextContent(SongsDB[4].title);
  });
  it('applies letter filters, then clears them', async () => {
    const user = userEvent.setup();
    renderApp('/songs/index');
    await user.click(screen.getByRole('button', { name: 'Filters' }));
    await user.selectOptions(screen.getByLabelText('Title starts with'), 'r');
    await user.click(screen.getByRole('button', { name: 'Apply' }));
    expect(screen.getByText('1 hymn filtered')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Filters' }));
    await user.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(screen.getByText('5 hymns')).toBeInTheDocument();
  });
  it('uses zero-based favourites in both the reader and index', async () => {
    const user = userEvent.setup();
    renderApp('/songs/index');
    await user.click(screen.getByRole('button', { name: 'Favourite hymn 2' }));
    expect(saveFavourite).toHaveBeenCalledWith(1, true);
    await user.click(screen.getByRole('link', { name: 'Favourites' }));
    await user.click(screen.getByText(SongsDB[1].title));
    const heart = screen.getByRole('button', { name: 'Favourite hymn 2' });
    expect(heart).toHaveAttribute('aria-pressed', 'true');
    await user.click(heart);
    expect(saveFavourite).toHaveBeenCalledWith(1, false);
    await user.click(screen.getByRole('button', { name: 'Favourites' }));
    expect(screen.getByText('No favourites yet')).toBeInTheDocument();
  });
  it('keeps numeric matches exact when filtering by range and favourites', () => {
    const index = indexSongs([1, 11, 101, 110].map((number) => ({ ...SongsDB[0], number })));
    expect(search(index, '1').map((r) => r.song.number)).toEqual([1]);
    expect(
      search(index, '', { range: '1', favourites: [0, 100] }).map((r) => r.song.number)
    ).toEqual([101]);
  });

  it('ranks exact titles, prefix, partial title and lyric matches in order', () => {
    const songs = ['The Hill', 'Over the Rock', 'Rock of Ages', 'Rock'].map((title, i) => ({
      number: i + 1,
      title,
      verse: ["the ròck's top"],
      chorus: '',
    }));
    const index = indexSongs(songs);
    const results = search(index, 'rock');
    expect(results.map((item) => item.song.number)).toEqual([4, 3, 2, 1]);
    expect(results[3].line).toBe(songs[0].verse[0]);
    expect(search(index, 'rocks top', { favourites: [0] })).toHaveLength(1);
    expect(search(index, '0')).toHaveLength(0);
  });
});
