import { fitPairs, measureHymn } from './layout';

export function scrollPosition(pane: HTMLElement) {
  const visible = pane.clientHeight;
  const total = pane.scrollHeight;
  const end = total - visible;
  const above = pane.scrollTop > 1;
  const below = pane.scrollTop < end - 1;
  const fraction = !above ? 0 : !below ? 1 : pane.scrollTop / end;
  const size = total ? Math.max(0.06, Math.min(0.94, visible / total)) : 1;
  return { above, below, fraction, size };
}

export function createViewport(pane: HTMLElement, paper: HTMLElement) {
  let lineHeight = 32;
  let measuredSong: Song | undefined;
  let column: ReturnType<typeof measureHymn>;
  let goal: number | null = null;
  let timer: number;
  const limit = () => pane.scrollHeight - pane.clientHeight;
  const lines = () => Array.from(paper.querySelectorAll('[data-line]'));

  function cancel() {
    goal = null;
    window.clearTimeout(timer);
  }

  function layout(song: Song, scale: number, reset?: 'top' | 'bottom') {
    const height = pane.clientHeight;
    if (!height) return;
    // Preserve the top visible line when a projector changes resolution or fonts load.
    const top = pane.getBoundingClientRect().top;
    const end = limit() > 1 && pane.scrollTop >= limit() - 1;
    const anchor =
      !reset && pane.scrollTop > 1
        ? lines().find((line) => line.getBoundingClientRect().bottom > top + 1)
        : undefined;
    const offset = anchor ? (anchor.getBoundingClientRect().top - top) / lineHeight : 0;
    cancel();
    pane.scrollTop = 0;
    const { clientWidth: width, clientHeight: stageHeight } = pane.parentElement!;
    const portrait = stageHeight >= width;
    const size = portrait
      ? Math.min(width * 0.054, stageHeight * 0.041)
      : Math.min(width * 0.041, stageHeight * 0.075);
    const target = (Math.max(21, size) * scale) / 100;
    // Navigation reuses the column. Resize, font and scale changes remeasure it.
    if (!reset || song !== measuredSong) {
      column = measureHymn(pane, song, target, portrait);
      measuredSong = song;
    }
    paper.style.removeProperty('--slot');
    if (paper.dataset.paired === 'true') {
      paper.style.width = column.width;
      fitPairs(paper, height, target);
    } else {
      Object.assign(paper.style, column);
    }
    lineHeight = parseFloat(getComputedStyle(paper).lineHeight);
    if (reset === 'bottom' || (!reset && end)) pane.scrollTop = limit();
    else if (anchor) {
      pane.scrollTop = anchor.getBoundingClientRect().top - top - offset * lineHeight;
    }
  }

  function scroll(top: number) {
    goal = Math.max(0, Math.min(limit(), top));
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    pane.scrollTo({ top: goal, behavior: reduced ? 'instant' : 'smooth' });
    window.clearTimeout(timer);
    timer = window.setTimeout(cancel, 450);
  }

  function moveLines(count: number) {
    const y = goal ?? pane.scrollTop;
    const origin = pane.getBoundingClientRect().top - pane.scrollTop;
    const starts: number[] = [];
    for (const line of lines()) {
      const rect = line.getBoundingClientRect();
      for (let n = 0; n < Math.round(rect.height / lineHeight); n++) {
        starts.push(rect.top - origin + n * lineHeight);
      }
    }
    const nearest = starts.reduce(
      (best, pos, i) => (Math.abs(pos - y) < Math.abs(starts[best] - y) ? i : best),
      0
    );
    const dest = nearest + count;
    scroll(dest < 0 ? 0 : (starts[dest] ?? limit()));
  }

  // Consume the click while there is more to read. Only hand off to section
  // navigation once the current scroll has reached its boundary.
  function follow(direction: number) {
    const pos = pane.scrollTop;
    if (goal !== null && Math.abs(pos - goal) > 1) return true;
    const forward = direction > 0;
    if (forward ? pos >= limit() - 1 : pos <= 1) return false;

    const rows = Math.max(1, Math.min(4, Math.floor(pane.clientHeight / lineHeight / 2)));
    const origin = pane.getBoundingClientRect().top - pos;
    const stops = Array.from(
      paper.querySelectorAll('[data-exchange]'),
      (pair) => pair.getBoundingClientRect().top - origin
    );
    const next = forward
      ? stops.find((x) => x > pos + lineHeight * 0.45)
      : stops.reverse().find((x) => x < pos - lineHeight * 0.45);
    const destination = Math.max(0, Math.min(limit(), next ?? (forward ? limit() : 0)));
    const maxStep = Math.max(lineHeight, pane.clientHeight - 1.6 * lineHeight);
    if (!stops.length || Math.abs(destination - pos) > maxStep) moveLines(direction * rows);
    else scroll(destination);
    return true;
  }
  return { layout, moveLines, follow, scroll, cancel };
}
