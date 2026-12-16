import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import { ErrorBoundary } from './components/common/ErrorBoundaries.tsx';
import './index.css';

// Recover once if a stale lazy chunk fails to preload after a deployment update
window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault();
  try {
    const key = 'jyotish_chunk_reload_at';
    const last = Number(sessionStorage.getItem(key) || '0');
    if (Date.now() - last > 15000) {
      sessionStorage.setItem(key, String(Date.now()));
      window.location.reload();
    }
  } catch {
    window.location.reload();
  }
});

// Register Service Worker after initial page load so startup rendering stays instant
try {
  const updateSW = registerSW({
    immediate: false,
    onOfflineReady() {
      try {
        window.dispatchEvent(new CustomEvent('jyotish_pwa_offline_ready'));
      } catch (_e) {}
    },
    onNeedRefresh() {
      void updateSW(true);
    },
    onRegisteredSW(_swUrl, registration) {
      if (!registration) return;
      // Check for updated service worker periodically while online
      setInterval(() => {
        if (navigator.onLine) {
          void registration.update().catch(() => {});
        }
      }, 60 * 60 * 1000);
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

(window as Window & { __JYOTISH_APP_MOUNTED__?: boolean }).__JYOTISH_APP_MOUNTED__ = true;

