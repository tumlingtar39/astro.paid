import React, { useState, Suspense } from 'react';
import {
  Phone,
  FileText,
  ExternalLink,
  X,
  Search,
  Flame,
} from 'lucide-react';
import { Language } from '../../types';
import { PANDIT_INFO } from '../../data/astrologyData';
import { prefetchTab, prefetchModal, registerModalPreloader, recordOpenedModal } from '../../utils/tabPrefetch';
import { lazyWithRetry } from '../../utils/lazyWithRetry';
import { SectionErrorBoundary } from '../common/ErrorBoundaries';
import type { PujaSubMenu } from '../../utils/pujaEngine';
import { useBackButtonHandler } from '../../utils/backNavigation';

const GotrawaliExplorer = lazyWithRetry(() =>
  import('../GotrawaliSection').then((m) => ({ default: m.GotrawaliExplorer }))
);
const MantraExplorer = lazyWithRetry(() =>
  import('../MantraSection').then((m) => ({ default: m.MantraExplorer }))
);
const SankalpaGenerator = lazyWithRetry(() =>
  import('../common/SankalpaGenerator').then((m) => ({ default: m.SankalpaGenerator }))
);

registerModalPreloader('gotra', () => GotrawaliExplorer.preload());
registerModalPreloader('mantra', () => MantraExplorer.preload());
registerModalPreloader('sankalpa', () => SankalpaGenerator.preload());

interface MobileDashboardGridProps {
  lang: Language;
  setLang: (lang: Language) => void;
  activeTab: string;
  onSelectTab: (tabId: string) => void;
  onOpenPathBook?: (subMenu: PujaSubMenu | null) => void;
  onOpenVisitingCard: () => void;
  onOpenAuthModal?: () => void;
  onOpenSubscriptionModal?: () => void;
  isCompact?: boolean;
}

// 12 Rashis and starting letters/syllables
const RASHI_LETTERS = [
  { rashiNe: 'मेष', rashiEn: 'Aries', letters: 'चु, चे, चो, ला, ली, लू, ले, लो, अ', lord: 'मङ्गल (Mars)', symbol: '♈' },
  { rashiNe: 'वृष', rashiEn: 'Taurus', letters: 'ई, उ, ए, ओ, वा, वी, वू, वे, वो', lord: 'शुक्र (Venus)', symbol: '♉' },
  { rashiNe: 'मिथुन', rashiEn: 'Gemini', letters: 'का, की, कू, घ, ङ, छ, के, को, हा', lord: 'बुध (Mercury)', symbol: '♊' },
  { rashiNe: 'कर्कट', rashiEn: 'Cancer', letters: 'ही, हू, हे, हो, डा, डी, डू, डे, डो', lord: 'चन्द्रमा (Moon)', symbol: '♋' },
  { rashiNe: 'सिंह', rashiEn: 'Leo', letters: 'मा, मी, मू, मे, मो, टा, टी, टू, टे', lord: 'सूर्य (Sun)', symbol: '♌' },
  { rashiNe: 'कन्या', rashiEn: 'Virgo', letters: 'टो, पा, पी, पू, ष, ण, ठा, पे, पो', lord: 'बुध (Mercury)', symbol: '♍' },
  { rashiNe: 'तुला', rashiEn: 'Libra', letters: 'रा, री, रू, रे, रो, ता, ती, तू, ते', lord: 'शुक्र (Venus)', symbol: '♎' },
  { rashiNe: 'वृश्चिक', rashiEn: 'Scorpio', letters: 'तो, ना, नी, नू, ने, नो, या, यी, यू', lord: 'मङ्गल (Mars)', symbol: '♏' },
  { rashiNe: 'धनु', rashiEn: 'Sagittarius', letters: 'ये, यो, भा, भी, भू, धा, फा, ढा, भे', lord: 'बृहस्पति (Jupiter)', symbol: '♐' },
  { rashiNe: 'मकर', rashiEn: 'Capricorn', letters: 'भो, जा, जी, खी, खू, खे, खो, गा, गी', lord: 'शनि (Saturn)', symbol: '♑' },
  { rashiNe: 'कुम्भ', rashiEn: 'Aquarius', letters: 'गू, गे, गो, सा, सी, सू, से, सो, दा', lord: 'शनि (Saturn)', symbol: '♒' },
  { rashiNe: 'मीन', rashiEn: 'Pisces', letters: 'दी, दू, थ, झ, ञ, दे, दो, चा, ची', lord: 'बृहस्पति (Jupiter)', symbol: '♓' },
];

