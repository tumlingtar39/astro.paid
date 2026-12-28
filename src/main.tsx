import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import { ErrorBoundary } from './components/common/ErrorBoundaries.tsx';
import './index.css';

type JyotishWindow = Window & {
  __JYOTISH_APP_MOUNTED__?: boolean;
  __JYOTISH_BOOT_TIMER__?: number;
  __JYOTISH_PWA_UPDATE__?: () => Promise<void>;
  __JYOTISH_PWA_UPDATE_AVAILABLE__?: boolean;
};

const win = window as JyotishWindow;

// Recover at most once when online if a stale lazy chunk fails to preload after a deploy.
// Never reload while offline so cached offline mode stays intact without reload loops.
let preloadReloadAttempted = false;
window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault();
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return;
  }
  if (preloadReloadAttempted) {
    return;
  }
  try {
    const key = 'jyotish_chunk_reload_at';
    const last = Number(sessionStorage.getItem(key) || '0');
    if (Date.now() - last > 30000) {
      preloadReloadAttempted = true;
      sessionStorage.setItem(key, String(Date.now()));
      window.location.reload();
    }
  } catch {
    preloadReloadAttempted = true;
  }
});

// Register Service Worker after initial page load so startup stays instant.
// Never force-reload an active session; notify the UI so the user can update when ready.
try {
  let lastUpdateCheckAt = Date.now();
  const updateSW = registerSW({
    immediate: false,
    onOfflineReady() {
      try {
        window.dispatchEvent(new CustomEvent('jyotish_pwa_offline_ready'));
      } catch (_e) {}
    },
    onNeedRefresh() {
      win.__JYOTISH_PWA_UPDATE_AVAILABLE__ = true;
      win.__JYOTISH_PWA_UPDATE__ = () => updateSW(true);
      try {
        window.dispatchEvent(new CustomEvent('jyotish_pwa_update_available'));
      } catch (_e) {}
    },
    onRegisteredSW(_swUrl, registration) {
      if (!registration) return;
      const checkUpdateSafely = () => {
        if (typeof navigator !== 'undefined' && !navigator.onLine) return;
        const now = Date.now();
        if (now - lastUpdateCheckAt < 30 * 60 * 1000) return;
        lastUpdateCheckAt = now;
        void registration.update().catch(() => {});
      };
      setInterval(checkUpdateSafely, 60 * 60 * 1000);
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          checkUpdateSafely();
        }
      });
    },
    onRegisterError() {
      // Ignore SW registration errors in restricted preview/webview contexts
    },
  });
} catch (_e) {}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);

win.__JYOTISH_APP_MOUNTED__ = true;
if (typeof win.__JYOTISH_BOOT_TIMER__ === 'number') {
  clearTimeout(win.__JYOTISH_BOOT_TIMER__);
}
