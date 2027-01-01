import React, { useMemo, useState } from 'react';
import { ArrowLeft, ChevronRight, Crown, Search } from 'lucide-react';
import type { Language } from '../../types';
import { toDevanagariDigits } from '../../utils/panchang';
import { prefetchTab } from '../../utils/tabPrefetch';
import { useTheme } from '../../context/AppSettingsContext';

export interface JyotishGridItem {
  id: string;
  titleNe: string;
  titleEn: string;
  subtitleNe: string;
  subtitleEn: string;
  metaNe: string;
  metaEn: string;
  icon: string;
  pro: boolean;
}

export const JYOTISH_GRID_ITEMS: JyotishGridItem[] = [
  {
    id: 'kundali',
    titleNe: 'कुण्डली',
    titleEn: 'Kundali',
    subtitleNe: 'जन्मकुण्डली, लग्न, नवांश एवं ग्रहस्थितिको पूर्ण गणना',
    subtitleEn: 'Birth chart, Lagna, Navamsa and planetary positions',
    metaNe: 'निःशुल्क',
    metaEn: 'Free',
    icon: '📜',
    pro: false,
  },
  {
    id: 'dasha',
    titleNe: 'दशा',
    titleEn: 'Dasha',
    subtitleNe: 'विंशोत्तरी, त्रिभागी र योगिनी दशा–अन्तर्दशा तालिका',
    subtitleEn: 'Vimshottari, Tribhagi and Yogini Dasha timelines',
    metaNe: 'निःशुल्क',
    metaEn: 'Free',
    icon: '⏳',
    pro: false,
  },
  {
    id: 'china17',
    titleNe: 'पूरा चिना',
    titleEn: 'Full Cheena',
    subtitleNe: '१७ कुण्डली सहितको परम्परागत चिना र प्रिन्ट सुविधा',
    subtitleEn: 'Traditional Cheena with 17 divisional charts and print',
    metaNe: 'PRO',
    metaEn: 'PRO',
    icon: '🧾',
    pro: true,
  },
  {
    id: 'phalit',
    titleNe: 'चिना फलित',
    titleEn: 'Yearly Phalit',
    subtitleNe: 'वार्षिक फलादेश, ग्रहगोचर र जीवनका प्रमुख योगहरू',
    subtitleEn: 'Yearly predictions, transits and key chart yogas',
    metaNe: 'PRO',
    metaEn: 'PRO',
    icon: '📖',
    pro: true,
  },
  {
    id: 'milan',
    titleNe: 'कुण्डली मिलान',
    titleEn: 'Kundali Milan',
    subtitleNe: 'अष्टकूट ३६ गुण मिलान, नाडी र माङ्गलिक दोष विचार',
    subtitleEn: 'Ashtakoota 36-Guna compatibility and Mangal analysis',
    metaNe: '३६ गुण',
    metaEn: '36 Gunas',
    icon: '💑',
    pro: false,
  },
  {
    id: 'rashifal',
    titleNe: 'पञ्चाङ्ग र राशिफल',
    titleEn: 'Panchang & Rashifal',
    subtitleNe: 'दैनिक पञ्चाङ्ग, शुभ मुहूर्त, साईत र १२ राशिफल',
    subtitleEn: 'Daily Panchang, auspicious Muhurat and 12 Rashis',
    metaNe: 'दैनिक',
    metaEn: 'Daily',
    icon: '🗓️',
    pro: false,
  },
  {
    id: 'numerology',
    titleNe: 'अंक ज्योतिष',
    titleEn: 'Numerology',
    subtitleNe: 'मूलांक, भाग्यांक, नामांक र शुभ अंकको विश्लेषण',
    subtitleEn: 'Life Path, Destiny, Name number and lucky digits',
    metaNe: 'अंकशास्त्र',
    metaEn: 'Numbers',
    icon: '🔢',
    pro: false,
  },
  {
    id: 'vastu',
    titleNe: 'वास्तु शास्त्र',
    titleEn: 'Vastu Shastra',
    subtitleNe: 'घर–कोठाको दिशा सन्तुलन र सरल गृह दोष निवारण',
    subtitleEn: 'Direction balance for rooms and simple home remedies',
    metaNe: 'दिशाज्ञान',
    metaEn: 'Directions',
    icon: '🧭',
    pro: false,
  },
];