export const MobileDashboardGrid: React.FC<MobileDashboardGridProps> = ({
  lang,
  setLang,
  activeTab,
  onSelectTab,
  onOpenPathBook,
  onOpenVisitingCard,
  onOpenAuthModal,
  onOpenSubscriptionModal,
  isCompact = false,
}) => {
  // Active knowledge / utility modals
  const [activeModal, setActiveModal] = useState<
    'rashi' | 'gotra' | 'sankalpa' | 'mantra' | 'muhurat' | 'contact' | null
  >(null);
  useBackButtonHandler(activeModal !== null, () => setActiveModal(null), 60, `home-modal-${activeModal ?? 'none'}`);

  const openKnowledgeModal = (
    modal: 'rashi' | 'gotra' | 'sankalpa' | 'mantra' | 'muhurat' | 'contact'
  ) => {
    if (modal === 'gotra' || modal === 'sankalpa' || modal === 'mantra') {
      prefetchModal(modal);
      recordOpenedModal(modal);
    }
    setActiveModal(modal);
  };

  const [rashiSearch, setRashiSearch] = useState('');

  const filteredRashi = RASHI_LETTERS.filter(
    (r) =>
      r.rashiNe.includes(rashiSearch) ||
      r.rashiEn.toLowerCase().includes(rashiSearch.toLowerCase()) ||
      r.letters.includes(rashiSearch)
  );

  return (
    <div className="w-full max-w-4xl mx-auto px-2.5 sm:px-4 py-3 sm:py-6 space-y-6">
      {/* Category 1: मुख्य सेवाहरू (Main Astrology Services) */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-xs sm:text-sm font-bold tracking-wider text-amber-700 dark:text-amber-400 uppercase font-sans flex items-center gap-1.5">
            <span className="w-1.5 h-3.5 bg-amber-500 rounded-full inline-block" />
            <span>{lang === 'ne' ? 'मुख्य ज्योतिष सेवाहरू' : 'Core Astrology Services'}</span>
          </h2>
          <span className="text-[11px] text-stone-500 dark:text-stone-400 font-medium">
            {lang === 'ne' ? '४x ग्रिड मेनु' : '4-Column Grid'}
          </span>
        </div>

        {/* 4-Column Clean Mobile Grid */}
        <div className="grid grid-cols-4 gap-2 sm:gap-3.5">
          {/* 1. Kundali */}
          <button
            onPointerDown={() => prefetchTab('kundali')}
            onMouseEnter={() => prefetchTab('kundali')}
            onClick={() => onSelectTab('kundali')}
            className={`group flex flex-col items-center justify-center p-2 sm:p-3 rounded-2xl sm:rounded-3xl transition-all duration-200 text-center relative aspect-[1/1.08] sm:aspect-square ${
              activeTab === 'kundali'
                ? 'bg-amber-500/20 border-2 border-amber-500 shadow-md ring-2 ring-amber-400/30'
                : 'bg-gradient-to-b from-amber-950/70 via-stone-900/90 to-amber-950/80 border border-amber-700/50 shadow-md hover:shadow-amber-900/30 hover:border-amber-400 active:scale-95'
            }`}
          >
            <div className="w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-gradient-to-br from-amber-500/30 to-amber-800/40 border border-amber-600/40 flex items-center justify-center mb-1 shadow-xs group-hover:scale-105 transition-transform">
              <span className="text-xl sm:text-2xl">📜</span>
            </div>
            <span className="text-[11px] sm:text-xs font-bold text-amber-100 leading-tight">
              {lang === 'ne' ? 'कुण्डली' : 'Kundali'}
            </span>
            <span className="text-[9px] text-amber-300/80 font-medium mt-0.5 hidden sm:block">
              {lang === 'ne' ? 'निःशुल्क' : 'Free'}
            </span>
          </button>

          {/* 2. Dasha (दशा - विंशोत्तरी, त्रिभागी, योगिनी) right next to Kundali */}
          <button
            onPointerDown={() => prefetchTab('dasha')}
            onMouseEnter={() => prefetchTab('dasha')}
            onClick={() => onSelectTab('dasha')}
            className={`group flex flex-col items-center justify-center p-2 sm:p-3 rounded-2xl sm:rounded-3xl transition-all duration-200 text-center relative aspect-[1/1.08] sm:aspect-square ${
              activeTab === 'dasha'
                ? 'bg-amber-500/20 border-2 border-amber-500 shadow-md ring-2 ring-amber-400/30'
                : 'bg-gradient-to-b from-amber-950/70 via-stone-900/90 to-amber-950/80 border border-amber-700/50 shadow-md hover:shadow-amber-900/30 hover:border-amber-400 active:scale-95'
            }`}
          >
            <div className="w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-gradient-to-br from-amber-500/30 to-amber-800/40 border border-amber-600/40 flex items-center justify-center mb-1 shadow-xs group-hover:scale-105 transition-transform">
              <span className="text-xl sm:text-2xl">⏳</span>
            </div>
            <span className="text-[11px] sm:text-xs font-bold text-amber-100 leading-tight">
              {lang === 'ne' ? 'दशा' : 'Dasha'}
            </span>
            <span className="text-[8px] sm:text-[9px] text-amber-300/90 font-medium mt-0.5 leading-tight">
              {lang === 'ne' ? 'विंशोत्तरी/त्रिभागी' : 'Vimshottari/Yogini'}
            </span>
          </button>

          {/* 3. 17 Kundali & Traditional Cheena Print */}
          <button
            onPointerDown={() => prefetchTab('china17')}
            onMouseEnter={() => prefetchTab('china17')}
            onClick={() => onSelectTab('china17')}
            className={`group flex flex-col items-center justify-center p-2 sm:p-3 rounded-2xl sm:rounded-3xl transition-all duration-200 text-center relative aspect-[1/1.08] sm:aspect-square ${
              activeTab === 'china17'
                ? 'bg-amber-500/20 border-2 border-amber-500 shadow-md ring-2 ring-amber-400/30'
                : 'bg-gradient-to-b from-amber-950/70 via-stone-900/90 to-amber-950/80 border border-amber-700/50 shadow-md hover:shadow-amber-900/30 hover:border-amber-400 active:scale-95'
            }`}
          >
            <span className="absolute top-1 right-1 sm:top-1.5 sm:right-1.5 bg-gradient-to-r from-amber-500 to-amber-600 text-stone-950 text-[8px] sm:text-[9px] font-black px-1.5 py-0.2 rounded-full shadow-xs">
              👑 PRO
            </span>
            <div className="w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-gradient-to-br from-amber-500/30 to-amber-800/40 border border-amber-600/40 flex items-center justify-center mb-1 shadow-xs group-hover:scale-105 transition-transform">
              <span className="text-xl sm:text-2xl">📜</span>
            </div>
            <span className="text-[11px] sm:text-xs font-bold text-amber-100 leading-tight">
              {lang === 'ne' ? 'पूरा चिना' : 'Full Cheena'}
            </span>
            <span className="text-[8px] sm:text-[9.5px] text-amber-300 font-semibold mt-0.5 leading-[1.15] text-center px-0.5">
              {lang === 'ne' ? '१७ कुण्डली सहितको चिना' : 'With 17 Kundali'}
            </span>
          </button>

          {/* 4. Kundali Milan */}
          <button
            onPointerDown={() => prefetchTab('milan')}
            onMouseEnter={() => prefetchTab('milan')}
            onClick={() => onSelectTab('milan')}
            className={`group flex flex-col items-center justify-center p-2 sm:p-3 rounded-2xl sm:rounded-3xl transition-all duration-200 text-center relative aspect-[1/1.08] sm:aspect-square ${
              activeTab === 'milan'
                ? 'bg-rose-950/80 border-2 border-rose-500 shadow-md ring-2 ring-rose-400/30'
                : 'bg-gradient-to-b from-stone-950/80 via-stone-900/90 to-rose-950/40 border border-rose-800/40 shadow-md hover:border-rose-400 active:scale-95'
            }`}
          >
            <div className="w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-gradient-to-br from-rose-900/50 to-rose-800/30 border border-rose-700/40 flex items-center justify-center mb-1 shadow-xs group-hover:scale-105 transition-transform">
              <span className="text-xl sm:text-2xl">👩‍❤️‍👨</span>
            </div>
            <span className="text-[11px] sm:text-xs font-bold text-stone-100 leading-tight">
              {lang === 'ne' ? 'कुण्डली मिलान' : 'Milan'}
            </span>
            <span className="text-[9px] text-rose-300 font-medium mt-0.5 hidden sm:block">
              {lang === 'ne' ? '३६ गुण' : '36 Gunas'}
            </span>
          </button>

          {/* 5. Panchang & Rashifal */}
          <button
            onPointerDown={() => prefetchTab('rashifal')}
            onMouseEnter={() => prefetchTab('rashifal')}
            onClick={() => onSelectTab('rashifal')}
            className={`group flex flex-col items-center justify-center p-2 sm:p-3 rounded-2xl sm:rounded-3xl transition-all duration-200 text-center relative aspect-[1/1.08] sm:aspect-square ${
              activeTab === 'rashifal'
                ? 'bg-sky-950/80 border-2 border-sky-500 shadow-md ring-2 ring-sky-400/30'
                : 'bg-gradient-to-b from-stone-950/80 via-stone-900/90 to-sky-950/40 border border-sky-800/40 shadow-md hover:border-sky-400 active:scale-95'
            }`}
          >
            <div className="w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-gradient-to-br from-sky-900/50 to-sky-800/30 border border-sky-700/40 flex items-center justify-center mb-1 shadow-xs group-hover:scale-105 transition-transform">
              <span className="text-xl sm:text-2xl">🗓️</span>
            </div>
            <span className="text-[10px] sm:text-xs font-bold text-stone-100 leading-tight">
              {lang === 'ne' ? 'पञ्चाङ्ग र राशिफल' : 'Panchang & Rashifal'}
            </span>
            <span className="text-[8.5px] sm:text-[9.5px] text-sky-300 font-medium mt-0.5 leading-tight">
              {lang === 'ne' ? 'मुहूर्त / साईत' : 'Muhurat & Sait'}
            </span>
          </button>

          {/* 6. China Phalit (Predictions) */}
          <button
            onPointerDown={() => prefetchTab('phalit')}
            onMouseEnter={() => prefetchTab('phalit')}
            onClick={() => onSelectTab('phalit')}
            className={`group flex flex-col items-center justify-center p-2 sm:p-3 rounded-2xl sm:rounded-3xl transition-all duration-200 text-center relative aspect-[1/1.08] sm:aspect-square ${
              activeTab === 'phalit'
                ? 'bg-orange-950/80 border-2 border-orange-500 shadow-md ring-2 ring-orange-400/30'
                : 'bg-gradient-to-b from-amber-950/70 via-stone-900/90 to-orange-950/40 border border-orange-800/40 shadow-md hover:border-orange-400 active:scale-95'
            }`}
          >
            <span className="absolute top-1 right-1 sm:top-1.5 sm:right-1.5 bg-gradient-to-r from-amber-500 to-amber-600 text-stone-950 text-[8px] sm:text-[9px] font-black px-1.5 py-0.2 rounded-full shadow-xs">
              👑 PRO
            </span>
            <div className="w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-gradient-to-br from-orange-900/50 to-orange-800/30 border border-orange-700/40 flex items-center justify-center mb-1 shadow-xs group-hover:scale-105 transition-transform">
              <span className="text-xl sm:text-2xl">📖</span>
            </div>
            <span className="text-[11px] sm:text-xs font-bold text-stone-100 leading-tight">
              {lang === 'ne' ? 'चिना फलित' : 'Predictions'}
            </span>
            <span className="text-[9px] text-orange-300 font-medium mt-0.5 hidden sm:block">
              {lang === 'ne' ? 'वार्षिक फलादेश' : 'Yearly'}
            </span>
          </button>

          {/* 7. Numerology (अंकशास्त्र) */}
          <button
            onPointerDown={() => prefetchTab('numerology')}
            onMouseEnter={() => prefetchTab('numerology')}
            onClick={() => onSelectTab('numerology')}
            className={`group flex flex-col items-center justify-center p-2 sm:p-3 rounded-2xl sm:rounded-3xl transition-all duration-200 text-center relative aspect-[1/1.08] sm:aspect-square ${
              activeTab === 'numerology'
                ? 'bg-indigo-950/80 border-2 border-indigo-500 shadow-md ring-2 ring-indigo-400/30'
                : 'bg-gradient-to-b from-stone-950/80 via-stone-900/90 to-indigo-950/40 border border-indigo-800/40 shadow-md hover:border-indigo-400 active:scale-95'
            }`}
          >
            <div className="w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-gradient-to-br from-indigo-900/50 to-indigo-800/30 border border-indigo-700/40 flex items-center justify-center mb-1 shadow-xs group-hover:scale-105 transition-transform">
              <span className="text-xl sm:text-2xl font-mono font-bold text-indigo-300">
                🔢
              </span>
            </div>
            <span className="text-[11px] sm:text-xs font-bold text-stone-100 leading-tight">
              {lang === 'ne' ? 'अंकशास्त्र' : 'Numerology'}
            </span>
            <span className="text-[9px] text-indigo-300 font-medium mt-0.5 hidden sm:block">
              {lang === 'ne' ? 'मूलांक / भाग्यांक' : 'Life Path'}
            </span>
          </button>

          {/* 8. Vastu Shastra */}
          <button
            onPointerDown={() => prefetchTab('vastu')}
            onMouseEnter={() => prefetchTab('vastu')}
            onClick={() => onSelectTab('vastu')}
            className={`group flex flex-col items-center justify-center p-2 sm:p-3 rounded-2xl sm:rounded-3xl transition-all duration-200 text-center relative aspect-[1/1.08] sm:aspect-square ${
              activeTab === 'vastu'
                ? 'bg-emerald-950/80 border-2 border-emerald-500 shadow-md ring-2 ring-emerald-400/30'
                : 'bg-gradient-to-b from-stone-950/80 via-stone-900/90 to-emerald-950/40 border border-emerald-800/40 shadow-md hover:border-emerald-400 active:scale-95'
            }`}
          >
            <div className="w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-gradient-to-br from-emerald-900/50 to-emerald-800/30 border border-emerald-700/40 flex items-center justify-center mb-1 shadow-xs group-hover:scale-105 transition-transform">
              <span className="text-xl sm:text-2xl">🧭</span>
            </div>
            <span className="text-[11px] sm:text-xs font-bold text-stone-100 leading-tight">
              {lang === 'ne' ? 'वास्तु' : 'Vastu'}
            </span>
            <span className="text-[9px] text-emerald-300 font-medium mt-0.5 hidden sm:block">
              {lang === 'ne' ? 'गृह दोष निवारण' : 'Remedies'}
            </span>
          </button>
        </div>
      </section>

      {/* Category 2: कर्मकाण्ड एवं पूजा संस्कार (Pure Karmakanda & Rituals) */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-xs sm:text-sm font-bold tracking-wider text-orange-600 dark:text-orange-400 uppercase font-sans flex items-center gap-1.5">
            <span className="w-1.5 h-3.5 bg-orange-500 rounded-full inline-block" />
            <span>{lang === 'ne' ? 'कर्मकाण्ड एवं संस्कार' : 'Karmakanda & Rituals'}</span>
          </h2>
          <span className="text-[11px] text-stone-500 dark:text-stone-400">
            {lang === 'ne' ? 'पूजा, हवन र विवाह विधि' : 'Puja, Havan & Ceremonies'}
          </span>
        </div>

        <div className="grid grid-cols-4 gap-2 sm:gap-3.5">
          {/* 1. Karmakanda (10 pure Karmakanda rituals only) */}
          <button
            onPointerDown={() => prefetchTab('puja')}
            onMouseEnter={() => prefetchTab('puja')}
            onClick={() => onSelectTab('puja')}
            className={`group flex flex-col items-center justify-center p-2 sm:p-3 rounded-2xl sm:rounded-3xl transition-all duration-200 text-center relative aspect-[1/1.08] sm:aspect-square cursor-pointer ${
              activeTab === 'puja'
                ? 'bg-orange-950/80 border-2 border-orange-500 shadow-md ring-2 ring-orange-400/30'
                : 'bg-gradient-to-b from-amber-950/70 via-stone-900/90 to-orange-950/40 border border-orange-700/50 shadow-md hover:border-orange-400 active:scale-95'
            }`}
          >
            <div className="w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-gradient-to-br from-orange-900/60 to-amber-800/40 border border-orange-600/50 flex items-center justify-center mb-1 shadow-xs group-hover:scale-105 transition-transform">
              <Flame className="w-5 h-5 sm:w-6 sm:h-6 text-amber-300" />
            </div>
            <span className="text-[11px] sm:text-xs font-bold text-amber-100 leading-tight">
              {lang === 'ne' ? 'कर्मकाण्ड' : 'Karmakanda'}
            </span>
            <span className="text-[8.5px] sm:text-[9px] text-orange-300 font-medium mt-0.5 leading-tight">
              {lang === 'ne' ? 'अग्नि • रूद्री • सप्तशती' : 'Agni • Rudri • Saptashati'}
            </span>
          </button>

          {/* 2. Vivaha & Bratabandha Mahur / Lagna Writing */}
          <button
            onPointerDown={() => prefetchTab('mahur')}
            onMouseEnter={() => prefetchTab('mahur')}
            onClick={() => onSelectTab('mahur')}
            className={`group flex flex-col items-center justify-center p-2 sm:p-3 rounded-2xl sm:rounded-3xl transition-all duration-200 text-center relative aspect-[1/1.08] sm:aspect-square cursor-pointer ${
              activeTab === 'mahur'
                ? 'bg-red-950/80 border-2 border-red-500 shadow-md ring-2 ring-red-400/30'
                : 'bg-gradient-to-b from-amber-950/70 via-stone-900/90 to-red-950/40 border border-red-800/40 shadow-md hover:border-red-400 active:scale-95'
            }`}
          >
            <div className="w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-gradient-to-br from-red-900/50 to-amber-800/30 border border-red-700/40 flex items-center justify-center mb-1 shadow-xs group-hover:scale-105 transition-transform">
              <FileText className="w-5 h-5 sm:w-6 sm:h-6 text-amber-300" />
            </div>
            <span className="text-[11px] sm:text-xs font-bold text-amber-100 leading-tight">
              {lang === 'ne' ? 'माहुर / लग्न' : 'Mahur / Lagna'}
            </span>
            <span className="text-[8.5px] sm:text-[9px] text-amber-300 font-medium mt-0.5 leading-tight">
              {lang === 'ne' ? 'विवाह / व्रतबन्ध' : 'Vivaha / Bratabandha'}
            </span>
          </button>

          {/* 3. Sankalpa */}
          <button
            onPointerDown={() => prefetchModal('sankalpa')}
            onMouseEnter={() => prefetchModal('sankalpa')}
            onClick={() => openKnowledgeModal('sankalpa')}
            className="group flex flex-col items-center justify-center p-2 sm:p-3 rounded-2xl sm:rounded-3xl bg-gradient-to-b from-stone-900/90 to-amber-950/60 border border-amber-800/40 shadow-md hover:shadow-amber-900/30 hover:border-amber-400 active:scale-95 transition-all text-center aspect-[1/1.08] sm:aspect-square cursor-pointer"
          >
            <div className="w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-amber-500/20 border border-amber-500/30 flex items-center justify-center mb-1 shadow-xs group-hover:scale-105 transition-transform">
              <span className="text-xl sm:text-2xl">📿</span>
            </div>
            <span className="text-[11px] sm:text-xs font-semibold text-amber-100 leading-tight">
              {lang === 'ne' ? 'संकल्प' : 'Sankalpa'}
            </span>
            <span className="text-[8.5px] sm:text-[9px] text-amber-300/80 font-medium mt-0.5 hidden sm:block">
              {lang === 'ne' ? 'नित्य / बृहत् संकल्प' : 'Vedic Sankalpa'}
            </span>
          </button>

          {/* 4. Mantra */}
          <button
            onPointerDown={() => prefetchModal('mantra')}
            onMouseEnter={() => prefetchModal('mantra')}
            onClick={() => openKnowledgeModal('mantra')}
            className="group flex flex-col items-center justify-center p-2 sm:p-3 rounded-2xl sm:rounded-3xl bg-gradient-to-b from-stone-900/90 to-amber-950/60 border border-amber-800/40 shadow-md hover:shadow-amber-900/30 hover:border-amber-400 active:scale-95 transition-all text-center aspect-[1/1.08] sm:aspect-square cursor-pointer"
          >
            <div className="w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-red-950/60 border border-red-700/50 flex items-center justify-center mb-1 shadow-xs group-hover:scale-105 transition-transform text-red-400 font-serif font-bold text-xl sm:text-2xl">
              ॐ
            </div>
            <span className="text-[11px] sm:text-xs font-semibold text-amber-100 leading-tight">
              {lang === 'ne' ? 'मन्त्र / जप' : 'Mantras'}
            </span>
            <span className="text-[8.5px] sm:text-[9px] text-amber-300/80 font-medium mt-0.5 hidden sm:block">
              {lang === 'ne' ? '१०८ डिजिटल माला' : '108 Japa Mala'}
            </span>
          </button>
        </div>
      </section>

      {/* Category 3: भागवत, गीता, मण्डप र मण्डल चक्र (Outside Karmakanda) */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-xs sm:text-sm font-bold tracking-wider text-rose-700 dark:text-rose-400 uppercase font-sans flex items-center gap-1.5">
            <span className="w-1.5 h-3.5 bg-rose-500 rounded-full inline-block" />
            <span>{lang === 'ne' ? 'भागवत, गीता, मण्डप र मण्डल चक्र' : 'Bhagavata, Gita, Mandap & Chakra'}</span>
          </h2>
          <span className="text-[11px] text-stone-500 dark:text-stone-400">
            {lang === 'ne' ? 'पुराण, ग्रन्थ, मण्डप एवं चक्र' : 'Puranas, Mandap & Chakra'}
          </span>
        </div>

        <div className="grid grid-cols-4 gap-2 sm:gap-3.5">
          {/* 1. Srimad Bhagavata Mahapurana */}
          <button
            onPointerDown={() => prefetchTab('path')}
            onMouseEnter={() => prefetchTab('path')}
            onClick={() => (onOpenPathBook ? onOpenPathBook('bhagavataMahapurana') : onSelectTab('path'))}
            className="group flex flex-col items-center justify-center p-2 sm:p-3 rounded-2xl sm:rounded-3xl bg-gradient-to-b from-amber-950/75 via-stone-900/90 to-rose-950/45 border border-rose-700/50 shadow-md hover:border-amber-400 active:scale-95 transition-all text-center aspect-[1/1.08] sm:aspect-square cursor-pointer"
          >
            <div className="w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-rose-950/70 border border-rose-600/50 flex items-center justify-center mb-1 shadow-xs group-hover:scale-105 transition-transform">
              <span className="text-xl sm:text-2xl">📖</span>
            </div>
            <span className="text-[10.5px] sm:text-xs font-bold text-amber-100 leading-tight">
              {lang === 'ne' ? 'भागवत महापुराण' : 'Bhagavata'}
            </span>
            <span className="text-[8.5px] sm:text-[9px] text-rose-300 font-medium mt-0.5 leading-tight">
              {lang === 'ne' ? '१२ स्कन्ध / ३३५ अ.' : '12 Skandhas'}
            </span>
          </button>

          {/* 1b. Srimad Devi Bhagavata Mahapurana */}
          <button
            onPointerDown={() => prefetchTab('path')}
            onMouseEnter={() => prefetchTab('path')}
            onClick={() => (onOpenPathBook ? onOpenPathBook('deviBhagavata') : onSelectTab('path'))}
            className="group flex flex-col items-center justify-center p-2 sm:p-3 rounded-2xl sm:rounded-3xl bg-gradient-to-b from-red-950/75 via-stone-900/90 to-amber-950/45 border border-red-700/50 shadow-md hover:border-amber-400 active:scale-95 transition-all text-center aspect-[1/1.08] sm:aspect-square cursor-pointer"
          >
            <div className="w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-red-950/70 border border-red-600/50 flex items-center justify-center mb-1 shadow-xs group-hover:scale-105 transition-transform">
              <span className="text-xl sm:text-2xl">🌺</span>
            </div>
            <span className="text-[10.5px] sm:text-xs font-bold text-amber-100 leading-tight">
              {lang === 'ne' ? 'देवी भागवत' : 'Devi Bhagavata'}
            </span>
            <span className="text-[8.5px] sm:text-[9px] text-red-300 font-medium mt-0.5 leading-tight">
              {lang === 'ne' ? '१२ स्कन्ध कथासार' : '12 Skandhas'}
            </span>
          </button>

          {/* 2. Saptah Mandap Puja */}
          <button
            onPointerDown={() => prefetchTab('path')}
            onMouseEnter={() => prefetchTab('path')}
            onClick={() => (onOpenPathBook ? onOpenPathBook('saptahMandap') : onSelectTab('path'))}
            className="group flex flex-col items-center justify-center p-2 sm:p-3 rounded-2xl sm:rounded-3xl bg-gradient-to-b from-amber-950/70 via-stone-900/90 to-teal-950/45 border border-teal-700/50 shadow-md hover:border-teal-400 active:scale-95 transition-all text-center aspect-[1/1.08] sm:aspect-square cursor-pointer"
          >
            <div className="w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-teal-950/60 border border-teal-700/50 flex items-center justify-center mb-1 shadow-xs group-hover:scale-105 transition-transform">
              <span className="text-xl sm:text-2xl">🏛️</span>
            </div>
            <span className="text-[10.5px] sm:text-xs font-bold text-amber-100 leading-tight">
              {lang === 'ne' ? 'सप्ताह मण्डप पूजा' : 'Mandap Puja'}
            </span>
            <span className="text-[8.5px] sm:text-[9px] text-teal-300 font-medium mt-0.5 leading-tight">
              {lang === 'ne' ? 'सर्वतोभद्र / १७ क्रम' : 'Saptah Vidhi'}
            </span>
          </button>

          {/* 3. Shrimad Bhagavad Gita */}
          <button
            onPointerDown={() => prefetchTab('path')}
            onMouseEnter={() => prefetchTab('path')}
            onClick={() => (onOpenPathBook ? onOpenPathBook('bhagavadGita') : onSelectTab('path'))}
            className="group flex flex-col items-center justify-center p-2 sm:p-3 rounded-2xl sm:rounded-3xl bg-gradient-to-b from-amber-950/70 via-stone-900/90 to-amber-950/50 border border-amber-700/50 shadow-md hover:border-amber-400 active:scale-95 transition-all text-center aspect-[1/1.08] sm:aspect-square cursor-pointer"
          >
            <div className="w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-amber-900/50 border border-amber-600/50 flex items-center justify-center mb-1 shadow-xs group-hover:scale-105 transition-transform">
              <span className="text-xl sm:text-2xl">🪷</span>
            </div>
            <span className="text-[10.5px] sm:text-xs font-bold text-amber-100 leading-tight">
              {lang === 'ne' ? 'भगवद्गीता' : 'Bhagavad Gita'}
            </span>
            <span className="text-[8.5px] sm:text-[9px] text-amber-300 font-medium mt-0.5 leading-tight">
              {lang === 'ne' ? '१८ अध्याय' : '18 Chapters'}
            </span>
          </button>

          {/* 4. Mandal Chakra Gyan */}
          <button
            onPointerDown={() => prefetchTab('path')}
            onMouseEnter={() => prefetchTab('path')}
            onClick={() => (onOpenPathBook ? onOpenPathBook('mandalChakra') : onSelectTab('path'))}
            className="group flex flex-col items-center justify-center p-2 sm:p-3 rounded-2xl sm:rounded-3xl bg-gradient-to-b from-amber-950/70 via-stone-900/90 to-purple-950/45 border border-purple-700/50 shadow-md hover:border-purple-400 active:scale-95 transition-all text-center aspect-[1/1.08] sm:aspect-square cursor-pointer"
          >
            <div className="w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-purple-950/60 border border-purple-700/50 flex items-center justify-center mb-1 shadow-xs group-hover:scale-105 transition-transform">
              <span className="text-xl sm:text-2xl">☸️</span>
            </div>
            <span className="text-[10.5px] sm:text-xs font-bold text-amber-100 leading-tight">
              {lang === 'ne' ? 'चक्र मण्डल' : 'Mandal Chakra'}
            </span>
            <span className="text-[8.5px] sm:text-[9px] text-purple-300 font-medium mt-0.5 leading-tight">
              {lang === 'ne' ? 'सर्वतोभद्र / कुण्ड / यन्त्र' : 'Yantras & Kundas'}
            </span>
          </button>

          {/* 5. Why? — Hinduism & Science */}
          <button
            onPointerDown={() => prefetchTab('path')}
            onMouseEnter={() => prefetchTab('path')}
            onClick={() => (onOpenPathBook ? onOpenPathBook('hinduDharmaVigyana') : onSelectTab('path'))}
            className="group flex flex-col items-center justify-center p-2 sm:p-3 rounded-2xl sm:rounded-3xl bg-gradient-to-b from-stone-900/90 to-indigo-950/45 border border-indigo-800/45 shadow-md hover:border-indigo-400 active:scale-95 transition-all text-center aspect-[1/1.08] sm:aspect-square cursor-pointer"
          >
            <div className="w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-indigo-950/60 border border-indigo-700/50 flex items-center justify-center mb-1 shadow-xs group-hover:scale-105 transition-transform">
              <span className="text-xl sm:text-2xl">🔬</span>
            </div>
            <span className="text-[10.5px] sm:text-xs font-bold text-amber-100 leading-tight">
              {lang === 'ne' ? 'धर्म र विज्ञान' : 'Dharma & Science'}
            </span>
            <span className="text-[8.5px] sm:text-[9px] text-indigo-300 font-medium mt-0.5 leading-tight">
              {lang === 'ne' ? 'किन? (५५ प्रश्न)' : 'Why? (55 Q&A)'}
            </span>
          </button>
        </div>
      </section>

      {/* Category 4: ज्ञान र सन्दर्भ (Knowledge & Consultation) */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-xs sm:text-sm font-bold tracking-wider text-[#d97706] dark:text-amber-500 uppercase font-sans flex items-center gap-1.5">
            <span className="w-1.5 h-3.5 bg-[#d97706] rounded-full inline-block" />
            <span>{lang === 'ne' ? 'ज्ञान र परामर्श' : 'Knowledge & Reference'}</span>
          </h2>
          <span className="text-[11px] text-stone-500 dark:text-stone-400">
            {lang === 'ne' ? 'सन्दर्भ र सम्पर्क' : 'Vedic Reference'}
          </span>
        </div>

        {/* 4-Column Grid for Knowledge Items */}
        <div className="grid grid-cols-4 gap-2 sm:gap-3.5">
          {/* Name Rashi Chart */}
          <button
            onClick={() => setActiveModal('rashi')}
            className="group flex flex-col items-center justify-center p-2 sm:p-3 rounded-2xl sm:rounded-3xl bg-gradient-to-b from-stone-900/90 to-amber-950/60 border border-amber-800/40 shadow-md hover:shadow-amber-900/30 hover:border-amber-400 active:scale-95 transition-all text-center aspect-[1/1.08] sm:aspect-square"
          >
            <div className="w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-amber-500/20 border border-amber-500/30 flex items-center justify-center mb-1 shadow-xs group-hover:scale-105 transition-transform">
              <span className="text-xl sm:text-2xl">♈</span>
            </div>
            <span className="text-[11px] sm:text-xs font-semibold text-amber-100 leading-tight">
              {lang === 'ne' ? 'नाम राशि चार्ट' : 'Name Rashi'}
            </span>
          </button>

          {/* Gotrawali (Gotra, Surname & Pravara) */}
          <button
            onPointerDown={() => prefetchModal('gotra')}
            onMouseEnter={() => prefetchModal('gotra')}
            onClick={() => openKnowledgeModal('gotra')}
            className="group flex flex-col items-center justify-center p-2 sm:p-3 rounded-2xl sm:rounded-3xl bg-gradient-to-b from-stone-900/90 to-amber-950/60 border border-amber-800/40 shadow-md hover:shadow-amber-900/30 hover:border-amber-400 active:scale-95 transition-all text-center aspect-[1/1.08] sm:aspect-square cursor-pointer"
          >
            <div className="w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-cyan-950/60 border border-cyan-700/50 flex items-center justify-center mb-1 shadow-xs group-hover:scale-105 transition-transform">
              <span className="text-xl sm:text-2xl">🌳</span>
            </div>
            <span className="text-[11px] sm:text-xs font-semibold text-amber-100 leading-tight">
              {lang === 'ne' ? 'गोत्रावली' : 'Gotrawali'}
            </span>
          </button>

          {/* Shubh Muhurat */}
          <button
            onPointerDown={() => { prefetchTab('rashifal'); prefetchTab('mahur'); }}
            onClick={() => setActiveModal('muhurat')}
            className="group flex flex-col items-center justify-center p-2 sm:p-3 rounded-2xl sm:rounded-3xl bg-gradient-to-b from-stone-900/90 to-amber-950/60 border border-amber-800/40 shadow-md hover:shadow-amber-900/30 hover:border-amber-400 active:scale-95 transition-all text-center aspect-[1/1.08] sm:aspect-square cursor-pointer"
          >
            <div className="w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-amber-500/20 border border-amber-500/30 flex items-center justify-center mb-1 shadow-xs group-hover:scale-105 transition-transform">
              <span className="text-xl sm:text-2xl">⏰</span>
            </div>
            <span className="text-[11px] sm:text-xs font-semibold text-amber-100 leading-tight">
              {lang === 'ne' ? 'मुहूर्त' : 'Muhurat'}
            </span>
          </button>

          {/* Visiting Card */}
          <button
            onPointerDown={() => prefetchModal('visitingCard')}
            onMouseEnter={() => prefetchModal('visitingCard')}
            onClick={() => {
              recordOpenedModal('visitingCard');
              onOpenVisitingCard();
            }}
            className="group flex flex-col items-center justify-center p-2 sm:p-3 rounded-2xl sm:rounded-3xl bg-gradient-to-b from-stone-900/90 to-amber-950/60 border border-amber-800/40 shadow-md hover:shadow-amber-900/30 hover:border-amber-400 active:scale-95 transition-all text-center aspect-[1/1.08] sm:aspect-square"
          >
            <div className="w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-amber-500/20 border border-amber-500/30 flex items-center justify-center mb-1 shadow-xs group-hover:scale-105 transition-transform">
              <span className="text-xl sm:text-2xl">📇</span>
            </div>
            <span className="text-[11px] sm:text-xs font-semibold text-amber-100 leading-tight">
              {lang === 'ne' ? 'भिजिटिङ कार्ड' : 'Card'}
            </span>
          </button>

          {/* Contact Guru directly */}
          <button
            onClick={() => setActiveModal('contact')}
            className="group flex flex-col items-center justify-center p-2 sm:p-3 rounded-2xl sm:rounded-3xl bg-gradient-to-b from-stone-900/90 to-amber-950/60 border border-amber-800/40 shadow-md hover:shadow-amber-900/30 hover:border-amber-400 active:scale-95 transition-all text-center aspect-[1/1.08] sm:aspect-square"
          >
            <div className="w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-emerald-950/60 border border-emerald-700/50 flex items-center justify-center mb-1 shadow-xs group-hover:scale-105 transition-transform">
              <span className="text-xl sm:text-2xl">📞</span>
            </div>
            <span className="text-[11px] sm:text-xs font-semibold text-amber-100 leading-tight">
              {lang === 'ne' ? 'सम्पर्क' : 'Contact'}
            </span>
          </button>
        </div>
      </section>


      {/* ======================= INTERACTIVE MODALS ======================= */}

      {/* 1. Name Rashi Chart Modal */}
      {activeModal === 'rashi' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-3 sm:p-4">
          <div className="bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 rounded-3xl max-w-lg w-full max-h-[90vh] flex flex-col shadow-2xl border border-amber-500/50 overflow-hidden animate-fadeIn">
            <div className="p-4 bg-gradient-to-r from-amber-500 to-amber-600 text-stone-950 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-2xl">♈</span>
                <div>
                  <h3 className="font-serif font-bold text-base">
                    {lang === 'ne' ? 'नाम राशि चार्ट (Name Rashi Table)' : 'Name to Zodiac Chart'}
                  </h3>
                  <p className="text-[11px] text-stone-950/80">
                    {lang === 'ne' ? 'नामको पहिलो अक्षरबाट आफ्नो राशि पत्ता लगाउनुहोस्' : 'Find your Zodiac sign by your name initials'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setActiveModal(null)}
                className="p-1.5 bg-stone-950/20 hover:bg-stone-950/40 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 border-b border-stone-200 dark:border-stone-800">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-stone-400" />
                <input
                  type="text"
                  placeholder={lang === 'ne' ? 'अक्षर वा राशि खोज्नुहोस् (उदा. च, मेष, Aries)...' : 'Search letter or sign...'}
                  value={rashiSearch}
                  onChange={(e) => setRashiSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl bg-stone-100 dark:bg-stone-800 border border-stone-300 dark:border-stone-700 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="p-3 overflow-y-auto space-y-2 flex-1">
              {filteredRashi.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-2xl bg-amber-50/70 dark:bg-stone-800/60 border border-amber-200/70 dark:border-stone-700 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{item.symbol}</span>
                    <div>
                      <div className="font-bold text-sm text-stone-900 dark:text-stone-100">
                        {item.rashiNe} ({item.rashiEn})
                      </div>
                      <div className="text-xs text-amber-800 dark:text-amber-300 font-medium">
                        {item.letters}
                      </div>
                    </div>
                  </div>
                  <div className="text-right text-[11px] text-stone-500 dark:text-stone-400">
                    <span className="block font-semibold text-stone-700 dark:text-stone-300">{item.lord}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-3 bg-stone-100 dark:bg-stone-800/80 border-t border-stone-200 dark:border-stone-700 text-center">
              <button
                onClick={() => setActiveModal(null)}
                className="w-full py-2 bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold rounded-xl text-xs"
              >
                {lang === 'ne' ? 'बन्द गर्नुहोस्' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Comprehensive Gotrawali Modal (Gotra, Surname Search & Pravara) */}
      {activeModal === 'gotra' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-2.5 sm:p-4">
          <div className="bg-[#1b120b] text-amber-50 rounded-3xl max-w-3xl w-full max-h-[92vh] flex flex-col shadow-2xl border-2 border-amber-600/60 overflow-hidden animate-fadeIn">
            <div className="p-4 bg-gradient-to-r from-amber-900 via-amber-800 to-amber-900 text-amber-50 border-b border-amber-700/60 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="text-2xl">🌳</span>
                <div>
                  <h3 className="font-serif font-bold text-base sm:text-lg">
                    {lang === 'ne' ? 'विस्तृत वैदिक गोत्रावली एवं प्रवर कोष' : 'Comprehensive Gotrawali & Pravara'}
                  </h3>
                  <p className="text-[11px] text-amber-200/85">
                    {lang === 'ne' ? 'थर खोजेर गोत्र पत्ता लगाउनुहोस् • गोत्र खोलेर प्रवर हेर्नुहोस्' : 'Search by surname • Open Gotra for Pravara'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setActiveModal(null);
                    onSelectTab('gotrawali');
                  }}
                  className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-950/60 hover:bg-amber-950 text-amber-200 border border-amber-600/50 text-[11px] font-semibold cursor-pointer"
                >
                  <span>{lang === 'ne' ? 'पूर्ण पृष्ठमा खोल्नुहोस्' : 'Open Full Page'}</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
                <button
                  onClick={() => setActiveModal(null)}
                  className="p-1.5 bg-amber-950/40 hover:bg-amber-950/70 rounded-full transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-3 sm:p-4 overflow-y-auto flex-1">
              <SectionErrorBoundary lang={lang}>
                <Suspense fallback={<div className="py-10 text-center text-xs text-amber-300">{lang === 'ne' ? 'खोल्दैछ...' : 'Loading...'}</div>}>
                  <GotrawaliExplorer lang={lang} compact />
                </Suspense>
              </SectionErrorBoundary>
            </div>

            <div className="p-3 bg-stone-950/90 border-t border-amber-800/60 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setActiveModal(null);
                  onSelectTab('gotrawali');
                }}
                className="sm:hidden flex-1 py-2 bg-amber-900/60 hover:bg-amber-800 text-amber-200 border border-amber-700/60 font-semibold rounded-xl text-xs"
              >
                {lang === 'ne' ? 'पूर्ण पृष्ठमा खोल्नुहोस्' : 'Full Page'}
              </button>
              <button
                onClick={() => setActiveModal(null)}
                className="flex-1 py-2 bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold rounded-xl text-xs cursor-pointer"
              >
                {lang === 'ne' ? 'बन्द गर्नुहोस्' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. Sankalpa Modal (Brihat Nepali Vedic Sankalpa synced with live Panchang) */}
      {activeModal === 'sankalpa' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-2.5 sm:p-4">
          <div className="bg-[#1b120b] text-amber-50 rounded-3xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl border-2 border-amber-600/60 overflow-hidden animate-fadeIn">
            <div className="p-4 bg-gradient-to-r from-amber-800 via-amber-700 to-amber-800 text-amber-50 border-b border-amber-600/60 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="text-2xl">📿</span>
                <div>
                  <h3 className="font-serif font-bold text-base sm:text-lg">
                    {lang === 'ne' ? 'वैदिक संकल्प' : 'Vedic Sankalpa'}
                  </h3>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setActiveModal(null);
                    onSelectTab('rashifal');
                  }}
                  className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-950/60 hover:bg-amber-950 text-amber-200 border border-amber-500/50 text-[11px] font-semibold cursor-pointer"
                >
                  <span>{lang === 'ne' ? 'पञ्चाङ्गमा खोल्नुहोस्' : 'Open Panchang'}</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
                <button
                  onClick={() => setActiveModal(null)}
                  className="p-1.5 bg-amber-950/40 hover:bg-amber-950/70 rounded-full transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-3 sm:p-4 overflow-y-auto flex-1">
              <SectionErrorBoundary lang={lang}>
                <Suspense
                  fallback={
                    <div className="py-10 text-center text-xs text-amber-300">
                      {lang === 'ne' ? 'संकल्प लोड हुँदैछ...' : 'Loading Sankalpa...'}
                    </div>
                  }
                >
                  <SankalpaGenerator lang={lang} compact />
                </Suspense>
              </SectionErrorBoundary>
            </div>

            <div className="p-3 bg-stone-950/90 border-t border-amber-800/60 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setActiveModal(null);
                  onSelectTab('rashifal');
                }}
                className="sm:hidden flex-1 py-2 bg-amber-900/60 hover:bg-amber-800 text-amber-200 border border-amber-700/60 font-semibold rounded-xl text-xs"
              >
                {lang === 'ne' ? 'पञ्चाङ्ग खोल्नुहोस्' : 'Open Panchang'}
              </button>
              <button
                onClick={() => setActiveModal(null)}
                className="flex-1 py-2 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold rounded-xl text-xs cursor-pointer"
              >
                {lang === 'ne' ? 'बन्द गर्नुहोस्' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. Navagraha Tantric, Vedic Mantra & Japa Counter Modal */}
      {activeModal === 'mantra' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-2.5 sm:p-4">
          <div className="bg-[#1b120b] text-amber-50 rounded-3xl max-w-3xl w-full max-h-[92vh] flex flex-col shadow-2xl border-2 border-amber-600/60 overflow-hidden animate-fadeIn">
            <div className="p-4 bg-gradient-to-r from-amber-900 via-red-900 to-amber-900 text-amber-50 border-b border-amber-700/60 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="text-2xl font-serif font-bold text-amber-300">ॐ</span>
                <div>
                  <h3 className="font-serif font-bold text-base sm:text-lg">
                    {lang === 'ne' ? 'नवग्रह, योगिनी मन्त्र र डिजिटल माला' : 'Navagraha, Yogini Mantras & Digital Mala'}
                  </h3>
                  <p className="text-[11px] text-amber-200/85">
                    {lang === 'ne'
                      ? 'सूर्य–केतु नवग्रह र मङ्गला–विकटा योगिनीको तान्त्रिक/वैदिक मन्त्र तथा १०८ दाना डिजिटल माला'
                      : 'Tantric, Yogini & Vedic Mantras with 108-bead Digital Japa Mala'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setActiveModal(null);
                    onSelectTab('mantra');
                  }}
                  className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-950/60 hover:bg-amber-950 text-amber-200 border border-amber-600/50 text-[11px] font-semibold cursor-pointer"
                >
                  <span>{lang === 'ne' ? 'पूर्ण पृष्ठमा खोल्नुहोस्' : 'Open Full Page'}</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
                <button
                  onClick={() => setActiveModal(null)}
                  className="p-1.5 bg-amber-950/40 hover:bg-amber-950/70 rounded-full transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-3 sm:p-4 overflow-y-auto flex-1">
              <SectionErrorBoundary lang={lang}>
                <Suspense fallback={<div className="py-10 text-center text-xs text-amber-300">{lang === 'ne' ? 'खोल्दैछ...' : 'Loading...'}</div>}>
                  <MantraExplorer lang={lang} compact />
                </Suspense>
              </SectionErrorBoundary>
            </div>

            <div className="p-3 bg-stone-950/90 border-t border-amber-800/60 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setActiveModal(null);
                  onSelectTab('mantra');
                }}
                className="sm:hidden flex-1 py-2 bg-amber-900/60 hover:bg-amber-800 text-amber-200 border border-amber-700/60 font-semibold rounded-xl text-xs"
              >
                {lang === 'ne' ? 'पूर्ण पृष्ठमा खोल्नुहोस्' : 'Full Page'}
              </button>
              <button
                onClick={() => setActiveModal(null)}
                className="flex-1 py-2 bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold rounded-xl text-xs cursor-pointer"
              >
                {lang === 'ne' ? 'बन्द गर्नुहोस्' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. Shubh Muhurat Modal */}
      {activeModal === 'muhurat' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-3 sm:p-4">
          <div className="bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 rounded-3xl max-w-lg w-full max-h-[90vh] flex flex-col shadow-2xl border border-amber-500/50 overflow-hidden animate-fadeIn">
            <div className="p-4 bg-gradient-to-r from-amber-600 to-amber-700 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-2xl">⏰</span>
                <div>
                  <h3 className="font-serif font-bold text-base">
                    {lang === 'ne' ? 'शुभ मुहूर्त एवं साइत विचार' : 'Auspicious Muhurat & Timing'}
                  </h3>
                  <p className="text-[11px] text-white/80">
                    {lang === 'ne' ? 'विवाह, व्रतबन्ध, गृहप्रवेश र यात्रा' : 'Marriage, Housewarming & Journeys'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setActiveModal(null)}
                className="p-1.5 bg-white/20 hover:bg-white/40 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto space-y-3 flex-1 text-xs sm:text-sm">
              <div className="p-3 bg-amber-50 dark:bg-stone-800/80 rounded-2xl border border-amber-200 dark:border-stone-700 space-y-1">
                <span className="font-bold text-amber-900 dark:text-amber-300 block">१. दैनिक अभिजित मुहूर्त:</span>
                <p className="text-stone-700 dark:text-stone-300">
                  मध्याह्न सूर्योदय र सूर्यास्तको ठीक बीचको समय (लगभग बिहान ११:४० देखि १२:२५ सम्म) अभिजित मुहूर्त रहन्छ। यस मुहूर्तमा जुनसुकै शुभ कार्य प्रारम्भ गर्न सकिन्छ।
                </p>
              </div>

              <div className="p-3 bg-amber-50 dark:bg-stone-800/80 rounded-2xl border border-amber-200 dark:border-stone-700 space-y-1">
                <span className="font-bold text-amber-900 dark:text-amber-300 block">२. राहुकाल वर्जित:</span>
                <p className="text-stone-700 dark:text-stone-300">
                  प्रत्येक दिन १.५ घण्टा राहुकाल हुन्छ (आइतबार साँझ ४:३०-६:००, सोमबार बिहान ७:३०-९:००, मङ्गलबार दिउँसो ३:००-४:३०, बुधबार १२:००-१:३०, बिहीबार १:३०-३:००, शुक्रबार १०:३०-१२:००, शनिबार बिहान ९:००-१०:३०)। यस समयमा नयाँ काम वा यात्रा निषेध छ।
                </p>
              </div>

              <div className="p-3 bg-amber-50 dark:bg-stone-800/80 rounded-2xl border border-amber-200 dark:border-stone-700 space-y-1">
                <span className="font-bold text-amber-900 dark:text-amber-300 block">३. पञ्चाङ्ग र राशिफल खण्ड:</span>
                <p className="text-stone-700 dark:text-stone-300">
                  विस्तृत दैनिक चौघडिया, मुहूर्त तथा शुभ साईतका लागि हाम्रो 'पञ्चाङ्ग र राशिफल' खण्ड हेर्नुहोस्।
                </p>
                <div className="flex flex-wrap gap-3 mt-2">
                  <button
                    onClick={() => {
                      setActiveModal(null);
                      onSelectTab('rashifal');
                    }}
                    className="text-xs font-bold text-amber-700 dark:text-amber-400 underline cursor-pointer"
                  >
                    👉 पञ्चाङ्ग र राशिफल खण्डमा जानुहोस्
                  </button>
                  <button
                    onClick={() => {
                      setActiveModal(null);
                      onSelectTab('mahur');
                    }}
                    className="text-xs font-bold text-red-700 dark:text-amber-300 underline cursor-pointer"
                  >
                    📜 विवाह / व्रतबन्ध माहुर लेख्नुहोस्
                  </button>
                </div>
              </div>
            </div>

            <div className="p-3 bg-stone-100 dark:bg-stone-800/80 border-t border-stone-200 dark:border-stone-700 text-center">
              <button
                onClick={() => setActiveModal(null)}
                className="w-full py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl text-xs"
              >
                {lang === 'ne' ? 'बन्द गर्नुहोस्' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6. Contact Modal */}
      {activeModal === 'contact' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-3 sm:p-4">
          <div className="bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 rounded-3xl max-w-sm w-full shadow-2xl border border-emerald-500/50 overflow-hidden animate-fadeIn">
            <div className="p-4 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Phone className="w-5 h-5" />
                <h3 className="font-serif font-bold text-base">
                  {lang === 'ne' ? 'प्रत्यक्ष परामर्श र सम्पर्क' : 'Direct Consultation'}
                </h3>
              </div>
              <button
                onClick={() => setActiveModal(null)}
                className="p-1.5 bg-white/20 hover:bg-white/40 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 space-y-3 text-center">
              <div className="w-16 h-16 mx-auto rounded-full bg-amber-100 dark:bg-amber-950 flex items-center justify-center text-3xl font-serif font-bold text-amber-600 border border-amber-300">
                ॐ
              </div>
              <div>
                <h4 className="font-bold text-sm text-stone-900 dark:text-stone-100">
                  {lang === 'ne' ? PANDIT_INFO.nameNe : PANDIT_INFO.nameEn}
                </h4>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  {lang === 'ne' ? PANDIT_INFO.titleNe : PANDIT_INFO.titleEn}
                </p>
              </div>

              <div className="space-y-2 pt-2">
                <a
                  href={`https://wa.me/9779863991384`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl text-xs shadow-md transition-all"
                >
                  <span>WhatsApp: {PANDIT_INFO.whatsappPhone}</span>
                </a>
                <a
                  href={`tel:+9779805674119`}
                  className="w-full flex items-center justify-center gap-2 bg-amber-600 hover:bg-amber-700 text-white font-bold py-2.5 rounded-xl text-xs shadow-md transition-all"
                >
                  <span>Call: {PANDIT_INFO.callPhone}</span>
                </a>
              </div>

              <p className="text-[11px] text-stone-500 pt-1">
                {PANDIT_INFO.contactLocation}
              </p>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
