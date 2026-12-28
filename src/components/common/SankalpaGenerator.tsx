import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  Clock,
  Compass,
  Copy,
  Eye,
  Flame,
  MapPin,
  Plus,
  Printer,
  RotateCcw,
  ScrollText,
  SlidersHorizontal,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { Language } from '../../types';
import { GOTRAWALI_DATA } from '../../data/gotrawaliData';
import {
  detectBrowserTimezoneSync,
  getAstronomicalPanchang,
  PanchangDetail,
  resolvePanchangLocation,
  toDevanagariDigits,
} from '../../utils/panchang';
import {
  buildSankalpaText,
  createDefaultSankalpaInput,
  getLocalSacredSuggestions,
  KARMA_EMPTY_PLACEHOLDER,
  normalizeAddedItems,
  normalizeKarmaItems,
  SANKSHIPTA_KARMA_PRESETS,
  SankalpaChandiStyle,
  SankalpaFamilyScope,
  SankalpaInput,
  SankalpaKarishyeForm,
  SankalpaSegmentKind,
  SankalpaTitleSuffix,
  SankalpaTithiMode,
} from '../../utils/sankalpaEngine';
import { DistrictLocationSelect } from './DistrictLocationSelect';

const SANKALPA_STORAGE_KEY = 'jyotish_sankalpa_profile_v1';

interface SankalpaGeneratorProps {
  lang: Language;
  panchang?: PanchangDetail;
  selectedDate?: Date;
  locationKey?: string;
  customTzHours?: number;
  onLocationChange?: (locationKey: string) => void;
  compact?: boolean;
}

type NearbyFieldKey = 'nearbyRivers' | 'nearbyTemples' | 'nearbyDeities' | 'nearbyOthers';

const DEITY_PRESETS = [
  'श्रीपरमेश्वर',
  'श्रीसाम्बसदाशिव',
  'श्रीसत्यनारायण',
  'श्रीदुर्गाभवानी',
  'श्रीनवग्रह',
  'श्रीलक्ष्मीनारायण',
  'श्रीगणेश',
];

const YAGNA_PRESETS = [
  'नित्य पूजन / शुभ',
  'लघुरुद्री',
  'नवग्रह शान्ति',
  'चण्डी पाठ',
  'श्रीसत्यनारायण व्रत पूजा',
  'सप्ताह ज्ञानमहायज्ञ',
  'वास्तु शान्ति',
  'अमुक',
];

const VEDA_PRESETS = [
  'यजुर्वेदाध्यायी',
  'शुक्लयजुर्वेदाध्यायी',
  'कृष्णयजुर्वेदाध्यायी',
  'ऋग्वेदाध्यायी',
  'सामवेदाध्यायी',
  'अथर्ववेदाध्यायी',
  'वेदाध्यायी',
];

function inferVedaAdhyayiFromGotra(gotraVeda: string): string {
  const v = (gotraVeda || '').trim();
  if (v.includes('शुक्ल') && v.includes('यजुर्वेद')) return 'शुक्लयजुर्वेदाध्यायी';
  if (v.includes('कृष्ण') && v.includes('यजुर्वेद')) return 'कृष्णयजुर्वेदाध्यायी';
  if (v.includes('यजुर्वेद')) return 'यजुर्वेदाध्यायी';
  if (v.includes('ऋग्वेद')) return 'ऋग्वेदाध्यायी';
  if (v.includes('सामवेद')) return 'सामवेदाध्यायी';
  if (v.includes('अथर्ववेद')) return 'अथर्ववेदाध्यायी';
  return 'यजुर्वेदाध्यायी';
}

function inferPravaraFromGotra(gotraPravara: string): string {
  return (gotraPravara || '').replace(/\s*\(.*?\)\s*/g, '').trim();
}

function getSegmentHighlightClass(kind: SankalpaSegmentKind, highlightEnabled: boolean): string {
  if (!highlightEnabled || kind === 'base') return '';
  switch (kind) {
    case 'addedRiver':
      return 'bg-sky-100 text-sky-900 border-b-2 border-sky-700 px-1 rounded font-extrabold';
    case 'addedTemple':
      return 'bg-teal-100 text-teal-900 border-b-2 border-teal-700 px-1 rounded font-extrabold';
    case 'addedDeity':
      return 'bg-fuchsia-100 text-fuchsia-900 border-b-2 border-fuchsia-700 px-1 rounded font-extrabold';
    case 'addedOther':
      return 'bg-purple-100 text-purple-900 border-b-2 border-purple-700 px-1 rounded font-extrabold';
    case 'desha':
      return 'bg-amber-200 text-[#7c2d12] border-b-2 border-[#b45309] px-1 rounded font-extrabold';
    case 'yajamana':
      return 'bg-emerald-100 text-[#065f46] border-b-2 border-[#047857] px-1 rounded font-extrabold';
    case 'panchang':
      return 'bg-blue-100 text-[#0a3ec2] border-b-2 border-[#0a3ec2] px-1 rounded font-extrabold';
    case 'karma':
      return 'bg-rose-100 text-[#9f1239] border-b-2 border-[#be123c] px-1 rounded font-extrabold';
    case 'unfilled':
      return 'bg-violet-100 text-[#6b21a8] border-b border-violet-500 px-1 rounded font-bold';
    default:
      return '';
  }
}

