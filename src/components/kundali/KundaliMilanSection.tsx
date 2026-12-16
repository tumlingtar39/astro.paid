import React, { useState, useRef } from 'react';
import {
  Language,
  KundaliInput,
  KundaliMilanResult
} from '../../types';
import {
  RASHI_NAMES,
  toDevanagariDigits
} from '../../utils/kundaliEngine';
import {
  matchKundalis,
  matchKundalisFromBirthDetails,
  NAKSHATRA_AVAKHADA_TABLE
} from '../../utils/milanEngine';
import { CITY_PRESETS, NEPAL_77_DISTRICTS, WORLD_COUNTRIES } from '../../utils/cityPresets';
import {
  convertBSToAD,
  convertADToBS,
  getDaysInBSMonth,
  formatADDate,
  formatBSDate,
  getWeekdayInfo,
  NEPALI_MONTHS_NE,
  NEPALI_MONTHS_EN
} from '../../utils/nepaliCalendar';
import {
  Heart,
  Sparkles,
  ShieldAlert,
  ShieldCheck,
  Award,
  AlertTriangle,
  Flame,
  User,
  Copy,
  Printer,
  CheckCircle2,
  Calendar,
  Clock,
  MapPin,
  RotateCcw,
  ArrowRightLeft,
  Search
} from 'lucide-react';

interface KundaliMilanSectionProps {
  lang: Language;
}

const DEFAULT_PLACE_NE = 'काठमाडौँ (Kathmandu)';

interface PartnerBirthCardProps {
  role: 'boy' | 'girl';
  lang: Language;
  input: KundaliInput;
  onChange: (updated: KundaliInput) => void;
}

const BS_YEAR_OPTIONS = Array.from({ length: 126 }, (_, i) => 1970 + i);

