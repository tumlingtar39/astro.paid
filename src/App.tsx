import React, { useState, useEffect, Suspense } from 'react';
import { Navbar } from './components/Navbar';
import { AccessibilityProvider, useAccessibility, ThemeProvider, useTheme } from './context/AppSettingsContext';
import { AuthProvider } from './context/AuthContext';
import { KundaliInput, KundaliResult, Language } from './types';
import { Sparkles, Loader2 } from 'lucide-react';
import { SubscriptionProvider, useSubscription } from './context/SubscriptionContext';
import { DeviceAuthGate } from './components/license/DeviceAuthGate';
import { MobileDashboardGrid } from './components/dashboard/MobileDashboardGrid';
import { SectionErrorBoundary } from './components/common/ErrorBoundaries';
import { OfflineIndicator, PwaUpdatePrompt } from './components/common/PwaOfflineWidgets';
import { lazyWithRetry } from './utils/lazyWithRetry';
import type { PujaSubMenu } from './utils/pujaEngine';
import {
  scheduleIdlePrefetch,
  prefetchModal,
  prefetchTab,
  registerTabPreloader,
  registerModalPreloader,
  recordOpenedTab,
  recordOpenedModal,
} from './utils/tabPrefetch';

const SubscriptionModal = lazyWithRetry(() =>
  import('./components/subscription/SubscriptionModal').then((m) => ({ default: m.SubscriptionModal }))
);
const AccessibilitySettingsModal = lazyWithRetry(() =>
  import('./components/common/AccessibilitySettingsModal').then((m) => ({ default: m.AccessibilitySettingsModal }))
);

const BasicKundaliSection = lazyWithRetry(() =>
  import('./components/BasicKundaliSection').then((m) => ({ default: m.BasicKundaliSection }))
);
const DashaSection = lazyWithRetry(() =>
  import('./components/DashaSection').then((m) => ({ default: m.DashaSection }))
);
const KundaliSection = lazyWithRetry(() =>
  import('./components/KundaliSection').then((m) => ({ default: m.KundaliSection }))
);
const YearlyPhalitSection = lazyWithRetry(() =>
  import('./components/YearlyPhalitSection').then((m) => ({ default: m.YearlyPhalitSection }))
);
const ChatAssistant = lazyWithRetry(() =>
  import('./components/ChatAssistant').then((m) => ({ default: m.ChatAssistant }))
);
const KundaliMilanSection = lazyWithRetry(() =>
  import('./components/kundali/KundaliMilanSection').then((m) => ({ default: m.KundaliMilanSection }))
);
const NumerologySection = lazyWithRetry(() =>
  import('./components/NumerologySection').then((m) => ({ default: m.NumerologySection }))
);
const VastuSection = lazyWithRetry(() =>
  import('./components/VastuSection').then((m) => ({ default: m.VastuSection }))
);
const DailyRashifalSection = lazyWithRetry(() =>
  import('./components/DailyRashifalSection').then((m) => ({ default: m.DailyRashifalSection }))
);
const VisitingCard = lazyWithRetry(() =>
  import('./components/VisitingCard').then((m) => ({ default: m.VisitingCard }))
);
const MahurLagnaSection = lazyWithRetry(() =>
  import('./components/MahurLagnaSection').then((m) => ({ default: m.MahurLagnaSection }))
);
const GotrawaliSection = lazyWithRetry(() =>
  import('./components/GotrawaliSection').then((m) => ({ default: m.GotrawaliSection }))
);
const MantraSection = lazyWithRetry(() =>
  import('./components/MantraSection').then((m) => ({ default: m.MantraSection }))
);
const PujaSection = lazyWithRetry(() =>
  import('./components/PujaSection').then((m) => ({ default: m.PujaSection }))
);

registerModalPreloader('subscription', () => SubscriptionModal.preload());
registerModalPreloader('settings', () => AccessibilitySettingsModal.preload());
registerModalPreloader('visitingCard', () => VisitingCard.preload());

