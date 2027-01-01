import React, { useState, useEffect } from 'react';
import {
  X,
  ShieldCheck,
  LogOut,
  AlertTriangle,
  ArrowRight,
  RefreshCw,
  Crown,
  Key,
  CheckCircle2,
  Mail,
  ChevronDown,
  ChevronUp,
  Lock,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Language } from '../../types';
import { useBackButtonHandler } from '../../utils/backNavigation';

interface Props {
  language?: Language;
  onOpenAdminPanel?: () => void;
}

const GoogleGIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
    />
  </svg>
);

export const AuthModal: React.FC<Props> = ({
  language = 'ne',
  onOpenAdminPanel,
}) => {
  const {
    currentUser,
    isAdmin,
    isGmailLoggedIn,
    loading: authLoading,
    authError,
    clearAuthError,
    isAuthModalOpen,
    closeAuthModal,
    loginWithGoogle,
    loginWithCustomEmail,
    loginAsSuperAdmin,
    logout,
  } = useAuth();
  useBackButtonHandler(isAuthModalOpen, () => closeAuthModal(), 60, 'auth-modal');

  const [adminPin, setAdminPin] = useState('');
  const [gmailInput, setGmailInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [showFallbackForm, setShowFallbackForm] = useState(false);
  const [showAdminSection, setShowAdminSection] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [fallbackLoading, setFallbackLoading] = useState(false);
  const [adminLoading, setAdminLoading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const isNepali = language === 'ne';

  // Mandatory Gmail Login Gate: show automatically whenever user is not logged in with Gmail
  const isMandatoryGate = !authLoading && !isGmailLoggedIn;
  const shouldRender = isMandatoryGate || isAuthModalOpen;

  // Auto-expand auxiliary Gmail input if popup is blocked or domain isn't authorized
  useEffect(() => {
    if (
      authError &&
      (authError.includes('पपअप रोकेको') ||
        authError.includes('अनुमति प्राप्त छैन') ||
        authError.includes('popup-blocked') ||
        authError.includes('unauthorized-domain'))
    ) {
      setShowFallbackForm(true);
    }
  }, [authError]);

  if (!shouldRender) return null;

  const displayError = localError || authError;

  const handleGooglePopupLogin = async () => {
    setLocalError(null);
    setSuccessMsg(null);
    clearAuthError();
    setGoogleLoading(true);
    try {
      const ok = await loginWithGoogle();
      if (ok) {
        setSuccessMsg(
          isNepali
            ? 'Google / Gmail बाट सफलतापूर्वक लगइन भयो!'
            : 'Successfully signed in with Google / Gmail!'
        );
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleFallbackGmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setSuccessMsg(null);
    clearAuthError();
    setFallbackLoading(true);
    try {
      const ok = await loginWithCustomEmail(gmailInput, nameInput);
      if (ok) {
        setGmailInput('');
        setNameInput('');
      }
    } catch (err: any) {
      setLocalError(err?.message || (isNepali ? 'Gmail लगइन असफल भयो।' : 'Gmail sign-in failed.'));
    } finally {
      setFallbackLoading(false);
    }
  };

  const handleAdminSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setAdminLoading(true);
    setLocalError(null);
    setSuccessMsg(null);
    clearAuthError();

    try {
      await loginAsSuperAdmin(adminPin);
      setAdminPin('');
      setSuccessMsg(
        isNepali
          ? 'स्वागत छ! मुख्य व्यवस्थापक (Super Admin) प्रमाणित भयो। एडमिन प्यानल सक्रिय भयो।'
          : 'Welcome! Super Admin verified. Admin panel unlocked.'
      );
      setTimeout(() => {
        if (onOpenAdminPanel) {
          closeAuthModal();
          onOpenAdminPanel();
        }
      }, 600);
    } catch (err: any) {
      setLocalError(err?.message || (isNepali ? 'मास्टर की अमान्य छ।' : 'Invalid Master Key'));
    } finally {
      setAdminLoading(false);
    }
  };

  const handleBackdropClick = () => {
    // Only allow closing via backdrop if already logged in with Gmail
    if (!isMandatoryGate) {
      closeAuthModal();
    }
  };

  return (
    <div
      onClick={handleBackdropClick}
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-slate-900 border border-amber-500/40 rounded-2xl shadow-2xl overflow-hidden text-slate-100 relative my-auto"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-950 via-slate-900 to-amber-950 px-5 py-4 border-b border-amber-500/30 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300 font-serif font-bold text-lg shrink-0">
              {isMandatoryGate ? <Mail className="w-4.5 h-4.5 text-amber-300" /> : <Crown className="w-4.5 h-4.5 text-amber-300" />}
            </div>
            <div>
              <h3 className="font-serif font-bold text-amber-200 text-base">
                {isMandatoryGate
                  ? isNepali
                    ? 'Gmail बाट लगइन अनिवार्य छ'
                    : 'Gmail Login Required'
                  : isNepali
                  ? 'Gmail खाता र व्यवस्थापक विवरण'
                  : 'Gmail Account & Admin'}
              </h3>
              <p className="text-[11px] text-amber-400/85">
                {isMandatoryGate
                  ? isNepali
                    ? 'वैदिक ज्योतिष गुरुमा प्रवेश गर्न Google बाट लगइन गर्नुहोस्'
                    : 'Sign in with your Google account to continue'
                  : isNepali
                  ? 'सक्रिय Google / Gmail खाता व्यवस्थापन'
                  : 'Manage your signed-in Gmail account'}
              </p>
            </div>
          </div>
          {!isMandatoryGate && (
            <button
              onClick={closeAuthModal}
              aria-label={isNepali ? 'बन्द गर्नुहोस्' : 'Close'}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Content */}
        <div className="p-5 space-y-4">
          {/* Mandatory Login Gate View */}
          {isMandatoryGate ? (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-center space-y-2">
                <div className="w-12 h-12 mx-auto rounded-full bg-gradient-to-br from-amber-400 via-amber-500 to-amber-600 p-0.5 shadow-lg flex items-center justify-center">
                  <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center text-amber-300 font-serif font-bold text-xl">
                    ॐ
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-amber-100 font-medium leading-relaxed">
                  {isNepali
                    ? 'यो एप प्रयोग गर्न आफ्नो Gmail खाताबाट लगइन गर्नु अनिवार्य छ। तलको बटन थिच्दा Google लगइन पपअप (Popup) खुल्नेछ।'
                    : 'Signing in with your Gmail account is required to access this app. Click below to open the Google Sign-In popup.'}
                </p>
                <div className="inline-flex items-center gap-1.5 text-[11px] text-amber-300/90 bg-slate-950/60 px-2.5 py-1 rounded-full border border-amber-500/20">
                  <Lock className="w-3 h-3" />
                  <span>{isNepali ? 'सुरक्षित Google OAuth पपअप प्रमाणीकरण' : 'Secure Google OAuth Popup'}</span>
                </div>
              </div>

              {/* Primary Google Sign-In Popup Button */}
              <button
                type="button"
                onClick={handleGooglePopupLogin}
                disabled={googleLoading}
                className="w-full py-3 px-4 rounded-xl bg-white hover:bg-slate-100 active:scale-[0.99] disabled:opacity-70 text-slate-900 font-bold text-sm shadow-lg border border-slate-200 transition flex items-center justify-center gap-3 cursor-pointer"
              >
                {googleLoading ? (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin text-amber-600" />
                    <span>{isNepali ? 'Google पपअप खुल्दैछ...' : 'Opening Google Popup...'}</span>
                  </>
                ) : (
                  <>
                    <GoogleGIcon className="w-5 h-5 shrink-0" />
                    <span>
                      {isNepali
                        ? 'Google / Gmail बाट लगइन गर्नुहोस्'
                        : 'Continue with Google / Gmail'}
                    </span>
                  </>
                )}
              </button>

              {/* Feedback Alerts */}
              {displayError && (
                <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/35 text-rose-200 text-xs flex items-start gap-2 leading-relaxed">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
                  <span>{displayError}</span>
                </div>
              )}

              {successMsg && (
                <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-200 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                  <span>{successMsg}</span>
                </div>
              )}

              {/* Auxiliary Fallback for blocked popups in iframe/webview */}
              <div className="pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowFallbackForm((prev) => !prev)}
                  className="w-full flex items-center justify-between text-[11px] text-slate-400 hover:text-amber-300 transition py-1 cursor-pointer"
                >
                  <span>
                    {isNepali
                      ? 'पपअप (Popup) नखुलेमा Gmail ठेगाना बाट लगइन गर्नुहोस्'
                      : 'Popup blocked? Sign in with your @gmail.com address'}
                  </span>
                  {showFallbackForm ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>

                {showFallbackForm && (
                  <form onSubmit={handleFallbackGmailSubmit} className="mt-2.5 space-y-2.5 p-3 rounded-xl bg-slate-950/80 border border-slate-800">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                        {isNepali ? 'तपाईंको Gmail ठेगाना (@gmail.com):' : 'Your Gmail Address (@gmail.com):'}
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-2.5 pointer-events-none" />
                        <input
                          type="email"
                          required
                          value={gmailInput}
                          onChange={(e) => setGmailInput(e.target.value)}
                          placeholder="example@gmail.com"
                          className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-700 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-lg text-white text-xs placeholder:text-slate-500 outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                        {isNepali ? 'पूरा नाम (ऐच्छिक):' : 'Full Name (Optional):'}
                      </label>
                      <input
                        type="text"
                        value={nameInput}
                        onChange={(e) => setNameInput(e.target.value)}
                        placeholder={isNepali ? 'तपाईंको नाम' : 'Your name'}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-lg text-white text-xs placeholder:text-slate-500 outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={fallbackLoading || !gmailInput.trim()}
                      className="w-full py-2 px-3 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 disabled:opacity-50 text-slate-950 font-bold text-xs shadow transition flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      {fallbackLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <ArrowRight className="w-3.5 h-3.5" />}
                      <span>{isNepali ? 'Gmail बाट प्रवेश गर्नुहोस्' : 'Continue with Gmail'}</span>
                    </button>
                  </form>
                )}
              </div>
            </div>
          ) : (
            /* Logged-in Account & Admin Management View */
            <>
              {currentUser && (
                <div
                  className={`p-3.5 rounded-xl border ${
                    isAdmin
                      ? 'bg-amber-500/10 border-amber-500/40 text-amber-200'
                      : 'bg-slate-800/80 border-slate-700 text-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {currentUser.photoURL ? (
                        <img
                          src={currentUser.photoURL}
                          alt={currentUser.displayName || 'Gmail User'}
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 rounded-full object-cover border-2 border-amber-400/60 shrink-0"
                        />
                      ) : (
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${
                            isAdmin
                              ? 'bg-gradient-to-tr from-amber-500 to-amber-600 text-slate-950 shadow-md ring-2 ring-amber-400/50'
                              : 'bg-amber-500/20 border border-amber-500/40 text-amber-300'
                          }`}
                        >
                          {isAdmin ? '👑' : (currentUser.displayName || currentUser.email || 'G')[0].toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="font-semibold text-xs sm:text-sm text-white flex items-center gap-1.5 flex-wrap">
                          <span className="truncate">{currentUser.displayName || currentUser.customerName || 'Gmail User'}</span>
                          {isAdmin && (
                            <span className="px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 text-[10px] font-extrabold uppercase shrink-0">
                              Super Admin
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] mt-0.5 text-emerald-400 flex items-center gap-1 truncate">
                          <CheckCircle2 className="w-3 h-3 shrink-0" />
                          <span className="truncate">{currentUser.email}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={logout}
                      title="Log out"
                      className="p-1.5 px-2.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 text-xs flex items-center gap-1 transition shrink-0 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>{isNepali ? 'लग आउट' : 'Logout'}</span>
                    </button>
                  </div>

                  {/* Switch Google Account via Popup */}
                  <div className="mt-3 pt-3 border-t border-slate-700/70 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleGooglePopupLogin}
                      disabled={googleLoading}
                      className="flex-1 py-2 px-3 rounded-lg bg-white hover:bg-slate-100 text-slate-900 font-bold text-xs flex items-center justify-center gap-2 shadow transition cursor-pointer disabled:opacity-70"
                    >
                      {googleLoading ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-600" />
                      ) : (
                        <GoogleGIcon className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {isNepali ? 'अर्को Gmail बाट लगइन (Popup)' : 'Switch Gmail (Popup)'}
                      </span>
                    </button>

                    {isAdmin && onOpenAdminPanel && (
                      <button
                        onClick={() => {
                          closeAuthModal();
                          onOpenAdminPanel();
                        }}
                        className="py-2 px-3 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 text-xs font-bold flex items-center gap-1.5 shadow-md transition cursor-pointer"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>{isNepali ? 'एडमिन प्यानल' : 'Admin Panel'}</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Feedback Alerts */}
              {displayError && (
                <div className="p-3 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
                  <span>{displayError}</span>
                </div>
              )}

              {successMsg && (
                <div className="p-3 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                  <span>{successMsg}</span>
                </div>
              )}

              {/* Master Key Verification Section (Optional toggle for Admin) */}
              {!isAdmin && (
                <div className="pt-2 border-t border-slate-800 space-y-3">
                  <button
                    type="button"
                    onClick={() => setShowAdminSection((prev) => !prev)}
                    className="w-full flex items-center justify-between text-xs font-semibold text-amber-300/90 hover:text-amber-200 transition py-1 cursor-pointer"
                  >
                    <span className="flex items-center gap-1.5">
                      <Key className="w-3.5 h-3.5 text-amber-400" />
                      <span>{isNepali ? 'व्यवस्थापक (Admin) मास्टर की प्रमाणीकरण' : 'Admin Master Key Verification'}</span>
                    </span>
                    {showAdminSection ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>

                  {showAdminSection && (
                    <form onSubmit={handleAdminSubmit} className="space-y-3 p-3.5 rounded-xl bg-amber-500/5 border border-amber-500/25">
                      <p className="text-[11px] text-amber-300/80">
                        {isNepali
                          ? 'व्यवस्थापक प्यानल खोल्न आधिकारिक गोप्य मास्टर की (Master Key) प्रविष्ट गर्नुहोस्।'
                          : 'Enter your authorized Secret Master Key to unlock the Admin Panel.'}
                      </p>
                      <div className="relative">
                        <Key className="w-4 h-4 text-slate-500 absolute left-3 top-2.5 pointer-events-none" />
                        <input
                          type="password"
                          required
                          value={adminPin}
                          onChange={(e) => setAdminPin(e.target.value)}
                          placeholder={isNepali ? 'गोप्य मास्टर की राख्नुहोस्' : 'Enter Secret Master Key'}
                          className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-700 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-xl text-white text-xs sm:text-sm placeholder:text-slate-500 outline-none"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={adminLoading || !adminPin.trim()}
                        className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 disabled:opacity-50 text-slate-950 font-bold text-xs shadow transition flex items-center justify-center gap-2 cursor-pointer"
                      >
                        {adminLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
                        <span>{isNepali ? 'मास्टर की प्रमाणीकरण गर्नुहोस्' : 'Verify Master Key & Unlock'}</span>
                      </button>
                    </form>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
