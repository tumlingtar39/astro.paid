import {
  collection,
  doc,
  setDoc,
  getDocs,
  deleteDoc,
  query,
  orderBy,
  limit,
  getDocFromServer,
  serverTimestamp,
} from 'firebase/firestore';
import {
  signInWithPopup,
  GoogleAuthProvider,
  signInAnonymously,
  signOut,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import {
  db,
  auth,
  isFirestoreOfflineOrUnreachable,
  isFirestorePermissionDenied,
  canAttemptFirestoreRequest,
  withFirestoreTimeout,
} from './firebase';
import { KundaliInput, KundaliResult } from '../types';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth?.currentUser?.uid,
      email: auth?.currentUser?.email,
      emailVerified: auth?.currentUser?.emailVerified,
      isAnonymous: auth?.currentUser?.isAnonymous,
      tenantId: auth?.currentUser?.tenantId,
      providerInfo:
        auth?.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

function isOnlineBrowser(): boolean {
  return typeof navigator === 'undefined' || navigator.onLine;
}

export interface CloudKundaliRecord {
  id: string;
  timestamp: number;
  input: KundaliInput;
  result: KundaliResult;
  userId?: string;
  createdAt?: any;
  updatedAt?: any;
  notes?: string;
}

// 1. Connection Health Check as specified in Firebase guidelines
export async function testFirestoreConnection(): Promise<boolean> {
  if (!db || !canAttemptFirestoreRequest()) {
    return false;
  }
  try {
    await withFirestoreTimeout(getDocFromServer(doc(db, 'test', 'connection')), 4500);
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Firestore offline / configuration notice:', error.message);
    }
    return false;
  }
}

// 2. Authentication Helper Functions
export async function loginWithGoogle(): Promise<User | null> {
  if (!auth) throw new Error('Firebase Auth not initialized');
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const result = await signInWithPopup(auth, provider);

  // Save user profile to Firestore when online
  if (db && isOnlineBrowser() && result.user) {
    const profilePath = `users/${result.user.uid}`;
    try {
      const userRef = doc(db, 'users', result.user.uid);
      await setDoc(
        userRef,
        {
          id: result.user.uid,
          displayName: result.user.displayName || 'Astrologer User',
          email: result.user.email || '',
          photoURL: result.user.photoURL || '',
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    } catch (e) {
      if (!isFirestoreOfflineOrUnreachable(e)) {
        console.warn(`Could not save user profile document (${profilePath}):`, e);
      }
    }
  }
  return result.user;
}

export async function loginAnonymously(): Promise<User | null> {
  if (!auth) throw new Error('Firebase Auth not initialized');
  const result = await signInAnonymously(auth);
  return result.user;
}

export async function logoutUser(): Promise<void> {
  if (!auth) return;
  await signOut(auth);
}

export function onAuthStatusChange(callback: (user: User | null) => void) {
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
}

// 3. Kundali Cloud Storage Functions
export async function saveKundaliToCloud(
  input: KundaliInput,
  result: KundaliResult,
  userUid?: string
): Promise<CloudKundaliRecord> {
  const id = `k_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const record: CloudKundaliRecord = {
    id,
    timestamp: Date.now(),
    input,
    result,
    userId: userUid || 'anonymous',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  if (!db || !canAttemptFirestoreRequest()) {
    return record;
  }

  const targetPath =
    userUid && userUid !== 'anonymous' ? `users/${userUid}/kundalis/${id}` : `kundalis/${id}`;

  try {
    if (userUid && userUid !== 'anonymous') {
      const userKundaliRef = doc(db, 'users', userUid, 'kundalis', id);
      await withFirestoreTimeout(setDoc(userKundaliRef, record), 5000);
    } else {
      const kundaliRef = doc(db, 'kundalis', id);
      await withFirestoreTimeout(setDoc(kundaliRef, record), 5000);
    }
  } catch (error) {
    if (isFirestoreOfflineOrUnreachable(error) || (!auth?.currentUser && isFirestorePermissionDenied(error))) {
      return record;
    }
    handleFirestoreError(error, OperationType.WRITE, targetPath);
  }

  return record;
}

export async function fetchUserKundalisFromCloud(userUid?: string): Promise<CloudKundaliRecord[]> {
  if (!db || !canAttemptFirestoreRequest()) return [];
  const records: CloudKundaliRecord[] = [];
  const path = userUid && userUid !== 'anonymous' ? `users/${userUid}/kundalis` : 'kundalis';

  try {
    if (userUid && userUid !== 'anonymous') {
      const q = query(collection(db, 'users', userUid, 'kundalis'), limit(50));
      const querySnapshot = await withFirestoreTimeout(getDocs(q), 4500);
      querySnapshot.forEach((docSnap) => {
        records.push(docSnap.data() as CloudKundaliRecord);
      });
    } else {
      const q = query(collection(db, 'kundalis'), orderBy('timestamp', 'desc'), limit(50));
      const querySnapshot = await withFirestoreTimeout(getDocs(q), 4500);
      querySnapshot.forEach((docSnap) => {
        records.push(docSnap.data() as CloudKundaliRecord);
      });
    }
    records.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
  } catch (error) {
    if (!isFirestoreOfflineOrUnreachable(error) && !isFirestorePermissionDenied(error)) {
      console.warn(`Firestore fetch notice (${path}):`, error);
    }
  }

  return records;
}

export async function deleteKundaliFromCloud(id: string, userUid?: string): Promise<void> {
  if (!db || !canAttemptFirestoreRequest()) return;
  const targetPath =
    userUid && userUid !== 'anonymous' ? `users/${userUid}/kundalis/${id}` : `kundalis/${id}`;
  try {
    if (userUid && userUid !== 'anonymous') {
      await withFirestoreTimeout(deleteDoc(doc(db, 'users', userUid, 'kundalis', id)), 4500);
    } else {
      await withFirestoreTimeout(deleteDoc(doc(db, 'kundalis', id)), 4500);
    }
  } catch (error) {
    if (isFirestoreOfflineOrUnreachable(error) || (!auth?.currentUser && isFirestorePermissionDenied(error))) {
      return;
    }
    handleFirestoreError(error, OperationType.DELETE, targetPath);
  }
}
