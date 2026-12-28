import styles from './Presentation.module.scss';
import { lyricLines } from './sections';

const plain = [
  [1, 1.34, 88],
  [1, 1.24, 94],
  [0.96, 1.24, 94],
  [0.92, 1.24, 94],
  [0.88, 1.24, 94],
  [0.86, 1.24, 94],
  [0.84, 1.24, 94],
];
// A tall screen starts with larger type. Leave room to fit a long verse
// before falling back to scrolling, with the same 17px minimum.
const portraitSizes = [...plain, [0.8, 1.24, 94], [0.76, 1.24, 94], [0.72, 1.24, 94]];
const paired = [
  [1, 1.28],
  [0.96, 1.24],
  [0.92, 1.24],
  [0.88, 1.24],
];

// Balanced lines can end far inside their wrapping box. Centre the widest
// rendered row, allowing for the voice labels on the left.
function columnWidth(probe: HTMLElement, gutter: number) {
  const range = document.createRange();
  const box = probe.getBoundingClientRect();
  let right = box.left;
  for (const line of probe.getElementsByClassName(styles.line)) {
    range.selectNodeContents(line);
    for (const rect of range.getClientRects()) right = Math.max(right, rect.right);
  }
  // Keep a pixel of rounding room so narrowing the column doesn't add a wrap.
  return Math.min(box.width, Math.ceil(right - box.left + gutter) + 1);
}

export function measureHymn(pane: HTMLElement, song: Song, target: number, portrait: boolean) {
  const voices = song.chorusParts ?? [];
  const texts = voices.length || !song.chorus ? song.verse : [...song.verse, song.chorus];
  const height = pane.clientHeight;
  // Reserve the same label space in verses as in call-and-response choruses.
  const gutter = voices.length ? target * 1.45 : 0;
  pane.style.setProperty('--voice-gutter', `${gutter}px`);

  // Lay out each distinct section once, using the same font and wrap rules as
  // the visible lyrics. The probe is removed before the browser paints.
  const probe = document.createElement('div');
  probe.className = `${styles.paper} ${styles.measure}`;
  function addGroup(text: string) {
    const group = document.createElement('div');
    for (const line of lyricLines(text)) {
      const row = document.createElement('div');
      row.className = styles.line;
      row.textContent = line;
      group.append(row);
    }
    probe.append(group);
    return group;
  }
  const groups = texts.map(addGroup);
  pane.append(probe);
  try {
    let best = '';
    let fewestWraps = Infinity;
    for (const [factor, spacing, width] of portrait ? portraitSizes : plain) {
      const fontSize = `${Math.max(17, target * factor)}px`;
      const lineHeight = String(spacing);
      Object.assign(probe.style, {
        fontSize,
        lineHeight,
        width: voices.length || portrait ? '94%' : `${width}%`,
      });
      const heights = groups.map((group) => group.getBoundingClientRect().height);
      if (Math.max(...heights) > height) continue;
      // In portrait, keep the requested size if the wrapped lyrics fit vertically.
      if (portrait) break;

      // Two long lines often read better as four balanced rows at full size.
      const leading = parseFloat(getComputedStyle(probe).lineHeight);
      const wraps = heights.reduce(
        (total, h, i) =>
          total + Math.max(0, Math.round(h / leading) - Math.max(4, groups[i].childElementCount)),
        0
      );
      if (wraps < fewestWraps) {
        best = probe.style.cssText;
        fewestWraps = wraps;
        if (!wraps) break;
      }
    }
    // If even the smallest setting overflows, keep that size and allow scrolling.
    if (best) probe.style.cssText = best;
    const tallest = Math.max(...groups.map((group) => group.getBoundingClientRect().height));
    // Responses share the verse column in portrait but keep their own scroll slots.
    if (portrait) voices.forEach((voice) => addGroup(voice.text));
    return {
      fontSize: probe.style.fontSize,
      lineHeight: probe.style.lineHeight,
      width: voices.length && !portrait ? '94%' : `${columnWidth(probe, gutter)}px`,
      marginTop: `${Math.max(0, (height - tallest) / 2)}px`,
    };
  } finally {
    probe.remove();
  }
}

// Paired responses keep their own vertical slots for scroll navigation.
export function fitPairs(paper: HTMLElement, height: number, target: number) {
  const pairs = Array.from(paper.querySelectorAll('[data-exchange]'));
  paper.style.marginTop = '0';
  for (const [factor, spacing] of paired) {
    paper.style.fontSize = `${Math.max(17, target * factor)}px`;
    paper.style.lineHeight = String(spacing);
    if (paper.getBoundingClientRect().height <= height) break;
    if (pairs.every((pair) => pair.getBoundingClientRect().height <= height / 2)) {
      paper.style.setProperty('--slot', `${height / 2}px`);
      break;
    }
  }
  const space = height - paper.getBoundingClientRect().height;
  paper.style.marginTop = `${Math.max(0, space / 2)}px`;
}
