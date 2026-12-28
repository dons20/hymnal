import { useEffect } from 'react';

export function useWakeLock(fullscreen: boolean) {
  useEffect(() => {
    if (!fullscreen || !navigator.wakeLock) return;
    let lock: WakeLockSentinel | undefined;
    let active = true;
    async function acquire() {
      if (document.hidden || (lock && !lock.released)) return;
      try {
        lock = await navigator.wakeLock.request('screen');
        if (!active) await lock.release();
      } catch {
        // Low power mode or browser permissions can prevent a screen lock.
      }
    }
    acquire();
    document.addEventListener('visibilitychange', acquire);
    return () => {
      active = false;
      document.removeEventListener('visibilitychange', acquire);
      lock?.release().catch(() => {});
    };
  }, [fullscreen]);
}
