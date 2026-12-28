import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import styles from './Presentation.module.scss';
import { IconChevronDown, IconChevronRight } from '@tabler/icons-react';
import { useWindowEvent } from '@mantine/hooks';
import { usePreferences } from '@/components/Settings/usePreferences';
import ThemeToggle from '@/components/ThemeToggle';
import Controls from './Controls';
import Lyrics from './Lyrics';
import NextHymn from './NextHymn';
import { sectionsFor } from './sections';
import TopBar, { SongTitle } from './TopBar';
import { useControls } from './useControls';
import { useViewport } from './useViewport';
import { useWakeLock } from './useWakeLock';

type Props = {
  initialSong: Song;
  preferences: ReturnType<typeof usePreferences>;
  fullscreen: boolean;
  toggleFullscreen: () => void;
  onLeave: (song: Song) => void;
  settingsOpen: boolean;
  onSettings: () => void;
};

export default function Presentation({
  initialSong,
  preferences,
  fullscreen,
  toggleFullscreen,
  onLeave,
  settingsOpen,
  onSettings,
}: Props) {
  const [song, setSong] = useState(initialSong);
  const [choosing, setChoosing] = useState(false);
  const [position, setPosition] = useState({ index: 0, fromEnd: false });
  const sections = useMemo(() => sectionsFor(song), [song]);
  const { index } = position;
  const section = sections[index];
  const stage = useRef<HTMLElement>(null);
  const controls = useControls(stage);
  const { pane, paper, viewport, progress, update } = useViewport(
    song,
    position,
    preferences.scale,
    preferences.font
  );
  const { above, below, fraction, size } = progress;
  const percent = Math.round(100 * fraction);
  const pointer = useRef<{ x: number; y: number; top: number } | null>(null);
  const lastClick = useRef(-Infinity);
  useWakeLock(fullscreen);

  useLayoutEffect(() => {
    if (!choosing && !settingsOpen) stage.current?.focus({ preventScroll: true });
  }, [choosing, settingsOpen]);

  function choose() {
    controls.hide();
    setChoosing(true);
  }
  function start(next: Song) {
    setSong(next);
    setPosition({ index: 0, fromEnd: false });
    setChoosing(false);
  }
  function go(next: number, fromEnd = false) {
    if (next >= sections.length) choose();
    else if (next >= 0) setPosition({ index: next, fromEnd });
  }
  function follow(direction: number) {
    if (!viewport.current?.follow(direction)) go(index + direction, direction < 0);
  }

  useWindowEvent('keydown', (event) => {
    if (settingsOpen || choosing || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'Tab' && !controls.visible) {
      event.preventDefault();
      controls.reveal(true);
      return;
    }
    if (
      event.code === 'Space' &&
      !(event.target instanceof Element && event.target.closest('button'))
    ) {
      event.preventDefault();
      if (!event.repeat) follow(event.shiftKey ? -1 : 1);
      return;
    }
    const actions: Record<string, () => void> = {
      ArrowRight: () => go(index + 1),
      ArrowLeft: () => go(index - 1),
      ArrowDown: () => viewport.current?.moveLines(2),
      ArrowUp: () => viewport.current?.moveLines(-2),
      Home: () => viewport.current?.scroll(0),
      End: () => viewport.current?.scroll(Infinity),
      PageDown: () => follow(1),
      PageUp: () => follow(-1),
      '+': () => preferences.resize(10),
      '=': () => preferences.resize(10),
      '-': () => preferences.resize(-10),
      t: preferences.toggleProjection,
      n: choose,
      f: toggleFullscreen,
      Escape: () => onLeave(song),
    };
    if (!Object.hasOwn(actions, event.key)) return;
    event.preventDefault();
    if (!event.repeat || ['ArrowUp', 'ArrowDown'].includes(event.key)) actions[event.key]();
  });

  // Ignore clicks synthesized after a scroll, pinch, swipe, or double click.
  useWindowEvent('click', (event) => {
    if (!(event.target instanceof Element) || !stage.current?.contains(event.target)) return;
    const origin = pointer.current;
    pointer.current = null;
    if (!origin || event.target.closest('button, #controlBar')) return;
    if (
      Math.hypot(event.clientX - origin.x, event.clientY - origin.y) > 8 ||
      Math.abs(pane.current!.scrollTop - origin.top) > 4
    ) {
      return;
    }
    // A tap on Present may be counted as the first click at this location.
    if (event.detail > 1 && event.timeStamp - lastClick.current < 220) return;
    lastClick.current = event.timeStamp;
    const rect = stage.current.getBoundingClientRect();
    follow(event.clientX >= rect.left + rect.width / 2 ? 1 : -1);
  });

  const themeToggle = (
    <ThemeToggle dark={!preferences.projectionLight} onToggle={preferences.toggleProjection} />
  );
  return (
    <>
      <main
        className={styles.stage}
        data-still={controls.still}
        ref={stage}
        tabIndex={-1}
        aria-label="Hymn projection"
        inert={choosing}
        aria-hidden={choosing}
        onPointerMove={controls.track}
        onPointerLeave={controls.leaveBottom}
        onPointerDown={(event) => {
          pointer.current = null;
          if (
            !event.isPrimary ||
            event.button !== 0 ||
            (event.target as Element).closest('button, #controlBar')
          ) {
            return;
          }
          controls.hide();
          pointer.current = { x: event.clientX, y: event.clientY, top: pane.current!.scrollTop };
        }}
        onPointerCancel={() => {
          pointer.current = null;
        }}
        onPointerUp={(event) => {
          const startPoint = pointer.current;
          if (!startPoint || event.pointerType === 'mouse') return;
          const dx = event.clientX - startPoint.x;
          const dy = event.clientY - startPoint.y;
          if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.8) {
            pointer.current = null;
            go(index + (dx < 0 ? 1 : -1));
          }
        }}
        onWheel={(event) => {
          const element = pane.current!;
          if (event.ctrlKey || element.contains(event.target as Node)) return;
          viewport.current?.cancel();
          element.scrollTop +=
            event.deltaY *
            (event.deltaMode === 1
              ? parseFloat(getComputedStyle(paper.current!).lineHeight)
              : event.deltaMode === 2
                ? element.clientHeight
                : 1);
        }}
      >
        <TopBar themeToggle={themeToggle} onLeave={() => onLeave(song)}>
          <SongTitle song={song} />
          <div
            className={styles.progress}
            role="progressbar"
            aria-label="Hymn progress"
            aria-valuemax={sections.length}
            aria-valuenow={index + 1}
            aria-valuetext={`Section ${index + 1} of ${sections.length}`}
          >
            {sections.map((_, i) => (
              <span key={i} data-filled={i <= index} />
            ))}
          </div>
        </TopBar>
        <div
          ref={pane}
          onScroll={update}
          className={styles.pane}
          data-above={above}
          data-below={below}
          tabIndex={-1}
        >
          <div ref={paper} className={styles.paper} data-paired={Array.isArray(section.content)}>
            <div key={index} className={styles.section}>
              <Lyrics content={section.content} />
            </div>
          </div>
        </div>
        {(above || below) && (
          <div
            className={styles.position}
            role="progressbar"
            aria-label="Scroll position in this section"
            aria-valuenow={percent}
            aria-valuetext={
              !above ? 'Top of section' : !below ? 'End of section' : `${percent}% scrolled`
            }
          >
            <span style={{ height: `${size * 100}%`, top: `${fraction * (1 - size) * 100}%` }} />
          </div>
        )}
        <div className={styles.metadata}>
          <span className={styles.caption} aria-live="polite">
            <span key={index} className={styles.section}>
              {section.label}
            </span>
          </span>
          {(above || below) && (
            <button
              type="button"
              className={styles.cue}
              aria-label={below ? 'Reveal more lyrics' : 'Advance'}
              onClick={(e) => {
                if (e.detail < 2) follow(1);
              }}
            >
              {below ? <IconChevronDown /> : <IconChevronRight />}
            </button>
          )}
        </div>
        <Controls
          controls={controls}
          sections={sections}
          index={index}
          go={go}
          choose={choose}
          fullscreen={fullscreen}
          toggleFullscreen={toggleFullscreen}
          onSettings={() => {
            controls.hide();
            onSettings();
          }}
        />
      </main>
      {choosing && (
        <NextHymn
          song={song}
          themeToggle={themeToggle}
          onLeave={() => onLeave(song)}
          onStart={start}
        />
      )}
    </>
  );
}
