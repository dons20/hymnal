// Maintain load order for correct initial loading, modify carefully
import '@mantine/core/styles.css';
import '@mantine/notifications/styles.css';

import { HelmetProvider } from '@dr.pogodin/react-helmet';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { MantineProvider } from '@mantine/core';

import '@fontsource-variable/atkinson-hyperlegible-next';
import '@fontsource-variable/besley';

import { Notifications } from '@mantine/notifications';
import MainContext from '@/components/Providers';
import { theme } from '@/theme';

import 'focus-visible/dist/focus-visible';
import './index.scss';

// Register PWA service worker
import { registerSW } from 'virtual:pwa-register';
import App from './App';

// Register service worker with auto-update
registerSW({
  onNeedRefresh() {},
  onOfflineReady() {},
});

const container = document.getElementById('root');

if (!container) {
  throw new Error('Root element not found');
}

const root = createRoot(container);

root.render(
  <HelmetProvider>
    <MantineProvider theme={theme} defaultColorScheme="light">
      <Notifications />
      <BrowserRouter useTransitions={false}>
        <MainContext>
          <App />
        </MainContext>
      </BrowserRouter>
    </MantineProvider>
  </HelmetProvider>
);
