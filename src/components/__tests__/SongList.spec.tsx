import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { indexSongs, search } from '@/components/Songs/search';
import { SongsDB } from '@/data/songs';
import { saveFavourite } from '@/helpers';
import { renderApp } from '@/helpers/tests';
import hymns from '@/static/hymns.json';

vi.mock('@/helpers', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/helpers')>()),
  saveFavourite: vi.fn(),
}));

describe('Hymn index', () => {
  it('contains one complete copy of hymn 444 and a continuous, unique catalogue', () => {
    const { songs } = hymns;
    expect(songs.map(({ number }) => number)).toEqual(Array.from({ length: 454 }, (_, i) => i + 1));
    const lyrics = songs.map((song) => JSON.stringify([song.verse, song.chorus, song.chorusParts]));
    expect(new Set(lyrics).size).toBe(songs.length);
    const index = indexSongs(songs);
    const matches = search(index, 'Just when I need Him');
    expect(matches).toHaveLength(1);
    expect(matches[0].song).toMatchObject({
      number: 444,
      title: 'Just when I need Him most',
      author: 'William C. Poole',
      chorus: expect.stringMatching(/\S/),
    });
    expect(matches[0].song.verse).toHaveLength(4);
    expect(search(index, '449')[0].song.title).toBe('Just a closer walk with thee');
    expect(search(index, '455')).toHaveLength(0);
  });

  it('uses the revised numbers in the reader and next hymn entry', async () => {
    const user = userEvent.setup();
    renderApp('/song/448', hymns.songs);
    await user.click(screen.getByRole('link', { name: 'Next hymn' }));
    expect(screen.getByRole('heading')).toHaveTextContent('Just a closer walk with thee');
    await user.click(screen.getByRole('button', { name: 'Present' }));
    await user.keyboard('n455');
    expect(screen.getByRole('searchbox')).toHaveValue('454');
    await user.keyboard('{Enter}');
    expect(screen.getByRole('main', { name: 'Hymn projection' })).toHaveTextContent(
      'O God, our help in ages past'
    );
    await user.click(screen.getByRole('button', { name: 'Leave presentation' }));
    expect(screen.queryByRole('link', { name: 'Next hymn' })).not.toBeInTheDocument();
  });

  it('keeps a bookmark for the former last hymn working', () => {
    renderApp('/song/455', hymns.songs);
    expect(screen.getByRole('heading')).toHaveTextContent('O God, our help in ages past');
    expect(screen.getByRole('button', { name: 'Favourite hymn 454' })).toBeInTheDocument();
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
