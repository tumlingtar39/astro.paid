import React, { useState, useEffect, useRef, Suspense } from 'react';
import { Navbar } from './components/Navbar';
import { AccessibilityProvider, useAccessibility, ThemeProvider, useTheme } from './context/AppSettingsContext';
import { AuthProvider } from './context/AuthContext';
import { KundaliInput, KundaliResult, Language } from './types';
import { Sparkles, Loader2, Crown, ArrowLeft, LayoutGrid } from 'lucide-react';
import { SubscriptionProvider, useSubscription } from './context/SubscriptionContext';
import { DeviceAuthGate } from './components/license/DeviceAuthGate';
import { MobileDashboardGrid } from './components/dashboard/MobileDashboardGrid';
import { JyotishGridMenu, JYOTISH_GRID_ITEMS } from './components/dashboard/JyotishGridMenu';
import { SectionErrorBoundary } from './components/common/ErrorBoundaries';
import { OfflineIndicator, PwaUpdatePrompt } from './components/common/PwaOfflineWidgets';
import { lazyWithRetry } from './utils/lazyWithRetry';
import type { PujaSubMenu } from './utils/pujaEngine';
import { useBackButtonHandler } from './utils/backNavigation';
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
const SankalpaGenerator = lazyWithRetry(() =>
  import('./components/common/SankalpaGenerator').then((m) => ({ default: m.SankalpaGenerator }))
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
registerTabPreloader('sankalpa', () => SankalpaGenerator.preload());
registerTabPreloader('gotrawali', () => GotrawaliSection.preload());
registerTabPreloader('mantra', () => MantraSection.preload());
registerTabPreloader('puja', () => PujaSection.preload());
registerTabPreloader('path', () => PujaSection.preload());

const KARMAKANDA_SUBTABS = [
  { id: 'puja', labelNe: 'पूजा / संस्कार विधि', labelEn: 'Puja & Rituals' },
  { id: 'mahur', labelNe: 'माहुर / लग्न लेखन', labelEn: 'Mahur / Lagna' },
  { id: 'sankalpa', labelNe: 'नित्य / बृहत् संकल्प', labelEn: 'Sankalpa' },
];

const JYOTISH_TAB_IDS = [...JYOTISH_GRID_ITEMS.map((t) => t.id), 'assistant'];
const KARMAKANDA_TAB_IDS = KARMAKANDA_SUBTABS.map((t) => t.id);

interface MainAppContentProps {
  lang: Language;
  setLang: (lang: Language) => void;
}

function LazyAccessibilityModal({ lang, onLanguageChange }: { lang: Language; onLanguageChange: (l: Language) => void }) {
  const { isSettingsOpen, closeSettings } = useAccessibility();
  useEffect(() => {
    if (isSettingsOpen) {
      recordOpenedModal('settings');
    }
  }, [isSettingsOpen]);
  useBackButtonHandler(isSettingsOpen, () => closeSettings(), 60, 'settings-modal');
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
  const [lastJyotishTab, setLastJyotishTab] = useState<string>('kundali');
  const [lastKarmakandaTab, setLastKarmakandaTab] = useState<string>('puja');
  const [visitedTabs, setVisitedTabs] = useState<string[]>(['home']);
  const [showVisitingCardModal, setShowVisitingCardModal] = useState<boolean>(false);
  const [pathSubMenuRequest, setPathSubMenuRequest] = useState<{
    subMenu: PujaSubMenu | null;
    key: number;
  }>({ subMenu: null, key: 0 });
  const { isDark } = useTheme();
  const { isSubscribed, isModalOpen, openSubscriptionModal, closeSubscriptionModal } = useSubscription();
  const tabHistoryRef = useRef<string[]>([]);

  // Warm up lazy tab chunks in background right after initial paint so any tap opens instantaneously
  useEffect(() => {
    return scheduleIdlePrefetch();
  }, []);

  const pushTabHistory = (fromTab: string, toTab: string) => {
    const isToHome = toTab === 'home' || toTab === 'dashboard';
    if (isToHome) {
      tabHistoryRef.current = [];
      return;
    }
    if (fromTab === toTab) return;
    const isFromHome = fromTab === 'home' || fromTab === 'dashboard';
    const nextHist = tabHistoryRef.current.filter((t) => t !== toTab);
    if (!isFromHome && nextHist[nextHist.length - 1] !== fromTab) {
      nextHist.push(fromTab);
    } else if (isFromHome && nextHist.length === 0) {
      nextHist.push('home');
    }
    if (nextHist.length > 20) {
      nextHist.splice(0, nextHist.length - 20);
    }
    tabHistoryRef.current = nextHist;
  };

  const handleTabChange = (rawTabId: string) => {
    const tabId =
      rawTabId === 'jyotish'
        ? 'jyotish'
        : rawTabId === 'karmakanda'
        ? lastKarmakandaTab
        : rawTabId;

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

    if (JYOTISH_TAB_IDS.includes(tabId)) {
      setLastJyotishTab(tabId);
    } else if (KARMAKANDA_TAB_IDS.includes(tabId)) {
      setLastKarmakandaTab(tabId);
    }

    pushTabHistory(activeTab, tabId);
    prefetchTab(tabId);
    recordOpenedTab(tabId);
    setVisitedTabs((prev) => (prev.includes(tabId) ? prev : [...prev, tabId]));
    setActiveTab(tabId);
  };

  const handleOpenPathBook = (subMenu: PujaSubMenu | null) => {
    pushTabHistory(activeTab, 'path');
    prefetchTab('path');
    recordOpenedTab('path');
    setVisitedTabs((prev) => (prev.includes('path') ? prev : [...prev, 'path']));
    setPathSubMenuRequest((prev) => ({ subMenu, key: prev.key + 1 }));
    setActiveTab('path');
  };

  const handleSystemBack = (): boolean => {
    const isCurrentJyotishTool = JYOTISH_TAB_IDS.includes(activeTab);
    let prevTab: string | undefined;
    while (tabHistoryRef.current.length > 0) {
      const candidate = tabHistoryRef.current.pop();
      if (candidate && candidate !== activeTab) {
        prevTab = candidate;
        break;
      }
    }
    if (!prevTab) {
      prevTab = isCurrentJyotishTool ? 'jyotish' : 'home';
    }
    const goingHome = prevTab === 'home' || prevTab === 'dashboard';
    if (goingHome) {
      tabHistoryRef.current = [];
    }
    setActiveTab(prevTab);
    return !goingHome;
  };

  const isAwayFromHome = activeTab !== 'home' && activeTab !== 'dashboard';
  useBackButtonHandler(isAwayFromHome, handleSystemBack, 10, activeTab);
  useBackButtonHandler(isModalOpen, () => closeSubscriptionModal(), 60, 'subscription-modal');
  useBackButtonHandler(showVisitingCardModal, () => setShowVisitingCardModal(false), 60, 'visiting-card-modal');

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
          {/* Contextual Return-to-Grid Bar inside any Jyotish sub-section */}
          {JYOTISH_TAB_IDS.includes(activeTab) && (() => {
            const activeMeta = JYOTISH_GRID_ITEMS.find((item) => item.id === activeTab);
            return (
              <div
                className={`relative z-20 border-b print:hidden transition-colors ${
                  isDark
                    ? 'bg-[#1c130b]/95 border-amber-800/50 text-amber-100'
                    : 'bg-[#fcfaf6]/95 border-stone-200 text-stone-800'
                }`}
              >
                <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => handleTabChange('jyotish')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold border transition-all cursor-pointer active:scale-95 min-h-[38px] focus-visible:outline-none focus-visible:ring-2 ${
                      isDark
                        ? 'bg-amber-950/80 hover:bg-amber-900/80 border-amber-700/60 text-amber-100 focus-visible:ring-amber-400'
                        : 'bg-white hover:bg-stone-100 border-stone-300 text-[#8b1d1d] focus-visible:ring-[#8b1d1d]'
                    }`}
                  >
                    <ArrowLeft className="w-4 h-4 shrink-0" />
                    <LayoutGrid className="w-3.5 h-3.5 shrink-0 opacity-80" />
                    <span>{lang === 'ne' ? 'ज्योतिष ग्रिड' : 'Jyotish Grid'}</span>
                  </button>

                  {activeMeta && (
                    <div
                      className={`text-xs sm:text-sm font-semibold truncate flex items-center gap-1.5 ${
                        isDark ? 'text-amber-200/85' : 'text-stone-600'
                      }`}
                    >
                      <span className="truncate font-serif font-bold">
                        {lang === 'ne' ? activeMeta.titleNe : activeMeta.titleEn}
                      </span>
                      <span aria-hidden="true" className="opacity-50">·</span>
                      <span className="text-[11px] sm:text-xs shrink-0 inline-flex items-center gap-1 opacity-80">
                        {activeMeta.pro && <Crown className="w-3 h-3 text-amber-500" />}
                        {lang === 'ne' ? activeMeta.metaNe : activeMeta.metaEn}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })()}

          {/* Grouped Sub-Menu Bar inside कर्मकाण्ड */}
          {KARMAKANDA_TAB_IDS.includes(activeTab) && (
            <div className="relative z-20 bg-[#1c130b]/95 border-b border-orange-800/50 print:hidden">
              <div className="max-w-7xl mx-auto px-2.5 sm:px-4 py-2 flex items-center justify-center sm:justify-start gap-2 overflow-x-auto no-scrollbar">
                {KARMAKANDA_SUBTABS.map((sub) => {
                  const active = activeTab === sub.id;
                  return (
                    <button
                      key={sub.id}
                      onPointerDown={() => prefetchTab(sub.id)}
                      onMouseEnter={() => prefetchTab(sub.id)}
                      onClick={() => handleTabChange(sub.id)}
                      className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer active:scale-95 border ${
                        active
                          ? 'bg-gradient-to-r from-orange-500 to-amber-400 text-stone-950 border-amber-200 shadow-md'
                          : 'bg-amber-950/75 text-amber-200/90 border-orange-800/60 hover:bg-orange-950/80 hover:text-amber-50'
                      }`}
                    >
                      <span>{lang === 'ne' ? sub.labelNe : sub.labelEn}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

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

          <div className={activeTab === 'jyotish' ? 'block' : 'hidden print:hidden'}>
            <JyotishGridMenu
              lang={lang}
              lastActiveTab={lastJyotishTab}
              isSubscribed={isSubscribed}
              onSelectTab={handleTabChange}
              onBackHome={() => handleTabChange('home')}
            />
          </div>

          {visitedTabs.includes('kundali') && (
            <div className={activeTab === 'kundali' ? 'block' : 'hidden print:hidden'}>
              <SectionErrorBoundary lang={lang} onBackHome={() => handleTabChange('home')}>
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
              <SectionErrorBoundary lang={lang} onBackHome={() => handleTabChange('home')}>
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
              <SectionErrorBoundary lang={lang} onBackHome={() => handleTabChange('home')}>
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
              <SectionErrorBoundary lang={lang} onBackHome={() => handleTabChange('home')}>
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
              <SectionErrorBoundary lang={lang} onBackHome={() => handleTabChange('home')}>
                <Suspense fallback={tabFallback}>
                  <KundaliMilanSection lang={lang} />
                </Suspense>
              </SectionErrorBoundary>
            </div>
          )}

          {visitedTabs.includes('numerology') && (
            <div className={activeTab === 'numerology' ? 'block' : 'hidden print:hidden'}>
              <SectionErrorBoundary lang={lang} onBackHome={() => handleTabChange('home')}>
                <Suspense fallback={tabFallback}>
                  <NumerologySection lang={lang} />
                </Suspense>
              </SectionErrorBoundary>
            </div>
          )}

          {visitedTabs.includes('vastu') && (
            <div className={activeTab === 'vastu' ? 'block' : 'hidden print:hidden'}>
              <SectionErrorBoundary lang={lang} onBackHome={() => handleTabChange('home')}>
                <Suspense fallback={tabFallback}>
                  <VastuSection lang={lang} />
                </Suspense>
              </SectionErrorBoundary>
            </div>
          )}

          {visitedTabs.includes('rashifal') && (
            <div className={activeTab === 'rashifal' ? 'block' : 'hidden print:hidden'}>
              <SectionErrorBoundary lang={lang} onBackHome={() => handleTabChange('home')}>
                <Suspense fallback={tabFallback}>
                  <DailyRashifalSection lang={lang} />
                </Suspense>
              </SectionErrorBoundary>
            </div>
          )}

          {visitedTabs.includes('mahur') && (
            <div className={activeTab === 'mahur' ? 'block' : 'hidden print:hidden'}>
              <SectionErrorBoundary lang={lang} onBackHome={() => handleTabChange('home')}>
                <Suspense fallback={tabFallback}>
                  <MahurLagnaSection lang={lang} />
                </Suspense>
              </SectionErrorBoundary>
            </div>
          )}

          {visitedTabs.includes('sankalpa') && (
            <div className={activeTab === 'sankalpa' ? 'block' : 'hidden print:hidden'}>
              <SectionErrorBoundary lang={lang} onBackHome={() => handleTabChange('home')}>
                <Suspense fallback={tabFallback}>
                  <div className="max-w-4xl mx-auto px-3 sm:px-4 py-4">
                    <SankalpaGenerator lang={lang} />
                  </div>
                </Suspense>
              </SectionErrorBoundary>
            </div>
          )}

          {visitedTabs.includes('gotrawali') && (
            <div className={activeTab === 'gotrawali' ? 'block' : 'hidden print:hidden'}>
              <SectionErrorBoundary lang={lang} onBackHome={() => handleTabChange('home')}>
                <Suspense fallback={tabFallback}>
                  <GotrawaliSection lang={lang} />
                </Suspense>
              </SectionErrorBoundary>
            </div>
          )}

          {visitedTabs.includes('mantra') && (
            <div className={activeTab === 'mantra' ? 'block' : 'hidden print:hidden'}>
              <SectionErrorBoundary lang={lang} onBackHome={() => handleTabChange('home')}>
                <Suspense fallback={tabFallback}>
                  <MantraSection lang={lang} />
                </Suspense>
              </SectionErrorBoundary>
            </div>
          )}

          {visitedTabs.includes('puja') && (
            <div className={activeTab === 'puja' ? 'block' : 'hidden print:hidden'}>
              <SectionErrorBoundary lang={lang} onBackHome={() => handleTabChange('home')}>
                <Suspense fallback={tabFallback}>
                  <PujaSection
                    lang={lang}
                    scope="karma"
                    isVisible={activeTab === 'puja'}
                    onBackHome={() => handleTabChange('home')}
                  />
                </Suspense>
              </SectionErrorBoundary>
            </div>
          )}

          {visitedTabs.includes('path') && (
            <div className={activeTab === 'path' ? 'block' : 'hidden print:hidden'}>
              <SectionErrorBoundary lang={lang} onBackHome={() => handleTabChange('home')}>
                <Suspense fallback={tabFallback}>
                  <PujaSection
                    lang={lang}
                    scope="path"
                    initialSubMenu={pathSubMenuRequest.subMenu}
                    navigationKey={pathSubMenuRequest.key}
                    isVisible={activeTab === 'path'}
                    onBackHome={() => handleTabChange('home')}
                  />
                </Suspense>
              </SectionErrorBoundary>
            </div>
          )}

          {visitedTabs.includes('assistant') && (
            <div className={activeTab === 'assistant' ? 'block' : 'hidden print:hidden'}>
              <SectionErrorBoundary lang={lang} onBackHome={() => handleTabChange('home')}>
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

