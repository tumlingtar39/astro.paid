import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, Auth, signInAnonymously } from 'firebase/auth';
import {
  getFirestore,
  initializeFirestore,
  disableNetwork,
  enableNetwork,
  Firestore,
} from 'firebase/firestore';
import { initializeAppCheck, ReCaptchaV3Provider, AppCheck } from 'firebase/app-check';

// Default configuration provided for project astro-guru-91540 with env overrides
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyClHaLnMiukOt1GppFbf_mubvRpZ0vkmoc',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'astro-guru-91540.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'astro-guru-91540',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'astro-guru-91540.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '885816368195',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:885816368195:web:30f4c23d7a728a847108f6'
};

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let appCheck: AppCheck | null = null;

try {
  if (getApps().length === 0) {
    app = initializeApp(firebaseConfig);
  } else {
    app = getApp();
  }

  auth = getAuth(app);

  // Initialize Firestore with ignoreUndefinedProperties and long-polling in browser
  // to avoid 10-second WebChannel streaming timeouts inside iframes, proxies, or restricted networks.
  try {
    db = initializeFirestore(app, {
      ignoreUndefinedProperties: true,
      ...(typeof window !== 'undefined' ? { experimentalForceLongPolling: true } : {}),
    });
  } catch (_initErr) {
    db = getFirestore(app);
  }

  // Sync Firestore network state immediately with browser online/offline events
  if (typeof window !== 'undefined' && db) {
    const activeDb = db;
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      void disableNetwork(activeDb).catch(() => {});
    }
    window.addEventListener('offline', () => {
      void disableNetwork(activeDb).catch(() => {});
    });
    window.addEventListener('online', () => {
      void enableNetwork(activeDb).catch(() => {});
    });
  }

  // Anonymous auth is initiated lazily via ensureFirebaseAuth() only when cloud operations run

  // Initialize App Check if configured
  if (typeof window !== 'undefined' && app) {
    const appCheckSiteKey = import.meta.env.VITE_FIREBASE_APPCHECK_KEY;
    if (appCheckSiteKey) {
      try {
        appCheck = initializeAppCheck(app, {
          provider: new ReCaptchaV3Provider(appCheckSiteKey),
          isTokenAutoRefreshEnabled: true,
        });
        console.log('Firebase App Check initialized successfully.');
      } catch (acErr) {
        console.warn('App Check initialization note:', acErr);
      }
    }
  }
} catch (error) {
  console.warn('Firebase initialization note (offline mode will be used):', error);
}

let anonymousAuthUnavailable = false;
let anonymousAuthPromise: Promise<void> | null = null;
const ANON_AUTH_DISABLED_KEY = 'jyotish_anon_auth_disabled_until';

function isAnonymousAuthCachedDisabled(): boolean {
  if (anonymousAuthUnavailable) return true;
  try {
    const now = Date.now();
    const sUntil = typeof sessionStorage !== 'undefined' ? Number(sessionStorage.getItem(ANON_AUTH_DISABLED_KEY) || '0') : 0;
    const lUntil = typeof localStorage !== 'undefined' ? Number(localStorage.getItem(ANON_AUTH_DISABLED_KEY) || '0') : 0;
    if (Math.max(sUntil, lUntil) > now) {
      anonymousAuthUnavailable = true;
      return true;
    }
  } catch {}
  return false;
}

/**
 * Helper to detect network/offline Firestore errors
 */
export function isFirestoreOfflineOrUnreachable(err: unknown): boolean {
  const code = String((err as any)?.code || '').toLowerCase();
  const msg = String((err as any)?.message || err || '').toLowerCase();
  return (
    code === 'unavailable' ||
    code === 'deadline-exceeded' ||
    msg.includes('client is offline') ||
    msg.includes('could not reach cloud firestore') ||
    msg.includes('network')
  );
}

/**
 * Ensure Firebase Auth is ready before making cloud operations
 */
export async function ensureFirebaseAuth(): Promise<void> {
  if (!auth) return;
  if (auth.currentUser) return;
  if (isAnonymousAuthCachedDisabled()) return;
  if (typeof navigator !== 'undefined' && !navigator.onLine) return;

  if (anonymousAuthPromise) {
    return anonymousAuthPromise;
  }

  anonymousAuthPromise = (async () => {
    try {
      await signInAnonymously(auth!);
    } catch (err: any) {
      const code = String(err?.code || err?.message || '').toLowerCase();
      if (
        code.includes('admin-restricted-operation') ||
        code.includes('operation-not-allowed') ||
        code.includes('api-key-not-valid') ||
        code.includes('400')
      ) {
        anonymousAuthUnavailable = true;
        const until = String(Date.now() + 24 * 60 * 60 * 1000);
        try {
          if (typeof sessionStorage !== 'undefined') {
            sessionStorage.setItem(ANON_AUTH_DISABLED_KEY, until);
          }
          if (typeof localStorage !== 'undefined') {
            localStorage.setItem(ANON_AUTH_DISABLED_KEY, until);
          }
        } catch {}
      }
    } finally {
      anonymousAuthPromise = null;
    }
  })();

  return anonymousAuthPromise;
}

export { app, auth, db, appCheck, firebaseConfig };
