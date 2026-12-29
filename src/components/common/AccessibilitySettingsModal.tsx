import React, { useState } from 'react';
import { useAccessibility, FontScaleLevel, useTheme } from '../../context/AppSettingsContext';
import { useSubscription } from '../../context/SubscriptionContext';
import { useAuth } from '../../context/AuthContext';
import { prefetchModal } from '../../utils/tabPrefetch';
import { Language } from '../../types';
import {
  Eye,
  ZoomIn,
  ZoomOut,
  X,
  CheckCircle2,
  Sun,
  Moon,
  Type,
  Settings,
  ShieldCheck,
  RotateCcw,
  Crown,
  KeyRound,
  PhoneCall,
  AlertCircle,
  ArrowRight,
  ExternalLink,
  CreditCard,
  User,
  LogOut,
  FileText,
  Lock,
  Share2,
  Copy,
  Check,
} from 'lucide-react';
import { PANDIT_INFO } from '../../data/astrologyData';
import { PWAInstallButton } from './PwaOfflineWidgets';

interface AccessibilitySettingsModalProps {
  lang: Language;
  onLanguageChange?: (lang: Language) => void;
}

export const AccessibilitySettingsModal: React.FC<AccessibilitySettingsModalProps> = ({
  lang,
  onLanguageChange,
}) => {
  const {
    fontScale,
    setFontScale,
    scaleMultiplier,
    increaseFontSize,
    decreaseFontSize,
    resetFontSize,
    chartSingleLetterOnly,
    setChartSingleLetterOnly,
    rahuKetuVargaMode,
    setRahuKetuVargaMode,
    isSettingsOpen,
    closeSettings,
  } = useAccessibility();

  const { isDark, toggleTheme } = useTheme();
  const { currentUser, isAdmin, isGmailLoggedIn, openAuthModal, logout } = useAuth();
  const {
    isSubscribed,
    currentPlan,
    expiryInfo,
    openSubscriptionModal,
    redeemCodeAsync,
  } = useSubscription();

  const [activeTab, setActiveTab] = useState<'plans' | 'modes' | 'fonts' | 'account'>('plans');
  const [keyInput, setKeyInput] = useState('');
  const [isActivatingKey, setIsActivatingKey] = useState(false);
  const [keyError, setKeyError] = useState('');
  const [keySuccess, setKeySuccess] = useState('');
  const [justSaved, setJustSaved] = useState(false);
  const [copiedShareLink, setCopiedShareLink] = useState(false);

  if (!isSettingsOpen) return null;

  const isNepali = lang === 'ne';

  const appShareUrl = typeof window !== 'undefined' ? window.location.href : '';
  const appShareText = isNepali
    ? 'वैदिक ज्योतिष गुरु - सम्पूर्ण वैदिक कुण्डली, दशा, पञ्चाङ्ग, राशिफल, कर्मकाण्ड र धार्मिक ग्रन्थ।'
    : 'Baidik Jyotish Guru - Complete Vedic Kundali, Dasha, Panchang, Rashifal & Sacred Texts.';

  const handleShareApp = () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      navigator.share({
        title: isNepali ? 'वैदिक ज्योतिष गुरु' : 'Baidik Jyotish Guru',
        text: appShareText,
        url: appShareUrl,
      }).catch(() => {});
    } else if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(appShareUrl).catch(() => {});
      setCopiedShareLink(true);
      setTimeout(() => setCopiedShareLink(false), 2500);
    }
  };

  const handleCopyAppLink = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(appShareUrl).catch(() => {});
      setCopiedShareLink(true);
      setTimeout(() => setCopiedShareLink(false), 2500);
    }
  };

  const scaleOptions: {
    id: FontScaleLevel;
    labelNe: string;
    labelEn: string;
    badge: string;
    descNe: string;
    descEn: string;
    icon: string;
  }[] = [
    {
      id: 'normal',
      labelNe: 'सामान्य',
      labelEn: 'Normal (100%)',
      badge: '१००%',
      descNe: 'नियमित अक्षर आकार (मानक स्क्रिन)',
      descEn: 'Default standard font size',
      icon: '📱',
    },
    {
      id: 'large',
      labelNe: 'ठूलो (१३०%)',
      labelEn: 'Large (130%)',
      badge: '१३०%',
      descNe: 'स्पष्ट र पढ्न सजिलो (सिफारिस गरिएको)',
      descEn: 'Clear, comfortable & recommended for all',
      icon: '🔍',
    },
    {
      id: 'extra-large',
      labelNe: 'धेरै ठूलो (१६५%)',
      labelEn: 'Extra Large (165%)',
      badge: '१६५%',
      descNe: 'कमजोर आँखा वा पाका उमेरका व्यक्तिका लागि',
      descEn: 'High magnification for tired or older eyes',
      icon: '🔎',
    },
    {
      id: 'ultra-vision',
      labelNe: '👓 चस्मा बिना (-७.०)',
      labelEn: '👓 Low Vision (-7.0)',
      badge: '२००%+',
      descNe: 'चस्मा नलगाई प्रत्यक्ष पढ्न सकिने विशाल अक्षर',
      descEn: 'Ultra-sized text for reading without glasses',
      icon: '👓',
    },
  ];

  const handleSelectScale = (scale: FontScaleLevel) => {
    setFontScale(scale);
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2000);
  };

  const handleActivateKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyInput.trim()) {
      setKeyError(isNepali ? 'कृपया कोड वा इजाजतपत्र की प्रविष्ट गर्नुहोस्।' : 'Please enter code or license key.');
      return;
    }
    setIsActivatingKey(true);
    setKeyError('');
    setKeySuccess('');
    try {
      const result = await redeemCodeAsync(keyInput.trim());
      if (result.success) {
        setKeySuccess(isNepali ? result.messageNe : result.messageEn);
        setKeyInput('');
      } else {
        setKeyError(isNepali ? result.messageNe : result.messageEn);
      }
    } catch (err: any) {
      setKeyError(err?.message || (isNepali ? 'प्रमाणीकरणमा समस्या आयो।' : 'Failed to redeem code.'));
    } finally {
      setIsActivatingKey(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="app-settings-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-black/80 backdrop-blur-sm animate-fadeIn"
    >
      <div className="relative w-full max-w-xl bg-stone-900 border-2 border-amber-500/50 rounded-3xl shadow-2xl text-stone-100 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-gradient-to-r from-amber-950 via-stone-900 to-amber-950 border-b border-amber-700/50 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-2xl bg-amber-500/20 text-amber-300 border border-amber-500/40">
              <Settings className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h2 id="app-settings-title" className="text-base sm:text-lg font-bold text-amber-200 font-serif leading-tight">
                App Setting
              </h2>
            </div>
          </div>
          <button
            onClick={closeSettings}
            className="p-1.5 rounded-full hover:bg-stone-800 text-stone-400 hover:text-stone-100 transition cursor-pointer"
            aria-label="Close settings"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs inside Settings */}
        <div className="flex border-b border-stone-800 bg-stone-950/80 px-3 pt-2 gap-1.5 shrink-0 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('plans')}
            className={`px-3 py-2 text-xs font-bold rounded-t-xl transition-all flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap ${
              activeTab === 'plans'
                ? 'bg-stone-900 text-amber-300 border-t-2 border-amber-400 font-extrabold'
                : 'text-stone-400 hover:text-stone-200 hover:bg-stone-900/40'
            }`}
          >
            <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>{isNepali ? 'सदस्यता योजना' : 'Plans'}</span>
          </button>

          <button
            onClick={() => setActiveTab('modes')}
            className={`px-3 py-2 text-xs font-bold rounded-t-xl transition-all flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap ${
              activeTab === 'modes'
                ? 'bg-stone-900 text-amber-300 border-t-2 border-amber-400 font-extrabold'
                : 'text-stone-400 hover:text-stone-200 hover:bg-stone-900/40'
            }`}
          >
            <Sun className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>{isNepali ? 'मोड र भाषा' : 'Mode & Lang'}</span>
          </button>

          <button
            onClick={() => setActiveTab('fonts')}
            className={`px-3 py-2 text-xs font-bold rounded-t-xl transition-all flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap ${
              activeTab === 'fonts'
                ? 'bg-stone-900 text-amber-300 border-t-2 border-amber-400 font-extrabold'
                : 'text-stone-400 hover:text-stone-200 hover:bg-stone-900/40'
            }`}
          >
            <Eye className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>{isNepali ? 'अक्षर आकार' : 'Font Size'}</span>
          </button>

          <button
            onClick={() => setActiveTab('account')}
            className={`px-3 py-2 text-xs font-bold rounded-t-xl transition-all flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap ${
              activeTab === 'account'
                ? 'bg-stone-900 text-amber-300 border-t-2 border-amber-400 font-extrabold'
                : 'text-stone-400 hover:text-stone-200 hover:bg-stone-900/40'
            }`}
          >
            <User className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>{isNepali ? 'लगइन, सेयर र नियम' : 'Login, Share & Legal'}</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 text-xs sm:text-sm">
          {/* ============================================================== */}
          {/* TAB 1: सदस्यता योजनाहरू तथा कोड सक्रियता (PLANS & MEMBERSHIP) */}
          {/* ============================================================== */}
          {activeTab === 'plans' && (
            <div className="space-y-4 animate-fadeIn">
              {/* Current Status Box */}
              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-amber-950/80 via-stone-900 to-amber-950/80 border border-amber-600/40 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shadow">
                    <Crown className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] text-amber-400 uppercase tracking-wider font-bold block">
                      {isNepali ? 'तपाईँको हालको सदस्यता स्थिति' : 'Current Status'}
                    </span>
                    <strong className="text-sm sm:text-base text-amber-100 font-serif">
                      {isSubscribed
                        ? (isNepali ? `👑 सक्रिय सदस्यता: ${currentPlan.toUpperCase()}` : `👑 Active: ${currentPlan.toUpperCase()}`)
                        : (isNepali ? 'निःशुल्क संस्करण (Free Mode)' : 'Free Mode')}
                    </strong>
                    <p className="text-[10px] text-stone-400 mt-0.5">
                      {isSubscribed
                        ? (expiryInfo?.formattedExpiryNe ? `म्याद: ${expiryInfo.formattedExpiryNe}` : 'सधैंको लागि खुला')
                        : (isNepali ? '१७ कुण्डली र चिना फलितका लागि सदस्यता आवश्यक छ' : 'Full Cheena & Phalit require subscription')}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => openSubscriptionModal()}
                  className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 font-bold text-xs shadow-md shrink-0 cursor-pointer active:scale-95 transition"
                >
                  {isSubscribed ? (isNepali ? 'अपग्रेड / नवीकरण' : 'Upgrade') : (isNepali ? 'प्लान छान्नुहोस्' : 'Select Plan')}
                </button>
              </div>

              {/* 3 Main Subscription Plans Cards */}
              <div className="space-y-2">
                <span className="font-bold text-amber-300 text-xs uppercase tracking-wider block">
                  {isNepali ? 'उपलब्ध सदस्यता योजनाहरू (Pricing Plans):' : 'Available Subscription Plans:'}
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {/* Plan 1: Simple / 1 Month */}
                  <div className="p-3 rounded-2xl bg-stone-950/70 border border-stone-800 flex flex-col justify-between space-y-2 hover:border-amber-600/60 transition">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-stone-300 font-serif">
                          {isNepali ? 'साधारण (Simple)' : 'Simple'}
                        </span>
                        <span className="text-[10px] bg-stone-800 text-stone-300 px-1.5 py-0.5 rounded">
                          १ महिना
                        </span>
                      </div>
                      <p className="text-lg font-bold text-amber-200 font-serif mt-1">
                        रु ३९९ <span className="text-[10px] font-sans text-stone-400 font-normal">/ १ महिना</span>
                      </p>
                      <ul className="text-[10px] text-stone-400 space-y-1 mt-1.5">
                        <li>✓ १७ कुण्डली चार्टहरू</li>
                        <li>✓ परम्परागत नेपाली चिना</li>
                        <li>✓ वार्षिक फलित फलादेश</li>
                      </ul>
                    </div>
                    <button
                      onClick={() => openSubscriptionModal('साधारण प्लान (Simple - रु ३९९)')}
                      className="w-full py-1.5 rounded-xl bg-stone-800 hover:bg-amber-600 hover:text-stone-950 text-amber-300 font-bold text-[11px] transition cursor-pointer"
                    >
                      {isNepali ? 'यो प्लान लिनुहोस्' : 'Choose Plan'}
                    </button>
                  </div>

                  {/* Plan 2: Yearly (Recommended) */}
                  <div className="p-3 rounded-2xl bg-amber-950/40 border-2 border-amber-500/70 flex flex-col justify-between space-y-2 relative shadow-lg">
                    <span className="absolute -top-2.5 right-3 bg-amber-500 text-stone-950 text-[9px] font-black px-2 py-0.5 rounded-full shadow border border-amber-300">
                      ★ लोकप्रिय (Best Value)
                    </span>
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-amber-200 font-serif">
                          {isNepali ? 'वार्षिक (Yearly)' : 'Yearly'}
                        </span>
                        <span className="text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/40 px-1.5 py-0.5 rounded">
                          १ वर्ष
                        </span>
                      </div>
                      <p className="text-lg font-bold text-amber-100 font-serif mt-1">
                        रु ९९९ <span className="text-[10px] font-sans text-amber-300/80 font-normal">/ १ वर्ष</span>
                      </p>
                      <ul className="text-[10px] text-amber-200/90 space-y-1 mt-1.5">
                        <li>✓ १७ कुण्डली + चिना प्रिन्ट</li>
                        <li>✓ सम्पूर्ण वर्षको फलित</li>
                        <li>✓ १ वर्ष असीमित प्रयोग</li>
                      </ul>
                    </div>
                    <button
                      onClick={() => openSubscriptionModal('वार्षिक प्लान (Yearly - रु ९९९)')}
                      className="w-full py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 font-black text-[11px] shadow transition cursor-pointer"
                    >
                      {isNepali ? 'वार्षिक लिनुहोस्' : 'Get Yearly'}
                    </button>
                  </div>

                  {/* Plan 3: Lifetime */}
                  <div className="p-3 rounded-2xl bg-stone-950/70 border border-stone-800 flex flex-col justify-between space-y-2 hover:border-amber-600/60 transition">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-stone-300 font-serif">
                          {isNepali ? 'आजन्म (Lifetime)' : 'Lifetime'}
                        </span>
                        <span className="text-[10px] bg-purple-900/60 text-purple-300 px-1.5 py-0.5 rounded border border-purple-700/50">
                          आजीवन
                        </span>
                      </div>
                      <p className="text-lg font-bold text-purple-200 font-serif mt-1">
                        रु १९९९ <span className="text-[10px] font-sans text-stone-400 font-normal">/ एकपटक</span>
                      </p>
                      <ul className="text-[10px] text-stone-400 space-y-1 mt-1.5">
                        <li>✓ कहिल्यै म्याद नसकिने</li>
                        <li>✓ कुनै नवीकरण गर्नु नपर्ने</li>
                        <li>✓ सधैं सम्पूर्ण फिचर खुला</li>
                      </ul>
                    </div>
                    <button
                      onClick={() => openSubscriptionModal('आजन्म सदस्यता (Lifetime - रु १९९९)')}
                      className="w-full py-1.5 rounded-xl bg-stone-800 hover:bg-purple-700 hover:text-white text-purple-300 font-bold text-[11px] transition cursor-pointer"
                    >
                      {isNepali ? 'आजन्म लिनुहोस्' : 'Get Lifetime'}
                    </button>
                  </div>
                </div>
              </div>

              {/* View Full Plans & QR Payment Button */}
              <button
                onClick={() => openSubscriptionModal()}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 text-stone-950 font-serif font-black text-xs sm:text-sm shadow-xl flex items-center justify-center gap-2 hover:brightness-110 active:scale-98 transition cursor-pointer"
              >
                <CreditCard className="w-4 h-4 text-stone-950" />
                <span>
                  {isNepali
                    ? '👑 सम्पूर्ण योजनाहरू हेर्नुहोस् र भुक्तानी (eSewa / Khalti QR) गर्नुहोस्'
                    : 'View All Plans & Payment Details'}
                </span>
                <ArrowRight className="w-4 h-4 text-stone-950" />
              </button>

              {/* Enter License / Voucher Code Form */}
              <div className="p-3.5 rounded-2xl bg-stone-950/80 border border-stone-800 space-y-2">
                <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-amber-400" />
                  <span>{isNepali ? 'इजाजतपत्र कोड (License Key) सक्रिय गर्नुहोस्:' : 'Activate License Code:'}</span>
                </span>
                <p className="text-[10.5px] text-stone-400">
                  {isNepali
                    ? 'यदि तपाईँले पण्डित ज्यूबाट १० अङ्कको आधिकारिक कोड पाउनुभएको छ भने यहाँ राख्नुहोस्:'
                    : 'Enter your 10-digit activation key or voucher code here:'}
                </p>

                <form onSubmit={handleActivateKey} className="flex gap-2">
                  <input
                    type="text"
                    value={keyInput}
                    onChange={(e) => setKeyInput(e.target.value)}
                    placeholder={isNepali ? 'उदा: VIP-8942 वा NEPAL-1234' : 'Enter key e.g., VIP-8942'}
                    className="flex-1 px-3 py-2 rounded-xl bg-stone-900 border border-stone-700 text-amber-100 text-xs font-mono focus:outline-none focus:border-amber-400"
                  />
                  <button
                    type="submit"
                    disabled={isActivatingKey}
                    className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs shrink-0 disabled:opacity-50 transition cursor-pointer"
                  >
                    {isActivatingKey ? (isNepali ? 'जाँचिदै...' : 'Verifying...') : (isNepali ? 'सक्रिय गर्नुहोस्' : 'Activate')}
                  </button>
                </form>

                {keyError && (
                  <div className="flex items-center gap-1.5 text-rose-400 text-xs bg-rose-950/60 p-2 rounded-lg border border-rose-800">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{keyError}</span>
                  </div>
                )}
                {keySuccess && (
                  <div className="flex items-center gap-1.5 text-emerald-400 text-xs bg-emerald-950/60 p-2 rounded-lg border border-emerald-800">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{keySuccess}</span>
                  </div>
                )}
              </div>

              {/* Direct Support Contact Link */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-2 p-3 rounded-2xl bg-emerald-950/30 border border-emerald-600/40 text-xs">
                <div className="flex items-center gap-2">
                  <PhoneCall className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="text-emerald-200">
                    {isNepali ? 'योजना लिन पण्डित शम्भु प्रसाद लम्सालसँग सिधै सम्पर्क:' : 'Direct Inquiry with Pandit Shambhu Prasad Lamsal:'}
                  </span>
                </div>
                <a
                  href={`https://wa.me/9779863991384?text=${encodeURIComponent(`नमस्ते पण्डित ज्यू! मलाई ज्योतिष एपको सदस्यता योजना लिनु छ। कृपया सहयोग गर्नुहोस्।`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] shadow shrink-0 flex items-center gap-1"
                >
                  <span>WhatsApp: {PANDIT_INFO.whatsappPhone}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* TAB 2: रंग तथा मोड सेटिङ (THEME MODE & LANGUAGE) */}
          {/* ============================================================== */}
          {activeTab === 'modes' && (
            <div className="space-y-4 animate-fadeIn">
              {/* Theme Switcher Card */}
              <div className="bg-stone-950/70 border border-stone-800 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-bold text-amber-300 text-xs sm:text-sm block">
                      {isNepali ? 'रंग मोड (Dark / Light Theme)' : 'Theme Mode'}
                    </span>
                    <p className="text-[11px] text-stone-400 mt-0.5">
                      {isDark
                        ? (isNepali ? 'हाल: डार्क मोड (आँखा नथाक्ने रात्रीकालीन मोड)' : 'Current: Dark Mode')
                        : (isNepali ? 'हाल: लाइट मोड (उज्यालो सुनौलो पृष्ठभूमि)' : 'Current: Light Mode')}
                    </p>
                  </div>

                  <button
                    onClick={toggleTheme}
                    className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-2 shadow-md active:scale-95 ${
                      isDark
                        ? 'bg-amber-900/80 hover:bg-amber-800 text-amber-200 border-amber-600'
                        : 'bg-amber-200 hover:bg-amber-300 text-amber-950 border-amber-400 font-extrabold'
                    }`}
                  >
                    {isDark ? (
                      <>
                        <Sun className="w-4 h-4 text-amber-400 fill-amber-400" />
                        <span>{isNepali ? '☀️ लाइट मोडमा जानुहोस्' : 'Switch to Light'}</span>
                      </>
                    ) : (
                      <>
                        <Moon className="w-4 h-4 text-indigo-700 fill-indigo-700" />
                        <span>{isNepali ? '🌙 डार्क मोडमा जानुहोस्' : 'Switch to Dark'}</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-stone-800/80">
                  <button
                    onClick={() => {
                      if (!isDark) toggleTheme();
                    }}
                    className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                      isDark
                        ? 'bg-amber-950/60 border-amber-400 ring-1 ring-amber-400/40 text-amber-200'
                        : 'bg-stone-900 border-stone-800 text-stone-400'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-bold text-xs">
                      <Moon className="w-3.5 h-3.5" />
                      <span>{isNepali ? 'डार्क मोड' : 'Dark Mode'}</span>
                    </div>
                    <p className="text-[10px] text-stone-400 mt-1">
                      {isNepali ? 'गाढा सुनौलो पृष्ठभूमि, कमजोर आँखाका लागि उत्तम' : 'Deep dark gold background'}
                    </p>
                  </button>

                  <button
                    onClick={() => {
                      if (isDark) toggleTheme();
                    }}
                    className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                      !isDark
                        ? 'bg-amber-100 border-amber-500 ring-1 ring-amber-500/40 text-stone-950 font-bold'
                        : 'bg-stone-900 border-stone-800 text-stone-400'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-bold text-xs">
                      <Sun className="w-3.5 h-3.5" />
                      <span>{isNepali ? 'लाइट मोड' : 'Light Mode'}</span>
                    </div>
                    <p className="text-[10px] mt-1 opacity-80">
                      {isNepali ? 'उज्यालो पृष्ठभूमि, दिनको समयका लागि स्पष्ट' : 'Bright clean background'}
                    </p>
                  </button>
                </div>
              </div>

              {/* Language Switcher Card */}
              {onLanguageChange && (
                <div className="bg-stone-950/70 border border-stone-800 rounded-2xl p-4 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-amber-300 text-xs sm:text-sm block">
                      {isNepali ? 'एपको भाषा (Language)' : 'App Language'}
                    </span>
                    <p className="text-[11px] text-stone-400 mt-0.5">
                      {isNepali ? 'नेपाली वा अङ्ग्रेजी (English) मा फेर्नुहोस्' : 'Toggle between Nepali and English'}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 bg-stone-900 p-1 rounded-xl border border-stone-700">
                    <button
                      onClick={() => onLanguageChange('ne')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                        lang === 'ne'
                          ? 'bg-amber-500 text-stone-950 font-black shadow'
                          : 'text-stone-300 hover:text-white'
                      }`}
                    >
                      नेपाली
                    </button>
                    <button
                      onClick={() => onLanguageChange('en')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                        lang === 'en'
                          ? 'bg-amber-500 text-stone-950 font-black shadow'
                          : 'text-stone-300 hover:text-white'
                      }`}
                    >
                      English
                    </button>
                  </div>
                </div>
              )}

              {/* Offline PWA App Install Card */}
              <PWAInstallButton lang={lang} variant="card" />

              {/* Rahu-Ketu Divisional Charts Mode Card */}
              <div className="bg-stone-950/70 border border-stone-800 rounded-2xl p-4 space-y-3">
                <div>
                  <span className="font-bold text-amber-300 text-xs sm:text-sm block">
                    {isNepali ? 'वर्ग कुण्डलीमा राहु-केतु गणना विधि (Rahu-Ketu in Vargas)' : 'Rahu-Ketu Varga Calculation'}
                  </span>
                  <p className="text-[11px] text-stone-400 mt-0.5">
                    {isNepali
                      ? 'D2, D16, D20, D24, D30, D40, D45 वर्गहरूमा राहु-केतु शास्त्रीय पाराशरी मानक वा सधैं आमने-सामने राख्ने'
                      : 'Choose between pure Parashari math (conjoined in D2/D16/D20/D24/D30/D40/D45) or opposite 7th house.'}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setRahuKetuVargaMode('parashari');
                      setJustSaved(true);
                      setTimeout(() => setJustSaved(false), 2000);
                    }}
                    className={`p-3 rounded-xl border text-left transition cursor-pointer flex flex-col justify-between ${
                      rahuKetuVargaMode === 'parashari'
                        ? 'bg-amber-950/60 border-amber-400 ring-1 ring-amber-400/40 text-amber-200'
                        : 'bg-stone-900 border-stone-800 text-stone-400 hover:text-stone-200'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between font-bold text-xs">
                        <span>{isNepali ? '📐 शास्त्रीय पाराशरी (सिफारिस)' : '📐 Parashari (Standard)'}</span>
                        {rahuKetuVargaMode === 'parashari' && (
                          <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-500 text-stone-950 font-bold">
                            {isNepali ? 'सक्रिय' : 'Active'}
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-stone-400 mt-1">
                        {isNepali
                          ? 'BPHS र जगन्नाथ होरा मानक (D2, D16, D20, D24, D30, D40, D45 मा एकै ठाउँ)'
                          : 'BPHS shastric math (conjoined in D2, D16, D20, D24, D30, D40, D45)'}
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setRahuKetuVargaMode('opposite');
                      setJustSaved(true);
                      setTimeout(() => setJustSaved(false), 2000);
                    }}
                    className={`p-3 rounded-xl border text-left transition cursor-pointer flex flex-col justify-between ${
                      rahuKetuVargaMode === 'opposite'
                        ? 'bg-amber-950/60 border-amber-400 ring-1 ring-amber-400/40 text-amber-200'
                        : 'bg-stone-900 border-stone-800 text-stone-400 hover:text-stone-200'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between font-bold text-xs">
                        <span>{isNepali ? '🔄 सधैं आमने-सामने (७ औं भाव)' : '🔄 Always 7th (Opposite)'}</span>
                        {rahuKetuVargaMode === 'opposite' && (
                          <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-500 text-stone-950 font-bold">
                            {isNepali ? 'सक्रिय' : 'Active'}
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-stone-400 mt-1">
                        {isNepali
                          ? 'सबै वर्ग कुण्डलीमा केतुलाई राहुको ठीक सातौं भावमा देखाउने'
                          : 'Ketu is strictly placed 180° opposite in 7th house in all vargas'}
                      </p>
                    </div>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* TAB 3: अक्षरको आकार तथा दृष्टि सुलभता (FONT SIZE ACCESSIBILITY) */}
          {/* ============================================================== */}
          {activeTab === 'fonts' && (
            <div className="space-y-4 animate-fadeIn">
              {/* Permanent Auto-save Banner */}
              <div className="bg-emerald-950/70 border border-emerald-500/40 rounded-2xl p-3 flex items-start gap-2.5">
                <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-emerald-300 text-xs block">
                    {isNepali ? 'स्थायी सेटअप (Auto-Saved Persistently)' : 'Permanent Auto-Saved Settings'}
                  </span>
                  <p className="text-[11px] text-emerald-200/80 leading-relaxed mt-0.5">
                    {isNepali
                      ? 'यहाँ एक पटक मिलाइएको अक्षरको आकार तपाईंको मोबाइल/कम्प्युटरमा सधैंको लागि सुरक्षित रहन्छ। बारम्बार मिलाइरहनु पर्दैन।'
                      : 'Once configured here, your chosen font scale is saved permanently on this device. No need to set it up again.'}
                  </p>
                </div>
              </div>

              {/* 4 Font Scale Levels */}
              <div className="space-y-2">
                <div className="flex items-center justify-between px-1">
                  <span className="font-bold text-amber-300 text-xs uppercase tracking-wider flex items-center gap-1.5">
                    <Eye className="w-3.5 h-3.5 text-amber-400" />
                    {isNepali ? 'अक्षरको आकार (Font Scale):' : 'Font Size Level:'}
                  </span>
                  <span className="text-[10px] font-mono text-amber-400/70">
                    {isNepali ? `हालको आकार: ${scaleMultiplier}x` : `Current: ${scaleMultiplier}x`}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {scaleOptions.map((opt) => {
                    const isSelected = fontScale === opt.id;
                    const isUltra = opt.id === 'ultra-vision';
                    return (
                      <button
                        key={opt.id}
                        onClick={() => handleSelectScale(opt.id)}
                        className={`p-3 rounded-2xl border text-left transition-all relative active:scale-[0.98] cursor-pointer flex flex-col justify-between ${
                          isSelected
                            ? isUltra
                              ? 'bg-gradient-to-br from-red-950 via-stone-900 to-amber-950 border-red-500 ring-2 ring-red-400/50 shadow-lg'
                              : 'bg-amber-950/80 border-amber-400 ring-2 ring-amber-400/40 shadow-lg'
                            : 'bg-stone-950/60 hover:bg-stone-800/80 border-stone-800 text-stone-300'
                        }`}
                      >
                        <div className="flex items-center justify-between w-full mb-1">
                          <div className="flex items-center gap-1.5 font-bold">
                            <span className="text-base">{opt.icon}</span>
                            <span className={`text-xs sm:text-sm ${isSelected ? 'text-amber-200' : 'text-stone-200'}`}>
                              {isNepali ? opt.labelNe : opt.labelEn}
                            </span>
                          </div>
                          <span
                            className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                              isSelected
                                ? 'bg-amber-400 text-stone-950 font-black'
                                : 'bg-stone-800 text-stone-400'
                            }`}
                          >
                            {opt.badge}
                          </span>
                        </div>
                        <p className="text-[10.5px] text-stone-400 mt-1 leading-snug">
                          {isNepali ? opt.descNe : opt.descEn}
                        </p>
                        {isSelected && (
                          <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-400 mt-2">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>{isNepali ? 'सक्रिय (Active)' : 'Active'}</span>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Fine Tuning Buttons */}
              <div className="bg-stone-950/70 border border-stone-800 rounded-2xl p-3 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-stone-300 text-xs">
                    {isNepali ? 'अक्षर थप घटाउने / बढाउने (Fine-Tune):' : 'Fine-Tune Steps:'}
                  </span>
                  <button
                    onClick={resetFontSize}
                    className="flex items-center gap-1 text-[11px] text-stone-400 hover:text-amber-300 transition cursor-pointer"
                    title="पूर्वनिर्धारितमा फर्कनुहोस्"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>{isNepali ? 'रिसेट' : 'Reset'}</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={decreaseFontSize}
                    disabled={fontScale === 'normal'}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 disabled:opacity-30 disabled:cursor-not-allowed font-bold text-xs active:scale-95 transition cursor-pointer"
                  >
                    <ZoomOut className="w-4 h-4 text-amber-400" />
                    <span>A- ({isNepali ? 'सानो बनाउनुहोस्' : 'Decrease'})</span>
                  </button>
                  <button
                    onClick={increaseFontSize}
                    disabled={fontScale === 'ultra-vision'}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 disabled:opacity-30 disabled:cursor-not-allowed font-bold text-xs active:scale-95 transition cursor-pointer"
                  >
                    <ZoomIn className="w-4 h-4 text-amber-400" />
                    <span>A+ ({isNepali ? 'ठूलो बनाउनुहोस्' : 'Increase'})</span>
                  </button>
                </div>
              </div>

              {/* 1-letter Chart Symbol Preference */}
              <div className="bg-stone-950/70 border border-stone-800 rounded-2xl p-3 flex items-center justify-between">
                <div>
                  <span className="font-bold text-stone-200 text-xs block">
                    {isNepali ? 'कुण्डलीमा ग्रह संकेत (Planet Display in Charts)' : 'Planet Chart Display'}
                  </span>
                  <span className="text-[10px] text-stone-400">
                    {isNepali
                      ? 'कुण्डली कोठामा विशाल १-अक्षरे संकेत (सू, चं, मं, बु, गु, शु, श, रा, के) देखाउने'
                      : 'Display large 1-letter bold symbols inside chart houses'}
                  </span>
                </div>
                <button
                  onClick={() => setChartSingleLetterOnly((prev) => !prev)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
                    chartSingleLetterOnly
                      ? 'bg-amber-500 text-stone-950 border-amber-300 font-extrabold shadow-sm'
                      : 'bg-stone-800 text-stone-300 border-stone-700'
                  }`}
                >
                  <Type className="w-3.5 h-3.5" />
                  <span>
                    {chartSingleLetterOnly
                      ? (isNepali ? '१-अक्षर विशाल ✓' : '1-Letter Bold ✓')
                      : (isNepali ? 'पूरा नाम' : 'Full Name')}
                  </span>
                </button>
              </div>

              {/* Live Preview Box */}
              <div className="border border-dashed border-amber-600/50 bg-amber-950/30 rounded-2xl p-3 text-center">
                <span className="text-[10px] uppercase font-bold text-amber-400/80 tracking-wider block mb-1">
                  {isNepali ? 'प्रत्यक्ष पूर्वावलोकन (Live Preview)' : 'Live Font Size Preview'}
                </span>
                <p
                  className="font-serif font-bold text-amber-200 transition-all duration-200"
                  style={{ fontSize: `${scaleMultiplier * 14}px`, lineHeight: 1.3 }}
                >
                  {isNepali
                    ? 'ॐ श्री गणेशाय नमः | लग्न: मेष, चन्द्र: वृष'
                    : 'Om Sri Ganeshaya Namah | Lagna: Aries'}
                </p>
                <p className="text-[10px] text-stone-400 mt-1">
                  {isNepali ? 'तपाईंले छान्नुभएको यो अक्षर सबै कुण्डली र फलितमा लागू हुनेछ।' : 'This font size applies across all charts and readings.'}
                </p>
              </div>
            </div>
          )}
          {/* ============================================================== */}
          {/* TAB 4: Gmail खाता, गोपनीयता नीति र नियम तथा सर्त (ACCOUNT & LEGAL) */}
          {/* ============================================================== */}
          {activeTab === 'account' && (
            <div className="space-y-4 animate-fadeIn">
              {/* Gmail Account & Admin Card */}
              <div className="bg-stone-950/80 border border-stone-800 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-full bg-amber-500/20 border border-amber-500/40 flex items-center justify-center shrink-0 overflow-hidden">
                      {isAdmin ? (
                        <ShieldCheck className="w-5 h-5 text-emerald-400" />
                      ) : isGmailLoggedIn && currentUser?.photoURL ? (
                        <img
                          src={currentUser.photoURL}
                          alt={currentUser.displayName || 'Gmail'}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <User className="w-5 h-5 text-amber-300" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10.5px] font-bold uppercase tracking-wider text-amber-400 block">
                        {isAdmin
                          ? (isNepali ? 'मुख्य व्यवस्थापक (Admin)' : 'Administrator Account')
                          : (isNepali ? 'Gmail खाता र सुरक्षा' : 'Gmail Account & Security')}
                      </span>
                      <p className="text-xs sm:text-sm font-bold text-amber-100 truncate">
                        {isGmailLoggedIn
                          ? (currentUser?.displayName || currentUser?.email || 'Gmail User')
                          : (isNepali ? 'लगइन गरिएको छैन' : 'Not Signed In')}
                      </p>
                      {currentUser?.email && (
                        <p className="text-[11px] text-stone-400 truncate">
                          {currentUser.email}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onPointerDown={() => prefetchModal('auth')}
                    onMouseEnter={() => prefetchModal('auth')}
                    onClick={() => openAuthModal()}
                    className="flex-1 min-w-[160px] py-2 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 font-bold text-xs shadow transition cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <User className="w-3.5 h-3.5" />
                    <span>
                      {isGmailLoggedIn
                        ? (isNepali ? 'खाता परिवर्तन / एडमिन' : 'Switch Account / Admin')
                        : (isNepali ? 'Gmail बाट लगइन गर्नुहोस्' : 'Sign in with Gmail')}
                    </span>
                  </button>

                  {isGmailLoggedIn && (
                    <button
                      type="button"
                      onClick={() => {
                        void logout();
                      }}
                      className="py-2 px-3 rounded-xl bg-stone-900 hover:bg-rose-950/70 text-rose-300 border border-stone-700 hover:border-rose-700/60 font-bold text-xs transition cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>{isNepali ? 'लगआउट' : 'Logout'}</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Share App & Copy Link Card */}
              <div className="bg-stone-950/80 border border-stone-800 rounded-2xl p-4 space-y-3">
                <div className="flex items-center gap-2 text-amber-300 font-bold text-xs sm:text-sm">
                  <Share2 className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>{isNepali ? 'एप सेयर (Share App)' : 'Share App'}</span>
                </div>
                <p className="text-[11px] text-stone-400 leading-relaxed">
                  {isNepali
                    ? 'यो वैदिक ज्योतिष तथा कर्मकाण्ड एप आफन्त, यजमान र साथीहरूलाई सिधै सेयर गर्नुहोस्।'
                    : 'Share this Vedic Astrology & Karmakanda app with friends and family.'}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleShareApp}
                    className="flex-1 min-w-[130px] py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs shadow transition cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>{isNepali ? 'एप सेयर गर्नुहोस्' : 'Share App'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyAppLink}
                    className="py-2 px-3 rounded-xl bg-stone-900 hover:bg-stone-800 text-amber-200 border border-stone-700 font-bold text-xs transition cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    {copiedShareLink ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-300">{isNepali ? 'लिङ्क कपि भयो!' : 'Copied!'}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-amber-400" />
                        <span>{isNepali ? 'लिङ्क कपि' : 'Copy Link'}</span>
                      </>
                    )}
                  </button>

                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(`${appShareText}\n${appShareUrl}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2 px-3 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs transition flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <span>WhatsApp</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>

              {/* Privacy Policy */}
              <div className="bg-stone-950/75 border border-stone-800 rounded-2xl p-4 space-y-2">
                <div className="flex items-center gap-2 text-amber-300 font-bold text-xs sm:text-sm">
                  <Lock className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>{isNepali ? 'गोपनीयता नीति (Privacy Policy)' : 'Privacy Policy'}</span>
                </div>
                <div className="space-y-1.5 text-[11.5px] leading-relaxed text-stone-300">
                  {isNepali ? (
                    <>
                      <p className="font-semibold text-amber-100/90">
                        तपाईंको जन्म विवरण र व्यक्तिगत तथ्याङ्कको सुरक्षा हाम्रो सर्वोच्च प्राथमिकता हो:
                      </p>
                      <p>१. ग्राहकको जन्म मिति, समय र स्थान केवल कुण्डली गणनाका लागि प्रयोग गरिन्छ।</p>
                      <p>२. हामी तपाईंको व्यक्तिगत विवरण कुनै तेस्रो पक्षसँग साझेदारी गर्दैनौं।</p>
                      <p>३. क्लाउड सिंक गर्दा सम्पूर्ण तथ्याङ्क इन्क्रिप्टेड रूपमा सुरक्षित राखिन्छ।</p>
                    </>
                  ) : (
                    <>
                      <p className="font-semibold text-amber-100/90">
                        Your birth details and personal data remain private and protected:
                      </p>
                      <p>1. Birth date, time, and place are used solely for Vedic horoscope calculations.</p>
                      <p>2. We never sell or share your personal details with third parties.</p>
                      <p>3. Synced records are stored securely with encrypted account isolation.</p>
                    </>
                  )}
                </div>
              </div>

              {/* Terms & Conditions */}
              <div className="bg-stone-950/75 border border-stone-800 rounded-2xl p-4 space-y-2">
                <div className="flex items-center gap-2 text-amber-300 font-bold text-xs sm:text-sm">
                  <FileText className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>{isNepali ? 'नियम तथा सर्तहरू (Terms & Conditions)' : 'Terms & Conditions'}</span>
                </div>
                <div className="space-y-1.5 text-[11.5px] leading-relaxed text-stone-300">
                  {isNepali ? (
                    <>
                      <p className="font-semibold text-amber-100/90">सेवाका सर्तहरू तथा मार्गदर्शन:</p>
                      <p>१. वैदिक ज्योतिष सम्भावना र ग्रह स्थितिको आधारमा गरिने मार्गदर्शक विज्ञान हो।</p>
                      <p>२. जीवनका महत्त्वपूर्ण निर्णयहरूमा आफ्नो विवेक र कर्मलाई सदैव प्राथमिकता दिनुहोस्।</p>
                      <p>३. सदस्यता योजनाहरूको भुक्तानी र डिजिटल सेवा तत्काल सक्रिय हुन्छ।</p>
                    </>
                  ) : (
                    <>
                      <p className="font-semibold text-amber-100/90">Terms of Service & Guidance:</p>
                      <p>1. Vedic astrology is an advisory tradition based on planetary calculations.</p>
                      <p>2. Always prioritize personal wisdom and careful judgment in major life decisions.</p>
                      <p>3. Membership plans and digital licenses activate immediately upon verification.</p>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer with Save & Done */}
        <div className="px-5 py-3.5 bg-stone-950 border-t border-stone-800 flex items-center justify-between shrink-0">
          <div className="text-[11px] text-stone-400">
            {justSaved ? (
              <span className="text-emerald-400 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {isNepali ? 'सुरक्षित भयो!' : 'Saved!'}
              </span>
            ) : (
              <span>{isNepali ? 'परिवर्तन स्वतः सेभ हुन्छ' : 'Changes save automatically'}</span>
            )}
          </div>
          <button
            onClick={closeSettings}
            className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 font-black text-xs shadow-md active:scale-95 transition cursor-pointer flex items-center gap-1.5"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{isNepali ? 'सम्पन्न भयो (Done)' : 'Done'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
