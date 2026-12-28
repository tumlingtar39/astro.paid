import React, { useEffect, useState } from 'react';
import { Download, Smartphone, Share, PlusSquare, X, WifiOff, RefreshCw } from 'lucide-react';
import { Language } from '../../types';

export function useOnlineStatus(): boolean {
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const standaloneQuery = window.matchMedia('(display-mode: standalone)');
    const checkStandalone = () => {
      const isStandalone =
        standaloneQuery.matches ||
        (window.navigator as unknown as { standalone?: boolean }).standalone === true;
      setIsInstalled(isStandalone);
    };

    checkStandalone();

    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIOSDevice = /iphone|ipad|ipod/.test(userAgent);
    setIsIOS(isIOSDevice);

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    standaloneQuery.addEventListener?.('change', checkStandalone);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      standaloneQuery.removeEventListener?.('change', checkStandalone);
    };
  }, []);

  const install = async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  };

  return {
    isInstallable: !!deferredPrompt,
    isInstalled,
    isIOS,
    install,
  };
}

interface OfflineIndicatorProps {
  lang?: Language;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({ lang = 'ne' }) => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-16 sm:bottom-20 md:bottom-5 left-3 z-40 flex items-center gap-2 rounded-xl bg-amber-950/95 border border-amber-500/70 px-3 py-1.5 text-[11px] sm:text-xs font-medium text-amber-100 shadow-xl backdrop-blur-md print:hidden"
    >
      <WifiOff className="w-3.5 h-3.5 text-amber-400 shrink-0" />
      <span>
        {lang === 'ne'
          ? 'अफलाइन मोड — सुरक्षित डेटाबाट चल्दैछ'
          : 'Offline Mode — Running on cached data'}
      </span>
    </div>
  );
};

export const PwaUpdatePrompt: React.FC<OfflineIndicatorProps> = ({ lang = 'ne' }) => {
  const isOnline = useOnlineStatus();
  const [updateAvailable, setUpdateAvailable] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return Boolean((window as Window & { __JYOTISH_PWA_UPDATE_AVAILABLE__?: boolean }).__JYOTISH_PWA_UPDATE_AVAILABLE__);
  });
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    const onUpdateAvailable = () => setUpdateAvailable(true);
    window.addEventListener('jyotish_pwa_update_available', onUpdateAvailable);
    return () => {
      window.removeEventListener('jyotish_pwa_update_available', onUpdateAvailable);
    };
  }, []);

  if (!updateAvailable || !isOnline) return null;

  const handleApplyUpdate = async () => {
    setIsUpdating(true);
    try {
      const updater = (window as Window & { __JYOTISH_PWA_UPDATE__?: () => Promise<void> }).__JYOTISH_PWA_UPDATE__;
      if (updater) {
        await updater();
      } else {
        window.location.reload();
      }
    } catch {
      window.location.reload();
    }
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-16 sm:bottom-20 md:bottom-5 left-3 right-3 sm:right-auto z-40 flex items-center justify-between gap-2.5 rounded-xl bg-stone-950/95 border border-amber-500/70 px-3 py-2 text-[11px] sm:text-xs text-amber-100 shadow-2xl backdrop-blur-md print:hidden"
    >
      <div className="flex items-center gap-2 min-w-0">
        <RefreshCw className={`w-3.5 h-3.5 text-amber-400 shrink-0 ${isUpdating ? 'animate-spin' : ''}`} />
        <span className="truncate font-medium">
          {lang === 'ne' ? 'नयाँ अपडेट उपलब्ध छ' : 'New update available'}
        </span>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => void handleApplyUpdate()}
          disabled={isUpdating}
          className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-[11px] cursor-pointer active:scale-95 transition disabled:opacity-60"
        >
          {lang === 'ne' ? 'अपडेट' : 'Update'}
        </button>
        <button
          type="button"
          onClick={() => setUpdateAvailable(false)}
          className="p-1 rounded-lg text-stone-400 hover:text-amber-100 hover:bg-stone-800 cursor-pointer"
          aria-label={lang === 'ne' ? 'बन्द गर्नुहोस्' : 'Dismiss'}
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

interface PWAInstallButtonProps {
  lang?: Language;
  variant?: 'compact' | 'card';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  lang = 'ne',
  variant = 'compact',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [showDesktopGuide, setShowDesktopGuide] = useState(false);

  const isNepali = lang === 'ne';

  if (isInstalled) {
    return null;
  }

