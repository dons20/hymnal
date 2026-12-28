import { registerAppUpdates, watchForUpdates } from './appUpdates';

describe('App updates', () => {
  let stop: (() => void) | undefined;
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    stop?.();
    stop = undefined;
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('checks active previews on a timer, return and reconnect, then cleans up', async () => {
    const update = vi.fn().mockResolvedValue(undefined);
    stop = watchForUpdates({ active: {}, update } as unknown as ServiceWorkerRegistration);
    expect(update).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(10_000);
    expect(update).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(2000);
    window.dispatchEvent(new Event('focus'));
    document.dispatchEvent(new Event('visibilitychange'));
    expect(update).toHaveBeenCalledTimes(3);
    await vi.advanceTimersByTimeAsync(2000);
    window.dispatchEvent(new Event('online'));
    expect(update).toHaveBeenCalledTimes(4);
    stop();
    await vi.advanceTimersByTimeAsync(60_000);
    window.dispatchEvent(new Event('focus'));
    expect(update).toHaveBeenCalledTimes(4);
  });

  it('skips hidden, offline and installing workers and retries a failed check', async () => {
    const update = vi.fn().mockRejectedValueOnce(new Error('Preview is rebuilding'));
    const registration = {
      active: {},
      installing: null,
      update,
    } as unknown as ServiceWorkerRegistration;
    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    const online = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    stop = watchForUpdates(registration);
    online.mockReturnValue(true);
    await vi.advanceTimersByTimeAsync(10_000);
    hidden.mockReturnValue(false);
    online.mockReturnValue(false);
    await vi.advanceTimersByTimeAsync(10_000);
    online.mockReturnValue(true);
    Object.assign(registration, { installing: {} });
    await vi.advanceTimersByTimeAsync(10_000);
    expect(update).not.toHaveBeenCalled();
    Object.assign(registration, { installing: null });
    await vi.advanceTimersByTimeAsync(20_000);
    expect(update).toHaveBeenCalledTimes(2);
  });

  it.each(['/dev-sw.js?dev-sw', '/sw.js'])(
    'only retires an old Vite worker in development (%s)',
    async (path) => {
      const controller = { scriptURL: new URL(path, location.origin).href };
      const unregister = vi.fn();
      const getRegistration = vi.fn().mockResolvedValue({ active: controller, unregister });
      vi.stubGlobal('navigator', { serviceWorker: { controller, getRegistration } });
      registerAppUpdates(vi.fn());
      await vi.advanceTimersByTimeAsync(0);
      expect(unregister).toHaveBeenCalledTimes(path === '/sw.js' ? 0 : 1);
    }
  );
});
