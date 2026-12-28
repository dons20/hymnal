import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { sectionsFor } from '@/components/Presentation/sections';
import { createViewport, scrollPosition } from '@/components/Presentation/viewport';
import { SongsDB } from '@/data/songs';
import { renderApp } from '@/helpers/tests';
import hymns from '@/static/hymns.json';

describe('Reader and presenter', () => {
  it.each(['/song/1', '/songs/1'])('renders a single-verse hymn and its chorus at %s', (path) => {
    renderApp(path, [{ ...SongsDB[0], verse: ['Verse'] }]);
    expect(screen.getByRole('heading')).toHaveTextContent(SongsDB[0].title);
    expect(screen.getByText('Chorus')).toBeInTheDocument();
    expect(screen.queryByText('Next hymn')).not.toBeInTheDocument();
  });
  it('keeps every A/B pair in one chorus per verse for hymn 133', () => {
    const sections = sectionsFor(hymns.songs[132]);
    expect(sections.map((s) => s.label)).toEqual([
      'Verse 1 of 3',
      'Chorus 1 of 3',
      'Verse 2 of 3',
      'Chorus 2 of 3',
      'Verse 3 of 3',
      'Chorus 3 of 3',
    ]);
    expect(sections[1].content).toHaveLength(4);
    expect(sections[1].content[0]).toHaveLength(2);
  });
  it('calculates progress relative to the scrollable distance', () => {
    const pane = document.createElement('div');
    Object.defineProperties(pane, { clientHeight: { value: 100 }, scrollHeight: { value: 400 } });
    expect(scrollPosition(pane)).toEqual({ above: false, below: true, fraction: 0, size: 0.25 });
    pane.scrollTop = 150;
    expect(scrollPosition(pane).fraction).toBe(0.5);
    pane.scrollTop = 300;
    expect(scrollPosition(pane)).toMatchObject({ above: true, below: false, fraction: 1 });
  });
  it('scrolls to the next exchange before advancing a section and reverses at the top', () => {
    const pane = document.createElement('div');
    const paper = document.createElement('div');
    pane.append(paper);
    Object.defineProperties(pane, { clientHeight: { value: 300 }, scrollHeight: { value: 600 } });
    pane.scrollTo = vi.fn(({ top }) => {
      pane.scrollTop = top;
    }) as typeof pane.scrollTo;
    for (const start of [0, 150, 300, 450]) {
      const pair = document.createElement('div');
      pair.dataset.exchange = '';
      pair.getBoundingClientRect = () => new DOMRect(0, start - pane.scrollTop, 600, 150);
      paper.append(pair);
    }
    const viewport = createViewport(pane, paper);
    expect(viewport.follow(-1)).toBe(false);
    expect(viewport.follow(1)).toBe(true);
    expect(pane.scrollTop).toBe(150);
    expect(viewport.follow(1)).toBe(true);
    expect(pane.scrollTop).toBe(300);
    expect(viewport.follow(1)).toBe(false);
    expect(viewport.follow(-1)).toBe(true);
    expect(pane.scrollTop).toBe(150);
    viewport.cancel();
  });

  it('tracks each verse and chorus and restarts the hymn from the chooser', async () => {
    const user = userEvent.setup();
    renderApp('/song/1', [{ ...SongsDB[0], verse: ['First', 'Second'], chorus: 'Refrain' }]);
    await user.click(screen.getByRole('button', { name: 'Present' }));
    const progress = screen.getByRole('progressbar', { name: 'Hymn progress' });
    expect(progress).toHaveAttribute('aria-valuemax', '4');
    expect(progress).toHaveAttribute('aria-valuenow', '1');
    await user.keyboard('{ArrowRight}');
    expect(progress).toHaveAttribute('aria-valuetext', 'Section 2 of 4');
    await user.keyboard('{ArrowRight}{ArrowRight}');
    expect(progress).toHaveAttribute('aria-valuenow', '4');
    await user.keyboard('{ArrowLeft}');
    expect(progress).toHaveAttribute('aria-valuenow', '3');
    await user.keyboard('{ArrowRight}{PageDown}');
    expect(screen.getByRole('searchbox')).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Restart hymn 1' }));
    expect(screen.getByText('Verse 1 of 2')).toBeInTheDocument();
    expect(progress).toHaveAttribute('aria-valuenow', '1');
    await user.keyboard('{ArrowRight}n{PageUp}');
    expect(progress).toHaveAttribute('aria-valuenow', '1');
  });

  it('switches hymns by number without opening the controls', async () => {
    const user = userEvent.setup();
    renderApp('/song/1', [{ ...SongsDB[0], verse: ['Verse'], chorus: '' }, SongsDB[1]]);
    await user.click(screen.getByRole('button', { name: 'Present' }));
    await user.keyboard('n999');
    expect(screen.getByRole('searchbox')).toHaveValue('2');
    await user.keyboard('{Enter}');
    expect(screen.getByRole('main', { name: 'Hymn projection' })).toHaveTextContent(
      SongsDB[1].title
    );
    await user.click(screen.getByRole('button', { name: 'Leave presentation' }));
    expect(screen.getByRole('heading')).toHaveTextContent(SongsDB[1].title);
  });
});
