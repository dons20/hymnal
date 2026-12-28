// Each verse or chorus is a single scrollable section. Fit the actual rendered
// lines, keeping the chosen text size within a small range even on short screens.
const plain = [
  [1, 1.34, 88],
  [1, 1.24, 94],
  [0.96, 1.24, 94],
  [0.92, 1.24, 94],
  [0.88, 1.24, 94],
  [0.86, 1.24, 94],
  [0.84, 1.24, 94],
];
const paired = [
  [1, 1.28, 94],
  [0.96, 1.24, 94],
  [0.92, 1.24, 94],
  [0.88, 1.24, 94],
];

function fit(paper: HTMLElement, height: number, target: number) {
  const pairs = Array.from(paper.querySelectorAll('[data-exchange]'));
  paper.style.marginTop = '0';
  paper.style.removeProperty('--slot');
  let best = '';
  let wraps = Infinity;
  for (const [factor, spacing, width] of pairs.length ? paired : plain) {
    paper.style.fontSize = `${Math.max(17, target * factor)}px`;
    paper.style.lineHeight = String(spacing);
    paper.style.maxWidth = `${width}%`;
    const actual = paper.getBoundingClientRect().height;
    if (actual <= height) {
      if (pairs.length) break;
      // Prefer complete lines over a larger font that wraps a single word.
      const extra =
        Math.round(actual / parseFloat(getComputedStyle(paper).lineHeight)) -
        paper.childElementCount;
      if (extra < wraps) {
        best = paper.style.cssText;
        wraps = extra;
      }
      if (!extra) break;
    }
    if (pairs.length && pairs.every((pair) => pair.getBoundingClientRect().height <= height / 2)) {
      paper.style.setProperty('--slot', `${height / 2}px`);
      break;
    }
  }
  if (best) paper.style.cssText = best;
  const space = height - paper.getBoundingClientRect().height;
  paper.style.marginTop = `${Math.max(0, space / 2)}px`;
}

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
  let goal: number | null = null;
  let timer: number;
  const limit = () => pane.scrollHeight - pane.clientHeight;
  const lines = () => Array.from(paper.querySelectorAll('[data-line]'));

  function cancel() {
    goal = null;
    window.clearTimeout(timer);
  }

  function layout(scale: number, reset?: 'top' | 'bottom') {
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
    const stage = pane.parentElement!;
    const target =
      (Math.max(21, Math.min(stage.clientWidth * 0.041, stage.clientHeight * 0.075)) * scale) / 100;
    fit(paper, height, target);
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