  const iosGuideModal = showIOSGuide && (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-fadeIn"
    >
      <div className="w-full max-w-sm rounded-3xl bg-stone-900 border-2 border-amber-500/50 p-5 shadow-2xl text-stone-100 space-y-4">
        <div className="flex items-center justify-between border-b border-stone-800 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/40">
              <Smartphone className="w-4 h-4" />
            </div>
            <h3 className="text-sm sm:text-base font-bold font-serif text-amber-200">
              {isNepali ? 'iPhone / iPad मा एप इन्स्टल गर्नुहोस्' : 'Install on iPhone / iPad'}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setShowIOSGuide(false)}
            className="p-1 rounded-full hover:bg-stone-800 text-stone-400 hover:text-stone-100 cursor-pointer"
            aria-label="Close guide"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <ol className="space-y-3 text-xs sm:text-sm text-stone-200">
          <li className="flex items-start gap-2.5 bg-stone-950/70 p-2.5 rounded-xl border border-stone-800">
            <Share className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <span>
              {isNepali
                ? '१. Safari ब्राउजरको तल वा माथि रहेको Share (सेयर) आइकनमा थिच्नुहोस्।'
                : '1. Tap the Share button in the Safari toolbar.'}
            </span>
          </li>
          <li className="flex items-start gap-2.5 bg-stone-950/70 p-2.5 rounded-xl border border-stone-800">
            <PlusSquare className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <span>
              {isNepali
                ? '२. तल स्क्रोल गरी "Add to Home Screen" छान्नुहोस् र Add थिच्नुहोस्।'
                : '2. Scroll down and tap "Add to Home Screen", then tap Add.'}
            </span>
          </li>
        </ol>

        <p className="text-[11px] text-amber-300/80">
          {isNepali
            ? 'इन्स्टल गरेपछि यो एप इन्टरनेट बिना (अफलाइन) पनि सिधै होम स्क्रिनबाट खुल्छ।'
            : 'Once installed, the app opens directly from your home screen and works offline.'}
        </p>

        <button
          type="button"
          onClick={() => setShowIOSGuide(false)}
          className="w-full py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-stone-950 font-bold text-xs shadow cursor-pointer"
        >
          {isNepali ? 'बुझें (बन्द गर्नुहोस्)' : 'Got It'}
        </button>
      </div>
    </div>
  );

  if (variant === 'card') {
    return (
      <>
        <div className="bg-stone-950/70 border border-stone-800 rounded-2xl p-4 flex items-center justify-between gap-3">
          <div>
            <span className="font-bold text-amber-300 text-xs sm:text-sm flex items-center gap-1.5">
              <Download className="w-4 h-4 text-amber-400" />
              <span>{isNepali ? 'अफलाइन एप इन्स्टल (Install App)' : 'Install Offline App'}</span>
            </span>
            <p className="text-[11px] text-stone-400 mt-0.5">
              {isNepali
                ? 'मोबाइल वा कम्प्युटरमा इन्स्टल गरी इन्टरनेट बिना पनि कुण्डली, पञ्चाङ्ग र पुराण चलाउनुहोस्'
                : 'Install on your device to use Kundali, Panchang & Scriptures offline'}
            </p>
          </div>

          {isInstallable ? (
            <button
              type="button"
              onClick={() => void install()}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 font-bold text-xs shadow-md shrink-0 cursor-pointer active:scale-95 transition flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isNepali ? 'इन्स्टल गर्नुहोस्' : 'Install App'}</span>
            </button>
          ) : isIOS ? (
            <button
              type="button"
              onClick={() => setShowIOSGuide(true)}
              className="px-3.5 py-2 rounded-xl bg-amber-900/70 hover:bg-amber-800 text-amber-200 border border-amber-600/60 font-bold text-xs shrink-0 cursor-pointer active:scale-95 transition"
            >
              {isNepali ? 'iOS मा इन्स्टल' : 'Install on iOS'}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowDesktopGuide((v) => !v)}
              className="px-3 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-amber-300 border border-stone-700 font-bold text-xs shrink-0 cursor-pointer transition"
            >
              {isNepali ? 'कसरी इन्स्टल गर्ने?' : 'How to Install'}
            </button>
          )}
        </div>

        {showDesktopGuide && !isInstallable && !isIOS && (
          <div className="bg-amber-950/40 border border-amber-700/50 rounded-xl p-3 text-[11px] text-amber-200/90 leading-relaxed">
            {isNepali
              ? 'Chrome वा Edge ब्राउजरको मेनु (⋮) खोलेर "Install app" वा "Add to Home screen" थिच्नुहोस्। अफलाइन क्यास स्वतः सक्रिय छ।'
              : 'Open your browser menu (⋮) and choose "Install app" or "Add to Home screen". Offline caching is already active.'}
          </div>
        )}

        {iosGuideModal}
      </>
    );
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="flex items-center gap-1 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 px-2.5 py-0.5 rounded-full text-[11px] font-bold border border-amber-300/80 shadow-sm transition-all active:scale-95 cursor-pointer"
        title={isNepali ? 'अफलाइन प्रयोगको लागि एप इन्स्टल गर्नुहोस्' : 'Install app for offline use'}
      >
        <Download className="w-3 h-3 shrink-0" />
        <span>{isNepali ? 'इन्स्टल' : 'Install'}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="flex items-center gap-1 bg-amber-900/90 hover:bg-amber-800 text-amber-200 px-2 py-0.5 rounded-full text-[11px] font-semibold border border-amber-600/60 transition-colors active:scale-95 cursor-pointer"
          title={isNepali ? 'iPhone / iPad मा इन्स्टल गर्ने तरिका' : 'Install on iOS'}
        >
          <Download className="w-3 h-3 text-amber-300 shrink-0" />
          <span>{isNepali ? 'इन्स्टल' : 'Install'}</span>
        </button>
        {iosGuideModal}
      </>
    );
  }

  return null;
};