export const SankalpaGenerator: React.FC<SankalpaGeneratorProps> = ({
  lang,
  panchang: externalPanchang,
  selectedDate: externalDate,
  locationKey: externalLocationKey,
  customTzHours,
  onLocationChange,
  compact = false,
}) => {
  const browserSync = useMemo(() => detectBrowserTimezoneSync(), []);

  const [internalLocationKey, setInternalLocationKey] = useState<string>(
    () => externalLocationKey || browserSync.locationKey || 'Kathmandu'
  );
  const [internalDate, setInternalDate] = useState<Date>(() => externalDate || new Date());
  const [liveClock, setLiveClock] = useState<Date>(() => new Date());
  const [isCustomDate, setIsCustomDate] = useState<boolean>(false);
  const [sankalpaTimeMode, setSankalpaTimeMode] = useState<'live' | 'sunrise' | 'custom'>('live');
  const [customTimeStr, setCustomTimeStr] = useState<string>(() => {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  });

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setLiveClock(now);
      if (!externalDate && !isCustomDate) {
        setInternalDate(now);
      }
    }, 60_000);
    return () => clearInterval(timer);
  }, [externalDate, isCustomDate]);

  const activeLocationKey = externalLocationKey ?? internalLocationKey;
  const activeDate = externalDate ?? internalDate;

  const activeLocation = useMemo(
    () => resolvePanchangLocation(activeLocationKey, customTzHours),
    [activeLocationKey, customTzHours]
  );

  const activePanchang = useMemo(() => {
    if (sankalpaTimeMode === 'sunrise') {
      if (externalPanchang) return externalPanchang;
      return getAstronomicalPanchang(activeDate, activeLocationKey, customTzHours, false);
    }

    if (sankalpaTimeMode === 'custom') {
      const [hh, mm] = (customTimeStr || '08:00').split(':').map((n) => parseInt(n, 10));
      const safeH = Number.isNaN(hh) ? 8 : hh;
      const safeM = Number.isNaN(mm) ? 0 : mm;
      const wallUtcMs =
        Date.UTC(
          activeDate.getFullYear(),
          activeDate.getMonth(),
          activeDate.getDate(),
          safeH,
          safeM,
          0
        ) -
        activeLocation.tz * 3600 * 1000;
      return getAstronomicalPanchang(
        new Date(wallUtcMs),
        activeLocationKey,
        customTzHours,
        true
      );
    }

    // 'live' mode: when date is Today (or no custom date selected), use live exact instant;
    // when user picked a past/future calendar date, combine that date with live/selected time in location's tz.
    const isSameDayAsNow =
      activeDate.getFullYear() === liveClock.getFullYear() &&
      activeDate.getMonth() === liveClock.getMonth() &&
      activeDate.getDate() === liveClock.getDate();

    if ((!externalDate && !isCustomDate) || isSameDayAsNow) {
      return getAstronomicalPanchang(liveClock, activeLocationKey, customTzHours, true);
    }

    const wallNow = new Date(liveClock.getTime() + activeLocation.tz * 3600 * 1000);
    const wallUtcMs =
      Date.UTC(
        activeDate.getFullYear(),
        activeDate.getMonth(),
        activeDate.getDate(),
        wallNow.getUTCHours(),
        wallNow.getUTCMinutes(),
        0
      ) -
      activeLocation.tz * 3600 * 1000;
    return getAstronomicalPanchang(
      new Date(wallUtcMs),
      activeLocationKey,
      customTzHours,
      true
    );
  }, [
    sankalpaTimeMode,
    externalPanchang,
    externalDate,
    isCustomDate,
    activeDate,
    activeLocationKey,
    customTzHours,
    customTimeStr,
    activeLocation.tz,
    liveClock,
  ]);

  const [input, setInput] = useState<SankalpaInput>(() => {
    const base = createDefaultSankalpaInput(activeLocation);
    if (typeof window !== 'undefined') {
      try {
        const raw = window.localStorage.getItem(SANKALPA_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<SankalpaInput>;
          const legacyFamily = String(parsed.familyPhrase || '');
          const normalizedFamilyPhrase: SankalpaFamilyScope =
            legacyFamily === 'पुत्रपौत्रादि सकुटुम्ब बन्धुवर्गसहितोहं' ||
            legacyFamily === 'पुत्रपौत्रादि सकुटुम्ब बन्धुवर्गसहितोऽहं'
              ? 'पुत्रपौत्रादि सकुटुम्ब बन्धुवर्गसहितोऽहं'
              : legacyFamily === 'मम सपरिवारसहितोहं' ||
                  legacyFamily === 'मम सपरिवारसहितोऽहं'
                ? 'मम सपरिवारसहितोऽहं'
                : 'सपत्नीकः पुत्रपौत्रादि सकुटुम्ब बन्धुवर्गादि सकुलपूजित सद्गुरुसहितोऽहं';
          return {
            ...base,
            ...parsed,
            familyPhrase: normalizedFamilyPhrase,
            pravara: parsed.pravara ?? base.pravara,
            provinceNe: parsed.provinceNe || base.provinceNe,
            mandalaNe: parsed.mandalaNe || base.mandalaNe,
            selectedKarmas: normalizeKarmaItems(parsed.selectedKarmas),
            nearbyRivers: normalizeAddedItems(parsed.nearbyRivers),
            nearbyTemples: normalizeAddedItems(parsed.nearbyTemples),
            nearbyDeities: normalizeAddedItems(parsed.nearbyDeities),
            nearbyOthers: normalizeAddedItems(parsed.nearbyOthers),
          };
        }
      } catch {
        // ignore storage errors
      }
    }
    return base;
  });

  const [activeNearbyTab, setActiveNearbyTab] = useState<NearbyFieldKey>('nearbyDeities');
  const [nearbyDraft, setNearbyDraft] = useState<string>('');
  const [karmaPresetDraft, setKarmaPresetDraft] = useState<string>('श्रीकृष्णपूजनं');
  const [customKarmaDraft, setCustomKarmaDraft] = useState<string>('');
  const [showKarmaPanel, setShowKarmaPanel] = useState<boolean>(!compact);
  const [highlightAdditions, setHighlightAdditions] = useState<boolean>(true);
  const [fontScale, setFontScale] = useState<'normal' | 'large' | 'xlarge'>('large');
  const [copied, setCopied] = useState<boolean>(false);

  // Persist user's Sankalpa profile locally
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(SANKALPA_STORAGE_KEY, JSON.stringify(input));
    } catch {
      // ignore storage quota errors
    }
  }, [input]);

  const localSuggestions = useMemo(
    () => getLocalSacredSuggestions(input.provinceNe || activeLocation.provinceNe, input.mandalaNe || activeLocation.districtNe),
    [input.provinceNe, input.mandalaNe, activeLocation.provinceNe, activeLocation.districtNe]
  );

  const addNearbyItem = (field: NearbyFieldKey, rawText: string) => {
    const tokens = rawText
      .split(/[,،\n]+/)
      .map((t) => t.trim())
      .filter(Boolean);
    if (tokens.length === 0) return;

    setInput((prev) => ({
      ...prev,
      [field]: normalizeAddedItems([...(prev[field] || []), ...tokens]),
    }));
  };

  const removeNearbyItem = (field: NearbyFieldKey, itemToRemove: string) => {
    setInput((prev) => ({
      ...prev,
      [field]: (prev[field] || []).filter((item) => item !== itemToRemove),
    }));
  };

  const clearAllNearbyItems = () => {
    setInput((prev) => ({
      ...prev,
      nearbyRivers: [],
      nearbyTemples: [],
      nearbyDeities: [],
      nearbyOthers: [],
    }));
  };

  const addKarmaItems = (rawText: string) => {
    const tokens = rawText
      .split(/[,،\n]+/)
      .map((t) => t.trim())
      .filter((t) => Boolean(t) && t !== KARMA_EMPTY_PLACEHOLDER);
    if (tokens.length === 0) return;

    setInput((prev) => ({
      ...prev,
      selectedKarmas: normalizeKarmaItems([...(prev.selectedKarmas || []), ...tokens]),
    }));
  };

  const removeKarmaItem = (karmaToRemove: string) => {
    setInput((prev) => ({
      ...prev,
      selectedKarmas: (prev.selectedKarmas || []).filter((k) => k !== karmaToRemove),
    }));
  };

  const clearAllKarmas = () => {
    setInput((prev) => ({
      ...prev,
      selectedKarmas: [],
    }));
  };

  const syncPlaceFromPanchangLocation = () => {
    const loc = resolvePanchangLocation(activeLocationKey);
    const cleanProvince = (loc.provinceNe || '').replace(/\s*प्रदेश$/, '').trim();
    const cleanCity = (loc.nameNe || '').replace(/\(.*?\)/g, '').trim();
    setInput((prev) => ({
      ...prev,
      deshaScope: loc.isInternational ? 'abroad' : 'nepal',
      countryNe: loc.countryNe || 'नेपाल',
      provinceNe: loc.isInternational ? loc.provinceNe || '' : cleanProvince,
      mandalaNe: loc.isInternational ? cleanCity : loc.districtNe || cleanCity,
    }));
  };

  const handleSelectLocation = (nextKey: string) => {
    if (onLocationChange) {
      onLocationChange(nextKey);
    } else {
      setInternalLocationKey(nextKey);
    }
    const loc = resolvePanchangLocation(nextKey);
    const cleanProvince = (loc.provinceNe || '').replace(/\s*प्रदेश$/, '').trim();
    const cleanCity = (loc.nameNe || '').replace(/\(.*?\)/g, '').trim();
    setInput((prev) => ({
      ...prev,
      deshaScope: loc.isInternational ? 'abroad' : 'nepal',
      countryNe: loc.countryNe || 'नेपाल',
      provinceNe: loc.isInternational ? loc.provinceNe || '' : cleanProvince,
      mandalaNe: loc.isInternational ? cleanCity : loc.districtNe || cleanCity,
    }));
  };

  const result = useMemo(
    () => buildSankalpaText(activePanchang, input),
    [activePanchang, input]
  );

  const handleCopy = () => {
    navigator.clipboard
      ?.writeText(result.fullText)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => {});
  };

  const handlePrint = () => {
    if (typeof window !== 'undefined' && window.print) {
      window.print();
    }
  };

  const handleReset = () => {
    setInput(createDefaultSankalpaInput(activeLocation));
    setNearbyDraft('');
    setCustomKarmaDraft('');
  };

  const dateIsoValue = useMemo(() => {
    const y = activeDate.getFullYear();
    const m = String(activeDate.getMonth() + 1).padStart(2, '0');
    const d = String(activeDate.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }, [activeDate]);

  const readingFontClass =
    fontScale === 'xlarge'
      ? 'text-base sm:text-lg leading-[2.05]'
      : fontScale === 'large'
        ? 'text-sm sm:text-base leading-[1.95]'
        : 'text-xs sm:text-sm leading-relaxed';

  const nearbyCategoryMeta: Array<{
    key: NearbyFieldKey;
    labelNe: string;
    icon: string;
    placeholderNe: string;
    suggestions: string[];
    chipClass: string;
    btnActiveClass: string;
  }> = [
    {
      key: 'nearbyDeities',
      labelNe: 'देवी–देवता',
      icon: '🌺',
      placeholderNe: 'नजिकका देवी–देवता (जस्तै: जालपादेवी, कुलदेवता)...',
      suggestions: localSuggestions.deities,
      chipClass: 'bg-rose-950/90 text-rose-200 border-rose-500/70',
      btnActiveClass: 'bg-rose-600 text-white border-rose-400',
    },
    {
      key: 'nearbyTemples',
      labelNe: 'मन्दिर / धाम',
      icon: '🛕',
      placeholderNe: 'नजिकका मन्दिर / शिवालय (जस्तै: मनकामना मन्दिर)...',
      suggestions: localSuggestions.temples,
      chipClass: 'bg-emerald-950/90 text-emerald-200 border-emerald-500/70',
      btnActiveClass: 'bg-emerald-600 text-white border-emerald-400',
    },
    {
      key: 'nearbyRivers',
      labelNe: 'नदी / कुण्ड',
      icon: '🌊',
      placeholderNe: 'नजिकको नदी / खोला / कुण्ड (जस्तै: अरुण नदी, सभाखोला)...',
      suggestions: localSuggestions.rivers,
      chipClass: 'bg-sky-950/90 text-sky-200 border-sky-500/70',
      btnActiveClass: 'bg-sky-600 text-white border-sky-400',
    },
    {
      key: 'nearbyOthers',
      labelNe: 'अन्य तीर्थ / स्थल',
      icon: '⛰️',
      placeholderNe: 'अन्य पहाड, गुफा वा तीर्थ स्थल (जस्तै: मकालु, शिवधारा)...',
      suggestions: localSuggestions.others,
      chipClass: 'bg-purple-950/90 text-purple-200 border-purple-500/70',
      btnActiveClass: 'bg-purple-600 text-white border-purple-400',
    },
  ];

  const activeCategorySpec =
    nearbyCategoryMeta.find((c) => c.key === activeNearbyTab) || nearbyCategoryMeta[0];

  return (
    <div className="space-y-4">
      {/* Header & Mode Switcher */}
      <div className="bg-gradient-to-br from-amber-950/95 via-stone-950/95 to-amber-950/95 rounded-2xl border-2 border-amber-600/60 p-4 space-y-3.5 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-amber-800/50 pb-3">
          <div className="flex items-start gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/50 flex items-center justify-center text-xl shrink-0">
              📿
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold font-serif text-amber-100">
                {lang === 'ne'
                  ? 'वैदिक बृहत् एवं नित्य पूजा संकल्प (Live Panchang Sync)'
                  : 'Vedic Brihat & Nitya Sankalpa Generator'}
              </h2>
              <p className="text-[11px] text-amber-300/85">
                {lang === 'ne'
                  ? 'पञ्चाङ्ग, देश–काल, गोत्र र नजिकका देवी–देवता, मन्दिर, नदी थप गरी अलग रङमा स्पष्ट देखिने संकल्प।'
                  : 'Auto-synced with Panchang, Desha-Kala, Gotra & highlighted local Devi-Devata, temples & rivers.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 bg-stone-950 p-1 rounded-xl border border-amber-800/60 self-start sm:self-center">
            <button
              type="button"
              onClick={() => setInput((prev) => ({ ...prev, mode: 'sankshipta' }))}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                input.mode === 'sankshipta'
                  ? 'bg-amber-500 text-amber-950 shadow'
                  : 'text-amber-200 hover:bg-amber-900/40'
              }`}
            >
              संक्षिप्त संकल्प
            </button>
            <button
              type="button"
              onClick={() => setInput((prev) => ({ ...prev, mode: 'pratijna' }))}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                input.mode === 'pratijna'
                  ? 'bg-amber-500 text-amber-950 shadow'
                  : 'text-amber-200 hover:bg-amber-900/40'
              }`}
            >
              प्रतिज्ञासङ्कल्पः
            </button>
            <button
              type="button"
              onClick={() => setInput((prev) => ({ ...prev, mode: 'nitya' }))}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                input.mode === 'nitya'
                  ? 'bg-amber-500 text-amber-950 shadow'
                  : 'text-amber-200 hover:bg-amber-900/40'
              }`}
            >
              लघु नित्य संकल्प
            </button>
            <button
              type="button"
              onClick={() => setInput((prev) => ({ ...prev, mode: 'brihat' }))}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                input.mode === 'brihat'
                  ? 'bg-amber-500 text-amber-950 shadow'
                  : 'text-amber-200 hover:bg-amber-900/40'
              }`}
            >
              बृहत् महासङ्कल्प
            </button>
          </div>
        </div>

        {/* Standalone Date & Location Picker */}
        {!externalPanchang && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs bg-amber-900/20 p-2.5 rounded-xl border border-amber-800/50">
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <label className="text-[11px] font-bold text-amber-300 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-amber-400" />
                  <span>संकल्प मिति (Date):</span>
                </label>
                {isCustomDate && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsCustomDate(false);
                      setInternalDate(new Date());
                    }}
                    className="text-[10px] px-2 py-0.5 rounded bg-emerald-900/80 hover:bg-emerald-800 text-emerald-200 border border-emerald-500/60 font-bold cursor-pointer"
                  >
                    आजको ताजा (Live)
                  </button>
                )}
              </div>
              <input
                type="date"
                value={dateIsoValue}
                onChange={(e) => {
                  if (e.target.value) {
                    const [y, m, d] = e.target.value.split('-').map(Number);
                    setIsCustomDate(true);
                    setInternalDate(new Date(y, m - 1, d, 12, 0, 0));
                  }
                }}
                className="w-full bg-amber-950 border border-amber-700/60 rounded-lg px-2.5 py-1.5 text-amber-100 text-xs focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-amber-300 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-amber-400" />
                <span>जिल्ला / स्थान (Location):</span>
              </label>
              <DistrictLocationSelect
                lang={lang}
                value={activeLocationKey}
                onChange={handleSelectLocation}
                compact
              />
            </div>
          </div>
        )}

        {/* Live Astronomical Panchang Snapshot */}
        <div className="bg-stone-950/80 border border-amber-800/60 rounded-xl p-3 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-amber-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>
                स्वचालित पञ्चाङ्ग एवं ग्रह–राशि स्थिति ({activePanchang.bsDateStr} • {activePanchang.locationNameNe}):
              </span>
            </span>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 text-[10px]">
                <Clock className="w-3 h-3 text-amber-400" />
                <span className="text-amber-300/80">समय:</span>
                {(
                  [
                    { id: 'live', label: 'अहिले (Live)' },
                    { id: 'sunrise', label: 'सूर्योदय (०६:३०)' },
                    { id: 'custom', label: 'निश्चित समय' },
                  ] as const
                ).map((modeOpt) => (
                  <button
                    key={modeOpt.id}
                    type="button"
                    onClick={() => setSankalpaTimeMode(modeOpt.id)}
                    className={`px-2 py-0.5 rounded border cursor-pointer font-semibold ${
                      sankalpaTimeMode === modeOpt.id
                        ? 'bg-emerald-500 text-emerald-950 border-emerald-400'
                        : 'bg-amber-950/70 text-amber-200 border-amber-800/60 hover:bg-amber-900/50'
                    }`}
                  >
                    {modeOpt.label}
                  </button>
                ))}
                {sankalpaTimeMode === 'custom' && (
                  <input
                    type="time"
                    value={customTimeStr}
                    onChange={(e) => setCustomTimeStr(e.target.value)}
                    className="bg-amber-950 border border-amber-600/70 rounded px-1.5 py-0.5 text-amber-100 text-[10px] focus:outline-none"
                  />
                )}
              </div>

              <div className="flex items-center gap-1 text-[10px]">
                <span className="text-amber-300/80">तिथि संयोग:</span>
                {(
                  [
                    { id: 'auto', label: 'स्वतः' },
                    { id: 'single', label: 'एकल तिथि' },
                    { id: 'tadupari', label: 'तदुपरि सहित' },
                  ] as { id: SankalpaTithiMode; label: string }[]
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setInput((prev) => ({ ...prev, tithiJoinMode: opt.id }))}
                    className={`px-2 py-0.5 rounded border cursor-pointer font-semibold ${
                      input.tithiJoinMode === opt.id
                        ? 'bg-amber-500 text-amber-950 border-amber-400'
                        : 'bg-amber-950/70 text-amber-200 border-amber-800/60 hover:bg-amber-900/50'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-1.5 text-[11px]">
            <div className="bg-amber-900/30 px-2 py-1.5 rounded-lg border border-amber-800/40">
              <span className="text-[9px] text-amber-400 block">संवत्सर / अयन</span>
              <strong className="text-amber-100">{result.fields.samvatsara} • {result.fields.ayanaLoc}</strong>
            </div>
            <div className="bg-amber-900/30 px-2 py-1.5 rounded-lg border border-amber-800/40">
              <span className="text-[9px] text-amber-400 block">ऋतु / सौर–चान्द्र मास</span>
              <strong className="text-amber-100">{result.fields.ritu} • {result.fields.solarMasa}/{result.fields.chandraMasa}</strong>
            </div>
            <div className="bg-amber-900/30 px-2 py-1.5 rounded-lg border border-amber-800/40">
              <span className="text-[9px] text-amber-400 block">
                पक्ष / तिथि (समाप्ति: {activePanchang.tithiEndApprox})
              </span>
              <strong className="text-amber-100">{result.fields.pakshaLoc} {result.fields.currentTithiLoc}</strong>
            </div>
            <div className="bg-amber-900/30 px-2 py-1.5 rounded-lg border border-amber-800/40">
              <span className="text-[9px] text-amber-400 block">वार / नक्षत्र</span>
              <strong className="text-amber-100">{result.fields.varaStem} • {result.fields.nakshatra}</strong>
            </div>
            <div className="bg-amber-900/30 px-2 py-1.5 rounded-lg border border-amber-800/40">
              <span className="text-[9px] text-amber-400 block">योग / करण</span>
              <strong className="text-amber-100">{result.fields.yoga} • {result.fields.karana}</strong>
            </div>
            <div className="bg-amber-900/30 px-2 py-1.5 rounded-lg border border-amber-800/40">
              <span className="text-[9px] text-amber-400 block">सूर्य / गुरु / चन्द्र</span>
              <strong className="text-amber-100">
                {result.fields.sunRashi} / {result.fields.guruRashi} / {result.fields.moonRashi}
              </strong>
            </div>
          </div>
        </div>

        {/* Desha (Location) & Yajamana Form */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 text-xs">
          {/* Place / Desha Box */}
          <div className="bg-amber-900/20 border border-amber-800/50 rounded-xl p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-amber-300 flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-amber-400" />
                <span>देश–स्थान विवरण (प्रदेश, मण्डल, ग्राम, क्षेत्र)</span>
              </span>
              <button
                type="button"
                onClick={syncPlaceFromPanchangLocation}
                className="text-[10px] px-2 py-0.5 rounded bg-amber-950 hover:bg-amber-900 text-amber-200 border border-amber-700/60 cursor-pointer"
              >
                पञ्चाङ्ग स्थान बाट भर्नुहोस्
              </button>
            </div>

            <div className="flex items-center gap-1.5 text-[11px]">
              <button
                type="button"
                onClick={() => setInput((prev) => ({ ...prev, deshaScope: 'nepal', countryNe: 'नेपाल' }))}
                className={`px-2.5 py-1 rounded-lg border font-semibold cursor-pointer ${
                  input.deshaScope === 'nepal'
                    ? 'bg-amber-500 text-amber-950 border-amber-400'
                    : 'bg-amber-950/60 text-amber-200 border-amber-800/60'
                }`}
              >
                🇳🇵 नेपालदेशान्तर्गत
              </button>
              <button
                type="button"
                onClick={() => setInput((prev) => ({ ...prev, deshaScope: 'abroad' }))}
                className={`px-2.5 py-1 rounded-lg border font-semibold cursor-pointer ${
                  input.deshaScope === 'abroad'
                    ? 'bg-amber-500 text-amber-950 border-amber-400'
                    : 'bg-amber-950/60 text-amber-200 border-amber-800/60'
                }`}
              >
                🌐 विदेश देशान्तर्गत
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {input.deshaScope === 'nepal' ? (
                <div>
                  <label className="text-[10px] text-amber-300/85 block mb-0.5">प्रदेश</label>
                  <input
                    type="text"
                    value={input.provinceNe}
                    onChange={(e) => setInput((prev) => ({ ...prev, provinceNe: e.target.value }))}
                    placeholder="जस्तै: कोशी / बागमती"
                    className="w-full bg-amber-950 border border-amber-700/60 rounded-lg px-2.5 py-1.5 text-amber-100 text-xs focus:outline-none"
                  />
                </div>
              ) : (
                <div>
                  <label className="text-[10px] text-amber-300/85 block mb-0.5">देश</label>
                  <input
                    type="text"
                    value={input.countryNe}
                    onChange={(e) => setInput((prev) => ({ ...prev, countryNe: e.target.value }))}
                    placeholder="जस्तै: अष्ट्रेलिया / अमेरिका"
                    className="w-full bg-amber-950 border border-amber-700/60 rounded-lg px-2.5 py-1.5 text-amber-100 text-xs focus:outline-none"
                  />
                </div>
              )}
              <div>
                <label className="text-[10px] text-amber-300/85 block mb-0.5">मण्डल (जिल्ला/शहर)</label>
                <input
                  type="text"
                  value={input.mandalaNe}
                  onChange={(e) => setInput((prev) => ({ ...prev, mandalaNe: e.target.value }))}
                  placeholder="जस्तै: संखुवासभा / काठमाडौँ"
                  className="w-full bg-amber-950 border border-amber-700/60 rounded-lg px-2.5 py-1.5 text-amber-100 text-xs focus:outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] text-amber-300/85 block mb-0.5">ग्राम / नगर</label>
                <input
                  type="text"
                  value={input.gramaNe}
                  onChange={(e) => setInput((prev) => ({ ...prev, gramaNe: e.target.value }))}
                  placeholder="जस्तै: खाँदबारी / काठमाडौँ"
                  className="w-full bg-amber-950 border border-amber-700/60 rounded-lg px-2.5 py-1.5 text-amber-100 text-xs focus:outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] text-amber-300/85 block mb-0.5">क्षेत्र / मन्दिर / टोल</label>
                <input
                  type="text"
                  value={input.kshetraNe}
                  onChange={(e) => setInput((prev) => ({ ...prev, kshetraNe: e.target.value }))}
                  placeholder="जस्तै: तुम्लिङटार / पशुपति"
                  className="w-full bg-amber-950 border border-amber-700/60 rounded-lg px-2.5 py-1.5 text-amber-100 text-xs focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Yajamana Details Box */}
          <div className="bg-amber-900/20 border border-amber-800/50 rounded-xl p-3 space-y-2.5">
            <span className="font-bold text-amber-300 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-amber-400" />
              <span>यजमान विवरण (गोत्र, वेद, नाम र वचन)</span>
            </span>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] text-amber-300/85 block mb-0.5">गोत्र (गोत्रावली बाट छान्न मिल्ने)</label>
                <input
                  type="text"
                  list="sankalpa-gotra-list"
                  value={input.gotra}
                  onChange={(e) => {
                    const val = e.target.value;
                    const match = GOTRAWALI_DATA.find(
                      (g) => g.gotra === val.trim() || g.aliases.includes(val.trim())
                    );
                    setInput((prev) => ({
                      ...prev,
                      gotra: val,
                      pravara: match ? inferPravaraFromGotra(match.pravara) : prev.pravara,
                      veda: match ? inferVedaAdhyayiFromGotra(match.veda) : prev.veda,
                    }));
                  }}
                  placeholder="जस्तै: कश्यप / भारद्वाज"
                  className="w-full bg-amber-950 border border-amber-700/60 rounded-lg px-2.5 py-1.5 text-amber-100 text-xs focus:outline-none"
                />
                <datalist id="sankalpa-gotra-list">
                  {GOTRAWALI_DATA.map((g) => (
                    <option key={g.id} value={g.gotra}>
                      {g.gotra} ({g.surnames.slice(0, 3).join(', ')})
                    </option>
                  ))}
                </datalist>
              </div>

              <div>
                <label className="text-[10px] text-amber-300/85 block mb-0.5">प्रवर (गोत्र अनुसार स्वतः वा लेख्नुहोस्)</label>
                <input
                  type="text"
                  value={input.pravara}
                  onChange={(e) => setInput((prev) => ({ ...prev, pravara: e.target.value }))}
                  placeholder="जस्तै: कश्यप, अवत्सार, नैध्रुव"
                  className="w-full bg-amber-950 border border-amber-700/60 rounded-lg px-2.5 py-1.5 text-amber-100 text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] text-amber-300/85 block mb-0.5">वेदाध्यायी शाखा</label>
                <select
                  value={input.veda}
                  onChange={(e) => setInput((prev) => ({ ...prev, veda: e.target.value }))}
                  className="w-full bg-amber-950 border border-amber-700/60 rounded-lg px-2 py-1.5 text-amber-100 text-xs focus:outline-none cursor-pointer"
                >
                  {VEDA_PRESETS.map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] text-amber-300/85 block mb-0.5">यजमानको नाम</label>
                <input
                  type="text"
                  value={input.yajamanaName}
                  onChange={(e) => setInput((prev) => ({ ...prev, yajamanaName: e.target.value }))}
                  placeholder="जस्तै: रामप्रसाद"
                  className="w-full bg-amber-950 border border-amber-700/60 rounded-lg px-2.5 py-1.5 text-amber-100 text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] text-amber-300/85 block mb-0.5">पदवी (शर्मा/वर्मा/गुप्त/दास/देवी)</label>
                <select
                  value={input.titleSuffix}
                  onChange={(e) =>
                    setInput((prev) => ({
                      ...prev,
                      titleSuffix: e.target.value as SankalpaTitleSuffix,
                    }))
                  }
                  className="w-full bg-amber-950 border border-amber-700/60 rounded-lg px-2 py-1.5 text-amber-100 text-xs focus:outline-none cursor-pointer"
                >
                  <option value="शर्मणोहं">शर्मणोहं</option>
                  <option value="वर्मणोहं">वर्मणोहं</option>
                  <option value="गुप्तोहं">गुप्तोहं</option>
                  <option value="दाशोहं">दाशोहं</option>
                  <option value="देव्याहं">देव्याहं</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] text-amber-300/85 block mb-0.5">संकल्प वचन</label>
                <select
                  value={input.karishyeForm}
                  onChange={(e) =>
                    setInput((prev) => ({
                      ...prev,
                      karishyeForm: e.target.value as SankalpaKarishyeForm,
                    }))
                  }
                  className="w-full bg-amber-950 border border-amber-700/60 rounded-lg px-2 py-1.5 text-amber-100 text-xs focus:outline-none cursor-pointer"
                >
                  <option value="अहं करिष्ये">अहं करिष्ये (एकल)</option>
                  <option value="आवां करिष्यावहे">आवां करिष्यावहे (सपत्नीक / दुई)</option>
                  <option value="वयं करिष्यामहे">वयं करिष्यामहे (सकुटुम्ब / सामूहिक)</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] text-amber-300/85 block mb-0.5">पारिवारिक सहभागिता</label>
                <select
                  value={input.familyPhrase}
                  onChange={(e) =>
                    setInput((prev) => ({
                      ...prev,
                      familyPhrase: e.target.value as SankalpaFamilyScope,
                    }))
                  }
                  className="w-full bg-amber-950 border border-amber-700/60 rounded-lg px-2 py-1.5 text-amber-100 text-xs focus:outline-none cursor-pointer"
                >
                  <option value="सपत्नीकः पुत्रपौत्रादि सकुटुम्ब बन्धुवर्गादि सकुलपूजित सद्गुरुसहितोऽहं">
                    सपत्नीकः पुत्रपौत्रादि सद्गुरुसहितोऽहं
                  </option>
                  <option value="पुत्रपौत्रादि सकुटुम्ब बन्धुवर्गसहितोऽहं">
                    पुत्रपौत्रादि सकुटुम्ब सहितोऽहं
                  </option>
                  <option value="मम सपरिवारसहितोऽहं">सपरिवारसहितोऽहं</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* NEW: Nearby Devi-Devata / Temples / Rivers / Sacred Places Adder */}
        <div className="bg-stone-950/85 border-2 border-amber-700/60 rounded-xl p-3.5 space-y-3 text-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="font-bold text-amber-200 flex items-center gap-1.5 text-xs sm:text-sm">
                <span>🌺🛕🌊</span>
                <span>नजिकका देवी–देवता, मन्दिर, नदी एवं तीर्थस्थल थप गर्नुहोस्</span>
              </span>
              <p className="text-[10px] text-amber-300/80">
                थप गरिएका नामहरू संकल्प वाक्यको उपयुक्त स्थानमा अलग रङमा स्पष्ट देखिने गरी स्वतः जोडिन्छन्।
              </p>
            </div>
            {result.addedSummary.totalAddedCount > 0 && (
              <button
                type="button"
                onClick={clearAllNearbyItems}
                className="text-[10px] px-2.5 py-1 rounded-lg bg-rose-950/70 hover:bg-rose-900 border border-rose-700/60 text-rose-200 cursor-pointer self-start sm:self-center"
              >
                थप सबै हटाउनुहोस् ({toDevanagariDigits(result.addedSummary.totalAddedCount)})
              </button>
            )}
          </div>

          {/* 4 Category Switch Tabs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {nearbyCategoryMeta.map((cat) => {
              const count = (input[cat.key] || []).length;
              const isActive = activeNearbyTab === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => setActiveNearbyTab(cat.key)}
                  className={`px-2.5 py-1.5 rounded-lg border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                    isActive
                      ? cat.btnActiveClass
                      : 'bg-amber-950/60 border-amber-800/60 text-amber-200 hover:bg-amber-900/40'
                  }`}
                >
                  <span>{cat.icon}</span>
                  <span>{cat.labelNe}</span>
                  {count > 0 && (
                    <span className="px-1.5 py-0.2 rounded-full bg-black/30 text-[10px]">
                      {toDevanagariDigits(count)}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Custom Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addNearbyItem(activeNearbyTab, nearbyDraft);
              setNearbyDraft('');
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={nearbyDraft}
              onChange={(e) => setNearbyDraft(e.target.value)}
              placeholder={activeCategorySpec.placeholderNe}
              className="flex-1 bg-amber-950 border border-amber-700/70 rounded-xl px-3 py-2 text-amber-100 text-xs focus:outline-none focus:border-amber-400"
            />
            <button
              type="submit"
              className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-amber-950 text-xs font-bold inline-flex items-center gap-1 cursor-pointer shadow shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>थप्नुहोस्</span>
            </button>
          </form>

          {/* 1-Click Regional Suggestions */}
          <div className="space-y-1">
            <span className="text-[10px] text-amber-300/80 block">
              द्रुत छनोट (क्लिक गरी सिधै थप्नुहोस्):
            </span>
            <div className="flex flex-wrap gap-1.5">
              {activeCategorySpec.suggestions.map((sug) => {
                const alreadyAdded = (input[activeNearbyTab] || []).includes(sug);
                return (
                  <button
                    key={sug}
                    type="button"
                    onClick={() =>
                      alreadyAdded
                        ? removeNearbyItem(activeNearbyTab, sug)
                        : addNearbyItem(activeNearbyTab, sug)
                    }
                    className={`px-2 py-1 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer transition-all ${
                      alreadyAdded
                        ? activeCategorySpec.chipClass
                        : 'bg-amber-950/60 border-amber-800/60 text-amber-200/85 hover:bg-amber-900/50'
                    }`}
                  >
                    <span>{alreadyAdded ? '✓' : '+'}</span>
                    <span>{sug}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Added Chips Summary */}
          {result.addedSummary.totalAddedCount > 0 && (
            <div className="pt-2 border-t border-amber-800/50 space-y-1.5">
              <span className="text-[10px] font-bold text-amber-300 block">
                थप गरिएका नामहरू (रङ अनुसार):
              </span>
              <div className="flex flex-wrap gap-1.5">
                {nearbyCategoryMeta.map((cat) =>
                  (input[cat.key] || []).map((item) => (
                    <span
                      key={`${cat.key}_${item}`}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[11px] font-bold ${cat.chipClass}`}
                    >
                      <span>{cat.icon}</span>
                      <span>{item}</span>
                      <button
                        type="button"
                        onClick={() => removeNearbyItem(cat.key, item)}
                        className="hover:opacity-75 cursor-pointer ml-0.5"
                        title="हटाउनुहोस्"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Deity & Multi-Karma (+ Builder) Options */}
        <div className="bg-amber-900/20 border border-amber-800/50 rounded-xl p-3.5 space-y-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold text-amber-300 flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              <span>कर्म / पूजन छनोट (+ जति वटा पनि थप्नुहोस्) र देवता</span>
            </span>
            {input.mode === 'brihat' && (
              <button
                type="button"
                onClick={() => setShowKarmaPanel((s) => !s)}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-950 hover:bg-amber-900 border border-amber-700/60 text-[10px] text-amber-200 cursor-pointer"
              >
                <SlidersHorizontal className="w-3 h-3" />
                <span>{showKarmaPanel ? 'कर्म खण्ड लुकाउनुहोस्' : 'कर्म खण्ड छान्नुहोस्'}</span>
              </button>
            )}
          </div>

          {/* Interactive Unlimited Karma / Pujan Builder */}
          <div className="bg-stone-950/80 border border-amber-700/60 rounded-xl p-3 space-y-2.5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {/* Preset Dropdown + Add Button */}
              <div>
                <label className="text-[10px] text-amber-300/90 font-semibold block mb-1">
                  कर्म / पूजन सूचीबाट छान्नुहोस् (र + थप्नुहोस्):
                </label>
                <div className="flex gap-1.5">
                  <select
                    value={
                      input.selectedKarmas.length === 1
                        ? input.selectedKarmas[0]
                        : input.selectedKarmas.length === 0
                          ? KARMA_EMPTY_PLACEHOLDER
                          : karmaPresetDraft
                    }
                    onChange={(e) => {
                      const val = e.target.value;
                      setKarmaPresetDraft(val);
                      if (val === KARMA_EMPTY_PLACEHOLDER) {
                        clearAllKarmas();
                      } else if ((input.selectedKarmas || []).length <= 1) {
                        setInput((prev) => ({ ...prev, selectedKarmas: [val] }));
                      }
                    }}
                    className="flex-1 bg-amber-950 border border-amber-600/70 rounded-lg px-2.5 py-1.5 text-amber-100 text-xs font-semibold focus:outline-none cursor-pointer"
                  >
                    {SANKSHIPTA_KARMA_PRESETS.map((karmaOpt) => (
                      <option key={karmaOpt} value={karmaOpt}>
                        {karmaOpt}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => addKarmaItems(karmaPresetDraft)}
                    disabled={karmaPresetDraft === KARMA_EMPTY_PLACEHOLDER}
                    className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-amber-950 text-xs font-bold inline-flex items-center gap-1 cursor-pointer shadow shrink-0"
                    title="छानिएको कर्म सूचीमा थप्नुहोस्"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>थप्नुहोस्</span>
                  </button>
                </div>
              </div>

              {/* Custom Text Input + Unlimited Add */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  addKarmaItems(customKarmaDraft);
                  setCustomKarmaDraft('');
                }}
              >
                <label className="text-[10px] text-amber-300/90 font-semibold block mb-1">
                  अन्य कर्म / पूजा नाम (+ जति वटा पनि थप्न मिल्ने):
                </label>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={customKarmaDraft}
                    onChange={(e) => setCustomKarmaDraft(e.target.value)}
                    placeholder="जस्तै: वास्तुशान्तिपूजनं, कालसर्पयोगशान्ति..."
                    className="flex-1 bg-amber-950 border border-amber-700/70 rounded-lg px-2.5 py-1.5 text-amber-100 text-xs focus:outline-none focus:border-amber-400"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer shadow shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ कर्म</span>
                  </button>
                </div>
              </form>
            </div>

            {/* 1-Click Quick-Add Preset Chips */}
            <div className="space-y-1">
              <span className="text-[10px] text-amber-300/80 block">
                द्रुत + थप्नुहोस् (जति वटा पनि क्रमशः क्लिक गरी थप्नुहोस्):
              </span>
              <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto pr-1">
                {SANKSHIPTA_KARMA_PRESETS.filter((k) => k !== KARMA_EMPTY_PLACEHOLDER).map((preset) => {
                  const isSelected = (input.selectedKarmas || []).includes(preset);
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() =>
                        isSelected ? removeKarmaItem(preset) : addKarmaItems(preset)
                      }
                      className={`px-2 py-1 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer transition-all ${
                        isSelected
                          ? 'bg-red-950/90 border-red-400/80 text-red-100'
                          : 'bg-amber-950/60 border-amber-800/60 text-amber-200/90 hover:bg-amber-900/50'
                      }`}
                    >
                      <span>{isSelected ? '✓' : '+'}</span>
                      <span>{preset}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected Active Karmas List */}
            <div className="pt-2 border-t border-amber-800/50 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] font-bold text-amber-300">
                  थप गरिएका कर्म ({toDevanagariDigits((input.selectedKarmas || []).length)}):
                </span>
                {(input.selectedKarmas || []).length === 0 ? (
                  <span className="text-[11px] text-amber-300/75 italic">
                    अमुक पूजनं (खाली — माथिबाट छान्नुहोस् वा + थप्नुहोस्)
                  </span>
                ) : (
                  (input.selectedKarmas || []).map((karma, idx) => (
                    <span
                      key={karma}
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-red-950/90 border border-red-400/80 text-red-100 text-[11px] font-bold"
                    >
                      <span className="text-amber-300">{toDevanagariDigits(idx + 1)}.</span>
                      <span>{karma}</span>
                      <button
                        type="button"
                        onClick={() => removeKarmaItem(karma)}
                        className="hover:opacity-75 cursor-pointer ml-0.5"
                        title="हटाउनुहोस्"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))
                )}
              </div>
              {(input.selectedKarmas || []).length > 0 && (
                <button
                  type="button"
                  onClick={clearAllKarmas}
                  className="text-[10px] px-2 py-0.5 rounded bg-rose-950/70 hover:bg-rose-900 border border-rose-700/60 text-rose-200 cursor-pointer"
                >
                  कर्म खाली (अमुक)
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div>
              <label className="text-[10px] text-amber-300/85 block mb-0.5">मुख्य देवता (प्रीतये)</label>
              <input
                type="text"
                list="sankalpa-deity-list"
                value={input.ishtaDevata}
                onChange={(e) => setInput((prev) => ({ ...prev, ishtaDevata: e.target.value }))}
                placeholder="जस्तै: श्रीपरमेश्वर / श्रीसाम्बसदाशिव"
                className="w-full bg-amber-950 border border-amber-700/60 rounded-lg px-2.5 py-1.5 text-amber-100 text-xs focus:outline-none"
              />
              <datalist id="sankalpa-deity-list">
                {DEITY_PRESETS.map((d) => (
                  <option key={d} value={d} />
                ))}
              </datalist>
            </div>

            {input.mode === 'brihat' && (
              <div>
                <label className="text-[10px] text-amber-300/85 block mb-0.5">कृपाप्रसाद देवता</label>
                <input
                  type="text"
                  list="sankalpa-deity-list"
                  value={input.kripaDevata}
                  onChange={(e) => setInput((prev) => ({ ...prev, kripaDevata: e.target.value }))}
                  placeholder="जस्तै: इष्ट / अमुक"
                  className="w-full bg-amber-950 border border-amber-700/60 rounded-lg px-2.5 py-1.5 text-amber-100 text-xs focus:outline-none"
                />
              </div>
            )}

            {input.mode !== 'sankshipta' && (
              <div>
                <label className="text-[10px] text-amber-300/85 block mb-0.5">वैकल्पिक यज्ञ / कर्म नाम</label>
                <input
                  type="text"
                  list="sankalpa-yagna-list"
                  value={input.yagnaKarmaName}
                  onChange={(e) => setInput((prev) => ({ ...prev, yagnaKarmaName: e.target.value }))}
                  placeholder="जस्तै: नित्य पूजन / लघुरुद्री"
                  className="w-full bg-amber-950 border border-amber-700/60 rounded-lg px-2.5 py-1.5 text-amber-100 text-xs focus:outline-none"
                />
                <datalist id="sankalpa-yagna-list">
                  {YAGNA_PRESETS.map((y) => (
                    <option key={y} value={y} />
                  ))}
                </datalist>
              </div>
            )}
          </div>

          {input.mode === 'brihat' && showKarmaPanel && (
            <div className="pt-2 border-t border-amber-800/40 space-y-2.5">
              <div className="flex flex-wrap gap-2">
                {[
                  { key: 'includeRudrabhishek', label: 'रुद्राभिषेक कर्म' },
                  { key: 'includeNavagraha', label: 'नवग्रह पूजन / ग्रहसूक्त' },
                  { key: 'includeChandi', label: 'दुर्गासप्तशती (चण्डी) पाठ' },
                  { key: 'includeVedaPath', label: 'वेद पाठ' },
                  { key: 'includeBhagavat', label: 'श्रीमद्भागवत पाठ' },
                  { key: 'includeSatyanarayan', label: 'सत्यनारायण / राधा–दामोदर / दशांश हवन' },
                ].map((item) => {
                  const checked = Boolean(input[item.key as keyof SankalpaInput]);
                  return (
                    <label
                      key={item.key}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer transition-all ${
                        checked
                          ? 'bg-emerald-950/70 border-emerald-600/60 text-emerald-200'
                          : 'bg-amber-950/60 border-amber-800/50 text-amber-300/70'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) =>
                          setInput((prev) => ({ ...prev, [item.key]: e.target.checked }))
                        }
                        className="accent-amber-500 cursor-pointer"
                      />
                      <span>{item.label}</span>
                    </label>
                  );
                })}
              </div>

              {(input.includeRudrabhishek || input.includeChandi || input.includeVedaPath) && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {input.includeRudrabhishek && (
                    <div>
                      <label className="text-[10px] text-amber-300/80 block mb-0.5">
                        रुद्राभिषेक प्रकार (अमुक)
                      </label>
                      <input
                        type="text"
                        value={input.rudrabhishekType}
                        onChange={(e) =>
                          setInput((prev) => ({ ...prev, rudrabhishekType: e.target.value }))
                        }
                        placeholder="जस्तै: एकादश / लघुरुद्री"
                        className="w-full bg-amber-950 border border-amber-700/60 rounded-lg px-2 py-1 text-amber-100 text-xs focus:outline-none"
                      />
                    </div>
                  )}
                  {input.includeChandi && (
                    <div className="flex gap-1.5">
                      <div className="flex-1">
                        <label className="text-[10px] text-amber-300/80 block mb-0.5">चण्डी विधि</label>
                        <select
                          value={input.chandiStyle}
                          onChange={(e) =>
                            setInput((prev) => ({
                              ...prev,
                              chandiStyle: e.target.value as SankalpaChandiStyle,
                            }))
                          }
                          className="w-full bg-amber-950 border border-amber-700/60 rounded-lg px-2 py-1 text-amber-100 text-xs focus:outline-none cursor-pointer"
                        >
                          <option value="साङ्गोपाङ्ग">साङ्गोपाङ्ग</option>
                          <option value="पुटिक">पुटिक</option>
                          <option value="संपुटिक">संपुटिक</option>
                        </select>
                      </div>
                      <div className="w-24">
                        <label className="text-[10px] text-amber-300/80 block mb-0.5">आवृत्ति</label>
                        <input
                          type="text"
                          value={input.chandiAvritti}
                          onChange={(e) =>
                            setInput((prev) => ({ ...prev, chandiAvritti: e.target.value }))
                          }
                          placeholder="एक / नव"
                          className="w-full bg-amber-950 border border-amber-700/60 rounded-lg px-2 py-1 text-amber-100 text-xs focus:outline-none"
                        />
                      </div>
                    </div>
                  )}
                  {input.includeVedaPath && (
                    <div>
                      <label className="text-[10px] text-amber-300/80 block mb-0.5">वेद पाठ नाम</label>
                      <input
                        type="text"
                        value={input.vedaPathName}
                        onChange={(e) =>
                          setInput((prev) => ({ ...prev, vedaPathName: e.target.value }))
                        }
                        placeholder="जस्तै: चतुर्वेद / शुक्लयजुर्वेद"
                        className="w-full bg-amber-950 border border-amber-700/60 rounded-lg px-2 py-1 text-amber-100 text-xs focus:outline-none"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Rendered Sanskrit Sankalpa Reading Card */}
      <div className="bg-gradient-to-br from-[#23150b] via-[#1a0f08] to-[#23150b] rounded-2xl border-2 border-amber-500/70 p-4 sm:p-6 shadow-2xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-amber-700/60 pb-3 print:hidden">
          <div className="flex items-center gap-2">
            <ScrollText className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-bold font-serif text-amber-200">
              {input.mode === 'sankshipta'
                ? 'संक्षिप्त संकल्प पाठ (बहु–कर्म + सुविधा सहित)'
                : input.mode === 'brihat'
                  ? 'सम्पूर्ण बृहत् संकल्प पाठ (थप विवरण अर्को रङमा स्पष्ट)'
                  : 'लघु नित्य पूजा संकल्प पाठ'}
            </h3>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {/* Color Highlight Toggle */}
            <button
              type="button"
              onClick={() => setHighlightAdditions((h) => !h)}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ${
                highlightAdditions
                  ? 'bg-emerald-950/80 border-emerald-500/70 text-emerald-200'
                  : 'bg-amber-950 border-amber-700/60 text-amber-300/80'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{highlightAdditions ? 'रङ हाइलाइट: अन' : 'सादा रङ'}</span>
            </button>

            {/* Font size selector */}
            <div className="flex items-center bg-amber-950 border border-amber-700/60 rounded-lg p-0.5 text-[10px]">
              {(
                [
                  { id: 'normal', label: 'अ' },
                  { id: 'large', label: 'अ+' },
                  { id: 'xlarge', label: 'अ++' },
                ] as const
              ).map((sz) => (
                <button
                  key={sz.id}
                  type="button"
                  onClick={() => setFontScale(sz.id)}
                  className={`px-2 py-0.5 rounded font-bold cursor-pointer ${
                    fontScale === sz.id ? 'bg-amber-500 text-amber-950' : 'text-amber-200'
                  }`}
                >
                  {sz.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-amber-950 text-xs font-bold cursor-pointer shadow"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'कपि भयो' : 'संकल्प कपि'}</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-900/70 hover:bg-amber-800 border border-amber-700/60 text-amber-200 text-xs font-semibold cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>प्रिन्ट</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-950/70 hover:bg-rose-900 border border-rose-700/60 text-rose-200 text-xs font-semibold cursor-pointer"
              title="डिफल्टमा फर्काउनुहोस्"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Color Legend & Added Summary Banner */}
        {highlightAdditions && (
          <div className="bg-amber-950/70 border border-amber-800/60 rounded-xl p-2.5 space-y-2 text-[11px] print:hidden">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-amber-300 font-bold">रङ सङ्केत:</span>
              <span className="px-2 py-0.5 rounded bg-blue-100 text-[#0a3ec2] border border-[#0a3ec2] font-extrabold">
                📅 पञ्चाङ्ग / तिथि–मिति / राशि
              </span>
              <span className="px-2 py-0.5 rounded bg-amber-200 text-[#7c2d12] border border-[#b45309] font-extrabold">
                📍 देश–स्थान
              </span>
              <span className="px-2 py-0.5 rounded bg-emerald-100 text-[#065f46] border border-[#047857] font-extrabold">
                👤 यजमान / गोत्र / प्रवर
              </span>
              <span className="px-2 py-0.5 rounded bg-rose-100 text-[#9f1239] border border-[#be123c] font-extrabold">
                🔥 देवता / कर्म
              </span>
              <span className="px-2 py-0.5 rounded bg-fuchsia-100 text-fuchsia-900 border border-fuchsia-500 font-bold">
                🌺 थप देवी–देवता
              </span>
              <span className="px-2 py-0.5 rounded bg-teal-100 text-teal-900 border border-teal-500 font-bold">
                🛕 थप मन्दिर/धाम
              </span>
              <span className="px-2 py-0.5 rounded bg-sky-100 text-sky-900 border border-sky-500 font-bold">
                🌊 थप नदी/कुण्ड
              </span>
              <span className="px-2 py-0.5 rounded bg-purple-100 text-purple-900 border border-purple-500 font-bold">
                ⛰️ अन्य तीर्थ/स्थल
              </span>
            </div>

            {result.addedSummary.totalAddedCount > 0 && (
              <div className="pt-1.5 border-t border-amber-800/40 text-amber-200 flex flex-wrap items-center gap-1.5">
                <strong className="text-amber-300">थप गरिएका विवरण:</strong>
                {result.addedSummary.deities.length > 0 && (
                  <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-900 font-bold">
                    देवी–देवता: {result.addedSummary.deities.join(', ')}
                  </span>
                )}
                {result.addedSummary.temples.length > 0 && (
                  <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 font-bold">
                    मन्दिर: {result.addedSummary.temples.join(', ')}
                  </span>
                )}
                {result.addedSummary.rivers.length > 0 && (
                  <span className="px-2 py-0.5 rounded bg-sky-100 text-sky-900 font-bold">
                    नदी/कुण्ड: {result.addedSummary.rivers.join(', ')}
                  </span>
                )}
                {result.addedSummary.others.length > 0 && (
                  <span className="px-2 py-0.5 rounded bg-purple-100 text-purple-900 font-bold">
                    अन्य: {result.addedSummary.others.join(', ')}
                  </span>
                )}
              </div>
            )}
          </div>
        )}

        {/* Sacred Parched Reading Surface */}
        <div className="bg-[#fff8ea] text-[#2a1506] rounded-2xl border-2 border-amber-400/80 p-4 sm:p-6 shadow-inner">
          <div className="text-center text-xs font-bold text-red-800 mb-3 tracking-wide">
            ॥ श्री गणेशाय नमः • अथ स्वस्ति श्री वैदिक संकल्प वाक्यम् ॥
          </div>
          <p className={`font-serif text-justify whitespace-pre-line ${readingFontClass}`}>
            {result.segments.map((seg, idx) => {
              const cls = getSegmentHighlightClass(seg.kind, highlightAdditions);
              return cls ? (
                <span key={idx} className={cls}>
                  {seg.text}
                </span>
              ) : (
                <React.Fragment key={idx}>{seg.text}</React.Fragment>
              );
            })}
          </p>
        </div>

        {/* Ritual Instructions */}
        <div className="bg-amber-950/70 rounded-xl border border-amber-800/50 p-3 text-xs text-amber-200/90 space-y-1 print:hidden">
          <span className="font-bold text-amber-300 block">संकल्प विधि र नियम:</span>
          <p>
            १. दाहिने हातमा जल, अक्षता (अखण्ड चामल), फूल, कुश र दक्षिणा/द्रव्य लिई पूर्व वा उत्तर फर्किएर बस्नुहोस्।
          </p>
          <p>
            २. पञ्चाङ्ग अनुसार {toDevanagariDigits(activePanchang.bsDateStr)} को संवत्सर, तिथि, वार, नक्षत्र र ग्रह स्थिति स्वतः भरिएको छ; साथै तपाईँले थप गर्नुभएका नजिकका देवी–देवता, मन्दिर र नदीहरू अलग रङमा स्पष्ट देखिने गरी राखिएका छन्।
          </p>
          <p>
            ३. “{input.karishyeForm}” भनी संकल्प पाठ समाप्त भएपछि हातको जल र अक्षता ताम्रपात्र (अर्घ्यपात्र) वा देवस्थलमा अर्पण गर्नुहोस्।
          </p>
        </div>
      </div>
    </div>
  );
};
