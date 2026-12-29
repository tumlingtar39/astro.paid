import React, { useState, useEffect, useMemo } from 'react';
import {
  Language,
  KundaliInput,
  KundaliMilanResult,
  MilanKootDetail,
} from '../../types';
import {
  RASHI_NAMES,
  toDevanagariDigits,
  calculateFullKundali,
} from '../../utils/kundaliEngine';
import {
  matchKundalis,
  matchKundalisFromBirthDetails,
  NAKSHATRA_AVAKHADA_TABLE,
} from '../../utils/milanEngine';
import {
  CityPreset,
  searchCityPresets,
} from '../../utils/cityPresets';
import {
  convertBSToAD,
  convertADToBS,
  getDaysInBSMonth,
  formatADDate,
  getWeekdayInfo,
} from '../../utils/nepaliCalendar';
import {
  Clock,
  ChevronDown,
  SquarePen,
  Search,
  X,
  Copy,
  UserCheck,
  Sparkles,
  AlertTriangle,
  ArrowRightLeft,
} from 'lucide-react';

interface KundaliMilanSectionProps {
  lang: Language;
}

interface SavedKundaliEntry {
  id: string;
  input: KundaliInput;
  timestamp?: number;
}

const DEFAULT_PLACE_NE = 'काठमाडौँ (Kathmandu)';

const KOOT_SHORT_LABELS: Record<string, { ne: string; en: string }> = {
  varna: { ne: 'वर्ण', en: 'Varna' },
  vashya: { ne: 'वश्य', en: 'Vashya' },
  tara: { ne: 'तारा', en: 'Tara' },
  yoni: { ne: 'योनि', en: 'Yoni' },
  grahaMaitri: { ne: 'ग्रह मैत्री', en: 'Graha Maitri' },
  gana: { ne: 'गण', en: 'Gana' },
  bhakoot: { ne: 'भकूट', en: 'Bhakoot' },
  nadi: { ne: 'नाडी', en: 'Nadi' },
};

function formatKootScore(value: number, lang: Language): string {
  if (!Number.isInteger(value)) {
    const str = Number(value.toFixed(1)).toString();
    return lang === 'ne' ? toDevanagariDigits(str) : str;
  }
  const padded = String(value).padStart(2, '0');
  return lang === 'ne' ? toDevanagariDigits(padded) : padded;
}

function getShortWeekdayNe(varaNe: string): string {
  return varaNe.replace(/\s*\(.*\)\s*/, '').trim();
}

function computeAgeText(adYear: number, adMonth: number, adDay: number, lang: Language): string {
  if (isNaN(adYear) || isNaN(adMonth) || isNaN(adDay)) return '';
  const birth = new Date(adYear, adMonth - 1, adDay);
  if (isNaN(birth.getTime())) return '';
  const now = new Date();
  let years = now.getFullYear() - birth.getFullYear();
  let months = now.getMonth() - birth.getMonth();
  let days = now.getDate() - birth.getDate();

  if (days < 0) {
    months -= 1;
    const prevMonthDays = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
    days += prevMonthDays;
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  if (years < 0) {
    return lang === 'ne' ? '० वर्ष ० महिना ० दिन' : '0 yrs 0 mos 0 days';
  }
  if (lang === 'ne') {
    return `${toDevanagariDigits(years)} वर्ष ${toDevanagariDigits(months)} महिना ${toDevanagariDigits(days)} दिन`;
  }
  return `${years} yrs ${months} mos ${days} days`;
}

function to24Hour(hour12: number, period: 'AM' | 'PM'): number {
  const h = Math.max(1, Math.min(12, hour12 || 12));
  if (period === 'AM') return h === 12 ? 0 : h;
  return h === 12 ? 12 : h + 12;
}

function from24Hour(timeStr: string): { hour12: string; minute: string; second: string; period: 'AM' | 'PM' } {
  const parts = (timeStr || '07:00:00').split(':');
  let h24 = parseInt(parts[0] || '7', 10);
  const m = parseInt(parts[1] || '0', 10);
  const s = parseInt(parts[2] || '0', 10);
  if (isNaN(h24)) h24 = 7;
  const period: 'AM' | 'PM' = h24 >= 12 ? 'PM' : 'AM';
  let h12 = h24 % 12;
  if (h12 === 0) h12 = 12;
  return {
    hour12: String(h12).padStart(2, '0'),
    minute: String(isNaN(m) ? 0 : Math.min(59, Math.max(0, m))).padStart(2, '0'),
    second: String(isNaN(s) ? 0 : Math.min(59, Math.max(0, s))).padStart(2, '0'),
    period,
  };
}

function loadSavedKundalisFromStorage(): SavedKundaliEntry[] {
  const map = new Map<string, SavedKundaliEntry>();
  try {
    const raw = localStorage.getItem('astrology_saved_kundalis');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        parsed.forEach((item: any) => {
          if (item?.input?.name && item?.input?.birthDate) {
            const id = String(item.id || `${item.input.name}_${item.input.birthDate}`);
            map.set(id, {
              id,
              input: item.input,
              timestamp: item.timestamp || 0,
            });
          }
        });
      }
    }
  } catch (_) {}

  try {
    const keys = Object.keys(localStorage).filter((k) => k.startsWith('kundali_'));
    keys.forEach((k) => {
      try {
        const parsed = JSON.parse(localStorage.getItem(k) || '');
        if (parsed?.input?.name && parsed?.input?.birthDate) {
          const id = String(parsed.id || k);
          if (!map.has(id)) {
            map.set(id, {
              id,
              input: parsed.input,
              timestamp: parsed.timestamp || 0,
            });
          }
        }
      } catch (_) {}
    });
  } catch (_) {}

  return Array.from(map.values()).sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
}

function getVerdictShortLabel(category: KundaliMilanResult['verdictCategory'], lang: Language): string {
  switch (category) {
    case 'excellent':
      return lang === 'ne' ? 'उत्तम' : 'Excellent';
    case 'good':
      return lang === 'ne' ? 'राम्रो' : 'Good';
    case 'average':
      return lang === 'ne' ? 'मध्यम' : 'Average';
    default:
      return lang === 'ne' ? 'कमजोर' : 'Weak';
  }
}

function getPersonHasManglik(status?: string): boolean {
  return Boolean(status && status !== 'अमाङ्गलिक');
}

const NAKSHATRA_SYLLABLE_MAP: Record<string, { letters: string[]; allText: string }> = {
  'अश्विनी': { letters: ['चू', 'चे', 'चो', 'ला'], allText: 'चू, चे, चो, ला' },
  'भरणी': { letters: ['ली', 'लू', 'ले', 'लो'], allText: 'ली, लू, ले, लो' },
  'कृत्तिका': { letters: ['अ', 'ई', 'उ', 'ए'], allText: 'अ, ई, उ, ए' },
  'रोहिणी': { letters: ['ओ', 'वा', 'वी', 'वू'], allText: 'ओ, वा, वी, वू' },
  'मृगशिरा': { letters: ['वे', 'वो', 'का', 'की'], allText: 'वे, वो, का, की' },
  'आर्द्रा': { letters: ['कु', 'घ', 'ङ', 'छ'], allText: 'कु, घ, ङ, छ' },
  'पुनर्वसु': { letters: ['के', 'को', 'हा', 'ही'], allText: 'के, को, हा, ही' },
  'पुष्य': { letters: ['हू', 'हे', 'हो', 'डा'], allText: 'हू, हे, हो, डा' },
  'आश्लेषा': { letters: ['डी', 'डू', 'डे', 'डो'], allText: 'डी, डू, डे, डो' },
  'अश्लेषा': { letters: ['डी', 'डू', 'डे', 'डो'], allText: 'डी, डू, डे, डो' },
  'मघा': { letters: ['मा', 'मी', 'मू', 'मे'], allText: 'मा, मी, मू, मे' },
  'पूर्वाफाल्गुनी': { letters: ['मो', 'टा', 'टी', 'टू'], allText: 'मो, टा, टी, टू' },
  'उत्तराफाल्गुनी': { letters: ['टे', 'टो', 'पा', 'पी'], allText: 'टे, टो, पा, पी' },
  'हस्त': { letters: ['पू', 'ष', 'ण', 'ठ'], allText: 'पू, ष, ण, ठ' },
  'चित्रा': { letters: ['पे', 'पो', 'रा', 'री'], allText: 'पे, पो, रा, री' },
  'स्वाती': { letters: ['रू', 'रे', 'रो', 'ता'], allText: 'रू, रे, रो, ता' },
  'विशाखा': { letters: ['ती', 'तू', 'ते', 'तो'], allText: 'ती, तू, ते, तो' },
  'अनुराधा': { letters: ['ना', 'नी', 'नू', 'ने'], allText: 'ना, नी, नू, ने' },
  'ज्येष्ठा': { letters: ['नो', 'या', 'यी', 'यू'], allText: 'नो, या, यी, यू' },
  'मूल': { letters: ['ये', 'यो', 'भा', 'भी'], allText: 'ये, यो, भा, भी' },
  'पूर्वाषाढा': { letters: ['भू', 'धा', 'फा', 'ढा'], allText: 'भू, धा, फा, ढा' },
  'उत्तराषाढा': { letters: ['भे', 'भो', 'जा', 'जी'], allText: 'भे, भो, जा, जी' },
  'श्रवण': { letters: ['खी', 'खू', 'खे', 'खो'], allText: 'खी, खू, खे, खो' },
  'धनिष्ठा': { letters: ['गा', 'गी', 'गू', 'गे'], allText: 'गा, गी, गू, गे' },
  'शतभिषा': { letters: ['गो', 'सा', 'सी', 'सू'], allText: 'गो, सा, सी, सू' },
  'पूर्वाभाद्रपदा': { letters: ['से', 'सो', 'दा', 'दी'], allText: 'से, सो, दा, दी' },
  'उत्तराभाद्रपदा': { letters: ['दू', 'थ', 'झ', 'ञ'], allText: 'दू, थ, झ, ञ' },
  'रेवती': { letters: ['दे', 'दो', 'चा', 'ची'], allText: 'दे, दो, चा, ची' },
};