registerTabPreloader('kundali', () => BasicKundaliSection.preload());
registerTabPreloader('dasha', () => DashaSection.preload());
registerTabPreloader('china17', () => KundaliSection.preload());
registerTabPreloader('phalit', () => YearlyPhalitSection.preload());
registerTabPreloader('assistant', () => ChatAssistant.preload());
registerTabPreloader('milan', () => KundaliMilanSection.preload());
registerTabPreloader('numerology', () => NumerologySection.preload());
registerTabPreloader('vastu', () => VastuSection.preload());
registerTabPreloader('rashifal', () => DailyRashifalSection.preload());
registerTabPreloader('mahur', () => MahurLagnaSection.preload());
registerTabPreloader('gotrawali', () => GotrawaliSection.preload());
registerTabPreloader('mantra', () => MantraSection.preload());
registerTabPreloader('puja', () => PujaSection.preload());
registerTabPreloader('path', () => PujaSection.preload());

interface MainAppContentProps {
  lang: Language;
  setLang: (lang: Language) => void;
}

function LazyAccessibilityModal({ lang, onLanguageChange }: { lang: Language; onLanguageChange: (l: Language) => void }) {
  const { isSettingsOpen } = useAccessibility();
  useEffect(() => {
    if (isSettingsOpen) {
      recordOpenedModal('settings');
    }
  }, [isSettingsOpen]);
  if (!isSettingsOpen) return null;
  return (
    <SectionErrorBoundary lang={lang}>
      <Suspense fallback={null}>
        <AccessibilitySettingsModal lang={lang} onLanguageChange={onLanguageChange} />
      </Suspense>
    </SectionErrorBoundary>
  );
}

