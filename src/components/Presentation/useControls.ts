import { PointerEvent, RefObject, useEffect, useRef, useState } from 'react';

export function useControls(stage: RefObject<HTMLElement | null>) {
  const [visible, setVisible] = useState(false);
  const dock = useRef<HTMLDivElement>(null);
  const hovering = useRef(false);
  const hoverTimer = useRef<number>(undefined);
  const hideTimer = useRef<number>(undefined);
  const cursorTimer = useRef<number>(undefined);
  const [still, setStill] = useState(false);

  function hide() {
    window.clearTimeout(hoverTimer.current);
    window.clearTimeout(hideTimer.current);
    hovering.current = false;
    if (dock.current?.contains(document.activeElement)) {
      stage.current?.focus({ preventScroll: true });
    }
    setVisible(false);
  }

  function scheduleHide(delay = 4200) {
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => {
      if (!dock.current?.contains(document.activeElement)) hide();
    }, delay);
  }

  function reveal(keyboard = false) {
    window.clearTimeout(hoverTimer.current);
    window.clearTimeout(hideTimer.current);
    setStill(false);
    setVisible(true);
    if (keyboard) {
      requestAnimationFrame(() =>
        dock.current
          ?.querySelector<HTMLButtonElement>('button:enabled')
          ?.focus({ preventScroll: true })
      );
    } else {
      stage.current?.focus({ preventScroll: true });
      if (!hovering.current) scheduleHide();
    }
  }

  function leaveBottom() {
    if (!hovering.current) return;
    hovering.current = false;
    window.clearTimeout(hoverTimer.current);
    if (visible) scheduleHide(500);
  }

  function track(event: PointerEvent) {
    if (event.pointerType !== 'mouse' || event.buttons) return;
    setStill(false);
    window.clearTimeout(cursorTimer.current);
    cursorTimer.current = window.setTimeout(() => setStill(true), 1800);
    if (event.clientY < dock.current!.getBoundingClientRect().top) {
      leaveBottom();
      return;
    }
    if (hovering.current) return;
    hovering.current = true;
    window.clearTimeout(hideTimer.current);
    if (!visible) hoverTimer.current = window.setTimeout(() => reveal(), 350);
  }

  useEffect(
    () => () => {
      window.clearTimeout(hoverTimer.current);
      window.clearTimeout(hideTimer.current);
      window.clearTimeout(cursorTimer.current);
    },
    []
  );

  return {
    dock,
    visible,
    still: still && !visible,
    track,
    leaveBottom,
    hide,
    reveal,
    afterClick: () => {
      stage.current?.focus({ preventScroll: true });
      if (!hovering.current) scheduleHide();
    },
    afterBlur: () => {
      if (!hovering.current) scheduleHide();
    },
  };
}