const RASHI_ASANA_NE: Record<string, string> = {
  'मेष': 'मेष',
  'वृष': 'गौ',
  'वृषभ': 'गौ',
  'मिथुन': 'शुक',
  'कर्कट': 'कर्कट',
  'सिंह': 'सिंह',
  'कन्या': 'मयूर',
  'तुला': 'हंस',
  'वृश्चिक': 'वृश्चिक',
  'धनु': 'अश्व',
  'मकर': 'मकर',
  'कुम्भ': 'कुम्भ',
  'मीन': 'मीन',
};

function getAksharaVarga(syllable: string): string {
  const ch = (syllable || '').trim().charAt(0);
  if ('अआइईउऊऋएऐओऔ'.includes(ch)) return 'गरुड';
  if ('कखगघङ'.includes(ch)) return 'मार्जार';
  if ('चछजझञ'.includes(ch)) return 'सिंह';
  if ('टठडढण'.includes(ch)) return 'श्वान';
  if ('तथदधन'.includes(ch)) return 'सर्प';
  if ('पफबभम'.includes(ch)) return 'मूषक';
  if ('यरलव'.includes(ch)) return 'मृग';
  if ('शषसह'.includes(ch)) return 'मेष';
  return 'मृग';
}

function formatGhatiColonNe(str?: string): string {
  if (!str) return '००:००:००';
  if (str.includes(':')) return toDevanagariDigits(str.trim());
  const nums = str.match(/\d+/g);
  if (!nums || nums.length === 0) return '००:००:००';
  const g = String(nums[0] || '0').padStart(2, '0');
  const p = String(nums[1] || '0').padStart(2, '0');
  const v = String(nums[2] || '0').padStart(2, '0');
  return `${toDevanagariDigits(g)}:${toDevanagariDigits(p)}:${toDevanagariDigits(v)}`;
}

function formatTime12Ne(timeStr: string, lang: Language): string {
  const tm = from24Hour(timeStr);
  if (lang === 'ne') {
    const periodLabel = tm.period === 'PM' ? 'अपराह्न (PM)' : 'पूर्वाह्न (AM)';
    return `${toDevanagariDigits(tm.hour12)}:${toDevanagariDigits(tm.minute)}:${toDevanagariDigits(tm.second)} ${periodLabel}`;
  }
  return `${tm.hour12}:${tm.minute}:${tm.second} ${tm.period}`;
}

function formatGmtOffset(tz: number, lang: Language): string {
  const safeTz = Number.isFinite(tz) ? tz : 5.75;
  const sign = safeTz >= 0 ? '+' : '-';
  const abs = Math.abs(safeTz);
  const hrs = Math.floor(abs);
  const mins = Math.round((abs - hrs) * 60);
  const text = `${sign}${hrs}:${String(mins).padStart(2, '0')}`;
  return `GMT ${lang === 'ne' ? toDevanagariDigits(text) : text}`;
}

function extractPlaceAndCountry(birthPlace: string, tz: number): { place: string; country: string } {
  const raw = (birthPlace || DEFAULT_PLACE_NE).trim();
  if (raw.includes(',')) {
    const parts = raw.split(',').map((s) => s.trim()).filter(Boolean);
    if (parts.length >= 2) {
      return { place: parts.slice(0, -1).join(', '), country: parts[parts.length - 1] };
    }
  }
  const parenMatch = raw.match(/\(([^)]+)\)/);
  const cleanPlace = parenMatch ? raw.replace(/\s*\([^)]*\)\s*/, '').trim() || parenMatch[1] : raw;
  const lower = raw.toLowerCase();
  if (lower.includes('india') || lower.includes('भारत')) return { place: cleanPlace, country: 'India' };
  if (lower.includes('usa') || lower.includes('united states')) return { place: cleanPlace, country: 'USA' };
  if (lower.includes('uk') || lower.includes('london')) return { place: cleanPlace, country: 'UK' };
  if (lower.includes('australia') || lower.includes('sydney')) return { place: cleanPlace, country: 'Australia' };
  if (lower.includes('dubai') || lower.includes('uae')) return { place: cleanPlace, country: 'UAE' };
  if (lower.includes('qatar') || lower.includes('doha')) return { place: cleanPlace, country: 'Qatar' };
  if (lower.includes('japan') || lower.includes('tokyo')) return { place: cleanPlace, country: 'Japan' };
  return { place: cleanPlace, country: Math.abs(tz - 5.75) < 0.01 ? 'Nepal' : 'Other' };
}

