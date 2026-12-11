import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { User as FirebaseUser } from 'firebase/auth';
import { AuthUser } from '../types';

export const SUPER_ADMIN_EMAIL = 'tumlingtar39@gmail.com';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const GMAIL_REGEX = /^[^\s@]+@(gmail\.com|googlemail\.com)$/i;

interface AuthContextType {
  currentUser: AuthUser | null;
  isAdmin: boolean;
  isGmailLoggedIn: boolean;
  loading: boolean;
  authError: string | null;
  clearAuthError: () => void;
  isAuthModalOpen: boolean;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  loginWithCustomerDetails: (name: string, phone: string, email?: string) => Promise<boolean>;
  loginWithGoogle: () => Promise<boolean>;
  loginWithCustomEmail: (email: string, displayName?: string) => Promise<boolean>;
  loginAsSuperAdmin: (pinOrEmail?: string) => Promise<boolean>;
  logout: () => Promise<void>;
  switchAccount: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const LOCAL_USER_STORAGE_KEY = '__jyotish_auth_user_session__';

async function syncUserProfileToFirestore(userObj: AuthUser): Promise<void> {
  if (!userObj.uid || userObj.uid.startsWith('usr_')) return;
  try {
    const [{ doc, setDoc, serverTimestamp }, { db }] = await Promise.all([
      import('firebase/firestore'),
      import('../lib/firebase'),
    ]);
    if (!db) return;
    const userRef = doc(db, 'users', userObj.uid);
    await setDoc(
      userRef,
      {
        id: userObj.uid,
        displayName: userObj.displayName || userObj.email?.split('@')[0] || 'User',
        email: userObj.email || '',
        photoURL: userObj.photoURL || '',
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (err) {
    console.warn('User profile sync note:', err);
  }
}

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => {
    // Initial check from localStorage for fast hydration (Strict Gmail / Email required)
    try {
      const saved = localStorage.getItem(LOCAL_USER_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        const email = (parsed?.email || '').trim().toLowerCase();
        if (email && EMAIL_REGEX.test(email)) {
          return {
            uid: parsed?.uid || 'local-user',
            email: parsed?.email || null,
            displayName: parsed?.displayName || parsed?.customerName || parsed?.email?.split('@')[0] || 'User',
            customerName: parsed?.customerName || parsed?.displayName || null,
            customerPhone: parsed?.customerPhone || parsed?.phoneNumber || null,
            phoneNumber: parsed?.customerPhone || parsed?.phoneNumber || null,
            photoURL: parsed?.photoURL || null,
            isAdmin: email === SUPER_ADMIN_EMAIL.toLowerCase(),
          };
        }
      }
    } catch (_) {}
    return null;
  });

  const [loading, setLoading] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);

  const clearAuthError = () => setAuthError(null);

  // Sync Firebase Auth state lazily in background after initial paint so startup never stalls
  useEffect(() => {
    let unsub: (() => void) | null = null;
    let cancelled = false;

    const attachAuthListener = () => {
      if (cancelled) return;
      Promise.all([import('firebase/auth'), import('../lib/firebase')])
        .then(([{ onAuthStateChanged }, { auth }]) => {
          if (cancelled || !auth) return;
          unsub = onAuthStateChanged(auth, (firebaseUser: FirebaseUser | null) => {
            if (firebaseUser && firebaseUser.email && EMAIL_REGEX.test(firebaseUser.email.trim())) {
              const email = firebaseUser.email.trim().toLowerCase();
              const userObj: AuthUser = {
                uid: firebaseUser.uid,
                email: firebaseUser.email,
                displayName: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
                photoURL: firebaseUser.photoURL,
                isAdmin: email === SUPER_ADMIN_EMAIL.toLowerCase(),
              };
              setCurrentUser(userObj);
              try {
                localStorage.setItem(LOCAL_USER_STORAGE_KEY, JSON.stringify(userObj));
              } catch (_) {}
            } else {
              try {
                const stored = localStorage.getItem(LOCAL_USER_STORAGE_KEY);
                if (stored) {
                  const parsed = JSON.parse(stored);
                  const email = (parsed?.email || '').trim().toLowerCase();
                  if (!email || !EMAIL_REGEX.test(email)) {
                    setCurrentUser(null);
                    localStorage.removeItem(LOCAL_USER_STORAGE_KEY);
                  }
                } else {
                  setCurrentUser(null);
                }
              } catch (_) {
                setCurrentUser(null);
              }
            }
            setLoading(false);
          });
        })
        .catch(() => {
          setLoading(false);
        });
    };

    const win = window as any;
    let idleId: number | null = null;
    let timerId: ReturnType<typeof setTimeout> | null = null;
    if (typeof win.requestIdleCallback === 'function') {
      idleId = win.requestIdleCallback(attachAuthListener, { timeout: 1400 });
    } else {
      timerId = setTimeout(attachAuthListener, 900);
    }

    return () => {
      cancelled = true;
      if (idleId !== null && typeof win.cancelIdleCallback === 'function') {
        win.cancelIdleCallback(idleId);
      }
      if (timerId !== null) clearTimeout(timerId);
      if (unsub) unsub();
    };
  }, []);

  const openAuthModal = () => {
    setAuthError(null);
    setIsAuthModalOpen(true);
  };
  const closeAuthModal = () => {
    setAuthError(null);
    setIsAuthModalOpen(false);
  };

  // Sign in with Google Popup (Firebase)
  const loginWithGoogle = async (): Promise<boolean> => {
    setAuthError(null);
    try {
      const [{ signInWithPopup, GoogleAuthProvider }, { auth }] = await Promise.all([
        import('firebase/auth'),
        import('../lib/firebase'),
      ]);
      if (!auth) {
        throw new Error('Firebase Auth उपलब्ध छैन। कृपया इन्टरनेट जाँच गर्नुहोस्।');
      }
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      const email = (user.email || '').trim().toLowerCase();
      if (!email || !EMAIL_REGEX.test(email)) {
        throw new Error('Google खाताबाट मान्य Gmail ठेगाना प्राप्त भएन।');
      }

      const userObj: AuthUser = {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName || user.email?.split('@')[0] || 'User',
        photoURL: user.photoURL,
        isAdmin: email === SUPER_ADMIN_EMAIL.toLowerCase(),
      };
      setCurrentUser(userObj);
      try {
        localStorage.setItem(LOCAL_USER_STORAGE_KEY, JSON.stringify(userObj));
      } catch (_) {}
      setIsAuthModalOpen(false);
      void syncUserProfileToFirestore(userObj);
      return true;
    } catch (err: any) {
      console.warn('Google Sign-In Popup error:', err);
      let errorMsg = 'Google / Gmail लगइन असफल भयो।';
      if (err?.code === 'auth/popup-closed-by-user') {
        errorMsg = 'लगइन पपअप विन्डो बन्द भयो। लगइन गर्न कृपया पुनः "Google / Gmail बाट लगइन" बटन थिच्नुहोस्।';
      } else if (err?.code === 'auth/popup-blocked') {
        errorMsg = 'ब्राउजरले Google पपअप रोकेको छ। कृपया Pop-up खुला (Allow) गर्नुहोस् वा तलको Gmail विकल्प प्रयोग गर्नुहोस्।';
      } else if (err?.code === 'auth/cancelled-popup-request') {
        errorMsg = 'पपअप अनुरोध रद्द गरियो। कृपया पुनः प्रयास गर्नुहोस्।';
      } else if (err?.code === 'auth/unauthorized-domain') {
        errorMsg = 'यो डोमेन Google Popup का लागि अनुमति प्राप्त छैन। कृपया तलको Gmail ठेगाना विकल्प प्रयोग गर्नुहोस्।';
      } else if (err?.code === 'auth/network-request-failed') {
        errorMsg = 'इन्टरनेट जडानमा समस्या देखियो। कृपया नेटवर्क जाँच गरी पुनः प्रयास गर्नुहोस्।';
      } else if (err?.message) {
        errorMsg = err.message;
      }
      setAuthError(errorMsg);
      return false;
    }
  };

  // Sign in with Direct Gmail Address (Auxiliary fallback when popup is blocked in iframe/webview)
  const loginWithCustomEmail = async (emailInput: string, displayName?: string): Promise<boolean> => {
    setAuthError(null);
    const cleanEmail = emailInput.trim().toLowerCase();
    if (!cleanEmail || !GMAIL_REGEX.test(cleanEmail)) {
      const msg = 'कृपया मान्य @gmail.com ठेगाना मात्र लेख्नुहोस् (उदा: yourname@gmail.com)।';
      setAuthError(msg);
      return false;
    }

    const isAdminUser = cleanEmail === SUPER_ADMIN_EMAIL.toLowerCase();
    const userObj: AuthUser = {
      uid: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      email: cleanEmail,
      displayName: displayName?.trim() || cleanEmail.split('@')[0] || 'User',
      photoURL: null,
      isAdmin: isAdminUser,
    };

    setCurrentUser(userObj);
    try {
      localStorage.setItem(LOCAL_USER_STORAGE_KEY, JSON.stringify(userObj));
    } catch (_) {}
    setIsAuthModalOpen(false);
    return true;
  };

  // Sign in with Customer Name & Mobile Number (Deprecated as primary login; requires email if called)
  const loginWithCustomerDetails = async (name: string, phone: string, email?: string): Promise<boolean> => {
    const cleanName = name.trim();
    const cleanPhone = phone.trim();

    if (!cleanName) {
      throw new Error('कृपया ग्राहकको नाम लेख्नुहोस्। (Please enter customer name)');
    }
    if (!cleanPhone || cleanPhone.length < 6) {
      throw new Error('कृपया मान्य मोबाइल नम्बर लेख्नुहोस्। (Please enter a valid mobile number)');
    }

    const cleanEmail = email ? email.trim().toLowerCase() : null;
    if (!cleanEmail || !EMAIL_REGEX.test(cleanEmail)) {
      throw new Error('कृपया मान्य Gmail ठेगाना लेख्नुहोस्। (Please enter a valid Gmail address)');
    }
    const isAdminUser = cleanEmail === SUPER_ADMIN_EMAIL.toLowerCase();

    const userObj: AuthUser = {
      uid: `usr_${cleanPhone.replace(/\D/g, '') || Date.now()}`,
      email: cleanEmail,
      displayName: cleanName,
      customerName: cleanName,
      customerPhone: cleanPhone,
      phoneNumber: cleanPhone,
      photoURL: null,
      isAdmin: isAdminUser,
    };

    setCurrentUser(userObj);
    try {
      localStorage.setItem(LOCAL_USER_STORAGE_KEY, JSON.stringify(userObj));
    } catch (_) {}
    return true;
  };

  // Super Admin Sign In - Strictly restricted to Master Key (2m2du6hkx9)
  const loginAsSuperAdmin = async (pinOrKey?: string): Promise<boolean> => {
    const input = (pinOrKey || '').trim().toLowerCase();
    
    // Strict authentication: ONLY the secret master key can authenticate as Super Admin
    if (input !== '2m2du6hkx9') {
      throw new Error('अमान्य मास्टर की। व्यवस्थापक प्यानल केवल अधिकृत मास्टर की बाट मात्र खुल्दछ।');
    }

    const userObj: AuthUser = {
      uid: 'super-admin-root',
      email: SUPER_ADMIN_EMAIL,
      displayName: 'पण्डित शम्भु प्रसाद लम्साल (Super Admin)',
      customerName: 'पण्डित शम्भु प्रसाद लम्साल',
      customerPhone: '9863991384',
      phoneNumber: '9863991384',
      photoURL: null,
      isAdmin: true,
    };

    setCurrentUser(userObj);
    try {
      localStorage.setItem(LOCAL_USER_STORAGE_KEY, JSON.stringify(userObj));
    } catch (_) {}
    return true;
  };

  // Sign out
  const logout = async () => {
    clearAuthError();
    try {
      const [{ signOut: firebaseSignOut }, { auth }] = await Promise.all([
        import('firebase/auth'),
        import('../lib/firebase'),
      ]);
      if (auth) {
        await firebaseSignOut(auth);
      }
    } catch (_) {}
    setCurrentUser(null);
    setIsAuthModalOpen(false);
    try {
      localStorage.removeItem(LOCAL_USER_STORAGE_KEY);
    } catch (_) {}
  };

  // Switch account
  const switchAccount = () => {
    openAuthModal();
  };

  const isGmailLoggedIn = Boolean(
    currentUser?.email && EMAIL_REGEX.test(currentUser.email.trim())
  );

  const isAdmin = Boolean(
    currentUser?.email && currentUser.email.trim().toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase()
  );

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAdmin,
        isGmailLoggedIn,
        loading,
        authError,
        clearAuthError,
        isAuthModalOpen,
        openAuthModal,
        closeAuthModal,
        loginWithCustomerDetails,
        loginWithGoogle,
        loginWithCustomEmail,
        loginAsSuperAdmin,
        logout,
        switchAccount,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
