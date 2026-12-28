import { registerSW } from 'virtual:pwa-register';

export function watchForUpdates(registration: ServiceWorkerRegistration) {
  // Preview builds change much more frequently than published ones.
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  let checking = false;
  let lastCheck = -Infinity;
  async function check() {
    if (
      document.hidden ||
      !navigator.onLine ||
      !registration.active ||
      registration.installing ||
      checking ||
      performance.now() - lastCheck < 1000
    ) {
      return;
    }
    checking = true;
    lastCheck = performance.now();
    try {
      await registration.update();
    } catch {
      // Rebuilding or temporarily offline. Keep the cached app and try again later.
      lastCheck = -Infinity;
    } finally {
      checking = false;
    }
  }

  check();
  const interval = window.setInterval(check, local ? 10_000 : 60 * 60_000);
  window.addEventListener('focus', check);
  window.addEventListener('online', check);
  document.addEventListener('visibilitychange', check);
  return () => {
    clearInterval(interval);
    window.removeEventListener('focus', check);
    window.removeEventListener('online', check);
    document.removeEventListener('visibilitychange', check);
  };
}

export function registerAppUpdates(onReady: () => void) {
  if (!('serviceWorker' in navigator)) return;
  if (import.meta.env.DEV) {
    // Retire only the worker installed by older versions of the Vite dev server.
    const devWorker = new URL('/dev-sw.js?dev-sw', location.origin).href;
    if (navigator.serviceWorker.controller?.scriptURL === devWorker) {
      navigator.serviceWorker
        .getRegistration()
        .then((registration) => {
          if (registration?.active?.scriptURL === devWorker) return registration.unregister();
        })
        .catch(() => {
          // The browser may block access to service worker storage.
        });
    }
    return;
  }

  let disposed = false;
  let stop: (() => void) | undefined;
  registerSW({
    immediate: true,
    onRegisteredSW(_, registration) {
      if (!disposed && registration) stop = watchForUpdates(registration);
    },
    // Workbox has activated the new worker. Never reload on first install.
    onNeedReload() {
      if (!disposed) onReady();
    },
  });
  return () => {
    disposed = true;
    stop?.();
  };
}
