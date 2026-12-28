import { useLayoutEffect, useRef } from 'react';
import styles from './Presentation.module.scss';
import {
  IconAdjustments,
  IconChevronLeft,
  IconChevronRight,
  IconChevronUp,
  IconMaximize,
  IconMinimize,
  IconPlayerSkipForward,
  IconX,
} from '@tabler/icons-react';
import { Section } from './sections';
import { useControls } from './useControls';

type Props = {
  controls: ReturnType<typeof useControls>;
  sections: Section[];
  index: number;
  go: (index: number) => void;
  choose: () => void;
  onLeave: () => void;
  onSettings: () => void;
  fullscreen: boolean;
  toggleFullscreen: () => void;
};

export default function Controls({
  controls,
  sections,
  index,
  go,
  choose,
  onLeave,
  onSettings,
  fullscreen,
  toggleFullscreen,
}: Props) {
  const tabs = useRef<HTMLElement>(null);
  const fullLabel = fullscreen ? 'Exit full screen' : 'Full screen';
  const canFullscreen =
    document.fullscreenEnabled || 'webkitRequestFullscreen' in document.documentElement;
  const last = index === sections.length - 1;
  useLayoutEffect(() => {
    const nav = tabs.current!;
    const active = nav.children[index] as HTMLElement;
    nav.scrollLeft +=
      active.getBoundingClientRect().left -
      nav.getBoundingClientRect().left -
      (nav.clientWidth - active.offsetWidth) / 2;
  }, [index, sections, fullscreen]);

  return (
    <>
      <button
        type="button"
        className={styles.reveal}
        aria-label="Show presentation controls"
        aria-controls="controlBar"
        aria-expanded={controls.visible}
        inert={controls.visible}
        onClick={(e) => controls.reveal(e.detail === 0)}
      >
        <span>
          <IconChevronUp />
        </span>
      </button>
      <div
        ref={controls.dock}
        id="controlBar"
        className={styles.dock}
        inert={!controls.visible}
        onBlur={controls.afterBlur}
        onPointerUp={controls.afterClick}
      >
        <button
          type="button"
          aria-label="Leave presentation"
          title="Leave presentation"
          onClick={onLeave}
        >
          <IconX />
        </button>
        <button
          type="button"
          aria-label="Previous section"
          title="Previous section (←)"
          disabled={!index}
          onClick={() => go(index - 1)}
        >
          <IconChevronLeft />
        </button>
        <nav className={styles.tabs} ref={tabs} aria-label="Sections">
          {sections.map((section, i) => (
            <button
              type="button"
              key={i}
              aria-current={index === i ? 'step' : undefined}
              title={section.label}
              aria-label={section.label}
              data-chorus={section.chorus}
              onClick={() => go(i)}
            >
              {section.chorus ? 'C' : section.verse}
            </button>
          ))}
        </nav>
        <button
          type="button"
          aria-label={last ? 'Choose next hymn' : 'Next section'}
          title={last ? 'Choose next hymn' : 'Next section (→)'}
          onClick={() => go(index + 1)}
        >
          <IconChevronRight />
        </button>
        <button type="button" aria-label="Next hymn" title="Next hymn (N)" onClick={choose}>
          <IconPlayerSkipForward />
        </button>
        <button type="button" aria-label="Settings" title="Settings" onClick={onSettings}>
          <IconAdjustments />
        </button>
        {canFullscreen && (
          <button
            type="button"
            aria-label={fullLabel}
            title={`${fullLabel} (F)`}
            onClick={toggleFullscreen}
          >
            {fullscreen ? <IconMinimize /> : <IconMaximize />}
          </button>
        )}
      </div>
    </>
  );
}
