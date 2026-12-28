import { useEffect, useState } from 'react';
import { notifications } from '@mantine/notifications';
import { setupAnalyticsListeners } from '../utils/analytics';
import setDebug from '../utils/logger';
import { registerAppUpdates } from './appUpdates';

// Initialize debug logger
setDebug();
const { debug } = window;

interface PWAState {
  isInstallable: boolean;
  isOffline: boolean;
  isUpdateAvailable: boolean;
  installPrompt: any;
}

const updateApp = () => window.location.reload();

export function usePWA() {
  const [pwaState, setPwaState] = useState<PWAState>({
    isInstallable: false,
    isOffline: !navigator.onLine,
    isUpdateAvailable: false,
    installPrompt: null,
  });

  useEffect(() => {
    setupAnalyticsListeners();
    return registerAppUpdates(() => {
      setPwaState((prev) => ({ ...prev, isUpdateAvailable: true }));
    });
  }, []);

  // Monitor online/offline status
  useEffect(() => {
    const handleOnline = () => {
      setPwaState((prev) => ({ ...prev, isOffline: false }));

      // Hide offline notification and show online notification
      notifications.hide('offline-status');
      notifications.show({
        id: 'online-status',
        title: 'Connection Restored',
        message: 'You are back online!',
        color: 'green',
        autoClose: 3000,
      });
    };

    const handleOffline = () => {
      setPwaState((prev) => ({ ...prev, isOffline: true }));

      // Hide online and other connection-related notifications
      notifications.hide('online-status');
      notifications.show({
        id: 'offline-status',
        title: 'Offline Mode',
        message: 'App will continue to work offline with cached content.',
        color: 'orange',
        autoClose: 5000,
      });
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Handle install prompt
  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      // Only preventDefault if we want to show our own custom install UI
      // For now, let's allow the native browser prompt to show
      debug.log('PWA: Install prompt available');

      setPwaState((prev) => ({
        ...prev,
        isInstallable: true,
        installPrompt: e,
      }));

      // Show our own install notification for desktop users
      // Mobile users will see the native browser prompt
      const isMobile = /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
        navigator.userAgent
      );
      const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);

      if (!isMobile) {
        // Only prevent default on desktop where we want custom UI
        e.preventDefault();

        // Hide other install-related notifications
        notifications.hide('pwa-ios-hint');
        notifications.hide('pwa-mobile-hint');

        // Show install notification after app is cached (desktop only)
        setTimeout(() => {
          notifications.show({
            id: 'pwa-install',
            title: 'Install App',
            message: 'Tap to install the Hymnal for quick access and offline use!',
            autoClose: 5000,
            withCloseButton: true,
            withBorder: true,
            radius: 'sm',
          });
        }, 2000);
      } else if (isIOS) {
        // iOS Safari doesn't support beforeinstallprompt, show instructions
        // Hide other install-related notifications
        notifications.hide('pwa-install');
        notifications.hide('pwa-mobile-hint');

        setTimeout(() => {
          notifications.show({
            id: 'pwa-ios-hint',
            title: 'Add to Home Screen',
            message: 'Tap the Share button and select "Add to Home Screen" to install!',
            color: 'blue',
            autoClose: 10000,
            withCloseButton: true,
          });
        }, 3000);
      } else {
        // Android Chrome and other browsers
        // Hide other install-related notifications
        notifications.hide('pwa-install');
        notifications.hide('pwa-ios-hint');

        setTimeout(() => {
          notifications.show({
            id: 'pwa-mobile-hint',
            title: 'Add to Home Screen',
            message: 'Look for "Add to Home Screen" or "Install" option in your browser menu!',
            color: 'blue',
            autoClose: 8000,
            withCloseButton: true,
          });
        }, 3000);
      }
    };

    const handleAppInstalled = () => {
      setPwaState((prev) => ({
        ...prev,
        isInstallable: false,
        installPrompt: null,
      }));

      // Hide all install-related notifications
      notifications.hide('pwa-install');
      notifications.hide('pwa-ios-hint');
      notifications.hide('pwa-mobile-hint');

      notifications.show({
        id: 'app-installed',
        title: 'App Installed!',
        message: 'Hymnal has been successfully installed.',
        color: 'green',
        autoClose: 5000,
      });
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const installApp = async () => {
    if (pwaState.installPrompt) {
      try {
        await pwaState.installPrompt.prompt();
        const { outcome } = await pwaState.installPrompt.userChoice;

        if (outcome === 'accepted') {
          // eslint-disable-next-line no-console
          console.log('User accepted the install prompt');
        }

        setPwaState((prev) => ({
          ...prev,
          isInstallable: false,
          installPrompt: null,
        }));

        // Hide all install-related notifications
        notifications.hide('pwa-install');
        notifications.hide('pwa-ios-hint');
        notifications.hide('pwa-mobile-hint');
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error('Install prompt failed:', error);
      }
    }
  };

  return {
    ...pwaState,
    installApp,
    updateApp,
  };
}
