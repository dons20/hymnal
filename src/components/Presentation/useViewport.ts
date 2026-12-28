import { useEffectEvent, useLayoutEffect, useRef, useState } from 'react';
import { createViewport, scrollPosition } from './viewport';

export function useViewport(
  song: Song,
  position: { index: number; fromEnd: boolean },
  scale: number,
  font: string
) {
  const pane = useRef<HTMLDivElement>(null);
  const paper = useRef<HTMLDivElement>(null);
  const viewport = useRef<ReturnType<typeof createViewport> | null>(null);
  const [progress, setProgress] = useState({ above: false, below: false, fraction: 0, size: 1 });
  const update = () => setProgress(scrollPosition(pane.current!));
  const reflow = useEffectEvent((reset?: 'top' | 'bottom') => {
    viewport.current?.layout(song, scale, reset);
    update();
  });

  useLayoutEffect(() => {
    const element = pane.current!;
    const layout = createViewport(element, paper.current!);
    viewport.current = layout;
    const resize = () => reflow();
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    document.fonts?.addEventListener('loadingdone', resize);
    element.addEventListener('wheel', layout.cancel);
    element.addEventListener('touchstart', layout.cancel);
    return () => {
      observer.disconnect();
      document.fonts?.removeEventListener('loadingdone', resize);
      element.removeEventListener('wheel', layout.cancel);
      element.removeEventListener('touchstart', layout.cancel);
      layout.cancel();
    };
  }, []);

  const last = useRef<typeof position | null>(null);
  useLayoutEffect(() => {
    const reset = last.current !== position;
    last.current = position;
    reflow(reset ? (position.fromEnd ? 'bottom' : 'top') : undefined);
  }, [song, position, scale, font]);

  return { pane, paper, viewport, progress, update };
}