interface JyotishGridMenuProps {
  lang: Language;
  lastActiveTab?: string;
  isSubscribed: boolean;
  onSelectTab: (tabId: string) => void;
  onBackHome: () => void;
}

export const JyotishGridMenu: React.FC<JyotishGridMenuProps> = ({
  lang,
  lastActiveTab,
  isSubscribed,
  onSelectTab,
  onBackHome,
}) => {
  const { isDark } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return JYOTISH_GRID_ITEMS;
    return JYOTISH_GRID_ITEMS.filter(
      (item) =>
        item.titleNe.toLowerCase().includes(q) ||
        item.titleEn.toLowerCase().includes(q) ||
        item.subtitleNe.toLowerCase().includes(q) ||
        item.subtitleEn.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  return (
    <div
      className={`min-h-[70vh] transition-colors ${
        isDark ? 'bg-[#1c130b] text-amber-50' : 'bg-[#fcfaf6] text-stone-900'
      }`}
    >
      <div className="max-w-6xl mx-auto px-3 sm:px-5 py-6 sm:py-8 space-y-6">
        <header
          className={`space-y-4 border-b pb-6 ${
            isDark ? 'border-amber-800/50' : 'border-stone-200'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <h1
                className={`text-2xl sm:text-3xl font-bold tracking-normal text-balance font-serif ${
                  isDark ? 'text-amber-200' : 'text-[#8b1d1d]'
                }`}
              >
                {lang === 'ne' ? 'वैदिक ज्योतिष सेवाहरू' : 'Vedic Jyotish Services'}
              </h1>
              <p
                className={`text-sm sm:text-base ${
                  isDark ? 'text-amber-200/75' : 'text-stone-600'
                }`}
              >
                {lang === 'ne'
                  ? '८ मुख्य ज्योतिष सेवा · कुण्डली, दशा, मिलान, पञ्चाङ्ग, अंकशास्त्र र वास्तु'
                  : '8 core astrology tools · Kundali, Dasha, Milan, Panchang, Numerology & Vastu'}
              </p>
            </div>

            <div className="flex items-center gap-2.5 w-full sm:w-auto">
              <button
                type="button"
                onClick={onBackHome}
                className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap transition-colors min-h-[42px] focus-visible:outline-none focus-visible:ring-2 ${
                  isDark
                    ? 'bg-amber-950/70 hover:bg-amber-900/80 border-amber-700/60 text-amber-100 focus-visible:ring-amber-400'
                    : 'bg-white hover:bg-stone-100 border-stone-300 text-stone-700 focus-visible:ring-[#8b1d1d]'
                }`}
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span>{lang === 'ne' ? 'मुख्य मेनु' : 'Home'}</span>
              </button>

              <div className="relative flex-1 sm:w-72">
                <Search
                  className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${
                    isDark ? 'text-amber-400/70' : 'text-stone-400'
                  }`}
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    lang === 'ne' ? 'ज्योतिष सेवा खोज्नुहोस्...' : 'Search Jyotish tool...'
                  }
                  className={`w-full pl-9 pr-3 py-2.5 border rounded-xl text-sm min-h-[42px] focus:outline-none focus-visible:ring-2 ${
                    isDark
                      ? 'bg-stone-900/85 border-amber-800/70 text-amber-50 placeholder:text-amber-300/45 focus:border-amber-400 focus-visible:ring-amber-400/60'
                      : 'bg-white border-stone-300 text-stone-900 placeholder:text-stone-400 focus:border-[#8b1d1d] focus-visible:ring-[#8b1d1d]/30'
                  }`}
                />
              </div>
            </div>
          </div>
        </header>

        {filteredItems.length === 0 ? (
          <div
            className={`py-12 text-center space-y-3 rounded-2xl border ${
              isDark
                ? 'bg-stone-900/60 border-amber-800/50 text-amber-200'
                : 'bg-white border-stone-200 text-stone-600'
            }`}
          >
            <p className="text-sm sm:text-base font-semibold">
              {lang === 'ne' ? 'खोजिएको ज्योतिष सेवा भेटिएन।' : 'No matching Jyotish service found.'}
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold cursor-pointer transition-colors ${
                isDark
                  ? 'bg-amber-900/70 hover:bg-amber-800 text-amber-100'
                  : 'bg-stone-100 hover:bg-stone-200 text-[#8b1d1d]'
              }`}
            >
              {lang === 'ne' ? 'सबै देखाउनुहोस्' : 'Show All'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {filteredItems.map((item, idx) => {
              const displayOrder = toDevanagariDigits(String(idx + 1).padStart(2, '0'));
              const isRecent = lastActiveTab === item.id;
              const isLocked = item.pro && !isSubscribed;

              return (
                <button
                  key={item.id}
                  type="button"
                  onPointerDown={() => prefetchTab(item.id)}
                  onMouseEnter={() => prefetchTab(item.id)}
                  onClick={() => onSelectTab(item.id)}
                  className={`group rounded-2xl p-4 sm:p-5 text-left flex flex-col justify-between gap-4 border transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 active:scale-[0.985] ${
                    isDark
                      ? isRecent
                        ? 'bg-amber-950/85 border-amber-400/80 shadow-md focus-visible:ring-amber-400'
                        : 'bg-stone-900/75 hover:bg-amber-950/70 border-amber-800/50 hover:border-amber-400/80 focus-visible:ring-amber-400'
                      : isRecent
                      ? 'bg-[#fffaf0] border-[#8b1d1d] shadow-sm focus-visible:ring-[#8b1d1d]'
                      : 'bg-white hover:bg-[#fffcf7] border-stone-200 hover:border-[#8b1d1d] hover:shadow-sm focus-visible:ring-[#8b1d1d]'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`w-10 h-10 rounded-xl border flex items-center justify-center text-xl shrink-0 transition-transform group-hover:scale-105 ${
                          isDark
                            ? 'bg-amber-950/90 border-amber-700/60'
                            : 'bg-[#fcfaf6] border-stone-200'
                        }`}
                      >
                        <span aria-hidden="true">{item.icon}</span>
                      </span>
                      <span
                        className={`text-xs font-bold tabular-nums inline-flex items-center gap-1 ${
                          isDark ? 'text-amber-300/60' : 'text-stone-400'
                        }`}
                      >
                        {item.pro && (
                          <Crown
                            className={`w-3.5 h-3.5 ${
                              isDark ? 'text-amber-400' : 'text-amber-600'
                            }`}
                          />
                        )}
                        <span>{displayOrder}</span>
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <h2
                        className={`text-base sm:text-lg font-bold leading-snug font-serif ${
                          isDark
                            ? 'text-amber-100 group-hover:text-amber-300'
                            : 'text-[#8b1d1d] group-hover:text-[#6e1414]'
                        }`}
                      >
                        {lang === 'ne' ? item.titleNe : item.titleEn}
                      </h2>
                      <p
                        className={`text-xs sm:text-sm leading-relaxed line-clamp-2 ${
                          isDark ? 'text-amber-200/70' : 'text-stone-600'
                        }`}
                      >
                        {lang === 'ne' ? item.subtitleNe : item.subtitleEn}
                      </p>
                    </div>
                  </div>

                  <div
                    className={`pt-3 border-t flex items-center justify-between gap-2 text-xs font-bold ${
                      isDark
                        ? 'border-amber-800/40 text-amber-300/75'
                        : 'border-stone-100 text-stone-500'
                    }`}
                  >
                    <span
                      className={
                        item.pro
                          ? isDark
                            ? 'text-amber-400'
                            : 'text-amber-700'
                          : ''
                      }
                    >
                      {lang === 'ne' ? item.metaNe : item.metaEn}
                    </span>
                    <span
                      className={`inline-flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform whitespace-nowrap ${
                        isDark ? 'text-amber-300' : 'text-[#1558c0]'
                      }`}
                    >
                      <span>
                        {isLocked
                          ? lang === 'ne'
                            ? 'अनलक'
                            : 'Unlock'
                          : lang === 'ne'
                          ? 'खोल्नुहोस्'
                          : 'Open'}
                      </span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