function MainAppContent({ lang, setLang }: MainAppContentProps) {
  const [activeTab, setActiveTab] = useState<string>('home');
  const [visitedTabs, setVisitedTabs] = useState<string[]>(['home']);
  const [showVisitingCardModal, setShowVisitingCardModal] = useState<boolean>(false);
  const [pathSubMenuRequest, setPathSubMenuRequest] = useState<{
    subMenu: PujaSubMenu | null;
    key: number;
  }>({ subMenu: null, key: 0 });
  const { isDark } = useTheme();
  const { isSubscribed, isModalOpen, openSubscriptionModal } = useSubscription();

  // Warm up lazy tab chunks in background right after initial paint so any tap opens instantaneously
  useEffect(() => {
    return scheduleIdlePrefetch();
  }, []);

  const handleTabChange = (tabId: string) => {
    if ((tabId === 'china17' || tabId === 'phalit') && !isSubscribed) {
      prefetchModal('subscription');
      recordOpenedModal('subscription');
      openSubscriptionModal(
        tabId === 'china17'
          ? (lang === 'ne' ? 'पूरा चिना (१७ कुण्डली सहितको चिना)' : 'Full Cheena (17 Kundali)')
          : (lang === 'ne' ? 'वार्षिक फलित (Yearly Predictions)' : 'Yearly Predictions')
      );
      return;
    }
    prefetchTab(tabId);
    recordOpenedTab(tabId);
    setVisitedTabs((prev) => (prev.includes(tabId) ? prev : [...prev, tabId]));
    setActiveTab(tabId);
  };

  const handleOpenPathBook = (subMenu: PujaSubMenu | null) => {
    prefetchTab('path');
    recordOpenedTab('path');
    setVisitedTabs((prev) => (prev.includes('path') ? prev : [...prev, 'path']));
    setPathSubMenuRequest((prev) => ({ subMenu, key: prev.key + 1 }));
    setActiveTab('path');
  };

  // Synchronized active Kundali across sections
  const [activeKundali, setActiveKundali] = useState<KundaliResult | null>(() => {
    try {
      const stored = sessionStorage.getItem('active_kundali');
      if (stored) {
        const parsed = JSON.parse(stored);
        return parsed?.result || null;
      }
    } catch (_) {}
    return null;
  });

  const [activeInput, setActiveInput] = useState<KundaliInput | null>(() => {
    try {
      const stored = sessionStorage.getItem('active_kundali');
      if (stored) {
        const parsed = JSON.parse(stored);
        return parsed?.input || null;
      }
    } catch (_) {}
    return null;
  });

  const handleKundaliChange = (result: KundaliResult | null, input: KundaliInput | null) => {
    setActiveKundali(result);
    setActiveInput(input);
  };

  const tabFallback = (
    <div className="flex items-center justify-center py-20 text-amber-400 gap-2 text-sm">
      <Loader2 className="w-5 h-5 animate-spin" />
      <span>{lang === 'ne' ? 'खोल्दैछ...' : 'Loading...'}</span>
    </div>
  );

  return (
    <AccessibilityProvider>
      <div className={`min-h-screen app-root-container font-sans flex flex-col relative transition-colors duration-200 ${
        isDark 
          ? 'bg-[#1c130b] text-amber-50 selection:bg-amber-600 selection:text-amber-50' 
          : 'bg-[#fcfaf6] text-stone-900 selection:bg-amber-500 selection:text-stone-900'
      }`}>
        {/* Background Subtle Gradient & Texture Overlay */}
        <div className="fixed inset-0 app-bg-radial bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-950/40 via-amber-950/90 to-black pointer-events-none -z-10" />

        {/* Main Navigation Bar */}
        <Navbar
          activeTab={activeTab}
          setActiveTab={handleTabChange}
          lang={lang}
          setLang={setLang}
          onOpenPathBook={handleOpenPathBook}
          onOpenVisitingCard={() => {
            recordOpenedModal('visitingCard');
            setShowVisitingCardModal(true);
          }}
        />

        {/* Global Subscription Modal (Lazy loaded only when open) */}
        {isModalOpen && (
          <SectionErrorBoundary lang={lang}>
            <Suspense fallback={null}>
              <SubscriptionModal lang={lang} />
            </Suspense>
          </SectionErrorBoundary>
        )}

        {/* App Settings, Theme Mode & Subscription Hub Modal (Lazy loaded only when open) */}
        <LazyAccessibilityModal lang={lang} onLanguageChange={setLang} />

        {/* Main Content Area (Visited tabs stay mounted for 0ms instant switching) */}
        <main className="flex-1 pb-28 sm:pb-32">
          <div className={activeTab === 'home' || activeTab === 'dashboard' ? 'block' : 'hidden print:hidden'}>
            <MobileDashboardGrid
              lang={lang}
              setLang={setLang}
              activeTab={activeTab}
              onSelectTab={handleTabChange}
              onOpenPathBook={handleOpenPathBook}
              onOpenVisitingCard={() => {
                recordOpenedModal('visitingCard');
                setShowVisitingCardModal(true);
              }}
              onOpenSubscriptionModal={() => {
                recordOpenedModal('subscription');
                openSubscriptionModal();
              }}
            />
          </div>

          {visitedTabs.includes('kundali') && (
            <div className={activeTab === 'kundali' ? 'block' : 'hidden print:hidden'}>
              <SectionErrorBoundary lang={lang} onBackHome={() => setActiveTab('home')}>
                <Suspense fallback={tabFallback}>
                  <BasicKundaliSection
                    lang={lang}
                    activeKundali={activeKundali}
                    activeInput={activeInput}
                    onKundaliChange={handleKundaliChange}
                    onOpenChina17={() => handleTabChange('china17')}
                    onOpenDasha={() => handleTabChange('dasha')}
                  />
                </Suspense>
              </SectionErrorBoundary>
            </div>
          )}

          {visitedTabs.includes('dasha') && (
            <div className={activeTab === 'dasha' ? 'block' : 'hidden print:hidden'}>
              <SectionErrorBoundary lang={lang} onBackHome={() => setActiveTab('home')}>
                <Suspense fallback={tabFallback}>
                  <DashaSection
                    lang={lang}
                    activeKundali={activeKundali}
                    activeInput={activeInput}
                    onKundaliChange={handleKundaliChange}
                    onNavigateToKundali={() => handleTabChange('kundali')}
                  />
                </Suspense>
              </SectionErrorBoundary>
            </div>
          )}

          {visitedTabs.includes('china17') && (
            <div className={activeTab === 'china17' ? 'block' : 'hidden print:hidden'}>
              <SectionErrorBoundary lang={lang} onBackHome={() => setActiveTab('home')}>
                <Suspense fallback={tabFallback}>
                  <KundaliSection
                    lang={lang}
                    activeKundali={activeKundali}
                    activeInput={activeInput}
                    onKundaliChange={handleKundaliChange}
                    onOpenYearlyPhalit={() => handleTabChange('phalit')}
                  />
                </Suspense>
              </SectionErrorBoundary>
            </div>
          )}

          {visitedTabs.includes('phalit') && (
            <div className={activeTab === 'phalit' ? 'block' : 'hidden print:hidden'}>
              <SectionErrorBoundary lang={lang} onBackHome={() => setActiveTab('home')}>
                <Suspense fallback={tabFallback}>
                  <YearlyPhalitSection
                    lang={lang}
                    initialKundali={activeKundali}
                    initialInput={activeInput}
                    onKundaliChange={handleKundaliChange}
                  />
                </Suspense>
              </SectionErrorBoundary>
            </div>
          )}

          {visitedTabs.includes('milan') && (
            <div className={activeTab === 'milan' ? 'block' : 'hidden print:hidden'}>
              <SectionErrorBoundary lang={lang} onBackHome={() => setActiveTab('home')}>
                <Suspense fallback={tabFallback}>
                  <KundaliMilanSection lang={lang} />
                </Suspense>
              </SectionErrorBoundary>
            </div>
          )}

          {visitedTabs.includes('numerology') && (
            <div className={activeTab === 'numerology' ? 'block' : 'hidden print:hidden'}>
              <SectionErrorBoundary lang={lang} onBackHome={() => setActiveTab('home')}>
                <Suspense fallback={tabFallback}>
                  <NumerologySection lang={lang} />
                </Suspense>
              </SectionErrorBoundary>
            </div>
          )}

          {visitedTabs.includes('vastu') && (
            <div className={activeTab === 'vastu' ? 'block' : 'hidden print:hidden'}>
              <SectionErrorBoundary lang={lang} onBackHome={() => setActiveTab('home')}>
                <Suspense fallback={tabFallback}>
                  <VastuSection lang={lang} />
                </Suspense>
              </SectionErrorBoundary>
            </div>
          )}

          {visitedTabs.includes('rashifal') && (
            <div className={activeTab === 'rashifal' ? 'block' : 'hidden print:hidden'}>
              <SectionErrorBoundary lang={lang} onBackHome={() => setActiveTab('home')}>
                <Suspense fallback={tabFallback}>
                  <DailyRashifalSection lang={lang} />
                </Suspense>
              </SectionErrorBoundary>
            </div>
          )}

          {visitedTabs.includes('mahur') && (
            <div className={activeTab === 'mahur' ? 'block' : 'hidden print:hidden'}>
              <SectionErrorBoundary lang={lang} onBackHome={() => setActiveTab('home')}>
                <Suspense fallback={tabFallback}>
                  <MahurLagnaSection lang={lang} />
                </Suspense>
              </SectionErrorBoundary>
            </div>
          )}

          {visitedTabs.includes('gotrawali') && (
            <div className={activeTab === 'gotrawali' ? 'block' : 'hidden print:hidden'}>
              <SectionErrorBoundary lang={lang} onBackHome={() => setActiveTab('home')}>
                <Suspense fallback={tabFallback}>
                  <GotrawaliSection lang={lang} />
                </Suspense>
              </SectionErrorBoundary>
            </div>
          )}

          {visitedTabs.includes('mantra') && (
            <div className={activeTab === 'mantra' ? 'block' : 'hidden print:hidden'}>
              <SectionErrorBoundary lang={lang} onBackHome={() => setActiveTab('home')}>
                <Suspense fallback={tabFallback}>
                  <MantraSection lang={lang} />
                </Suspense>
              </SectionErrorBoundary>
            </div>
          )}

          {visitedTabs.includes('puja') && (
            <div className={activeTab === 'puja' ? 'block' : 'hidden print:hidden'}>
              <SectionErrorBoundary lang={lang} onBackHome={() => setActiveTab('home')}>
                <Suspense fallback={tabFallback}>
                  <PujaSection
                    lang={lang}
                    scope="karma"
                    isVisible={activeTab === 'puja'}
                    onBackHome={() => setActiveTab('home')}
                  />
                </Suspense>
              </SectionErrorBoundary>
            </div>
          )}

          {visitedTabs.includes('path') && (
            <div className={activeTab === 'path' ? 'block' : 'hidden print:hidden'}>
              <SectionErrorBoundary lang={lang} onBackHome={() => setActiveTab('home')}>
                <Suspense fallback={tabFallback}>
                  <PujaSection
                    lang={lang}
                    scope="path"
                    initialSubMenu={pathSubMenuRequest.subMenu}
                    navigationKey={pathSubMenuRequest.key}
                    isVisible={activeTab === 'path'}
                    onBackHome={() => setActiveTab('home')}
                  />
                </Suspense>
              </SectionErrorBoundary>
            </div>
          )}

          {visitedTabs.includes('assistant') && (
            <div className={activeTab === 'assistant' ? 'block' : 'hidden print:hidden'}>
              <SectionErrorBoundary lang={lang} onBackHome={() => setActiveTab('home')}>
                <Suspense fallback={tabFallback}>
                  <ChatAssistant lang={lang} />
                </Suspense>
              </SectionErrorBoundary>
            </div>
          )}
        </main>

          {/* Visiting Card Modal */}
          {showVisitingCardModal && (
            <SectionErrorBoundary lang={lang}>
              <Suspense fallback={null}>
                <VisitingCard
                  lang={lang}
                  isModal={true}
                  onClose={() => setShowVisitingCardModal(false)}
                />
              </Suspense>
            </SectionErrorBoundary>
          )}

          {/* Floating Visiting Card Button (Quick Access - Hidden on Phalit, Rashifal & Mahur to prevent covering content) */}
          {activeTab !== 'phalit' && activeTab !== 'rashifal' && activeTab !== 'mahur' && (
            <button
              onPointerDown={() => prefetchModal('visitingCard')}
              onMouseEnter={() => prefetchModal('visitingCard')}
              onClick={() => {
                recordOpenedModal('visitingCard');
                setShowVisitingCardModal(true);
              }}
              className="fixed bottom-16 sm:bottom-20 md:bottom-6 right-3 sm:right-6 z-30 bg-gradient-to-r from-amber-500 to-amber-600 text-amber-950 font-bold px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-full shadow-2xl border-2 border-amber-300 hover:scale-105 active:scale-95 transition-all flex items-center gap-1.5 sm:gap-2 group print:hidden"
              title="ज्योतिष परामर्श केन्द्र - भिजिटिङ कार्ड हेर्नुहोस्"
            >
              <Sparkles className="w-4 h-4 text-amber-950 group-hover:rotate-12 transition-transform shrink-0" />
              <span className="text-xs sm:text-sm font-serif font-bold whitespace-nowrap">
                {lang === 'ne' ? '📇 भिजिटिङ कार्ड' : '📇 Visiting Card'}
              </span>
            </button>
          )}


          <OfflineIndicator lang={lang} />
          <PwaUpdatePrompt lang={lang} />
        </div>
      </AccessibilityProvider>
  );
}

export default function App() {
  const [lang, setLang] = useState<Language>('ne');

  return (
    <AuthProvider>
      <SubscriptionProvider>
        <ThemeProvider>
          <DeviceAuthGate language={lang} onLanguageChange={setLang}>
            <MainAppContent lang={lang} setLang={setLang} />
          </DeviceAuthGate>
        </ThemeProvider>
      </SubscriptionProvider>
    </AuthProvider>
  );
}