function computeAgePaddedText(adYear: number, adMonth: number, adDay: number, lang: Language): string {
  if (isNaN(adYear) || isNaN(adMonth) || isNaN(adDay)) return '';
  const birth = new Date(adYear, adMonth - 1, adDay);
  if (isNaN(birth.getTime())) return '';
  const now = new Date();
  let years = now.getFullYear() - birth.getFullYear();
  let months = now.getMonth() - birth.getMonth();
  let days = now.getDate() - birth.getDate();

  if (days < 0) {
    months -= 1;
    days += new Date(now.getFullYear(), now.getMonth(), 0).getDate();
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  if (years < 0) {
    return lang === 'ne' ? '० वर्ष ०० महिना ०० दिन' : '0 yrs 00 mos 00 days';
  }
  const mm = String(months).padStart(2, '0');
  const dd = String(days).padStart(2, '0');
  if (lang === 'ne') {
    return `${toDevanagariDigits(years)} वर्ष ${toDevanagariDigits(mm)} महिना ${toDevanagariDigits(dd)} दिन`;
  }
  return `${years} yrs ${mm} mos ${dd} days`;
}

const PersonSummaryCards: React.FC<{ input: KundaliInput; lang: Language }> = ({ input, lang }) => {
  const details = useMemo(() => {
    try {
      const parts = (input.birthDate || '').split(/[-/]/).map(Number);
      if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) return null;
      if (parts[0] < 1913 || parts[0] > 2044) return null;
      const calc = calculateFullKundali({
        ...input,
        name: input.name?.trim() || (input.gender === 'female' ? 'महिला (वधू)' : 'पुरुष (वर)'),
      });
      return { calc, adY: parts[0], adM: parts[1], adD: parts[2] };
    } catch {
      return null;
    }
  }, [
    input.name,
    input.gender,
    input.birthDate,
    input.birthTime,
    input.birthPlace,
    input.latitude,
    input.longitude,
    input.timezone,
  ]);

  if (!details) return null;

  const { calc, adY, adM, adD } = details;
  const p = calc.panchanga;
  const av = calc.avakhada;
  const bs = convertADToBS(adY, adM, adD);

  const cleanNak = (p?.nakshatraNe || calc.nakshatra || '').replace(/\(.*\)/, '').trim();
  const padNum = p?.nakshatraPad || calc.nakshatraPad || 1;
  const nakLetters = NAKSHATRA_SYLLABLE_MAP[cleanNak] || {
    letters: [av?.namakshar || 'अ'],
    allText: av?.namakshar || 'अ',
  };
  const namakshar = nakLetters.letters[(padNum - 1) % nakLetters.letters.length] || av?.namakshar || 'अ';
  const cleanRashi = (p?.moonSignNe || calc.rashi || '').replace(/\(.*\)/, '').trim();
  const cleanYoni = (av?.yoni || '').replace(/\s*\(.*\)/, '').trim() || '—';
  const asana = RASHI_ASANA_NE[cleanRashi] || cleanYoni;
  const varga = getAksharaVarga(namakshar);
  const cleanVarna = (av?.varna || '').replace(/\s*\(.*\)/, '').trim() || '—';
  const cleanVashya = (av?.vashya || '').replace(/\s*\(.*\)/, '').trim() || '—';

  const bsFormatted = `${toDevanagariDigits(bs.year)}/${toDevanagariDigits(bs.month)}/${toDevanagariDigits(bs.day)}`;
  const adFormatted = (() => {
    try {
      return new Date(adY, adM - 1, adD).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return input.birthDate;
    }
  })();

  const ageText = computeAgePaddedText(adY, adM, adD, lang);
  const timeText = formatTime12Ne(input.birthTime, lang);
  const ishtakalText = formatGhatiColonNe(p?.ishtaKalaGhatiPal);
  const weekdayText = lang === 'ne' ? getShortWeekdayNe(p?.varaNe || '') : (p?.varaEn || '');
  const { place, country } = extractPlaceAndCountry(input.birthPlace, input.timezone);
  const gmtText = formatGmtOffset(input.timezone, lang);

  const avakahadaRows = [
    { label: lang === 'ne' ? 'नाम' : 'Name', value: input.name?.trim() || (lang === 'ne' ? '—' : '—'), labelCls: 'text-[#7c2d12]', valueCls: 'text-[#7c2d12] font-bold' },
    { label: lang === 'ne' ? 'नामाक्षर' : 'Name Syllable', value: `${namakshar} - ${cleanNak} (${toDevanagariDigits(String(padNum).padStart(2, '0'))}) - ${cleanRashi}`, labelCls: 'text-teal-700', valueCls: 'text-teal-700 font-semibold' },
    { label: lang === 'ne' ? 'नक्षत्राक्षर' : 'Nakshatra Letters', value: nakLetters.allText, labelCls: 'text-orange-700', valueCls: 'text-orange-700 font-semibold' },
    { label: lang === 'ne' ? 'तिथि' : 'Tithi', value: `${p?.chandraMasaNe || ''} ${p?.pakshaNe || ''} - ${p?.tithiNe || ''}`.trim(), labelCls: 'text-indigo-700', valueCls: 'text-indigo-700 font-semibold' },
    { label: lang === 'ne' ? 'योग' : 'Yoga', value: p?.yogaNe || '—', labelCls: 'text-green-700', valueCls: 'text-green-700 font-semibold' },
    { label: lang === 'ne' ? 'करण' : 'Karana', value: p?.karanaNe || '—', labelCls: 'text-purple-700', valueCls: 'text-purple-700 font-semibold' },
    { label: lang === 'ne' ? 'गण' : 'Gana', value: av?.gana || '—', labelCls: 'text-sky-700', valueCls: 'text-sky-700 font-semibold' },
    { label: lang === 'ne' ? 'नाडी' : 'Nadi', value: av?.nadi || '—', labelCls: 'text-stone-600', valueCls: 'text-stone-600 font-semibold' },
    { label: lang === 'ne' ? 'वर्ण / वश्य' : 'Varna / Vashya', value: `${cleanVarna} / ${cleanVashya}`, labelCls: 'text-amber-700', valueCls: 'text-amber-700 font-semibold' },
    { label: lang === 'ne' ? 'योनि / आसन' : 'Yoni / Asana', value: `${cleanYoni} / ${asana}`, labelCls: 'text-slate-600', valueCls: 'text-slate-600 font-semibold' },
    { label: lang === 'ne' ? 'वर्ग' : 'Varga', value: varga, labelCls: 'text-[#7c2d12]', valueCls: 'text-[#7c2d12] font-semibold' },
  ];

  const birthRows = [
    { label: lang === 'ne' ? 'जन्म मिति' : 'Birth Date (BS)', value: bsFormatted, labelCls: 'text-[#7c2d12]', valueCls: 'text-[#7c2d12] font-bold tabular-nums' },
    { label: lang === 'ne' ? 'ई.सं. मिति (AD)' : 'Date (AD)', value: adFormatted, labelCls: 'text-teal-700', valueCls: 'text-teal-700 font-semibold' },
    { label: lang === 'ne' ? 'उमेर' : 'Age', value: ageText, labelCls: 'text-orange-700', valueCls: 'text-orange-700 font-semibold' },
    { label: lang === 'ne' ? 'समय' : 'Time', value: timeText, labelCls: 'text-indigo-700', valueCls: 'text-indigo-700 font-semibold tabular-nums' },
    { label: lang === 'ne' ? 'इष्टकाल समय' : 'Ishta Kala', value: ishtakalText, labelCls: 'text-green-700', valueCls: 'text-green-700 font-semibold tabular-nums' },
    { label: lang === 'ne' ? 'बार' : 'Day', value: weekdayText, labelCls: 'text-purple-700', valueCls: 'text-purple-700 font-semibold' },
    { label: lang === 'ne' ? 'देश' : 'Country', value: country, labelCls: 'text-sky-700', valueCls: 'text-sky-700 font-semibold' },
    { label: lang === 'ne' ? 'जन्मस्थान' : 'Birth Place', value: `${place} (${gmtText})`, labelCls: 'text-stone-600', valueCls: 'text-stone-600 font-semibold' },
  ];

  return (
    <div className="space-y-4 pt-1">
      <div className="bg-white rounded-3xl border border-stone-200/80 shadow-sm px-5 py-3 divide-y divide-stone-100">
        {avakahadaRows.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-3 py-2.5 text-sm sm:text-base">
            <span className={`font-bold shrink-0 ${row.labelCls}`}>{row.label}</span>
            <span className={`text-right ${row.valueCls}`}>{row.value}</span>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-3xl border border-stone-200/80 shadow-sm px-5 py-3 divide-y divide-stone-100">
        {birthRows.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-3 py-2.5 text-sm sm:text-base">
            <span className={`font-bold shrink-0 ${row.labelCls}`}>{row.label}</span>
            <span className={`text-right ${row.valueCls}`}>{row.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

interface PersonFormProps {
  role: 'boy' | 'girl';
  lang: Language;
  input: KundaliInput;
  onChange: (updated: KundaliInput) => void;
  onSubmit: () => void;
  savedList: SavedKundaliEntry[];
  onRefreshSaved: () => void;
  onSwitchRole: (nextRole: 'boy' | 'girl') => void;
}

const PersonFormCard: React.FC<PersonFormProps> = ({
  role,
  lang,
  input,
  onChange,
  onSubmit,
  savedList,
  onRefreshSaved,
  onSwitchRole,
}) => {
  const isBoy = role === 'boy';

  // Local text buffers for smooth numeric typing without cursor jumps
  const parseAD = (dateStr: string) => {
    const parts = (dateStr || '1998-04-14').split(/[-/]/).map(Number);
    return {
      y: parts[0] || 1998,
      m: parts[1] || 4,
      d: parts[2] || 14,
    };
  };

  const initialAD = parseAD(input.birthDate);
  const initialBS = convertADToBS(initialAD.y, initialAD.m, initialAD.d);
  const initialTime = from24Hour(input.birthTime);

  const [bsYearStr, setBsYearStr] = useState(String(initialBS.year));
  const [bsMonthStr, setBsMonthStr] = useState(String(initialBS.month).padStart(2, '0'));
  const [bsDayStr, setBsDayStr] = useState(String(initialBS.day).padStart(2, '0'));

  const [adYearStr, setAdYearStr] = useState(String(initialAD.y));
  const [adMonthStr, setAdMonthStr] = useState(String(initialAD.m).padStart(2, '0'));
  const [adDayStr, setAdDayStr] = useState(String(initialAD.d).padStart(2, '0'));

  const [hourStr, setHourStr] = useState(initialTime.hour12);
  const [minStr, setMinStr] = useState(initialTime.minute);
  const [secStr, setSecStr] = useState(initialTime.second);
  const [period, setPeriod] = useState<'AM' | 'PM'>(initialTime.period);

  const [showSavedModal, setShowSavedModal] = useState(false);
  const [showPlaceModal, setShowPlaceModal] = useState(false);
  const [showCoordEditor, setShowCoordEditor] = useState(false);
  const [placeQuery, setPlaceQuery] = useState('');
  const [placeCategory, setPlaceCategory] = useState<'all' | 'nepal' | 'world' | 'india' | 'gulf'>('all');

  // Re-sync local input buffers whenever parent input changes externally (e.g., loading saved Kundali or Gochara)
  useEffect(() => {
    const ad = parseAD(input.birthDate);
    const bs = convertADToBS(ad.y, ad.m, ad.d);
    const tm = from24Hour(input.birthTime);
    setAdYearStr(String(ad.y));
    setAdMonthStr(String(ad.m).padStart(2, '0'));
    setAdDayStr(String(ad.d).padStart(2, '0'));
    setBsYearStr(String(bs.year));
    setBsMonthStr(String(bs.month).padStart(2, '0'));
    setBsDayStr(String(bs.day).padStart(2, '0'));
    setHourStr(tm.hour12);
    setMinStr(tm.minute);
    setSecStr(tm.second);
    setPeriod(tm.period);
  }, [input.birthDate, input.birthTime]);

  const applyBSDate = (yStr: string, mStr: string, dStr: string) => {
    const y = parseInt(yStr, 10);
    const m = parseInt(mStr, 10);
    const d = parseInt(dStr, 10);
    if (yStr.length === 4 && y >= 1970 && y <= 2100 && m >= 1 && m <= 12 && d >= 1 && d <= 32) {
      const maxD = getDaysInBSMonth(y, m);
      const validD = Math.min(d, maxD);
      const ad = convertBSToAD(y, m, validD);
      setAdYearStr(String(ad.year));
      setAdMonthStr(String(ad.month).padStart(2, '0'));
      setAdDayStr(String(ad.day).padStart(2, '0'));
      onChange({
        ...input,
        birthDate: formatADDate(ad),
      });
    }
  };

  const applyADDate = (yStr: string, mStr: string, dStr: string) => {
    const y = parseInt(yStr, 10);
    const m = parseInt(mStr, 10);
    const d = parseInt(dStr, 10);
    if (yStr.length === 4 && y >= 1913 && y <= 2044 && m >= 1 && m <= 12 && d >= 1 && d <= 31) {
      const formatted = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const bs = convertADToBS(y, m, d);
      setBsYearStr(String(bs.year));
      setBsMonthStr(String(bs.month).padStart(2, '0'));
      setBsDayStr(String(bs.day).padStart(2, '0'));
      onChange({
        ...input,
        birthDate: formatted,
      });
    }
  };

  const applyTime = (hStr: string, mStr: string, sStr: string, per: 'AM' | 'PM') => {
    const h12 = Math.max(1, Math.min(12, parseInt(hStr || '12', 10) || 12));
    const mm = Math.max(0, Math.min(59, parseInt(mStr || '0', 10) || 0));
    const ss = Math.max(0, Math.min(59, parseInt(sStr || '0', 10) || 0));
    const h24 = to24Hour(h12, per);
    const formatted = `${String(h24).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
    onChange({
      ...input,
      birthTime: formatted,
    });
  };

  const handleSetNowGochara = () => {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth() + 1;
    const d = now.getDate();
    const h24 = now.getHours();
    const mm = now.getMinutes();
    const ss = now.getSeconds();
    onChange({
      ...input,
      birthDate: `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
      birthTime: `${String(h24).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`,
    });
  };

  const handleSetCurrentTimeOnly = () => {
    const now = new Date();
    const h24 = now.getHours();
    const mm = now.getMinutes();
    const ss = now.getSeconds();
    onChange({
      ...input,
      birthTime: `${String(h24).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`,
    });
  };

  const currentAD = parseAD(input.birthDate);
  const weekday = getWeekdayInfo(currentAD.y, currentAD.m, currentAD.d);
  const ageText = computeAgeText(currentAD.y, currentAD.m, currentAD.d, lang);

  const filteredCities = useMemo(
    () => searchCityPresets(placeQuery, placeCategory),
    [placeQuery, placeCategory]
  );

  const handleSelectCity = (city: CityPreset) => {
    onChange({
      ...input,
      birthPlace: lang === 'ne' ? city.nameNe : city.nameEn,
      latitude: city.lat,
      longitude: city.lon,
      timezone: city.tz,
    });
    setShowPlaceModal(false);
    setPlaceQuery('');
  };

  return (
    <div className="space-y-4">
      {/* Section Title */}
      <div className="flex items-start gap-2.5 px-1">
        <span className="w-1.5 h-8 rounded-full bg-orange-600 shrink-0 mt-0.5" />
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-stone-900 leading-tight font-serif">
            {isBoy
              ? lang === 'ne'
                ? 'पुरुषको विवरण'
                : "Groom's Details"
              : lang === 'ne'
              ? 'महिलाको विवरण'
              : "Bride's Details"}
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            {isBoy
              ? lang === 'ne'
                ? 'पहिलो व्यक्तिको जानकारी'
                : 'First person information'
              : lang === 'ne'
              ? 'दोस्रो व्यक्तिको जानकारी'
              : 'Second person information'}
          </p>
        </div>
      </div>

      {/* Saved Kundali Action Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <span className="text-sm font-bold text-stone-800">
          {lang === 'ne' ? 'सेभ गरिएका कुण्डलीहरू' : 'Saved Kundalis'}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleSetNowGochara}
            className="px-3.5 py-1.5 rounded-full border border-stone-300 bg-white hover:bg-orange-50 text-orange-700 text-xs font-bold transition-colors cursor-pointer"
          >
            {lang === 'ne' ? 'गोचर' : 'Now'}
          </button>
          <button
            type="button"
            onClick={() => {
              onRefreshSaved();
              setShowSavedModal(true);
            }}
            className="px-4 py-1.5 rounded-full bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
          >
            {lang === 'ne' ? 'कुण्डली छान्नुहोस्' : 'Select Kundali'}
          </button>
        </div>
      </div>

      {/* Clean Light Entry Card */}
      <div className="bg-white rounded-3xl border border-stone-200/80 shadow-sm p-4 sm:p-6 space-y-5 text-stone-900">
        {/* Name */}
        <div className="space-y-1.5">
          <label className="block text-sm font-semibold text-stone-700">
            {lang === 'ne' ? 'नाम' : 'Name'}
          </label>
          <div className="relative flex items-center">
            <input
              type="text"
              value={input.name}
              onChange={(e) => onChange({ ...input, name: e.target.value })}
              placeholder={
                isBoy
                  ? lang === 'ne'
                    ? 'वरको नाम लेख्नुहोस्...'
                    : "Enter groom's name..."
                  : lang === 'ne'
                  ? 'वधूको नाम लेख्नुहोस्...'
                  : "Enter bride's name..."
              }
              className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 pr-11 text-sm sm:text-base text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
            />
            <span className="absolute right-2.5 w-7 h-6 rounded border border-stone-300 bg-stone-50 text-stone-600 text-xs font-bold flex items-center justify-center select-none">
              अ
            </span>
          </div>
        </div>

        {/* Gender (Tap पुरुष for Groom details, महिला for Bride details) */}
        <div className="space-y-1.5">
          <label className="block text-sm font-semibold text-stone-700">
            {lang === 'ne' ? 'लिङ्ग' : 'Gender'}
          </label>
          <div className="flex items-center gap-6">
            <label
              onClick={() => onSwitchRole('boy')}
              className="flex items-center gap-2 cursor-pointer text-sm font-medium text-stone-800"
            >
              <input
                type="radio"
                name={`gender_${role}`}
                checked={role === 'boy'}
                onChange={() => onSwitchRole('boy')}
                className="w-4 h-4 accent-orange-600 cursor-pointer"
              />
              <span className={role === 'boy' ? 'font-bold text-orange-700' : ''}>
                {lang === 'ne' ? 'पुरुष' : 'Male'}
              </span>
            </label>
            <label
              onClick={() => onSwitchRole('girl')}
              className="flex items-center gap-2 cursor-pointer text-sm font-medium text-stone-800"
            >
              <input
                type="radio"
                name={`gender_${role}`}
                checked={role === 'girl'}
                onChange={() => onSwitchRole('girl')}
                className="w-4 h-4 accent-orange-600 cursor-pointer"
              />
              <span className={role === 'girl' ? 'font-bold text-orange-700' : ''}>
                {lang === 'ne' ? 'महिला' : 'Female'}
              </span>
            </label>
          </div>
        </div>

        {/* Birth Date (BS) */}
        <div className="space-y-1.5">
          <label className="block text-sm font-semibold text-stone-700">
            {lang === 'ne' ? 'जन्म मिति (BS)' : 'Birth Date (BS)'}
          </label>
          <div className="grid grid-cols-3 rounded-xl border border-stone-300 bg-white overflow-hidden divide-x divide-stone-200 focus-within:border-orange-500 focus-within:ring-2 focus-within:ring-orange-100">
            <input
              type="text"
              inputMode="numeric"
              maxLength={4}
              value={bsYearStr}
              onChange={(e) => {
                const v = e.target.value.replace(/\D/g, '').slice(0, 4);
                setBsYearStr(v);
                applyBSDate(v, bsMonthStr, bsDayStr);
              }}
              placeholder="YYYY"
              aria-label="BS Year"
              className="w-full py-2.5 px-2 text-center text-sm sm:text-base font-medium text-stone-900 focus:outline-none tabular-nums"
            />
            <input
              type="text"
              inputMode="numeric"
              maxLength={2}
              value={bsMonthStr}
              onChange={(e) => {
                const v = e.target.value.replace(/\D/g, '').slice(0, 2);
                setBsMonthStr(v);
                applyBSDate(bsYearStr, v, bsDayStr);
              }}
              placeholder="MM"
              aria-label="BS Month"
              className="w-full py-2.5 px-2 text-center text-sm sm:text-base font-medium text-stone-900 focus:outline-none tabular-nums"
            />
            <input
              type="text"
              inputMode="numeric"
              maxLength={2}
              value={bsDayStr}
              onChange={(e) => {
                const v = e.target.value.replace(/\D/g, '').slice(0, 2);
                setBsDayStr(v);
                applyBSDate(bsYearStr, bsMonthStr, v);
              }}
              placeholder="DD"
              aria-label="BS Day"
              className="w-full py-2.5 px-2 text-center text-sm sm:text-base font-medium text-stone-900 focus:outline-none tabular-nums"
            />
          </div>
        </div>

        {/* Birth Date (AD) */}
        <div className="space-y-1.5">
          <label className="block text-sm font-semibold text-stone-700">
            {lang === 'ne' ? 'जन्म मिति (AD)' : 'Birth Date (AD)'}
          </label>
          <div className="grid grid-cols-3 rounded-xl border border-stone-300 bg-white overflow-hidden divide-x divide-stone-200 focus-within:border-orange-500 focus-within:ring-2 focus-within:ring-orange-100">
            <input
              type="text"
              inputMode="numeric"
              maxLength={4}
              value={adYearStr}
              onChange={(e) => {
                const v = e.target.value.replace(/\D/g, '').slice(0, 4);
                setAdYearStr(v);
                applyADDate(v, adMonthStr, adDayStr);
              }}
              placeholder="YYYY"
              aria-label="AD Year"
              className="w-full py-2.5 px-2 text-center text-sm sm:text-base font-medium text-stone-900 focus:outline-none tabular-nums"
            />
            <input
              type="text"
              inputMode="numeric"
              maxLength={2}
              value={adMonthStr}
              onChange={(e) => {
                const v = e.target.value.replace(/\D/g, '').slice(0, 2);
                setAdMonthStr(v);
                applyADDate(adYearStr, v, adDayStr);
              }}
              placeholder="MM"
              aria-label="AD Month"
              className="w-full py-2.5 px-2 text-center text-sm sm:text-base font-medium text-stone-900 focus:outline-none tabular-nums"
            />
            <input
              type="text"
              inputMode="numeric"
              maxLength={2}
              value={adDayStr}
              onChange={(e) => {
                const v = e.target.value.replace(/\D/g, '').slice(0, 2);
                setAdDayStr(v);
                applyADDate(adYearStr, adMonthStr, v);
              }}
              placeholder="DD"
              aria-label="AD Day"
              className="w-full py-2.5 px-2 text-center text-sm sm:text-base font-medium text-stone-900 focus:outline-none tabular-nums"
            />
          </div>
        </div>

        {/* Live Weekday & Age Pill */}
        <div className="inline-flex flex-wrap items-center gap-2 rounded-full bg-orange-50/90 border border-orange-200/70 px-3.5 py-1.5 text-xs sm:text-sm">
          <span className="inline-flex items-center gap-1.5 font-bold text-red-700">
            <span className="w-2 h-2 rounded-full bg-red-600" />
            {lang === 'ne' ? getShortWeekdayNe(weekday.varaNe) : weekday.varaEn}
          </span>
          <span className="text-stone-300">|</span>
          <span className="font-semibold text-stone-800">{ageText}</span>
        </div>

        {/* Birth Time */}
        <div className="space-y-1.5">
          <label className="block text-sm font-semibold text-stone-700">
            {lang === 'ne' ? 'जन्म समय' : 'Birth Time'}
          </label>
          <div className="flex items-center gap-2">
            <div className="flex-1 grid grid-cols-3 rounded-xl border border-stone-300 bg-white overflow-hidden divide-x divide-stone-200 focus-within:border-orange-500 focus-within:ring-2 focus-within:ring-orange-100">
              <input
                type="text"
                inputMode="numeric"
                maxLength={2}
                value={hourStr}
                onChange={(e) => {
                  const v = e.target.value.replace(/\D/g, '').slice(0, 2);
                  setHourStr(v);
                  applyTime(v, minStr, secStr, period);
                }}
                placeholder="HH"
                aria-label="Hour"
                className="w-full py-2.5 px-2 text-center text-sm sm:text-base font-medium text-stone-900 focus:outline-none tabular-nums"
              />
              <input
                type="text"
                inputMode="numeric"
                maxLength={2}
                value={minStr}
                onChange={(e) => {
                  const v = e.target.value.replace(/\D/g, '').slice(0, 2);
                  setMinStr(v);
                  applyTime(hourStr, v, secStr, period);
                }}
                placeholder="MM"
                aria-label="Minute"
                className="w-full py-2.5 px-2 text-center text-sm sm:text-base font-medium text-stone-900 focus:outline-none tabular-nums"
              />
              <input
                type="text"
                inputMode="numeric"
                maxLength={2}
                value={secStr}
                onChange={(e) => {
                  const v = e.target.value.replace(/\D/g, '').slice(0, 2);
                  setSecStr(v);
                  applyTime(hourStr, minStr, v, period);
                }}
                placeholder="SS"
                aria-label="Second"
                className="w-full py-2.5 px-2 text-center text-sm sm:text-base font-medium text-stone-900 focus:outline-none tabular-nums"
              />
            </div>

            <select
              value={period}
              onChange={(e) => {
                const nextPeriod = e.target.value as 'AM' | 'PM';
                setPeriod(nextPeriod);
                applyTime(hourStr, minStr, secStr, nextPeriod);
              }}
              aria-label="AM or PM"
              className="rounded-xl border border-stone-300 bg-white px-2.5 py-2.5 text-xs sm:text-sm font-medium text-stone-800 focus:outline-none focus:border-orange-500 cursor-pointer shrink-0"
            >
              <option value="AM">{lang === 'ne' ? 'पूर्वाह्न (AM)' : 'AM'}</option>
              <option value="PM">{lang === 'ne' ? 'अपराह्न (PM)' : 'PM'}</option>
            </select>

            <button
              type="button"
              onClick={handleSetCurrentTimeOnly}
              title={lang === 'ne' ? 'अहिलेको समय राख्नुहोस्' : 'Use current time'}
              className="w-10 h-10 rounded-xl bg-orange-50 hover:bg-orange-100 border border-orange-200 text-orange-600 flex items-center justify-center shrink-0 cursor-pointer"
            >
              <Clock className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Birth Place */}
        <div className="space-y-1.5">
          <label className="block text-sm font-semibold text-stone-700">
            {lang === 'ne' ? 'जन्मस्थान' : 'Birth Place'}
          </label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowPlaceModal(true)}
              className="flex-1 flex items-center justify-between gap-2 rounded-xl border border-stone-300 bg-white hover:border-orange-400 px-3.5 py-2.5 text-sm sm:text-base text-left text-stone-900 transition-colors cursor-pointer min-w-0"
            >
              <span className="truncate font-medium">{input.birthPlace || DEFAULT_PLACE_NE}</span>
              <ChevronDown className="w-4 h-4 text-stone-500 shrink-0" />
            </button>
            <button
              type="button"
              onClick={() => setShowCoordEditor((prev) => !prev)}
              title={lang === 'ne' ? 'अक्षांश/देशान्तर सच्याउनुहोस्' : 'Edit coordinates'}
              className="w-10 h-10 rounded-xl border border-stone-200 bg-stone-50 hover:bg-orange-50 text-orange-600 flex items-center justify-center shrink-0 cursor-pointer"
            >
              <SquarePen className="w-4 h-4" />
            </button>
          </div>

          {showCoordEditor && (
            <div className="grid grid-cols-3 gap-2 pt-2 text-xs">
              <div>
                <label className="text-stone-500 block mb-0.5">अक्षांश (Lat)</label>
                <input
                  type="number"
                  step="any"
                  value={input.latitude}
                  onChange={(e) => onChange({ ...input, latitude: Number(e.target.value) })}
                  className="w-full rounded-lg border border-stone-300 px-2 py-1.5 text-stone-900"
                />
              </div>
              <div>
                <label className="text-stone-500 block mb-0.5">देशान्तर (Lon)</label>
                <input
                  type="number"
                  step="any"
                  value={input.longitude}
                  onChange={(e) => onChange({ ...input, longitude: Number(e.target.value) })}
                  className="w-full rounded-lg border border-stone-300 px-2 py-1.5 text-stone-900"
                />
              </div>
              <div>
                <label className="text-stone-500 block mb-0.5">Timezone</label>
                <input
                  type="number"
                  step="any"
                  value={input.timezone}
                  onChange={(e) => onChange({ ...input, timezone: Number(e.target.value) })}
                  className="w-full rounded-lg border border-stone-300 px-2 py-1.5 text-stone-900"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Primary Submit Button */}
      <div className="space-y-2 pt-1">
        <button
          type="button"
          onClick={onSubmit}
          className="w-full py-3.5 px-6 rounded-2xl bg-orange-600 hover:bg-orange-700 active:scale-[0.99] text-white font-bold text-base shadow-md transition-all cursor-pointer"
        >
          {lang === 'ne' ? 'कुण्डली मिलाउनुहोस्' : 'Match Kundalis'}
        </button>
      </div>

      {/* Live Avakahada & Birth Details Cards */}
      <PersonSummaryCards input={input} lang={lang} />

      {/* Saved Kundali Picker Modal */}
      {showSavedModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setShowSavedModal(false)}
        >
          <div
            className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl max-h-[80vh] flex flex-col text-stone-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
              <h3 className="font-bold text-base text-stone-900 flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-orange-600" />
                <span>{lang === 'ne' ? 'सेभ गरिएका कुण्डलीहरू छान्नुहोस्' : 'Select Saved Kundali'}</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowSavedModal(false)}
                className="p-1.5 rounded-full hover:bg-stone-100 text-stone-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-y-auto py-3 space-y-2">
              {savedList.length === 0 ? (
                <p className="text-center text-sm text-stone-500 py-8">
                  {lang === 'ne'
                    ? 'अहिले कुनै सेभ गरिएको कुण्डली छैन।'
                    : 'No saved profiles found yet.'}
                </p>
              ) : (
                savedList.map((entry) => (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => {
                      onChange({
                        ...entry.input,
                        gender: entry.input.gender || (isBoy ? 'male' : 'female'),
                      });
                      setShowSavedModal(false);
                    }}
                    className="w-full text-left p-3 rounded-2xl border border-stone-200 hover:border-orange-400 hover:bg-orange-50/50 transition-colors cursor-pointer"
                  >
                    <div className="font-bold text-sm text-stone-900">{entry.input.name}</div>
                    <div className="text-xs text-stone-500 mt-0.5">
                      {entry.input.birthDate} • {entry.input.birthTime} • {entry.input.birthPlace}
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Searchable Place Picker Modal */}
      {showPlaceModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setShowPlaceModal(false)}
        >
          <div
            className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl max-h-[82vh] flex flex-col text-stone-900 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2 border-b border-stone-200">
              <h3 className="font-bold text-base text-stone-900">
                {lang === 'ne' ? 'जन्मस्थान छान्नुहोस्' : 'Select Birth Place'}
              </h3>
              <button
                type="button"
                onClick={() => setShowPlaceModal(false)}
                className="p-1.5 rounded-full hover:bg-stone-100 text-stone-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
              <input
                type="text"
                autoFocus
                value={placeQuery}
                onChange={(e) => setPlaceQuery(e.target.value)}
                placeholder={lang === 'ne' ? 'जिल्ला वा देश खोज्नुहोस्...' : 'Search district or country...'}
                className="w-full rounded-xl border border-stone-300 pl-9 pr-3 py-2.5 text-sm text-stone-900 focus:outline-none focus:border-orange-500"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
              {(
                [
                  { id: 'all', label: lang === 'ne' ? 'सबै' : 'All' },
                  { id: 'nepal', label: lang === 'ne' ? 'नेपाल (७७ जिल्ला)' : 'Nepal' },
                  { id: 'world', label: lang === 'ne' ? 'विश्व' : 'World' },
                  { id: 'india', label: lang === 'ne' ? 'भारत' : 'India' },
                  { id: 'gulf', label: lang === 'ne' ? 'खाडी' : 'Gulf' },
                ] as const
              ).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setPlaceCategory(cat.id)}
                  className={`px-3 py-1 rounded-full font-semibold whitespace-nowrap cursor-pointer ${
                    placeCategory === cat.id
                      ? 'bg-orange-600 text-white'
                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="overflow-y-auto divide-y divide-stone-100 flex-1 min-h-0">
              {filteredCities.length === 0 ? (
                <p className="text-center text-sm text-stone-500 py-8">
                  {lang === 'ne' ? 'स्थान फेला परेन।' : 'No matching location found.'}
                </p>
              ) : (
                filteredCities.map((city, idx) => (
                  <button
                    key={`${city.nameEn}_${idx}`}
                    type="button"
                    onClick={() => handleSelectCity(city)}
                    className="w-full text-left py-2.5 px-2 hover:bg-orange-50 flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-stone-900 truncate">{city.nameNe}</div>
                      <div className="text-xs text-stone-500 truncate">
                        {city.nameEn}
                        {city.provinceNe ? ` • ${city.provinceNe}` : ''}
                      </div>
                    </div>
                    <span className="text-[11px] font-mono text-stone-500 shrink-0">
                      UTC{city.tz >= 0 ? `+${city.tz}` : city.tz}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const KundaliMilanSection: React.FC<KundaliMilanSectionProps> = ({ lang }) => {
  const [activeTab, setActiveTab] = useState<'boy' | 'girl' | 'result'>('boy');
  const [matchMode, setMatchMode] = useState<'birth' | 'quick'>('birth');
  const [savedList, setSavedList] = useState<SavedKundaliEntry[]>([]);

  // Birth Date & Time Mode State
  const [boyInput, setBoyInput] = useState<KundaliInput>({
    name: '',
    gender: 'male',
    birthDate: '1998-04-14',
    birthTime: '07:00:00',
    birthPlace: DEFAULT_PLACE_NE,
    latitude: 27.7172,
    longitude: 85.324,
    timezone: 5.75,
  });

  const [girlInput, setGirlInput] = useState<KundaliInput>({
    name: '',
    gender: 'female',
    birthDate: '2000-08-20',
    birthTime: '14:15:00',
    birthPlace: DEFAULT_PLACE_NE,
    latitude: 27.7172,
    longitude: 85.324,
    timezone: 5.75,
  });

  // Quick Rashi / Nakshatra fallback state
  const [boyRashiIdx, setBoyRashiIdx] = useState<number>(0);
  const [boyNakIdx, setBoyNakIdx] = useState<number>(0);
  const [boyPad, setBoyPad] = useState<number>(1);
  const [boyName, setBoyName] = useState<string>('');

  const [girlRashiIdx, setGirlRashiIdx] = useState<number>(2);
  const [girlNakIdx, setGirlNakIdx] = useState<number>(5);
  const [girlPad, setGirlPad] = useState<number>(1);
  const [girlName, setGirlName] = useState<string>('');

  const [milanResult, setMilanResult] = useState<KundaliMilanResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [expandedKootId, setExpandedKootId] = useState<string | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [copiedNotification, setCopiedNotification] = useState(false);

  const refreshSaved = () => {
    setSavedList(loadSavedKundalisFromStorage());
  };

  useEffect(() => {
    refreshSaved();
  }, []);

  const handleCalculateMatch = (goToResult = true) => {
    setErrorMsg(null);
    try {
      let res: KundaliMilanResult;
      if (matchMode === 'birth') {
        const safeBoy: KundaliInput = {
          ...boyInput,
          name: boyInput.name.trim() || (lang === 'ne' ? 'पुरुष (वर)' : 'Groom'),
        };
        const safeGirl: KundaliInput = {
          ...girlInput,
          name: girlInput.name.trim() || (lang === 'ne' ? 'महिला (वधू)' : 'Bride'),
        };
        res = matchKundalisFromBirthDetails(safeBoy, safeGirl);
      } else {
        res = matchKundalis(
          {
            rashiIdx: boyRashiIdx,
            nakIdx: boyNakIdx,
            pad: boyPad,
            name: boyName.trim() || (lang === 'ne' ? 'पुरुष (वर)' : 'Groom'),
          },
          {
            rashiIdx: girlRashiIdx,
            nakIdx: girlNakIdx,
            pad: girlPad,
            name: girlName.trim() || (lang === 'ne' ? 'महिला (वधू)' : 'Bride'),
          }
        );
      }
      setMilanResult(res);
      setExpandedKootId(null);
      if (goToResult) {
        setActiveTab('result');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'कुण्डली मिलान गणना गर्दा त्रुटि भयो। कृपया मिति र समय जाँच गर्नुहोस्।';
      setErrorMsg(msg);
    }
  };

  const handleCopyReport = () => {
    if (!milanResult) return;
    const text = [
      'ॐ श्री गणेशाय नमः | कुण्डली मिलान प्रतिवेदन',
      `वर: ${milanResult.boyInfo.name} (${milanResult.boyInfo.rashiNe}, ${milanResult.boyInfo.nakshatraNe} - ${milanResult.boyInfo.pad})`,
      `वधू: ${milanResult.girlInfo.name} (${milanResult.girlInfo.rashiNe}, ${milanResult.girlInfo.nakshatraNe} - ${milanResult.girlInfo.pad})`,
      `कुल अंक: ${toDevanagariDigits(milanResult.totalPoints)} / ३६ (${toDevanagariDigits(milanResult.percentage)}%)`,
      ...milanResult.kootas.map(
        (k) => `• ${KOOT_SHORT_LABELS[k.kootId]?.ne || k.nameNe}: ${formatKootScore(k.obtainedPoints, 'ne')} / ${formatKootScore(k.maxPoints, 'ne')}`
      ),
      milanResult.manglikAnalysis ? `माङ्गलिक दोष: ${milanResult.manglikAnalysis.verdictNe}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    navigator.clipboard.writeText(text).catch(() => {});
    setCopiedNotification(true);
    setTimeout(() => setCopiedNotification(false), 2500);
  };

  const matchedKootaCount = useMemo(() => {
    if (!milanResult) return 0;
    return milanResult.kootas.filter((k) => k.obtainedPoints > 0).length;
  }, [milanResult]);

  const boyHasManglik = getPersonHasManglik(milanResult?.manglikAnalysis?.boy.status);
  const girlHasManglik = getPersonHasManglik(milanResult?.manglikAnalysis?.girl.status);
  const bothManglik = boyHasManglik && girlHasManglik;
  const neitherManglik = !boyHasManglik && !girlHasManglik;

  const manglikPairLabel = milanResult?.manglikAnalysis
    ? `${boyHasManglik ? (lang === 'ne' ? 'दोष छ' : 'Yes') : (lang === 'ne' ? 'दोष छैन' : 'No')} • ${
        girlHasManglik ? (lang === 'ne' ? 'दोष छ' : 'Yes') : (lang === 'ne' ? 'दोष छैन' : 'No')
      }`
    : lang === 'ne'
    ? 'जन्म समय आवश्यक'
    : 'Birth time needed';

  const manglikNoteNe = bothManglik
    ? 'दुवै जना माङ्गलिक हुनुहुन्छ — दोष आपसमा भंग हुन्छ र मंगलले बरु दाम्पत्य सुख बढाउँछ ।'
    : neitherManglik
    ? 'दुवै जना अमाङ्गलिक हुनुहुन्छ — माङ्गलिक दोष छैन, दाम्पत्य जीवन शुभ रहन्छ ।'
    : milanResult?.manglikAnalysis?.verdictNe || '';

  return (
    <div className="max-w-2xl mx-auto px-3 sm:px-5 py-4 sm:py-6">
      <div className="bg-[#f8f6f3] rounded-3xl border border-stone-200/80 shadow-xl overflow-hidden text-stone-900">
        {/* Top Clean Header */}
        <div className="bg-white px-4 sm:px-5 pt-4 pb-2 flex items-center justify-between gap-2 border-b border-stone-100 print:hidden">
          <h1 className="text-xl sm:text-2xl font-bold text-orange-600 font-serif tracking-tight">
            {lang === 'ne' ? 'कुण्डली मिलान' : 'Kundali Milan'}
          </h1>

          <button
            type="button"
            onClick={() => setMatchMode((prev) => (prev === 'birth' ? 'quick' : 'birth'))}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 hover:bg-orange-100 border border-orange-200/70 text-orange-800 text-xs font-semibold transition-colors cursor-pointer"
          >
            <ArrowRightLeft className="w-3 h-3 text-orange-600" />
            <span>
              {matchMode === 'birth'
                ? lang === 'ne'
                  ? 'राशि-नक्षत्र'
                  : 'Sign Mode'
                : lang === 'ne'
                ? 'जन्म मिति'
                : 'Date Mode'}
            </span>
          </button>
        </div>

        {/* Clean 3-Tab Bar (No Print tab) */}
        <div className="bg-white px-3 sm:px-4 py-2.5 border-b border-stone-200/70 flex items-center justify-around gap-1.5 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveTab('boy')}
            className={`flex-1 px-3 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'boy'
                ? 'bg-orange-100 text-orange-700'
                : 'text-stone-600 hover:bg-stone-100'
            }`}
          >
            {lang === 'ne' ? 'पुरुषको विवरण' : 'Groom'}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('girl')}
            className={`flex-1 px-3 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'girl'
                ? 'bg-orange-100 text-orange-700'
                : 'text-stone-600 hover:bg-stone-100'
            }`}
          >
            {lang === 'ne' ? 'महिलाको विवरण' : 'Bride'}
          </button>

          <button
            type="button"
            onClick={() => {
              if (milanResult) {
                setActiveTab('result');
              } else {
                handleCalculateMatch(true);
              }
            }}
            className={`flex-1 px-3 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'result'
                ? 'bg-orange-100 text-orange-700'
                : 'text-stone-600 hover:bg-stone-100'
            }`}
          >
            {lang === 'ne' ? 'मिलान नतिजा' : 'Result'}
          </button>
        </div>

        {/* Main Content Body */}
        <div className="p-4 sm:p-5 space-y-4">
          {errorMsg && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* BIRTH DATE/TIME MODE — BOY & GIRL TABS */}
          {matchMode === 'birth' && activeTab === 'boy' && (
            <PersonFormCard
              role="boy"
              lang={lang}
              input={boyInput}
              onChange={(updated) => setBoyInput(updated)}
              onSubmit={() => handleCalculateMatch(true)}
              savedList={savedList}
              onRefreshSaved={refreshSaved}
              onSwitchRole={(next) => setActiveTab(next)}
            />
          )}

          {matchMode === 'birth' && activeTab === 'girl' && (
            <PersonFormCard
              role="girl"
              lang={lang}
              input={girlInput}
              onChange={(updated) => setGirlInput(updated)}
              onSubmit={() => handleCalculateMatch(true)}
              savedList={savedList}
              onRefreshSaved={refreshSaved}
              onSwitchRole={(next) => setActiveTab(next)}
            />
          )}

          {/* QUICK RASHI / NAKSHATRA MODE */}
          {matchMode === 'quick' && (activeTab === 'boy' || activeTab === 'girl') && (
            <div className="space-y-4">
              <div className="flex items-start gap-2.5 px-1">
                <span className="w-1.5 h-8 rounded-full bg-orange-600 shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-stone-900 font-serif">
                    {activeTab === 'boy'
                      ? lang === 'ne'
                        ? 'पुरुषको राशि र नक्षत्र'
                        : "Groom's Sign & Nakshatra"
                      : lang === 'ne'
                      ? 'महिलाको राशि र नक्षत्र'
                      : "Bride's Sign & Nakshatra"}
                  </h2>
                  <p className="text-xs text-stone-500 mt-0.5">
                    {lang === 'ne'
                      ? 'जन्म समय थाहा नभए राशि र नक्षत्रबाट छिटो मिलान गर्नुहोस्'
                      : 'Quick compatibility using Moon Sign and Nakshatra'}
                  </p>
                </div>
              </div>

              <div className="bg-white rounded-3xl border border-stone-200/80 shadow-sm p-4 sm:p-6 space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-stone-700 mb-1.5">
                    {lang === 'ne' ? 'नाम' : 'Name'}
                  </label>
                  <input
                    type="text"
                    value={activeTab === 'boy' ? boyName : girlName}
                    onChange={(e) =>
                      activeTab === 'boy' ? setBoyName(e.target.value) : setGirlName(e.target.value)
                    }
                    placeholder={activeTab === 'boy' ? 'वरको नाम...' : 'वधूको नाम...'}
                    className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:outline-none focus:border-orange-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-semibold text-stone-700 mb-1.5">
                      {lang === 'ne' ? 'चन्द्र राशि' : 'Moon Sign'}
                    </label>
                    <select
                      value={activeTab === 'boy' ? boyRashiIdx : girlRashiIdx}
                      onChange={(e) =>
                        activeTab === 'boy'
                          ? setBoyRashiIdx(Number(e.target.value))
                          : setGirlRashiIdx(Number(e.target.value))
                      }
                      className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900 focus:outline-none focus:border-orange-500"
                    >
                      {RASHI_NAMES.map((r) => (
                        <option key={r.index} value={r.index}>
                          {r.symbol} {r.ne} ({r.en})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-stone-700 mb-1.5">
                      {lang === 'ne' ? 'जन्म नक्षत्र' : 'Nakshatra'}
                    </label>
                    <select
                      value={activeTab === 'boy' ? boyNakIdx : girlNakIdx}
                      onChange={(e) =>
                        activeTab === 'boy'
                          ? setBoyNakIdx(Number(e.target.value))
                          : setGirlNakIdx(Number(e.target.value))
                      }
                      className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900 focus:outline-none focus:border-orange-500"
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
                  <label className="block text-sm font-semibold text-stone-700 mb-1.5">
                    {lang === 'ne' ? 'नक्षत्र चरण (पाद)' : 'Pada'}
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {[1, 2, 3, 4].map((p) => {
                      const currentPad = activeTab === 'boy' ? boyPad : girlPad;
                      return (
                        <button
                          key={p}
                          type="button"
                          onClick={() =>
                            activeTab === 'boy' ? setBoyPad(p) : setGirlPad(p)
                          }
                          className={`py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                            currentPad === p
                              ? 'bg-orange-600 text-white border-orange-600'
                              : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-orange-50'
                          }`}
                        >
                          {toDevanagariDigits(p)} चरण
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleCalculateMatch(true)}
                className="w-full py-3.5 px-6 rounded-2xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-base shadow-md transition-all cursor-pointer"
              >
                {lang === 'ne' ? 'कुण्डली मिलाउनुहोस्' : 'Match Kundalis'}
              </button>
            </div>
          )}

          {/* RESULT TAB — MATCHING SCREENSHOT 1 */}
          {activeTab === 'result' && milanResult && (
            <div className="space-y-4">
              {/* Total Score Card */}
              <div className="bg-white rounded-3xl border border-stone-200/70 shadow-sm p-5 space-y-3.5">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-base sm:text-lg font-medium text-stone-600">
                    {lang === 'ne' ? 'कुल अंक' : 'Total Score'}
                  </span>
                  <div className="flex items-baseline gap-1 font-bold tabular-nums">
                    <span className="text-2xl sm:text-3xl text-orange-600 font-extrabold">
                      {lang === 'ne'
                        ? toDevanagariDigits(milanResult.totalPoints)
                        : milanResult.totalPoints}
                    </span>
                    <span className="text-lg sm:text-xl text-stone-800">
                      / {lang === 'ne' ? '३६' : '36'}
                    </span>
                  </div>
                </div>

                {/* Progress Bar & Percentage */}
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-2.5 bg-orange-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-orange-600 rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.max(0, Math.min(100, milanResult.percentage))}%`,
                      }}
                    />
                  </div>
                  <span className="text-sm font-bold text-stone-900 tabular-nums shrink-0">
                    {lang === 'ne'
                      ? `${toDevanagariDigits(milanResult.percentage)}%`
                      : `${milanResult.percentage}%`}
                  </span>
                </div>
              </div>

              {/* Short Verdict Line */}
              <div className="px-1 text-sm sm:text-base font-medium text-stone-600 flex flex-wrap items-center justify-between gap-2">
                <span>
                  {getVerdictShortLabel(milanResult.verdictCategory, lang)} •{' '}
                  {lang === 'ne'
                    ? `${toDevanagariDigits(matchedKootaCount)} कूट मिलान`
                    : `${matchedKootaCount} Kootas Matched`}
                </span>
                <span className="text-xs text-stone-500">
                  {milanResult.boyInfo.name} ({milanResult.boyInfo.rashiNe}) ×{' '}
                  {milanResult.girlInfo.name} ({milanResult.girlInfo.rashiNe})
                </span>
              </div>

              {/* Ashtakoot Milan List */}
              <div className="space-y-2.5">
                <h2 className="text-base sm:text-lg font-bold text-orange-600 px-1 font-serif">
                  {lang === 'ne' ? 'अष्टकूट मिलन' : 'Ashtakoot Milan'}
                </h2>

                <div className="bg-white rounded-3xl border border-stone-200/70 shadow-sm divide-y divide-stone-100 overflow-hidden">
                  {milanResult.kootas.map((k: MilanKootDetail) => {
                    const label = KOOT_SHORT_LABELS[k.kootId] || { ne: k.nameNe, en: k.nameEn };
                    const isNadiZero =
                      k.kootId === 'nadi' &&
                      k.obtainedPoints === 0 &&
                      milanResult.nadiAnalysis.isNadiDosha;
                    const isNadiParihar = isNadiZero && milanResult.nadiAnalysis.isParihar;
                    const isFullOrGood = k.obtainedPoints >= k.maxPoints * 0.7;
                    const isZero = k.obtainedPoints === 0;
                    const isExpanded = expandedKootId === k.kootId;

                    return (
                      <div key={k.kootId}>
                        <button
                          type="button"
                          onClick={() => setExpandedKootId(isExpanded ? null : k.kootId)}
                          className="w-full px-5 py-3.5 sm:py-4 flex items-center justify-between gap-3 hover:bg-stone-50/80 transition-colors text-left cursor-pointer"
                        >
                          <span className="text-base sm:text-lg font-semibold text-stone-900">
                            {lang === 'ne' ? label.ne : label.en}
                          </span>

                          <div className="flex items-center gap-1.5 tabular-nums shrink-0">
                            <span
                              className={`text-base sm:text-lg font-extrabold ${
                                isZero
                                  ? 'text-orange-600'
                                  : isFullOrGood
                                  ? 'text-green-700'
                                  : 'text-orange-600'
                              }`}
                            >
                              {formatKootScore(k.obtainedPoints, lang)}
                            </span>
                            <span className="text-stone-400 font-semibold">/</span>
                            <span className="text-sm sm:text-base font-medium text-stone-500">
                              {formatKootScore(k.maxPoints, lang)}
                            </span>
                            {isNadiZero && (
                              <span
                                className={`ml-1 text-xs sm:text-sm font-bold ${
                                  isNadiParihar ? 'text-green-700' : 'text-red-600'
                                }`}
                              >
                                {isNadiParihar
                                  ? lang === 'ne'
                                    ? 'परिहार'
                                    : 'Cancelled'
                                  : lang === 'ne'
                                  ? 'दोष छ'
                                  : 'Dosha'}
                              </span>
                            )}
                          </div>
                        </button>

                        {isExpanded && (
                          <div className="px-5 pb-4 pt-1 bg-stone-50/70 text-xs sm:text-sm text-stone-700 space-y-1">
                            <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-stone-600 font-medium">
                              <span>
                                {lang === 'ne' ? 'वर:' : 'Groom:'} <strong className="text-stone-900">{k.boyValue}</strong>
                              </span>
                              <span>
                                {lang === 'ne' ? 'वधू:' : 'Bride:'} <strong className="text-stone-900">{k.girlValue}</strong>
                              </span>
                            </div>
                            <p className="text-stone-600 leading-relaxed">
                              {lang === 'ne' ? k.descriptionNe : k.descriptionEn}
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Manglik Dosha Card */}
              <div className="bg-white rounded-3xl border border-stone-200/70 shadow-sm px-5 py-4 flex items-center justify-between gap-3">
                <span className="text-base sm:text-lg font-semibold text-stone-900">
                  {lang === 'ne' ? 'माङ्गलिक दोष' : 'Manglik Dosha'}
                </span>
                <span
                  className={`text-sm sm:text-base font-bold ${
                    !milanResult.manglikAnalysis
                      ? 'text-stone-500'
                      : bothManglik || (!boyHasManglik && !girlHasManglik)
                      ? bothManglik
                        ? 'text-red-600'
                        : 'text-green-700'
                      : 'text-red-600'
                  }`}
                >
                  {manglikPairLabel}
                </span>
              </div>

              {/* Manglik Verdict Interpretation Line */}
              {milanResult.manglikAnalysis && manglikNoteNe && (
                <p
                  className={`px-1 text-sm sm:text-base font-medium leading-relaxed ${
                    bothManglik || neitherManglik ? 'text-green-700' : 'text-red-700'
                  }`}
                >
                  {lang === 'ne' ? manglikNoteNe : milanResult.manglikAnalysis.verdictEn}
                </p>
              )}

              {/* Subtle Extra Actions (Copy / Full Details — No Print button) */}
              <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setShowDetails((prev) => !prev)}
                  className="text-xs font-semibold text-orange-700 hover:text-orange-800 flex items-center gap-1 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>
                    {showDetails
                      ? lang === 'ne'
                        ? 'विस्तृत विवरण लुकाउनुहोस्'
                        : 'Hide Details'
                      : lang === 'ne'
                      ? 'विस्तृत विवरण र उपाय हेर्नुहोस्'
                      : 'View Details & Remedies'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyReport}
                  className="px-3 py-1.5 rounded-full bg-white border border-stone-300 hover:bg-stone-50 text-stone-700 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>
                    {copiedNotification
                      ? lang === 'ne'
                        ? 'कपी भयो'
                        : 'Copied'
                      : lang === 'ne'
                      ? 'कपी'
                      : 'Copy'}
                  </span>
                </button>
              </div>

              {showDetails && (
                <div className="bg-white rounded-3xl border border-stone-200/70 shadow-sm p-5 space-y-3 text-xs sm:text-sm text-stone-700">
                  <div>
                    <div className="font-bold text-stone-900 mb-0.5">
                      {lang === 'ne' ? 'भकूट सम्बन्ध' : 'Bhakoot Relation'}
                    </div>
                    <p>
                      {milanResult.bhakootRelation.nameNe} — {milanResult.bhakootRelation.descriptionNe}
                    </p>
                  </div>
                  <div>
                    <div className="font-bold text-stone-900 mb-0.5">
                      {lang === 'ne' ? 'नाडी विश्लेषण' : 'Nadi Analysis'}
                    </div>
                    <p>{milanResult.nadiAnalysis.impactNe}</p>
                  </div>
                  {milanResult.remediesNe.length > 0 && (
                    <div>
                      <div className="font-bold text-stone-900 mb-1">
                        {lang === 'ne' ? 'उपाय तथा परामर्श' : 'Remedies'}
                      </div>
                      <ul className="list-disc pl-5 space-y-1">
                        {milanResult.remediesNe.map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
