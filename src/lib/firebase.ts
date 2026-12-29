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
const FIRESTORE_UNREACHABLE_COOLDOWN_MS = 60 * 1000;
const FIRESTORE_ANON_DENIED_COOLDOWN_MS = 10 * 60 * 1000;
let firestoreUnreachableUntil = 0;
let firestoreAnonDeniedUntil = 0;

try {
  if (getApps().length === 0) {
    app = initializeApp(firebaseConfig);
  } else {
    app = getApp();
  }

  auth = getAuth(app);

  // Initialize Firestore with ignoreUndefinedProperties and auto-detect long-polling
  // so WebChannel/fetch streaming works when supported and falls back cleanly behind proxies/iframes.
  try {
    db = initializeFirestore(app, {
      ignoreUndefinedProperties: true,
      ...(typeof window !== 'undefined' ? { experimentalAutoDetectLongPolling: true } : {}),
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
      firestoreUnreachableUntil = 0;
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
    msg.includes('backend didn\'t respond') ||
    msg.includes('firestore-timeout') ||
    msg.includes('network')
  );
}

/**
 * Helper to detect Firestore permission-denied errors
 */
export function isFirestorePermissionDenied(err: unknown): boolean {
  const code = String((err as any)?.code || '').toLowerCase();
  const msg = String((err as any)?.message || err || '').toLowerCase();
  return (
    code === 'permission-denied' ||
    msg.includes('missing or insufficient permissions') ||
    msg.includes('permission_denied')
  );
}

/**
 * Record that Firestore backend timed out / could not be reached and pause SDK retries
 * so the app immediately runs in smooth local/offline mode without 10-second hangs.
 */
export function markFirestoreUnreachable(): void {
  firestoreUnreachableUntil = Date.now() + FIRESTORE_UNREACHABLE_COOLDOWN_MS;
  if (db) {
    void disableNetwork(db).catch(() => {});
  }
}

/**
 * Record that unauthenticated Firestore requests were denied by security rules.
 */
export function markFirestoreAnonDenied(): void {
  firestoreAnonDeniedUntil = Date.now() + FIRESTORE_ANON_DENIED_COOLDOWN_MS;
}

/**
 * Returns true if the client should attempt a Firestore network operation right now.
 */
export function canAttemptFirestoreRequest(options?: { requireAuth?: boolean }): boolean {
  if (!db) return false;
  if (typeof navigator !== 'undefined' && !navigator.onLine) return false;
  if (Date.now() < firestoreUnreachableUntil) return false;
  const hasSignedInUser = Boolean(auth?.currentUser);
  if (options?.requireAuth && !hasSignedInUser) return false;
  if (!hasSignedInUser && Date.now() < firestoreAnonDeniedUntil) return false;
  return true;
}

/**
 * Handle any caught Firestore error consistently by updating reachability / permission caches.
 */
export function handleFirestoreNetworkError(err: unknown): void {
  if (isFirestoreOfflineOrUnreachable(err)) {
    markFirestoreUnreachable();
  } else if (!auth?.currentUser && isFirestorePermissionDenied(err)) {
    markFirestoreAnonDenied();
  }
}

/**
 * Bound a Firestore operation with a fast timeout so UI/startup never waits 10 seconds
 * when a network, proxy, or firewall blocks Firestore streaming channels.
 */
export async function withFirestoreTimeout<T>(operation: Promise<T>, timeoutMs = 4500): Promise<T> {
  let timerId: ReturnType<typeof setTimeout> | null = null;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timerId = setTimeout(() => {
      markFirestoreUnreachable();
      reject(new Error('firestore-timeout: Backend did not respond in time'));
    }, timeoutMs);
  });

  try {
    return await Promise.race([operation, timeoutPromise]);
  } catch (err) {
    handleFirestoreNetworkError(err);
    throw err;
  } finally {
    if (timerId !== null) clearTimeout(timerId);
  }
}

/**
 * Ensure Firebase Auth is ready before making cloud operations
 */
export async function ensureFirebaseAuth(): Promise<void> {
  if (!auth) return;
  if (auth.currentUser) return;
  if (isAnonymousAuthCachedDisabled()) return;
  if (typeof navigator !== 'undefined' && !navigator.onLine) return;
  if (Date.now() < firestoreUnreachableUntil) return;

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
        code.includes('admin-only-operation') ||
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