const PartnerBirthCard: React.FC<PartnerBirthCardProps> = ({
  role,
  lang,
  input,
  onChange
}) => {
  const [dateMode, setDateMode] = useState<'BS' | 'AD'>('BS');

  const adParts = (input.birthDate || '1998-04-14').split('-').map(Number);
  const safeYear = adParts[0] || 1998;
  const safeMonth = adParts[1] || 4;
  const safeDay = adParts[2] || 14;

  const bsObj = convertADToBS(safeYear, safeMonth, safeDay);
  const daysInBSMonth = getDaysInBSMonth(bsObj.year, bsObj.month);
  const bsDayOptions = Array.from({ length: daysInBSMonth }, (_, i) => i + 1);
  const weekday = getWeekdayInfo(safeYear, safeMonth, safeDay);

  const isBoy = role === 'boy';
  const accentText = isBoy ? 'text-blue-300' : 'text-rose-300';
  const accentMuted = isBoy ? 'text-blue-200/80' : 'text-rose-200/80';
  const borderClass = isBoy ? 'border-blue-500/40' : 'border-rose-500/40';
  const focusBorder = isBoy ? 'focus:border-blue-400' : 'focus:border-rose-400';
  const activeModeBtn = isBoy
    ? 'bg-blue-600 text-white shadow-md'
    : 'bg-rose-600 text-white shadow-md';

  const handleBSChange = (newY: number, newM: number, newD: number) => {
    const maxD = getDaysInBSMonth(newY, newM);
    const validD = Math.min(newD, maxD);
    const adRes = convertBSToAD(newY, newM, validD);
    onChange({
      ...input,
      birthDate: formatADDate(adRes)
    });
  };

  const handleADChange = (adStr: string) => {
    onChange({
      ...input,
      birthDate: adStr
    });
  };

  const handlePlaceChange = (selectedVal: string) => {
    const city = CITY_PRESETS.find(
      (c) => c.nameNe === selectedVal || c.nameEn === selectedVal
    );
    if (city) {
      onChange({
        ...input,
        birthPlace: city.nameNe,
        latitude: city.lat,
        longitude: city.lon,
        timezone: city.tz
      });
    }
  };

  return (
    <div className="space-y-3.5">
      {/* Name */}
      <div>
        <label className={`block text-xs ${accentMuted} mb-1 font-serif`}>
          {lang === 'ne'
            ? `${isBoy ? 'वर (केटा)' : 'वधू (केटी)'} को नाम (वैकल्पिक)`
            : `${isBoy ? "Groom's" : "Bride's"} Name (Optional)`}
        </label>
        <input
          type="text"
          value={input.name}
          onChange={(e) => onChange({ ...input, name: e.target.value })}
          placeholder={isBoy ? 'उदा. राम प्रसाद' : 'उदा. सीता देवी'}
          className={`w-full bg-black/60 border ${borderClass} rounded-xl px-3 py-2 text-sm text-amber-100 placeholder-amber-200/35 focus:outline-none ${focusBorder}`}
        />
      </div>

      {/* Birth Date with BS / AD Toggle */}
      <div className={`bg-black/40 border ${borderClass} rounded-2xl p-3 space-y-2.5`}>
        <div className="flex items-center justify-between gap-2">
          <span className={`text-xs font-semibold ${accentText} flex items-center gap-1.5 font-serif`}>
            <Calendar className="w-3.5 h-3.5" />
            <span>{lang === 'ne' ? 'जन्म मिति' : 'Birth Date'}</span>
          </span>

          <div className="inline-flex rounded-lg bg-black/70 p-0.5 border border-amber-700/40 text-[11px]">
            <button
              type="button"
              onClick={() => setDateMode('BS')}
              className={`px-2.5 py-1 rounded-md font-bold transition-all ${
                dateMode === 'BS' ? activeModeBtn : 'text-amber-300/80 hover:text-amber-100'
              }`}
            >
              वि.सं. (BS)
            </button>
            <button
              type="button"
              onClick={() => setDateMode('AD')}
              className={`px-2.5 py-1 rounded-md font-bold transition-all ${
                dateMode === 'AD' ? activeModeBtn : 'text-amber-300/80 hover:text-amber-100'
              }`}
            >
              ई.सं. (AD)
            </button>
          </div>
        </div>

        {dateMode === 'BS' ? (
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-[10px] text-amber-300/75 block mb-0.5">वर्ष (BS)</label>
              <select
                value={bsObj.year}
                onChange={(e) => handleBSChange(Number(e.target.value), bsObj.month, bsObj.day)}
                className={`w-full bg-black/80 border ${borderClass} rounded-lg px-2 py-1.5 text-xs text-amber-100 focus:outline-none ${focusBorder}`}
              >
                {BS_YEAR_OPTIONS.map((y) => (
                  <option key={y} value={y}>
                    {toDevanagariDigits(y)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[10px] text-amber-300/75 block mb-0.5">महिना</label>
              <select
                value={bsObj.month}
                onChange={(e) => handleBSChange(bsObj.year, Number(e.target.value), bsObj.day)}
                className={`w-full bg-black/80 border ${borderClass} rounded-lg px-2 py-1.5 text-xs text-amber-100 focus:outline-none ${focusBorder}`}
              >
                {NEPALI_MONTHS_NE.map((mName, idx) => (
                  <option key={idx + 1} value={idx + 1}>
                    {lang === 'ne' ? mName : NEPALI_MONTHS_EN[idx]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[10px] text-amber-300/75 block mb-0.5">गते</label>
              <select
                value={bsObj.day}
                onChange={(e) => handleBSChange(bsObj.year, bsObj.month, Number(e.target.value))}
                className={`w-full bg-black/80 border ${borderClass} rounded-lg px-2 py-1.5 text-xs text-amber-100 focus:outline-none ${focusBorder}`}
              >
                {bsDayOptions.map((d) => (
                  <option key={d} value={d}>
                    {toDevanagariDigits(d)} गते
                  </option>
                ))}
              </select>
            </div>
          </div>
        ) : (
          <input
            type="date"
            required
            value={input.birthDate}
            onChange={(e) => handleADChange(e.target.value)}
            className={`w-full bg-black/80 border ${borderClass} rounded-xl px-3 py-2 text-sm text-amber-100 focus:outline-none ${focusBorder}`}
          />
        )}

        {/* Compact Converted Date Line */}
        <div className="flex items-center justify-between gap-2 text-[11px] text-amber-200/80 pt-0.5">
          <span className="flex items-center gap-1 truncate">
            <ArrowRightLeft className="w-3 h-3 text-amber-400 shrink-0" />
            <span className="truncate">
              {formatBSDate(bsObj)} ➔ {input.birthDate}
            </span>
          </span>
          <span className="px-1.5 py-0.5 rounded bg-amber-900/50 text-amber-200 border border-amber-700/40 shrink-0 text-[10px]">
            {weekday.varaNe}
          </span>
        </div>
      </div>

      {/* Birth Time & Birth Place */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className={`text-xs ${accentMuted} mb-1 flex items-center gap-1 font-serif`}>
            <Clock className="w-3.5 h-3.5" />
            <span>{lang === 'ne' ? 'जन्म समय' : 'Birth Time'}</span>
          </label>
          <input
            type="time"
            required
            value={input.birthTime}
            onChange={(e) => onChange({ ...input, birthTime: e.target.value })}
            className={`w-full bg-black/60 border ${borderClass} rounded-xl px-3 py-2 text-sm text-amber-100 focus:outline-none ${focusBorder}`}
          />
        </div>

        <div>
          <label className={`text-xs ${accentMuted} mb-1 flex items-center gap-1 font-serif`}>
            <MapPin className="w-3.5 h-3.5" />
            <span>{lang === 'ne' ? 'जन्म स्थान' : 'Birth Place'}</span>
          </label>
          <select
            value={input.birthPlace}
            onChange={(e) => handlePlaceChange(e.target.value)}
            className={`w-full bg-black/80 border ${borderClass} rounded-xl px-2.5 py-2 text-xs sm:text-sm text-amber-100 focus:outline-none ${focusBorder}`}
          >
            <optgroup label="🇳🇵 नेपालका ७७ वटै जिल्लाहरू">
              {NEPAL_77_DISTRICTS.map((c) => (
                <option key={c.nameEn} value={c.nameNe}>
                  🇳🇵 {c.nameNe}
                </option>
              ))}
            </optgroup>
            <optgroup label="🇮🇳 भारतका प्रमुख सहरहरू">
              {WORLD_COUNTRIES.filter((c) => c.category === 'india').map((c) => (
                <option key={c.nameEn} value={c.nameNe}>
                  🇮🇳 {c.nameNe}
                </option>
              ))}
            </optgroup>
            <optgroup label="🏢 खाडी तथा मध्यपूर्व">
              {WORLD_COUNTRIES.filter((c) => c.category === 'gulf').map((c) => (
                <option key={c.nameEn} value={c.nameNe}>
                  🏢 {c.nameNe}
                </option>
              ))}
            </optgroup>
            <optgroup label="🌍 विश्वका प्रमुख देशहरू">
              {WORLD_COUNTRIES.filter((c) => c.category === 'world_country').map((c) => (
                <option key={c.nameEn} value={c.nameNe}>
                  🌍 {c.nameNe}
                </option>
              ))}
            </optgroup>
          </select>
        </div>
      </div>

      {/* Subtle Synced Timezone Info */}
      <div className="text-[10px] text-amber-300/65 flex items-center justify-between px-1">
        <span>📍 {input.birthPlace}</span>
        <span className="font-mono">
          UTC{input.timezone >= 0 ? `+${input.timezone}` : input.timezone}
        </span>
      </div>
    </div>
  );
};

export const KundaliMilanSection: React.FC<KundaliMilanSectionProps> = ({ lang }) => {
  // Default to Birth Date & Time mode so users can match directly using date & time
  const [matchMode, setMatchMode] = useState<'birth' | 'quick'>('birth');

  // Quick Mode Form State
  const [boyRashiIdx, setBoyRashiIdx] = useState<number>(0);
  const [boyNakIdx, setBoyNakIdx] = useState<number>(0);
  const [boyPad, setBoyPad] = useState<number>(1);
  const [boyName, setBoyName] = useState<string>('');

  const [girlRashiIdx, setGirlRashiIdx] = useState<number>(2);
  const [girlNakIdx, setGirlNakIdx] = useState<number>(5);
  const [girlPad, setGirlPad] = useState<number>(1);
  const [girlName, setGirlName] = useState<string>('');

  // Birth Date & Time Mode State
  const [boyInput, setBoyInput] = useState<KundaliInput>({
    name: '',
    gender: 'male',
    birthDate: '1998-04-14',
    birthTime: '06:30',
    birthPlace: DEFAULT_PLACE_NE,
    latitude: 27.7172,
    longitude: 85.3240,
    timezone: 5.75
  });

  const [girlInput, setGirlInput] = useState<KundaliInput>({
    name: '',
    gender: 'female',
    birthDate: '2000-08-20',
    birthTime: '14:15',
    birthPlace: DEFAULT_PLACE_NE,
    latitude: 27.7172,
    longitude: 85.3240,
    timezone: 5.75
  });

  // Result starts as null — zero clutter on initial screen; shown ONLY after calculation!
  const [milanResult, setMilanResult] = useState<KundaliMilanResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedNotification, setCopiedNotification] = useState<boolean>(false);
  const resultSectionRef = useRef<HTMLDivElement>(null);

  const clearExistingResult = () => {
    if (milanResult !== null) setMilanResult(null);
    if (errorMsg !== null) setErrorMsg(null);
  };

  const handleModeSwitch = (mode: 'birth' | 'quick') => {
    setMatchMode(mode);
    setMilanResult(null);
    setErrorMsg(null);
  };

  const handleCalculateMatch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMsg(null);

    try {
      let res: KundaliMilanResult;
      if (matchMode === 'birth') {
        res = matchKundalisFromBirthDetails(boyInput, girlInput);
      } else {
        res = matchKundalis(
          {
            rashiIdx: boyRashiIdx,
            nakIdx: boyNakIdx,
            pad: boyPad,
            name: boyName.trim() || 'वर (केटा)'
          },
          {
            rashiIdx: girlRashiIdx,
            nakIdx: girlNakIdx,
            pad: girlPad,
            name: girlName.trim() || 'वधू (केटी)'
          }
        );
      }

      setMilanResult(res);

      // Smoothly scroll to result once rendered
      setTimeout(() => {
        resultSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'कुण्डली मिलान गणना गर्दा त्रुटि भयो। कृपया मिति र समय जाँच गर्नुहोस्।';
      setErrorMsg(msg);
      setMilanResult(null);
    }
  };

  const handleResetMatch = () => {
    setMilanResult(null);
    setErrorMsg(null);
  };

  const handleCopyReport = () => {
    if (!milanResult) return;
    const text = `
========================================
ॐ श्री गणेशाय नमः | कुण्डली मिलान प्रतिवेदन (KUNDALI MILAN)
========================================
केटा (वर): ${milanResult.boyInfo.name} | ${milanResult.boyInfo.lagnaNe ? `लग्न: ${milanResult.boyInfo.lagnaNe} | ` : ''}राशि: ${milanResult.boyInfo.rashiNe} | नक्षत्र: ${milanResult.boyInfo.nakshatraNe} (${milanResult.boyInfo.pad} चरण) | स्वामी: ${milanResult.boyInfo.rashiLordNe}
केटी (वधू): ${milanResult.girlInfo.name} | ${milanResult.girlInfo.lagnaNe ? `लग्न: ${milanResult.girlInfo.lagnaNe} | ` : ''}राशि: ${milanResult.girlInfo.rashiNe} | नक्षत्र: ${milanResult.girlInfo.nakshatraNe} (${milanResult.girlInfo.pad} चरण) | स्वामी: ${milanResult.girlInfo.rashiLordNe}

----------------------------------------
कुल प्राप्ताङ्क: ${milanResult.totalPoints} / ३६ गुण (${milanResult.percentage}%)
निष्कर्ष: ${milanResult.verdictTitleNe}
विवरण: ${milanResult.verdictSummaryNe}
----------------------------------------

[ अष्टकूट ३६ गुण विभाजन ]
${milanResult.kootas
  .map(
    (k) =>
      `• ${k.nameNe}: ${k.obtainedPoints} / ${k.maxPoints} अंक | केटा: ${k.boyValue} | केटी: ${k.girlValue} | स्थिति: ${k.descriptionNe}`
  )
  .join('\n')}

[ मुख्य योग तथा दोष विश्लेषण ]
• भकूट सम्बन्ध: ${milanResult.bhakootRelation.nameNe} (${milanResult.bhakootRelation.relationLabelNe})
  ${milanResult.bhakootRelation.descriptionNe}
• नाडी दोष स्थिति: ${milanResult.nadiAnalysis.isNadiDosha ? (milanResult.nadiAnalysis.isParihar ? 'नाडी दोष परिहार (निवारण भएको)' : 'नाडी दोष सक्रिय (सतर्कता आवश्यक)') : 'निर्दोष (उत्तम)'}
  ${milanResult.nadiAnalysis.impactNe}
${
  milanResult.manglikAnalysis
    ? `• माङ्गलिक दोष: ${milanResult.manglikAnalysis.verdictNe}`
    : ''
}

[ शास्त्रीय उपाय र परामर्श ]
${milanResult.remediesNe.map((r, i) => `${i + 1}. ${r}`).join('\n')}
========================================
`.trim();

    navigator.clipboard.writeText(text);
    setCopiedNotification(true);
    setTimeout(() => setCopiedNotification(false), 3000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-6 py-6 space-y-6 font-sans">
      {/* Top Banner & Mode Switcher */}
      <div className="text-center space-y-2.5 bg-gradient-to-b from-amber-900/50 via-amber-950/75 to-black p-5 sm:p-6 rounded-3xl border border-amber-500/40 shadow-2xl relative overflow-hidden">
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30 text-xs font-semibold">
          <Heart className="w-3.5 h-3.5 text-red-400 fill-red-400" />
          <span>{lang === 'ne' ? 'वैदिक अष्टकूट ३६ गुण र माङ्गलिक मिलान' : 'Vedic Ashtakoot 36 Guna & Manglik Milan'}</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-bold font-serif text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-amber-100">
          {lang === 'ne' ? 'कुण्डली मिलान' : 'Vedic Kundali Milan'}
        </h1>
        <p className="text-xs sm:text-sm text-amber-200/80 max-w-2xl mx-auto font-serif">
          {lang === 'ne'
            ? 'जन्म मिति र समय वा राशि-नक्षत्रबाट वर-वधूको गुण, भकूट, नाडी तथा माङ्गलिक मिलान हेर्नुहोस्'
            : 'Match groom & bride compatibility using exact Birth Date & Time or Sign & Nakshatra'}
        </p>

        {/* Clean 2-Tab Mode Switcher */}
        <div className="inline-flex flex-wrap justify-center p-1 bg-black/65 rounded-xl border border-amber-600/40 mt-2">
          <button
            type="button"
            onClick={() => handleModeSwitch('birth')}
            className={`px-4 sm:px-6 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer ${
              matchMode === 'birth'
                ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-amber-950 shadow-lg'
                : 'text-amber-300 hover:text-amber-100'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>{lang === 'ne' ? 'जन्म मिति र समयबाट (माङ्गलिक सहित)' : 'By Birth Date & Time (With Manglik)'}</span>
          </button>
          <button
            type="button"
            onClick={() => handleModeSwitch('quick')}
            className={`px-4 sm:px-6 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer ${
              matchMode === 'quick'
                ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-amber-950 shadow-lg'
                : 'text-amber-300 hover:text-amber-100'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>{lang === 'ne' ? 'राशि र नक्षत्रबाट' : 'By Sign & Nakshatra'}</span>
          </button>
        </div>
      </div>

      {/* CLEAN INPUT FORM SECTION */}
      <form onSubmit={handleCalculateMatch} className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* BOY (GROOM) INPUT CARD */}
          <div className="bg-gradient-to-b from-blue-950/35 via-amber-950/15 to-black p-5 rounded-3xl border border-blue-500/40 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-blue-500/25 pb-2.5">
              <div className="flex items-center gap-2 text-blue-300 font-bold text-base sm:text-lg font-serif">
                <User className="w-5 h-5 text-blue-400" />
                <span>{lang === 'ne' ? 'वर / केटाको विवरण' : "Groom's Details"}</span>
              </div>
              <span className="text-xs px-2.5 py-0.5 bg-blue-500/20 text-blue-300 rounded-full border border-blue-400/30 font-serif">
                ♂ वर
              </span>
            </div>

            {matchMode === 'birth' ? (
              <PartnerBirthCard
                role="boy"
                lang={lang}
                input={boyInput}
                onChange={(updated) => {
                  setBoyInput(updated);
                  clearExistingResult();
                }}
              />
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs text-blue-200/80 mb-1 font-serif">
                    {lang === 'ne' ? 'केटाको नाम (वैकल्पिक)' : "Groom's Name (Optional)"}
                  </label>
                  <input
                    type="text"
                    value={boyName}
                    onChange={(e) => {
                      setBoyName(e.target.value);
                      clearExistingResult();
                    }}
                    className="w-full bg-black/60 border border-blue-500/40 rounded-xl px-3 py-2 text-sm text-blue-100 focus:outline-none focus:border-blue-400"
                    placeholder="उदा. राम प्रसाद"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-blue-200/80 mb-1 font-serif">
                      {lang === 'ne' ? 'चन्द्र राशि (Moon Sign)' : 'Moon Sign'}
                    </label>
                    <select
                      value={boyRashiIdx}
                      onChange={(e) => {
                        setBoyRashiIdx(parseInt(e.target.value, 10));
                        clearExistingResult();
                      }}
                      className="w-full bg-black/80 border border-blue-500/50 rounded-xl px-3 py-2 text-sm text-blue-100 focus:outline-none focus:border-blue-400"
                    >
                      {RASHI_NAMES.map((r) => (
                        <option key={r.index} value={r.index}>
                          {r.symbol} {r.ne} ({r.en}) - {r.lordNe}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-blue-200/80 mb-1 font-serif">
                      {lang === 'ne' ? 'जन्म नक्षत्र (Nakshatra)' : 'Nakshatra'}
                    </label>
                    <select
                      value={boyNakIdx}
                      onChange={(e) => {
                        setBoyNakIdx(parseInt(e.target.value, 10));
                        clearExistingResult();
                      }}
                      className="w-full bg-black/80 border border-blue-500/50 rounded-xl px-3 py-2 text-sm text-blue-100 focus:outline-none focus:border-blue-400"
                    >
                      {NAKSHATRA_AVAKHADA_TABLE.map((n) => (
                        <option key={n.index} value={n.index}>
                          {n.index + 1}. {n.nameNe} ({n.nameEn})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-blue-200/80 mb-1 font-serif">
                    {lang === 'ne' ? 'नक्षत्र चरण / पाद (Pada)' : 'Nakshatra Pada (1-4)'}
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {[1, 2, 3, 4].map((padNum) => (
                      <button
                        key={padNum}
                        type="button"
                        onClick={() => {
                          setBoyPad(padNum);
                          clearExistingResult();
                        }}
                        className={`py-1.5 rounded-lg text-xs font-bold transition-all border cursor-pointer ${
                          boyPad === padNum
                            ? 'bg-blue-600 text-white border-blue-400 shadow-md'
                            : 'bg-black/50 text-blue-200 border-blue-900/60 hover:bg-blue-950/40'
                        }`}
                      >
                        {toDevanagariDigits(padNum)} चरण
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* GIRL (BRIDE) INPUT CARD */}
          <div className="bg-gradient-to-b from-rose-950/35 via-amber-950/15 to-black p-5 rounded-3xl border border-rose-500/40 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-rose-500/25 pb-2.5">
              <div className="flex items-center gap-2 text-rose-300 font-bold text-base sm:text-lg font-serif">
                <User className="w-5 h-5 text-rose-400" />
                <span>{lang === 'ne' ? 'वधू / केटीको विवरण' : "Bride's Details"}</span>
              </div>
              <span className="text-xs px-2.5 py-0.5 bg-rose-500/20 text-rose-300 rounded-full border border-rose-400/30 font-serif">
                ♀ वधू
              </span>
            </div>

            {matchMode === 'birth' ? (
              <PartnerBirthCard
                role="girl"
                lang={lang}
                input={girlInput}
                onChange={(updated) => {
                  setGirlInput(updated);
                  clearExistingResult();
                }}
              />
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs text-rose-200/80 mb-1 font-serif">
                    {lang === 'ne' ? 'केटीको नाम (वैकल्पिक)' : "Bride's Name (Optional)"}
                  </label>
                  <input
                    type="text"
                    value={girlName}
                    onChange={(e) => {
                      setGirlName(e.target.value);
                      clearExistingResult();
                    }}
                    className="w-full bg-black/60 border border-rose-500/40 rounded-xl px-3 py-2 text-sm text-rose-100 focus:outline-none focus:border-rose-400"
                    placeholder="उदा. सीता देवी"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-rose-200/80 mb-1 font-serif">
                      {lang === 'ne' ? 'चन्द्र राशि (Moon Sign)' : 'Moon Sign'}
                    </label>
                    <select
                      value={girlRashiIdx}
                      onChange={(e) => {
                        setGirlRashiIdx(parseInt(e.target.value, 10));
                        clearExistingResult();
                      }}
                      className="w-full bg-black/80 border border-rose-500/50 rounded-xl px-3 py-2 text-sm text-rose-100 focus:outline-none focus:border-rose-400"
                    >
                      {RASHI_NAMES.map((r) => (
                        <option key={r.index} value={r.index}>
                          {r.symbol} {r.ne} ({r.en}) - {r.lordNe}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-rose-200/80 mb-1 font-serif">
                      {lang === 'ne' ? 'जन्म नक्षत्र (Nakshatra)' : 'Nakshatra'}
                    </label>
                    <select
                      value={girlNakIdx}
                      onChange={(e) => {
                        setGirlNakIdx(parseInt(e.target.value, 10));
                        clearExistingResult();
                      }}
                      className="w-full bg-black/80 border border-rose-500/50 rounded-xl px-3 py-2 text-sm text-rose-100 focus:outline-none focus:border-rose-400"
                    >
                      {NAKSHATRA_AVAKHADA_TABLE.map((n) => (
                        <option key={n.index} value={n.index}>
                          {n.index + 1}. {n.nameNe} ({n.nameEn})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-rose-200/80 mb-1 font-serif">
                    {lang === 'ne' ? 'नक्षत्र चरण / पाद (Pada)' : 'Nakshatra Pada (1-4)'}
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {[1, 2, 3, 4].map((padNum) => (
                      <button
                        key={padNum}
                        type="button"
                        onClick={() => {
                          setGirlPad(padNum);
                          clearExistingResult();
                        }}
                        className={`py-1.5 rounded-lg text-xs font-bold transition-all border cursor-pointer ${
                          girlPad === padNum
                            ? 'bg-rose-600 text-white border-rose-400 shadow-md'
                            : 'bg-black/50 text-rose-200 border-rose-900/60 hover:bg-rose-950/40'
                        }`}
                      >
                        {toDevanagariDigits(padNum)} चरण
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Inline Validation Error */}
        {errorMsg && (
          <div className="bg-red-950/70 border border-red-500/60 text-red-200 px-4 py-3 rounded-2xl text-xs sm:text-sm flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Primary Action Button — Results Only Show After Triggering */}
        <div className="flex flex-col items-center gap-2.5 pt-1">
          <button
            type="submit"
            className="w-full sm:w-auto min-w-[280px] px-8 py-3.5 bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:brightness-110 active:scale-[0.99] text-amber-950 font-serif font-extrabold text-sm sm:text-base rounded-2xl shadow-xl shadow-amber-950/50 transition-all flex items-center justify-center gap-2.5 cursor-pointer"
          >
            <Search className="w-5 h-5" />
            <span>
              {lang === 'ne'
                ? 'कुण्डली मिलान गर्नुहोस् (परिणाम हेर्नुहोस्)'
                : 'Calculate Kundali Match'}
            </span>
          </button>

          {!milanResult && (
            <p className="text-[11px] sm:text-xs text-amber-300/70 text-center font-serif">
              {matchMode === 'birth'
                ? 'माथि जन्म मिति, समय र स्थान भरेर बटन थिचेपछि मात्र गुण मिलान तथा माङ्गलिक परिणाम देखिनेछ।'
                : 'माथि राशि, नक्षत्र र चरण छानेर बटन थिचेपछि मात्र अष्टकूट ३६ गुण परिणाम देखिनेछ।'}
            </p>
          )}
        </div>
      </form>

      {/* RESULTS PRESENTATION SECTION — RENDERED ONLY WHEN RESULT EXISTS */}
      {milanResult && (
        <div
          id="milan-result-container"
          ref={resultSectionRef}
          className="space-y-8 animate-fadeIn pt-2"
        >
          {/* ========================================================================= */}
          {/* 1. TOP EXECUTIVE SUMMARY SCREEN */}
          {/* ========================================================================= */}
          <div className="bg-gradient-to-b from-amber-950/90 via-black to-amber-950/70 p-6 sm:p-8 rounded-3xl border-2 border-amber-500/50 shadow-2xl relative overflow-hidden space-y-6">
            <div className="flex flex-col lg:flex-row items-center justify-between gap-6 border-b border-amber-600/30 pb-6">
              {/* Left Score Gauge */}
              <div className="flex items-center gap-6">
                <div className="relative w-28 h-28 sm:w-36 sm:h-36 flex items-center justify-center shrink-0">
                  <div
                    className={`absolute inset-0 rounded-full blur-xl opacity-40 ${
                      milanResult.totalPoints >= 24
                        ? 'bg-emerald-500'
                        : milanResult.totalPoints >= 18
                        ? 'bg-amber-500'
                        : 'bg-red-600'
                    }`}
                  />
                  <div
                    className={`w-full h-full rounded-full border-4 flex flex-col items-center justify-center bg-black/80 shadow-2xl relative z-10 ${
                      milanResult.totalPoints >= 24
                        ? 'border-emerald-400 text-emerald-300'
                        : milanResult.totalPoints >= 18
                        ? 'border-amber-400 text-amber-300'
                        : 'border-red-500 text-red-400'
                    }`}
                  >
                    <span className="text-3xl sm:text-5xl font-black font-serif tracking-tight">
                      {toDevanagariDigits(milanResult.totalPoints)}
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-amber-300/80 font-serif">
                      / ३६ गुण
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-400/40">
                    <Award className="w-3.5 h-3.5" />
                    <span>{toDevanagariDigits(milanResult.percentage)}% अनुकूलता</span>
                  </div>

                  <h2
                    className={`text-2xl sm:text-4xl font-extrabold font-serif ${
                      milanResult.verdictCategory === 'excellent'
                        ? 'text-emerald-400'
                        : milanResult.verdictCategory === 'good'
                        ? 'text-amber-300'
                        : milanResult.verdictCategory === 'average'
                        ? 'text-yellow-400'
                        : 'text-red-400'
                    }`}
                  >
                    {milanResult.verdictTitleNe}
                  </h2>

                  <p className="text-xs sm:text-sm text-amber-100/90 leading-relaxed font-serif max-w-xl">
                    {milanResult.verdictSummaryNe}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap sm:flex-col gap-2.5 shrink-0 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={handleCopyReport}
                  className="flex-1 sm:flex-initial px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-amber-950 font-bold rounded-xl shadow-lg flex items-center justify-center gap-2 text-xs sm:text-sm transition-all cursor-pointer"
                >
                  <Copy className="w-4 h-4" />
                  <span>{copiedNotification ? 'प्रतिवेदन कपी भयो!' : 'प्रतिवेदन कपी गर्नुहोस्'}</span>
                </button>
                <button
                  type="button"
                  onClick={handlePrint}
                  className="flex-1 sm:flex-initial px-4 py-2.5 bg-black/60 hover:bg-black/90 text-amber-200 border border-amber-500/40 font-bold rounded-xl flex items-center justify-center gap-2 text-xs sm:text-sm transition-all cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>प्रिन्ट / PDF</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetMatch}
                  className="flex-1 sm:flex-initial px-4 py-2 bg-amber-950/70 hover:bg-amber-900/70 text-amber-300 border border-amber-700/50 font-semibold rounded-xl flex items-center justify-center gap-1.5 text-xs transition-all cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>नयाँ मिलान / बन्द गर्नुहोस्</span>
                </button>
              </div>
            </div>

            {/* Quick Profile Comparison Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm font-serif">
              <div className="bg-blue-950/40 p-4 rounded-2xl border border-blue-500/30 flex items-center justify-between gap-3">
                <div>
                  <span className="text-blue-300 font-bold block text-sm sm:text-base">
                    ♂ {milanResult.boyInfo.name}
                  </span>
                  <span className="text-blue-200/80 block">
                    राशि: <strong>{milanResult.boyInfo.rashiNe}</strong> (स्वामी: {milanResult.boyInfo.rashiLordNe})
                  </span>
                  {milanResult.boyInfo.lagnaNe && (
                    <span className="text-blue-300/90 text-xs block mt-0.5">
                      लग्न: <strong>{milanResult.boyInfo.lagnaNe}</strong>
                    </span>
                  )}
                </div>
                <div className="text-right">
                  <span className="text-blue-300 block">
                    नक्षत्र: <strong>{milanResult.boyInfo.nakshatraNe}</strong>
                  </span>
                  <span className="text-blue-200/80">चरण: {toDevanagariDigits(milanResult.boyInfo.pad)}</span>
                </div>
              </div>

              <div className="bg-rose-950/40 p-4 rounded-2xl border border-rose-500/30 flex items-center justify-between gap-3">
                <div>
                  <span className="text-rose-300 font-bold block text-sm sm:text-base">
                    ♀ {milanResult.girlInfo.name}
                  </span>
                  <span className="text-rose-200/80 block">
                    राशि: <strong>{milanResult.girlInfo.rashiNe}</strong> (स्वामी: {milanResult.girlInfo.rashiLordNe})
                  </span>
                  {milanResult.girlInfo.lagnaNe && (
                    <span className="text-rose-300/90 text-xs block mt-0.5">
                      लग्न: <strong>{milanResult.girlInfo.lagnaNe}</strong>
                    </span>
                  )}
                </div>
                <div className="text-right">
                  <span className="text-rose-300 block">
                    नक्षत्र: <strong>{milanResult.girlInfo.nakshatraNe}</strong>
                  </span>
                  <span className="text-rose-200/80">चरण: {toDevanagariDigits(milanResult.girlInfo.pad)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* ========================================================================= */}
          {/* 2. IMPORTANT YOGAS & DOSHAS DETECTION HIGHLIGHT CARDS */}
          {/* ========================================================================= */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-amber-200 font-bold text-lg sm:text-xl font-serif">
              <Sparkles className="w-5 h-5 text-amber-400" />
              <span>मुख्य योग तथा दोषहरूको विश्लेषण (Yogas & Doshas)</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* CARD 1: BHAKOOT & RASHI RELATION */}
              <div
                className={`p-5 rounded-3xl border-2 shadow-xl space-y-3 ${
                  milanResult.bhakootRelation.isMalefic && !milanResult.bhakootRelation.isParihar
                    ? 'bg-red-950/50 border-red-500/60 text-red-100'
                    : milanResult.bhakootRelation.isAuspicious || milanResult.bhakootRelation.isParihar
                    ? 'bg-emerald-950/50 border-emerald-500/60 text-emerald-100'
                    : 'bg-amber-950/50 border-amber-500/50 text-amber-100'
                }`}
              >
                <div className="flex items-center justify-between border-b pb-2 border-current/20">
                  <span className="text-xs font-bold uppercase tracking-wider">
                    भकूट सम्बन्ध (Bhakoot)
                  </span>
                  {milanResult.bhakootRelation.isMalefic && !milanResult.bhakootRelation.isParihar ? (
                    <ShieldAlert className="w-5 h-5 text-red-400" />
                  ) : (
                    <ShieldCheck className="w-5 h-5 text-emerald-400" />
                  )}
                </div>

                <div className="space-y-1">
                  <div className="text-xs text-amber-300/80 font-serif">
                    {milanResult.bhakootRelation.relationLabelNe}
                  </div>
                  <h3 className="text-base sm:text-lg font-bold font-serif">
                    {milanResult.bhakootRelation.nameNe}
                  </h3>
                </div>

                <p className="text-xs sm:text-sm leading-relaxed font-serif opacity-90">
                  {milanResult.bhakootRelation.descriptionNe}
                </p>

                {milanResult.bhakootRelation.isParihar && (
                  <div className="bg-black/40 p-2.5 rounded-xl text-xs text-emerald-300 border border-emerald-500/30">
                    <strong>✓ परिहार:</strong> {milanResult.bhakootRelation.pariharTypeNe}
                  </div>
                )}
              </div>

              {/* CARD 2: NADI DOSHA ANALYSIS */}
              <div
                className={`p-5 rounded-3xl border-2 shadow-xl space-y-3 ${
                  milanResult.nadiAnalysis.isNadiDosha && !milanResult.nadiAnalysis.isParihar
                    ? 'bg-red-950/50 border-red-500/60 text-red-100'
                    : 'bg-emerald-950/50 border-emerald-500/60 text-emerald-100'
                }`}
              >
                <div className="flex items-center justify-between border-b pb-2 border-current/20">
                  <span className="text-xs font-bold uppercase tracking-wider">
                    नाडी दोष स्थिति (Nadi Dosha)
                  </span>
                  {milanResult.nadiAnalysis.isNadiDosha && !milanResult.nadiAnalysis.isParihar ? (
                    <AlertTriangle className="w-5 h-5 text-red-400" />
                  ) : (
                    <ShieldCheck className="w-5 h-5 text-emerald-400" />
                  )}
                </div>

                <div className="space-y-1">
                  <div className="text-xs text-amber-300/80 font-serif">
                    केटा: {milanResult.nadiAnalysis.boyNadi} नाडी | केटी: {milanResult.nadiAnalysis.girlNadi} नाडी
                  </div>
                  <h3 className="text-base sm:text-lg font-bold font-serif">
                    {milanResult.nadiAnalysis.isNadiDosha
                      ? milanResult.nadiAnalysis.isParihar
                        ? 'नाडी दोष परिहार (दोष निवारण भएको)'
                        : 'नाडी दोष सक्रिय (समान नाडी)'
                      : 'नाडी दोष छैन (भिन्न नाडी - अति शुभ)'}
                  </h3>
                </div>

                <p className="text-xs sm:text-sm leading-relaxed font-serif opacity-90">
                  {milanResult.nadiAnalysis.impactNe}
                </p>

                {milanResult.nadiAnalysis.isParihar && (
                  <div className="bg-black/40 p-2.5 rounded-xl text-xs text-emerald-300 border border-emerald-500/30">
                    <strong>✓ शास्त्रोक्त परिहार:</strong> {milanResult.nadiAnalysis.pariharReasonNe}
                  </div>
                )}
              </div>

              {/* CARD 3: MANGLIK DOSHA COMPARISON */}
              <div className="bg-amber-950/50 border-2 border-amber-500/50 p-5 rounded-3xl shadow-xl space-y-3 text-amber-100">
                <div className="flex items-center justify-between border-b pb-2 border-amber-500/30">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                    मङ्गल दोष विश्लेषण (Manglik Match)
                  </span>
                  <Flame className="w-5 h-5 text-amber-400" />
                </div>

                {milanResult.manglikAnalysis ? (
                  <>
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs text-amber-200/90">
                        <span>वर: <strong>{milanResult.manglikAnalysis.boy.status}</strong></span>
                        <span>वधू: <strong>{milanResult.manglikAnalysis.girl.status}</strong></span>
                      </div>
                      <h3 className="text-base sm:text-lg font-bold font-serif text-amber-300">
                        {milanResult.manglikAnalysis.isDoshaSamya
                          ? 'मङ्गल दोष साम्य (विवाह शुभ)'
                          : milanResult.manglikAnalysis.isCompatible
                          ? 'माङ्गलिक तालमेल अनुकूल'
                          : 'माङ्गलिक दोष विचारणीय'}
                      </h3>
                    </div>

                    <p className="text-xs sm:text-sm leading-relaxed font-serif opacity-90">
                      {milanResult.manglikAnalysis.verdictNe}
                    </p>
                  </>
                ) : (
                  <div className="space-y-2 text-center py-2">
                    <p className="text-xs text-amber-200/80 font-serif leading-relaxed">
                      मङ्गल दोष (लग्न, चन्द्र, शुक्र कुण्डली) परीक्षणका लागि माथि <strong>"जन्म मिति र समयबाट"</strong> ट्याब प्रयोग गर्नुहोस्।
                    </p>
                    <button
                      type="button"
                      onClick={() => handleModeSwitch('birth')}
                      className="px-3 py-1.5 bg-amber-500 text-amber-950 font-bold rounded-lg text-xs hover:bg-amber-400 cursor-pointer"
                    >
                      जन्म मिति र समयबाट जाँच्नुहोस्
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* SPECIAL YOGAS STRIP */}
            {milanResult.specialYogas.length > 0 && (
              <div className="space-y-2 pt-2">
                {milanResult.specialYogas.map((yoga) => (
                  <div
                    key={yoga.id}
                    className={`p-4 rounded-2xl border flex items-start gap-3 shadow-md ${
                      yoga.type === 'auspicious'
                        ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-100'
                        : yoga.type === 'inauspicious'
                        ? 'bg-red-950/40 border-red-500/40 text-red-100'
                        : 'bg-amber-950/40 border-amber-500/40 text-amber-100'
                    }`}
                  >
                    <Sparkles className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-bold font-serif text-sm sm:text-base">
                        {yoga.titleNe}
                      </h4>
                      <p className="text-xs sm:text-sm opacity-90 font-serif mt-0.5 leading-relaxed">
                        {yoga.descriptionNe}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ========================================================================= */}
          {/* 3. DETAILED 36 GUNA TABLE */}
          {/* ========================================================================= */}
          <div className="bg-black/70 p-5 sm:p-7 rounded-3xl border border-amber-500/40 shadow-2xl space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-amber-600/30 pb-4">
              <div className="flex items-center gap-2 text-amber-300 font-bold text-lg sm:text-xl font-serif">
                <Award className="w-5 h-5 text-amber-400" />
                <span>अष्टकूट ३६ गुण विस्तृत तालिका (Ashtakoot Guna Matrix)</span>
              </div>
              <span className="text-xs px-3 py-1 bg-amber-500/20 text-amber-300 rounded-full border border-amber-400/30 font-serif">
                प्राप्ताङ्क: {toDevanagariDigits(milanResult.totalPoints)} / ३६
              </span>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-amber-800/40">
              <table className="w-full text-left text-xs sm:text-sm font-serif">
                <thead className="bg-amber-950/80 text-amber-200 border-b border-amber-700/60 uppercase text-[11px] sm:text-xs">
                  <tr>
                    <th className="p-3 sm:p-4">कूट नाम (Koot)</th>
                    <th className="p-3 sm:p-4 text-center">अधिकतम</th>
                    <th className="p-3 sm:p-4 text-center">प्राप्त</th>
                    <th className="p-3 sm:p-4">वर (केटा)</th>
                    <th className="p-3 sm:p-4">वधू (केटी)</th>
                    <th className="p-3 sm:p-4">स्थिति तथा फल</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-amber-900/30 bg-black/40 text-amber-100">
                  {milanResult.kootas.map((koot, idx) => {
                    const isFullScore = koot.obtainedPoints === koot.maxPoints;
                    const isZero = koot.obtainedPoints === 0;

                    return (
                      <tr
                        key={koot.kootId}
                        className={`hover:bg-amber-950/30 transition-colors ${
                          isZero ? 'bg-red-950/20' : idx % 2 === 0 ? 'bg-transparent' : 'bg-amber-950/10'
                        }`}
                      >
                        <td className="p-3 sm:p-4 font-bold text-amber-200">
                          {koot.nameNe}
                        </td>
                        <td className="p-3 sm:p-4 text-center font-bold text-amber-300/80">
                          {toDevanagariDigits(koot.maxPoints)}
                        </td>
                        <td className="p-3 sm:p-4 text-center">
                          <span
                            className={`inline-block px-2.5 py-1 rounded-full font-bold text-xs sm:text-sm ${
                              isFullScore
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                                : isZero
                                ? 'bg-red-500/20 text-red-400 border border-red-500/40'
                                : 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
                            }`}
                          >
                            {toDevanagariDigits(koot.obtainedPoints)}
                          </span>
                        </td>
                        <td className="p-3 sm:p-4 text-blue-200 font-medium">
                          {koot.boyValue}
                        </td>
                        <td className="p-3 sm:p-4 text-rose-200 font-medium">
                          {koot.girlValue}
                        </td>
                        <td className="p-3 sm:p-4 text-xs leading-relaxed max-w-xs sm:max-w-md">
                          <div>{koot.descriptionNe}</div>
                          {koot.hasParihar && koot.pariharDetailsNe && (
                            <div className="mt-1 text-[11px] text-emerald-300 font-medium">
                              ✓ {koot.pariharDetailsNe}
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}

                  {/* Total Row */}
                  <tr className="bg-amber-950/90 text-amber-100 font-bold border-t-2 border-amber-500/60">
                    <td className="p-4 text-amber-300 text-sm sm:text-base font-serif">
                      कुल प्राप्ताङ्क (Total Guna)
                    </td>
                    <td className="p-4 text-center text-sm sm:text-base">३६</td>
                    <td className="p-4 text-center">
                      <span className="px-3 py-1.5 rounded-full bg-amber-500 text-amber-950 text-sm sm:text-base font-extrabold shadow-md">
                        {toDevanagariDigits(milanResult.totalPoints)}
                      </span>
                    </td>
                    <td colSpan={3} className="p-4 text-right text-xs sm:text-sm font-serif">
                      {milanResult.verdictTitleNe} ({toDevanagariDigits(milanResult.percentage)}%)
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* ========================================================================= */}
          {/* 4. VEDIC REMEDIES & ASTROLOGICAL GUIDANCE */}
          {/* ========================================================================= */}
          <div className="bg-gradient-to-b from-amber-950/60 to-black p-6 sm:p-8 rounded-3xl border border-amber-500/40 shadow-xl space-y-4">
            <div className="flex items-center gap-2 text-amber-300 font-bold text-lg sm:text-xl font-serif border-b border-amber-600/30 pb-3">
              <ShieldCheck className="w-5 h-5 text-amber-400" />
              <span>ज्योतिषीय परामर्श तथा शुभ उपायहरू (Remedies & Guidance)</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <h4 className="text-sm font-bold text-amber-200 font-serif">
                  अनुशंसा तथा विशेष सल्लाह:
                </h4>
                <ul className="space-y-2 text-xs sm:text-sm text-amber-100/90 font-serif leading-relaxed">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>
                      गुण प्राप्ताङ्क १८ भन्दा माथि हुनु विवाहका लागि शास्त्रीय रूपमा स्वीकार्य मानिन्छ।
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>
                      गुण मिलानका साथसाथै दुवैको ७ औं भाव (दाम्पत्य सुख), गुरु र शुक्र ग्रहको बल पनि विचारणीय हुन्छ।
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>
                      दाम्पत्य जीवनमा सधैं आपसी सम्मान, सहिष्णुता र आध्यात्मिक निष्ठालाई पहिलो प्राथमिकता दिनुहोस्।
                    </span>
                  </li>
                </ul>
              </div>

              <div className="space-y-2">
                <h4 className="text-sm font-bold text-amber-200 font-serif">
                  दोष निवारण तथा शान्ति उपायहरू:
                </h4>
                <ul className="space-y-2 text-xs sm:text-sm text-amber-100/90 font-serif leading-relaxed">
                  {milanResult.remediesNe.map((rem, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      <span>{rem}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
