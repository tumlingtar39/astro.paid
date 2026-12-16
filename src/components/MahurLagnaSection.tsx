import React, { useMemo, useState, useRef, useEffect } from 'react';
import {
  Calendar,
  Clock,
  MapPin,
  Copy,
  Check,
  Printer,
  AlertTriangle,
  Search,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  CheckCircle2,
  BookOpen,
} from 'lucide-react';
import { Language } from '../types';
import {
  CeremonyType,
  generateMahurPatrika,
  GOTRA_DATABASE,
  lookupGotraInfo,
  detectNameRashi,
  PatrikaTextSegment,
} from '../utils/mahurLagnaEngine';
import {
  convertADToBS,
  convertBSToAD,
  formatADDate,
  getDaysInBSMonth,
  NEPALI_MONTHS_NE,
  NEPALI_MONTHS_EN,
} from '../utils/nepaliCalendar';
import { RASHI_NAMES, toDevanagariDigits } from '../utils/kundaliEngine';
import { CityPreset, searchCityPresets } from '../utils/cityPresets';

interface MahurLagnaSectionProps {
  lang: Language;
}

export const MahurLagnaSection: React.FC<MahurLagnaSectionProps> = ({ lang }) => {
  const isNe = lang === 'ne';

  // Default to today's date
  const todayStr = useMemo(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }, []);

  const initialBS = useMemo(() => {
    const [y, m, d] = todayStr.split('-').map(Number);
    return convertADToBS(y, m, d);
  }, [todayStr]);

  const [ceremonyType, setCeremonyType] = useState<CeremonyType>('vivaha');
  const [dateMode, setDateMode] = useState<'BS' | 'AD'>('BS');
  const [bsYear, setBsYear] = useState<number>(initialBS.year);
  const [bsMonth, setBsMonth] = useState<number>(initialBS.month);
  const [bsDay, setBsDay] = useState<number>(initialBS.day);
  const [adDate, setAdDate] = useState<string>(todayStr);
  const [lagnaTime, setLagnaTime] = useState<string>('10:15');

  // Purvanga & Facing Direction
  const [purvangaMode, setPurvangaMode] = useState<'day_before' | 'same_day_morning' | 'custom'>('day_before');
  const [purvangaAdDate, setPurvangaAdDate] = useState<string>(todayStr);
  const [purvangaTime, setPurvangaTime] = useState<string>('09:15');
  const [facingDirection, setFacingDirection] = useState<'पूर्व' | 'उत्तर' | 'पश्चिम' | 'दक्षिण' | 'ईशान'>('पूर्व');

  // Ceremony location
  const [placeName, setPlaceName] = useState<string>('काठमाडौँ');
  const [latitude, setLatitude] = useState<number>(27.7172);
  const [longitude, setLongitude] = useState<number>(85.324);
  const [timezone, setTimezone] = useState<number>(5.75);
  const [citySearch, setCitySearch] = useState<string>('');
  const [showCityDropdown, setShowCityDropdown] = useState<boolean>(false);
  const cityDropdownRef = useRef<HTMLDivElement>(null);

  // Names & Gotras
  const [groomName, setGroomName] = useState<string>('');
  const [groomGotra, setGroomGotra] = useState<string>('कश्यप');
  const [groomFatherName, setGroomFatherName] = useState<string>('');
  const [groomGrandfatherName, setGroomGrandfatherName] = useState<string>('');
  const [groomRashiOverride, setGroomRashiOverride] = useState<number | undefined>(undefined);

  const [brideName, setBrideName] = useState<string>('');
  const [brideGotra, setBrideGotra] = useState<string>('भारद्वाज');
  const [brideFatherName, setBrideFatherName] = useState<string>('');
  const [brideGrandfatherName, setBrideGrandfatherName] = useState<string>('');
  const [brideRashiOverride, setBrideRashiOverride] = useState<number | undefined>(undefined);

  const [motherName, setMotherName] = useState<string>('');
  const [senderSide, setSenderSide] = useState<'bride_to_groom' | 'groom_to_bride'>('bride_to_groom');
  const [panditName, setPanditName] = useState<string>('पण्डित शम्भु प्रसाद लम्साल');

  const [showOptionalLineage, setShowOptionalLineage] = useState<boolean>(false);
  const [copiedText, setCopiedText] = useState<boolean>(false);

  // Close city dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (cityDropdownRef.current && !cityDropdownRef.current.contains(e.target as Node)) {
        setShowCityDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleBSChange = (newY: number, newM: number, newD: number) => {
    const maxDays = getDaysInBSMonth(newY, newM);
    const validD = Math.min(newD, maxDays);
    setBsYear(newY);
    setBsMonth(newM);
    setBsDay(validD);
    const adRes = convertBSToAD(newY, newM, validD);
    setAdDate(formatADDate(adRes));
  };

  const handleADChange = (newAdStr: string) => {
    setAdDate(newAdStr);
    const parts = newAdStr.split('-').map(Number);
    if (parts.length === 3 && !isNaN(parts[0]) && !isNaN(parts[1]) && !isNaN(parts[2])) {
      const bsRes = convertADToBS(parts[0], parts[1], parts[2]);
      setBsYear(bsRes.year);
      setBsMonth(bsRes.month);
      setBsDay(bsRes.day);
    }
  };

  const handleSetToday = () => {
    handleADChange(todayStr);
  };

  const handleSelectCity = (city: CityPreset) => {
    setPlaceName(city.nameNe);
    setLatitude(city.lat);
    setLongitude(city.lon);
    setTimezone(city.tz);
    setCitySearch('');
    setShowCityDropdown(false);
  };

  const filteredCities = useMemo(() => searchCityPresets(citySearch, 'nepal'), [citySearch]);

  const liveGroomGotra = useMemo(() => lookupGotraInfo(groomGotra), [groomGotra]);
  const liveBrideGotra = useMemo(() => lookupGotraInfo(brideGotra), [brideGotra]);
  const liveGroomRashi = useMemo(
    () => detectNameRashi(groomName, groomRashiOverride),
    [groomName, groomRashiOverride]
  );
  const liveBrideRashi = useMemo(
    () => detectNameRashi(brideName, brideRashiOverride),
    [brideName, brideRashiOverride]
  );

  // Real-time auto-filled Mahur / Lagna Patrika computation
  const patrika = useMemo(
    () =>
      generateMahurPatrika({
        ceremonyType,
        adDate,
        lagnaTime,
        purvangaMode,
        purvangaAdDate,
        purvangaTime,
        facingDirection,
        placeName,
        latitude,
        longitude,
        timezone,
        groomName,
        groomGotra,
        groomFatherName,
        groomGrandfatherName,
        groomRashiOverride,
        brideName,
        brideGotra,
        brideFatherName,
        brideGrandfatherName,
        brideRashiOverride,
        motherName,
        senderSide,
        panditName,
      }),
    [
      ceremonyType,
      adDate,
      lagnaTime,
      purvangaMode,
      purvangaAdDate,
      purvangaTime,
      facingDirection,
      placeName,
      latitude,
      longitude,
      timezone,
      groomName,
      groomGotra,
      groomFatherName,
      groomGrandfatherName,
      groomRashiOverride,
      brideName,
      brideGotra,
      brideFatherName,
      brideGrandfatherName,
      brideRashiOverride,
      motherName,
      senderSide,
      panditName,
    ]
  );

  const handleCopyPatrika = async () => {
    try {
      await navigator.clipboard.writeText(patrika.plainTextForCopy);
      setCopiedText(true);
      setTimeout(() => setCopiedText(false), 2500);
    } catch (_) {}
  };

  const handlePrintPatrika = () => {
    window.print();
  };

  const renderSegments = (segments: PatrikaTextSegment[]) =>
    segments.map((seg, idx) =>
      seg.isDynamic ? (
        <span
          key={idx}
          style={{ color: '#0b4d9c' }}
          className="font-bold underline decoration-dotted decoration-blue-700/60 underline-offset-4"
        >
          {seg.text}
        </span>
      ) : (
        <React.Fragment key={idx}>{seg.text}</React.Fragment>
      )
    );

  const bsYearOptions = useMemo(() => Array.from({ length: 30 }, (_, i) => 2075 + i), []);
  const daysInMonth = getDaysInBSMonth(bsYear, bsMonth);
  const bsDayOptions = useMemo(
    () => Array.from({ length: daysInMonth }, (_, i) => i + 1),
    [daysInMonth]
  );

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-5">
      {/* Section Header & Ceremony Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-amber-800/40 pb-4 print:hidden">
        <div>
          <h2 className="text-lg sm:text-2xl font-serif font-bold text-amber-100">
            {isNe ? 'विवाह / व्रतबन्ध माहुर (लग्नपत्रिका) लेखन' : 'Vivaha & Bratabandha Lagna Patrika (Mahur)'}
          </h2>
          <p className="text-xs sm:text-sm text-amber-300/80 mt-0.5">
            {isNe
              ? 'नाम, गोत्र र शुभ मिति छान्नासाथ पञ्चाङ्ग, प्रवर, राशि, लग्न कुण्डली र सम्पूर्ण माहुर पाठ स्वतः भरिन्छ।'
              : 'Enter names, Gotra, and ceremony date — Panchanga, Pravara, Rashi, Lagna Chart & full Patrika text auto-fill automatically.'}
          </p>
        </div>

        {/* Interactive Segmented Control */}
        <div className="inline-flex items-center p-1 rounded-xl bg-amber-950/90 border border-amber-700/60 shrink-0 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setCeremonyType('vivaha')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all min-h-[40px] cursor-pointer whitespace-nowrap ${
              ceremonyType === 'vivaha'
                ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-stone-950 shadow'
                : 'text-amber-200 hover:text-amber-50'
            }`}
          >
            {isNe ? 'विवाह माहुर / लग्न' : 'Vivaha (Marriage)'}
          </button>
          <button
            type="button"
            onClick={() => setCeremonyType('bratabandha')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all min-h-[40px] cursor-pointer whitespace-nowrap ${
              ceremonyType === 'bratabandha'
                ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-stone-950 shadow'
                : 'text-amber-200 hover:text-amber-50'
            }`}
          >
            {isNe ? 'व्रतबन्ध / उपनयन लग्न' : 'Bratabandha'}
          </button>
        </div>
      </div>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN: Input Form (Hidden in Print) */}
        <div className="lg:col-span-5 space-y-4 print:hidden">
          {/* Card 1: Date, Time & Place */}
          <div className="bg-amber-950/70 border border-amber-800/60 rounded-2xl p-4 sm:p-5 space-y-4 shadow-lg">
            <div className="flex items-center justify-between border-b border-amber-800/40 pb-2.5">
              <h3 className="text-sm font-bold text-amber-200 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-amber-400" />
                <span>{isNe ? '१. शुभ मिति, लग्न समय र स्थान' : '1. Ceremony Date, Time & Place'}</span>
              </h3>

              {/* BS / AD Mode Switch */}
              <div className="flex items-center gap-1 p-0.5 rounded-lg bg-black/40 border border-amber-800/50">
                <button
                  type="button"
                  onClick={() => setDateMode('BS')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition cursor-pointer ${
                    dateMode === 'BS' ? 'bg-amber-500 text-stone-950' : 'text-amber-300'
                  }`}
                >
                  वि.सं. (BS)
                </button>
                <button
                  type="button"
                  onClick={() => setDateMode('AD')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition cursor-pointer ${
                    dateMode === 'AD' ? 'bg-amber-500 text-stone-950' : 'text-amber-300'
                  }`}
                >
                  ई.सं. (AD)
                </button>
              </div>
            </div>

            {/* BS or AD Date Selector */}
            {dateMode === 'BS' ? (
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[11px] text-amber-300/90 font-semibold mb-1">
                    {isNe ? 'साल (BS)' : 'Year (BS)'}
                  </label>
                  <select
                    value={bsYear}
                    onChange={(e) => handleBSChange(Number(e.target.value), bsMonth, bsDay)}
                    className="w-full bg-stone-950/90 border border-amber-700/60 rounded-xl px-2.5 py-2.5 text-xs sm:text-sm text-amber-100 focus:border-amber-400 outline-none min-h-[44px]"
                  >
                    {bsYearOptions.map((y) => (
                      <option key={y} value={y}>
                        {toDevanagariDigits(y)} ({y})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] text-amber-300/90 font-semibold mb-1">
                    {isNe ? 'महिना' : 'Month'}
                  </label>
                  <select
                    value={bsMonth}
                    onChange={(e) => handleBSChange(bsYear, Number(e.target.value), bsDay)}
                    className="w-full bg-stone-950/90 border border-amber-700/60 rounded-xl px-2.5 py-2.5 text-xs sm:text-sm text-amber-100 focus:border-amber-400 outline-none min-h-[44px]"
                  >
                    {NEPALI_MONTHS_NE.map((mName, idx) => (
                      <option key={idx + 1} value={idx + 1}>
                        {mName} ({NEPALI_MONTHS_EN[idx]})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] text-amber-300/90 font-semibold mb-1">
                    {isNe ? 'गते' : 'Day'}
                  </label>
                  <select
                    value={bsDay}
                    onChange={(e) => handleBSChange(bsYear, bsMonth, Number(e.target.value))}
                    className="w-full bg-stone-950/90 border border-amber-700/60 rounded-xl px-2.5 py-2.5 text-xs sm:text-sm text-amber-100 focus:border-amber-400 outline-none min-h-[44px]"
                  >
                    {bsDayOptions.map((d) => (
                      <option key={d} value={d}>
                        {toDevanagariDigits(d)} ({d})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ) : (
              <div>
                <label className="block text-[11px] text-amber-300/90 font-semibold mb-1">
                  {isNe ? 'अङ्ग्रेजी मिति (AD Date)' : 'Gregorian Date (AD)'}
                </label>
                <input
                  type="date"
                  value={adDate}
                  onChange={(e) => handleADChange(e.target.value)}
                  className="w-full bg-stone-950/90 border border-amber-700/60 rounded-xl px-3 py-2.5 text-xs sm:text-sm text-amber-100 focus:border-amber-400 outline-none min-h-[44px]"
                />
              </div>
            )}

            {/* Live Dual Date & Today Button */}
            <div className="flex items-center justify-between gap-2 text-xs text-amber-300/90 pt-0.5">
              <span className="tabular-nums truncate">
                {patrika.bsDateFormatted} · {adDate}
              </span>
              <button
                type="button"
                onClick={handleSetToday}
                className="text-[11px] font-semibold text-amber-400 hover:text-amber-200 underline shrink-0 cursor-pointer"
              >
                {isNe ? 'आजको मिति' : 'Today'}
              </button>
            </div>

            {/* Lagna Time & Place */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-amber-300/90 font-semibold mb-1">
                  {isNe ? 'लग्न / साइत समय (Time)' : 'Lagna / Sait Time'}
                </label>
                <div className="relative">
                  <Clock className="w-4 h-4 text-amber-400 absolute left-3 top-3 pointer-events-none" />
                  <input
                    type="time"
                    value={lagnaTime}
                    onChange={(e) => setLagnaTime(e.target.value)}
                    className="w-full bg-stone-950/90 border border-amber-700/60 rounded-xl pl-9 pr-3 py-2.5 text-xs sm:text-sm text-amber-100 focus:border-amber-400 outline-none min-h-[44px]"
                  />
                </div>
              </div>

              <div className="relative" ref={cityDropdownRef}>
                <label className="block text-[11px] text-amber-300/90 font-semibold mb-1">
                  {isNe ? 'स्थान (जिल्ला / शहर)' : 'Ceremony Place'}
                </label>
                <button
                  type="button"
                  onClick={() => setShowCityDropdown((p) => !p)}
                  className="w-full flex items-center justify-between bg-stone-950/90 border border-amber-700/60 rounded-xl px-3 py-2.5 text-xs sm:text-sm text-amber-100 hover:border-amber-400 min-h-[44px] cursor-pointer"
                >
                  <span className="flex items-center gap-1.5 truncate">
                    <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span className="truncate">{placeName}</span>
                  </span>
                  <ChevronDown className="w-4 h-4 text-amber-400 shrink-0" />
                </button>

                {showCityDropdown && (
                  <div className="absolute z-30 mt-1 w-full bg-stone-900 border border-amber-600/70 rounded-xl shadow-2xl overflow-hidden">
                    <div className="p-2 border-b border-amber-800/50">
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-amber-400 absolute left-2.5 top-2.5" />
                        <input
                          type="text"
                          value={citySearch}
                          onChange={(e) => setCitySearch(e.target.value)}
                          placeholder={isNe ? 'शहर/जिल्ला खोज्नुहोस्...' : 'Search city...'}
                          className="w-full pl-8 pr-2 py-1.5 text-xs bg-stone-950 border border-amber-700/50 rounded-lg text-amber-100 outline-none"
                        />
                      </div>
                    </div>
                    <div className="max-h-48 overflow-y-auto">
                      {filteredCities.slice(0, 30).map((c) => (
                        <button
                          key={`${c.nameEn}-${c.lat}`}
                          type="button"
                          onClick={() => handleSelectCity(c)}
                          className="w-full text-left px-3 py-2 text-xs hover:bg-amber-900/50 text-amber-100 flex items-center justify-between border-b border-amber-900/30 cursor-pointer"
                        >
                          <span>{c.nameNe}</span>
                          <span className="text-[10px] text-amber-400">{c.nameEn}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Purvanga (Day-before / Morning) & Facing Direction */}
            <div className="pt-2 border-t border-amber-800/40 space-y-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-amber-300/90 font-semibold mb-1">
                    {isNe ? 'पूर्वाङ्ग (वेदी / ग्रहमख) दिन' : 'Purvanga (Grahamakh) Day'}
                  </label>
                  <select
                    value={purvangaMode}
                    onChange={(e) => {
                      const val = e.target.value as 'day_before' | 'same_day_morning' | 'custom';
                      setPurvangaMode(val);
                      if (val === 'same_day_morning') setPurvangaTime('07:30');
                      else if (val === 'day_before') setPurvangaTime('09:15');
                    }}
                    className="w-full bg-stone-950/90 border border-amber-700/60 rounded-xl px-3 py-2.5 text-xs sm:text-sm text-amber-100 focus:border-amber-400 outline-none min-h-[44px]"
                  >
                    <option value="day_before">{isNe ? 'अघिल्लो दिन (पूर्वाङ्ग)' : 'Day Before Ceremony'}</option>
                    <option value="same_day_morning">{isNe ? 'सोही दिन बिहान' : 'Same Day Morning'}</option>
                    <option value="custom">{isNe ? 'अनुकूल मिति छान्नुहोस्' : 'Custom Date'}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] text-amber-300/90 font-semibold mb-1">
                    {isNe ? 'पूर्वाङ्ग समय र मुख दिशा' : 'Purvanga Time & Facing'}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="time"
                      value={purvangaTime}
                      onChange={(e) => setPurvangaTime(e.target.value)}
                      className="flex-1 bg-stone-950/90 border border-amber-700/60 rounded-xl px-2.5 py-2.5 text-xs text-amber-100 focus:border-amber-400 outline-none min-h-[44px]"
                    />
                    <select
                      value={facingDirection}
                      onChange={(e) =>
                        setFacingDirection(e.target.value as 'पूर्व' | 'उत्तर' | 'पश्चिम' | 'दक्षिण' | 'ईशान')
                      }
                      className="w-24 bg-stone-950/90 border border-amber-700/60 rounded-xl px-2 py-2.5 text-xs text-amber-100 focus:border-amber-400 outline-none min-h-[44px]"
                    >
                      <option value="पूर्व">पूर्वमुख</option>
                      <option value="उत्तर">उत्तरमुख</option>
                      <option value="ईशान">ईशानमुख</option>
                      <option value="पश्चिम">पश्चिममुख</option>
                      <option value="दक्षिण">दक्षिणमुख</option>
                    </select>
                  </div>
                </div>
              </div>

              {purvangaMode === 'custom' && (
                <div>
                  <label className="block text-[11px] text-amber-300/90 font-semibold mb-1">
                    {isNe ? 'पूर्वाङ्गको मिति (AD)' : 'Custom Purvanga Date (AD)'}
                  </label>
                  <input
                    type="date"
                    value={purvangaAdDate}
                    onChange={(e) => setPurvangaAdDate(e.target.value)}
                    className="w-full bg-stone-950/90 border border-amber-700/60 rounded-xl px-3 py-2 text-xs text-amber-100 focus:border-amber-400 outline-none min-h-[44px]"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Card 2: Name & Gotra Inputs with Live Auto-Fill Info */}
          <div className="bg-amber-950/70 border border-amber-800/60 rounded-2xl p-4 sm:p-5 space-y-4 shadow-lg">
            <h3 className="text-sm font-bold text-amber-200 border-b border-amber-800/40 pb-2.5">
              {ceremonyType === 'vivaha'
                ? isNe
                  ? '२. वर र कन्याको नाम, गोत्र (अन्य विवरण स्वतः भरिन्छ)'
                  : '2. Groom & Bride Name and Gotra'
                : isNe
                ? '२. वटुकको नाम र गोत्र (अन्य विवरण स्वतः भरिन्छ)'
                : '2. Batuk Name and Gotra'}
            </h3>

            {/* Groom / Batuk Block */}
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-amber-200 mb-1">
                    {ceremonyType === 'vivaha'
                      ? isNe
                        ? 'वरको नाम (Groom Name)'
                        : 'Groom Name'
                      : isNe
                      ? 'वटुकको नाम (Batuk Name)'
                      : 'Batuk Name'}
                  </label>
                  <input
                    type="text"
                    value={groomName}
                    onChange={(e) => setGroomName(e.target.value)}
                    placeholder={
                      ceremonyType === 'vivaha'
                        ? isNe
                          ? 'उदा. रामप्रसाद शर्मा'
                          : 'Enter groom name'
                        : isNe
                        ? 'उदा. आरव पौडेल'
                        : 'Enter batuk name'
                    }
                    className="w-full bg-stone-950/90 border border-amber-700/60 rounded-xl px-3 py-2.5 text-xs sm:text-sm text-amber-100 placeholder:text-amber-400/40 focus:border-amber-400 outline-none min-h-[44px]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-amber-200 mb-1">
                    {ceremonyType === 'vivaha'
                      ? isNe
                        ? 'वरको गोत्र (Gotra)'
                        : 'Groom Gotra'
                      : isNe
                      ? 'गोत्र (Gotra)'
                      : 'Gotra'}
                  </label>
                  <input
                    type="text"
                    list="mahur-gotra-list"
                    value={groomGotra}
                    onChange={(e) => setGroomGotra(e.target.value)}
                    placeholder={isNe ? 'गोत्र छान्नुहोस् वा लेख्नुहोस्' : 'Select or type Gotra'}
                    className="w-full bg-stone-950/90 border border-amber-700/60 rounded-xl px-3 py-2.5 text-xs sm:text-sm text-amber-100 placeholder:text-amber-400/40 focus:border-amber-400 outline-none min-h-[44px]"
                  />
                </div>
              </div>

              {/* Auto-filled Pravara, Veda & Rashi readout */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-amber-300/90 bg-black/25 px-3 py-2 rounded-xl border border-amber-900/40">
                <div className="space-y-0.5">
                  <div>
                    <span className="text-amber-400 font-semibold">स्वतः प्रवर: </span>
                    <span>{liveGroomGotra.pravara} · {liveGroomGotra.veda}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-amber-400 font-semibold">राशि:</span>
                  <select
                    value={groomRashiOverride ?? liveGroomRashi.rashiIndex}
                    onChange={(e) => setGroomRashiOverride(Number(e.target.value))}
                    className="bg-stone-900 border border-amber-700/60 rounded-lg px-2 py-1 text-[11px] text-amber-100 outline-none"
                  >
                    {RASHI_NAMES.map((r, idx) => (
                      <option key={r.index} value={idx}>
                        {r.ne}
                      </option>
                    ))}
                  </select>
                  {groomRashiOverride !== undefined && (
                    <button
                      type="button"
                      onClick={() => setGroomRashiOverride(undefined)}
                      title="नामबाट स्वतः पत्ता लगाउनुहोस्"
                      className="text-amber-400 hover:text-amber-200 p-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Bride Block (Vivaha only) */}
            {ceremonyType === 'vivaha' && (
              <div className="space-y-3 pt-3 border-t border-amber-800/40">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-amber-200 mb-1">
                      {isNe ? 'कन्याको नाम (Bride Name)' : 'Bride Name'}
                    </label>
                    <input
                      type="text"
                      value={brideName}
                      onChange={(e) => setBrideName(e.target.value)}
                      placeholder={isNe ? 'उदा. सीता लम्साल' : 'Enter bride name'}
                      className="w-full bg-stone-950/90 border border-amber-700/60 rounded-xl px-3 py-2.5 text-xs sm:text-sm text-amber-100 placeholder:text-amber-400/40 focus:border-amber-400 outline-none min-h-[44px]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-amber-200 mb-1">
                      {isNe ? 'कन्याको गोत्र (Gotra)' : 'Bride Gotra'}
                    </label>
                    <input
                      type="text"
                      list="mahur-gotra-list"
                      value={brideGotra}
                      onChange={(e) => setBrideGotra(e.target.value)}
                      placeholder={isNe ? 'गोत्र छान्नुहोस् वा लेख्नुहोस्' : 'Select or type Gotra'}
                      className="w-full bg-stone-950/90 border border-amber-700/60 rounded-xl px-3 py-2.5 text-xs sm:text-sm text-amber-100 placeholder:text-amber-400/40 focus:border-amber-400 outline-none min-h-[44px]"
                    />
                  </div>
                </div>

                {/* Auto-filled Bride Pravara & Rashi */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-amber-300/90 bg-black/25 px-3 py-2 rounded-xl border border-amber-900/40">
                  <div>
                    <span className="text-amber-400 font-semibold">स्वतः प्रवर: </span>
                    <span>{liveBrideGotra.pravara} · {liveBrideGotra.veda}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-amber-400 font-semibold">राशि:</span>
                    <select
                      value={brideRashiOverride ?? liveBrideRashi.rashiIndex}
                      onChange={(e) => setBrideRashiOverride(Number(e.target.value))}
                      className="bg-stone-900 border border-amber-700/60 rounded-lg px-2 py-1 text-[11px] text-amber-100 outline-none"
                    >
                      {RASHI_NAMES.map((r, idx) => (
                        <option key={r.index} value={idx}>
                          {r.ne}
                        </option>
                      ))}
                    </select>
                    {brideRashiOverride !== undefined && (
                      <button
                        type="button"
                        onClick={() => setBrideRashiOverride(undefined)}
                        title="नामबाट स्वतः पत्ता लगाउनुहोस्"
                        className="text-amber-400 hover:text-amber-200 p-1 cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Sagotra Warning if both gotras match */}
                {patrika.isSagotraWarning && (
                  <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-200 text-xs flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    <span>
                      सावधानी: वर र कन्या दुवैको गोत्र <strong>{liveGroomGotra.gotra}</strong> समान देखिएको छ। शास्त्रीय नियमअनुसार सगोत्र विवाह वर्जित भएकाले कृपया गोत्र जाँच गर्नुहोस्।
                    </span>
                  </div>
                )}

                {patrika.rashiCompatibilityNote && (
                  <div className="text-[11px] text-emerald-300/90 flex items-start gap-1.5 px-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{patrika.rashiCompatibilityNote}</span>
                  </div>
                )}
              </div>
            )}

            {/* Shared Gotra Datalist */}
            <datalist id="mahur-gotra-list">
              {GOTRA_DATABASE.map((g) => (
                <option key={g.gotra} value={g.gotra} />
              ))}
            </datalist>

            {/* Optional Parent / Grandfather & Pandit Fields */}
            <div className="pt-2 border-t border-amber-800/40">
              <button
                type="button"
                onClick={() => setShowOptionalLineage((p) => !p)}
                className="w-full flex items-center justify-between text-xs font-semibold text-amber-300 hover:text-amber-100 py-1 cursor-pointer"
              >
                <span>
                  {isNe
                    ? 'अभिभावक नाम र पण्डित विवरण (ऐच्छिक)'
                    : 'Parents, Lineage & Astrologer Name (Optional)'}
                </span>
                {showOptionalLineage ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {showOptionalLineage && (
                <div className="mt-3 space-y-3">
                  {ceremonyType === 'vivaha' ? (
                    <>
                      <div className="grid grid-cols-2 gap-2.5">
                        <input
                          type="text"
                          value={groomFatherName}
                          onChange={(e) => setGroomFatherName(e.target.value)}
                          placeholder={isNe ? 'वरका पिताको नाम' : 'Groom Father'}
                          className="bg-stone-950/90 border border-amber-700/60 rounded-xl px-3 py-2 text-xs text-amber-100 placeholder:text-amber-400/40 outline-none"
                        />
                        <input
                          type="text"
                          value={groomGrandfatherName}
                          onChange={(e) => setGroomGrandfatherName(e.target.value)}
                          placeholder={isNe ? 'वरका हजुरबुबाको नाम' : 'Groom Grandfather'}
                          className="bg-stone-950/90 border border-amber-700/60 rounded-xl px-3 py-2 text-xs text-amber-100 placeholder:text-amber-400/40 outline-none"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2.5">
                        <input
                          type="text"
                          value={brideFatherName}
                          onChange={(e) => setBrideFatherName(e.target.value)}
                          placeholder={isNe ? 'कन्याका पिताको नाम' : 'Bride Father'}
                          className="bg-stone-950/90 border border-amber-700/60 rounded-xl px-3 py-2 text-xs text-amber-100 placeholder:text-amber-400/40 outline-none"
                        />
                        <input
                          type="text"
                          value={brideGrandfatherName}
                          onChange={(e) => setBrideGrandfatherName(e.target.value)}
                          placeholder={isNe ? 'कन्याका हजुरबुबाको नाम' : 'Bride Grandfather'}
                          className="bg-stone-950/90 border border-amber-700/60 rounded-xl px-3 py-2 text-xs text-amber-100 placeholder:text-amber-400/40 outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-amber-300/90 mb-1">
                          {isNe ? 'लग्न पठाउने पक्ष' : 'Patrika Direction'}
                        </label>
                        <select
                          value={senderSide}
                          onChange={(e) => setSenderSide(e.target.value as 'bride_to_groom' | 'groom_to_bride')}
                          className="w-full bg-stone-950/90 border border-amber-700/60 rounded-xl px-3 py-2 text-xs text-amber-100 outline-none"
                        >
                          <option value="bride_to_groom">कन्या पक्षबाट वर पक्षलाई पठाइएको</option>
                          <option value="groom_to_bride">वर पक्षबाट कन्या पक्षलाई पठाइएको</option>
                        </select>
                      </div>
                    </>
                  ) : (
                    <div className="grid grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        value={groomFatherName}
                        onChange={(e) => setGroomFatherName(e.target.value)}
                        placeholder={isNe ? 'पिताको नाम' : 'Father Name'}
                        className="bg-stone-950/90 border border-amber-700/60 rounded-xl px-3 py-2 text-xs text-amber-100 placeholder:text-amber-400/40 outline-none"
                      />
                      <input
                        type="text"
                        value={motherName}
                        onChange={(e) => setMotherName(e.target.value)}
                        placeholder={isNe ? 'माताको नाम' : 'Mother Name'}
                        className="bg-stone-950/90 border border-amber-700/60 rounded-xl px-3 py-2 text-xs text-amber-100 placeholder:text-amber-400/40 outline-none"
                      />
                    </div>
                  )}
                  <div>
                    <label className="block text-[11px] text-amber-300/90 mb-1">
                      {isNe ? 'लग्न लेख्ने दैवज्ञ / पण्डित' : 'Astrologer / Pandit'}
                    </label>
                    <input
                      type="text"
                      value={panditName}
                      onChange={(e) => setPanditName(e.target.value)}
                      className="w-full bg-stone-950/90 border border-amber-700/60 rounded-xl px-3 py-2 text-xs text-amber-100 outline-none"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Live Auto-Filled Traditional Mahur / Lagna Patrika */}
        <div className="lg:col-span-7 space-y-3">
          {/* Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
            <div className="flex items-center gap-2 text-xs text-amber-200/90">
              <BookOpen className="w-4 h-4 text-amber-400" />
              <span className="font-semibold">
                {isNe ? 'स्वतः तयार भएको माहुर / लग्नपत्रिका' : 'Auto-Generated Lagna Patrika'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyPatrika}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-900/80 hover:bg-amber-800 border border-amber-600/60 text-amber-100 text-xs font-bold transition min-h-[40px] cursor-pointer"
              >
                {copiedText ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-amber-300" />}
                <span>
                  {copiedText
                    ? isNe
                      ? 'पाठ कपि भयो!'
                      : 'Copied!'
                    : isNe
                    ? 'पाठ कपि गर्नुहोस्'
                    : 'Copy Text'}
                </span>
              </button>
              <button
                type="button"
                onClick={handlePrintPatrika}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 text-xs font-bold shadow transition min-h-[40px] cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>{isNe ? 'प्रिन्ट / PDF' : 'Print / PDF'}</span>
              </button>
            </div>
          </div>

            <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
              <div className="text-[11px] text-amber-200/85">
                <span className="inline-block w-2.5 h-2.5 rounded-full mr-1.5 align-middle" style={{ backgroundColor: '#60a5fa' }} />
                {isNe
                  ? 'पत्रिकामा नीलो रङले देखाइएका शब्दहरू मिति, समय, नाम र गोत्रअनुसार स्वतः भरिने परिवर्तनशील विवरण हुन्।'
                  : 'Blue highlighted words are dynamic values auto-filled from your date, time, name, and Gotra.'}
              </div>
            </div>

          {/* Traditional Parchment Mahur / Lagna Patrika Document */}
          <article
            style={{ backgroundColor: '#fdf6e3', color: '#2b1709' }}
            className="rounded-2xl border-4 border-double border-red-800/80 shadow-2xl p-5 sm:p-8 space-y-5 relative overflow-hidden"
          >
            {/* Auspicious Top Invocation */}
            <div className="text-center border-b-2 border-red-800/30 pb-4 space-y-1.5">
              <div className="text-xs sm:text-sm font-serif font-bold text-red-900 leading-relaxed">
                {renderSegments(patrika.ritualOpeningShlokaSegments)}
              </div>
              <h1 className="text-xl sm:text-2xl font-serif font-extrabold text-red-900 pt-1">
                {ceremonyType === 'vivaha'
                  ? 'शुभ विवाह लग्नपत्रिका (माहुर)'
                  : 'शुभ व्रतबन्ध व्रतपत्रिका (माहुर)'}
              </h1>
              <div className="text-xs sm:text-sm font-semibold text-stone-800">
                <span style={{ color: '#0b4d9c' }} className="font-bold">
                  {patrika.bsDateFormatted}
                </span>{' '}
                ·{' '}
                <span style={{ color: '#0b4d9c' }} className="font-bold">
                  {patrika.adDateFormatted}
                </span>{' '}
                · स्थान:{' '}
                <span style={{ color: '#0b4d9c' }} className="font-bold">
                  {placeName}
                </span>
              </div>
            </div>

            {/* Name, Gotra & Pravara Summary */}
            <div className="space-y-2 font-serif text-sm sm:text-[15px] leading-relaxed text-stone-900 bg-amber-100/70 p-3.5 rounded-xl border border-amber-800/25">
              {patrika.patrikaBodyParagraphSegments.map((paraSegs, idx) => (
                <p key={idx}>{renderSegments(paraSegs)}</p>
              ))}
            </div>

            {/* Classical Sanskrit Lagna/Bratapatrika Riti Prose (Exact Format Auto-Filled) */}
            <div className="space-y-4 font-serif text-sm sm:text-[15.5px] leading-[1.9] text-stone-950 bg-white/65 p-4 sm:p-5 rounded-xl border border-red-800/25 shadow-inner">
              <div>
                <div className="text-[11px] font-sans font-bold uppercase tracking-wider text-red-900/80 mb-1">
                  पूर्वाङ्ग (गणेशलङ्करण, यज्ञवेदी, मातृकापूजन, नान्दीश्राद्ध एवं ग्रहमख) —{' '}
                  <span style={{ color: '#0b4d9c' }}>{patrika.purvangaBsDateStr}</span>
                </div>
                <p className="text-justify">{renderSegments(patrika.ritualParagraph1PurvangaSegments)}</p>
              </div>
              <div className="border-t border-amber-800/20 pt-3.5">
                <div className="text-[11px] font-sans font-bold uppercase tracking-wider text-red-900/80 mb-1">
                  {ceremonyType === 'vivaha'
                    ? 'मूल विवाह लग्न (शाखोच्चारण, कन्यादान, लग्नग्रन्थी र पाणिग्रहण)'
                    : 'मूल व्रतबन्ध लग्न (चूडाकर्म र गायत्रीदानम्)'}
                </div>
                <p className="text-justify">{renderSegments(patrika.ritualParagraph2MainSegments)}</p>
              </div>
            </div>

            {/* Blessing Shloka & Astrologer Signature */}
            <div className="pt-2 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <p className="font-serif italic text-xs sm:text-sm text-red-900 max-w-md leading-relaxed">
                “{patrika.blessingShloka}”
              </p>
              <div className="text-right shrink-0 border-t sm:border-t-0 border-amber-800/20 pt-2 sm:pt-0">
                <div className="text-[11px] text-stone-600">लग्न लेखक / दैवज्ञ</div>
                <div className="font-serif font-bold text-sm text-red-950">
                  {patrika.panditSignature}
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
};
