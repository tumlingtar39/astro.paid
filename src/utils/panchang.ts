// Accurate Astronomical Vedic Panchanga Utility for Nepal
// Supports dynamic date selection, AD to BS conversion, and precise 5 Limbs of Panchanga calculation.

import { Language, RashifalItem } from '../types';
import { ALL_RASHI_FORECASTS } from '../data/rashiForecasts';
import {
  calculateFullKundali,
  calculateJulianDay,
  calculateLahiriAyanamsa,
  calculatePlanetaryPositions,
  getSamvatsaraAtBirth,
  RASHI_NAMES,
} from './kundaliEngine';
import { convertADToBS, convertBSToAD, getDaysInBSMonth, NEPALI_MONTHS_EN, NEPALI_MONTHS_NE } from './nepaliCalendar';
import { NEPAL_77_DISTRICTS, WORLD_COUNTRIES, CityPreset } from './cityPresets';

export const NEPAL_STD_TZ_HOURS = 5.75; // UTC+05:45 (Nepal Standard Time)

export interface NstTimeConversion {
  formattedNe: string;
  formattedEn: string;
  dayShift: -1 | 0 | 1;
  dayShiftNe: string;
  dayShiftEn: string;
  targetDateIso: string;
}

export interface NstSyncDetail {
  localTzHours: number;
  localUtcLabel: string;
  nstUtcLabel: string;
  diffMinutesFromNst: number;
  diffLabelNe: string;
  diffLabelEn: string;
  isAbroad: boolean;
  sunriseNst: string;
  sunsetNst: string;
  abhijitNst: string;
  rahuKaalNst: string;
  tithiEndNst: string;
  nakshatraEndNst: string;
  nepalSunriseTithi: string;
  sunriseTithiMatchesNepal: boolean;
  ritualSyncNoteNe: string;
  ritualSyncNoteEn: string;
}

export interface ShubhaSaitDetail {
  shubhaBela: string;
  amritBela: string;
  labhaBela: string;
  vivahaSait: string;
  bratabandhaSait: string;
  grihaPraveshSait: string;
  pasniVyaparSait: string;
}

export interface PlanetaryTransitItem {
  id: string;
  nameNe: string;
  nameEn: string;
  symbol: string;
  rashiNe: string;
  rashiEn: string;
  rashiIndex: number;
  degreeStr: string;
  nakshatraNe: string;
  nakshatraPad: number;
  isRetrograde: boolean;
  isHighlight?: boolean;
}

export interface PanchangDetail {
  adDate: string; // e.g., "2026-08-07"
  englishDate: string; // e.g., "August 7, 2026"
  bsDateStr: string; // e.g., "२०८३ श्रावण २२ गते"
  bsYear: number;
  bsMonthName: string;
  bsDay: number;
  dayNameNe: string;
  dayNameEn: string;
  varaNe: string;
  vikramSamvat: string;
  nepalSamvat: string;
  shakaSamvat: string;
  samvatsara: string; // e.g. "रौद्र संवत्सर"
  solarMasa: string;
  chandraMasa: string;
  locationNameNe: string;
  locationDesc: string;
  paksha: string; // Shukla Paksha or Krishna Paksha
  ayana: string; // Uttarayana or Dakshinayana
  ritu: string; // Vasant, Grishma, Varsha, Sharad, Hemant, Shishir

  tithi: string;
  tithiNumber: number;
  tithiEndApprox: string;
  tithiEndsToday?: boolean;
  isExactMoment?: boolean;

  nakshatra: string;
  nakshatraPad: number;
  nakshatraEndApprox: string;

  yoga: string;
  karana: string;

  sunrise: string;
  sunset: string;
  moonrise: string;
  moonset: string;

  sunSign: string;
  moonSign: string;
  guruSign: string;
  mangalSign: string;
  budhaSign: string;
  shukraSign: string;
  shaniSign: string;
  rahuSign: string;
  ketuSign: string;
  planetaryTransits: PlanetaryTransitItem[];

  abhijitMuhurat: string;
  rahuKaal: string;
  yamaganda: string;
  gulikaiKaal: string;

  dishaShool: string;
  dishaShoolRemedy: string;

  shubhaSait: ShubhaSaitDetail;
  specialEvents: string[];
  nstSync: NstSyncDetail;
}

// Days of week
const DAYS_NE = ['आइतबार', 'सोमबार', 'मंगलबार', 'बुधबार', 'बिहीबार', 'शुक्रबार', 'शनिबार'];
const DAYS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

// Nepali Months
const BS_MONTHS_NE = [
  'बैशाख', 'जेठ', 'असार', 'श्रावण', 'भदौ', 'आश्विन', 
  'कार्तिक', 'मंसिर', 'पुष', 'माघ', 'फागुन', 'चैत'
];

// Devanagari digits helper
export function toDevanagariDigits(num: number | string): string {
  const devDigits = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];
  return String(num).replace(/\d/g, (d) => devDigits[parseInt(d, 10)]);
}

// Convert AD Date to BS Date using exact Nepali Calendar lookup table
export function convertADtoBS(date: Date): { year: number; month: number; day: number; monthName: string; formatted: string } {
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();
  const bs = convertADToBS(y, m, d);
  const monthName = NEPALI_MONTHS_NE[(bs.month || 1) - 1] || BS_MONTHS_NE[(bs.month || 1) - 1] || 'बैशाख';
  const formatted = `${toDevanagariDigits(bs.year)} ${monthName} ${toDevanagariDigits(bs.day)} गते`;
  return {
    year: bs.year,
    month: bs.month,
    day: bs.day,
    monthName,
    formatted,
  };
}

export function getSamvatsaraName(bsYear: number): string {
  const s = getSamvatsaraAtBirth(bsYear);
  return `${s.ne} (${s.en})`;
}

export interface LocationConfig {
  key: string;
  nameNe: string;
  nameEn: string;
  districtNe: string;
  districtEn: string;
  provinceNe: string;
  provinceEn: string;
  countryNe: string;
  countryEn: string;
  tz: number;
  isInternational: boolean;
  category: 'nepal' | 'india' | 'gulf' | 'world';
  minOffset: number;
  lat: number;
  lon: number;
  desc: string;
}

export function formatUtcOffsetLabel(tzHours: number): string {
  const sign = tzHours >= 0 ? '+' : '-';
  const absMins = Math.round(Math.abs(tzHours) * 60);
  const hh = String(Math.floor(absMins / 60)).padStart(2, '0');
  const mm = String(absMins % 60).padStart(2, '0');
  return `UTC${sign}${hh}:${mm}`;
}

export function formatTimeDiffFromNst(localTzHours: number): {
  diffMinutes: number;
  labelNe: string;
  labelEn: string;
} {
  const diffMinutes = Math.round((localTzHours - NEPAL_STD_TZ_HOURS) * 60);
  if (diffMinutes === 0) {
    return {
      diffMinutes: 0,
      labelNe: 'नेपाल मानक समय (NST +०५:४५) सँग पूर्ण समक्रमित',
      labelEn: 'Aligned directly with Nepal Standard Time (NST UTC+05:45)',
    };
  }
  const absM = Math.abs(diffMinutes);
  const hrs = Math.floor(absM / 60);
  const mins = absM % 60;
  const isAhead = diffMinutes > 0;

  const partsNe: string[] = [];
  if (hrs > 0) partsNe.push(`${toDevanagariDigits(hrs)} घण्टा`);
  if (mins > 0) partsNe.push(`${toDevanagariDigits(mins)} मिनेट`);
  const spanNe = partsNe.join(' ');

  const partsEn: string[] = [];
  if (hrs > 0) partsEn.push(`${hrs} hr${hrs > 1 ? 's' : ''}`);
  if (mins > 0) partsEn.push(`${mins} min${mins > 1 ? 's' : ''}`);
  const spanEn = partsEn.join(' ');

  return {
    diffMinutes,
    labelNe: isAhead
      ? `नेपाल समय भन्दा ${spanNe} छिटो (+${toDevanagariDigits(String(hrs).padStart(2, '0'))}:${toDevanagariDigits(String(mins).padStart(2, '0'))})`
      : `नेपाल समय भन्दा ${spanNe} ढिलो (-${toDevanagariDigits(String(hrs).padStart(2, '0'))}:${toDevanagariDigits(String(mins).padStart(2, '0'))})`,
    labelEn: isAhead ? `${spanEn} ahead of Nepal (NST)` : `${spanEn} behind Nepal (NST)`,
  };
}

function parseClockTimeToMinutes(timeStr: string): number | null {
  const devMap: Record<string, string> = {
    '०': '0', '१': '1', '२': '2', '३': '3', '४': '4',
    '५': '5', '६': '6', '७': '7', '८': '8', '९': '9',
  };
  const ascii = String(timeStr || '').replace(/[०-९]/g, (c) => devMap[c] || c);
  const match = ascii.match(/(\d{1,2}):(\d{2})(?:\s*(AM|PM|पूर्वाह्न|अपराह्न|रात्रि|बिहानी))?/i);
  if (!match) return null;
  let h = parseInt(match[1], 10);
  const m = parseInt(match[2], 10);
  const mer = (match[3] || '').toUpperCase();
  if ((mer === 'PM' || mer === 'अपराह्न' || mer === 'रात्रि') && h < 12) h += 12;
  if ((mer === 'AM' || mer === 'पूर्वाह्न' || mer === 'बिहानी') && h === 12) h = 0;
  if (h < 0 || h > 23 || m < 0 || m > 59) return null;
  return h * 60 + m;
}

function formatMinutesClock(totalMins: number, devanagari: boolean): string {
  const adjusted = ((Math.round(totalMins) % 1440) + 1440) % 1440;
  const h = Math.floor(adjusted / 60);
  const m = adjusted % 60;
  const period = h >= 12 ? 'PM' : 'AM';
  const displayH = h % 12 || 12;
  const hh = String(displayH).padStart(2, '0');
  const mm = String(m).padStart(2, '0');
  return devanagari ? `${toDevanagariDigits(hh)}:${toDevanagariDigits(mm)} ${period}` : `${hh}:${mm} ${period}`;
}

export function convertTimeBetweenZones(
  timeStrOrMinutes: string | number,
  fromTzHours: number,
  toTzHours: number,
  baseDate: Date = new Date()
): NstTimeConversion {
  const isoBase = `${baseDate.getFullYear()}-${String(baseDate.getMonth() + 1).padStart(2, '0')}-${String(baseDate.getDate()).padStart(2, '0')}`;
  const mins = typeof timeStrOrMinutes === 'number'
    ? timeStrOrMinutes
    : parseClockTimeToMinutes(timeStrOrMinutes);

  if (mins === null || Number.isNaN(mins)) {
    const raw = String(timeStrOrMinutes || '');
    return {
      formattedNe: raw,
      formattedEn: raw,
      dayShift: 0,
      dayShiftNe: '',
      dayShiftEn: '',
      targetDateIso: isoBase,
    };
  }

  const deltaMins = Math.round((toTzHours - fromTzHours) * 60);
  const rawTotal = Math.round(mins + deltaMins);
  const dayShiftRaw = Math.floor(rawTotal / 1440);
  const dayShift: -1 | 0 | 1 = dayShiftRaw < 0 ? -1 : dayShiftRaw > 0 ? 1 : 0;

  const shiftedDate = new Date(baseDate);
  shiftedDate.setDate(shiftedDate.getDate() + dayShiftRaw);
  const targetDateIso = `${shiftedDate.getFullYear()}-${String(shiftedDate.getMonth() + 1).padStart(2, '0')}-${String(shiftedDate.getDate()).padStart(2, '0')}`;

  const dayShiftNe = dayShift === -1 ? ' (अघिल्लो दिन)' : dayShift === 1 ? ' (अर्को दिन)' : '';
  const dayShiftEn = dayShift === -1 ? ' (Prev Day)' : dayShift === 1 ? ' (Next Day)' : '';

  return {
    formattedNe: `${formatMinutesClock(rawTotal, true)}${dayShiftNe}`,
    formattedEn: `${formatMinutesClock(rawTotal, false)}${dayShiftEn}`,
    dayShift,
    dayShiftNe,
    dayShiftEn,
    targetDateIso,
  };
}

export function convertTimeRangeBetweenZones(
  rangeStr: string,
  fromTzHours: number,
  toTzHours: number,
  baseDate: Date = new Date()
): string {
  const cleaned = String(rangeStr || '').replace(/\s*\([^)]*\)\s*/g, '').trim();
  const parts = cleaned.split(/\s*-\s*/);
  if (parts.length !== 2) {
    return convertTimeBetweenZones(cleaned, fromTzHours, toTzHours, baseDate).formattedNe;
  }
  const start = convertTimeBetweenZones(parts[0], fromTzHours, toTzHours, baseDate);
  const end = convertTimeBetweenZones(parts[1], fromTzHours, toTzHours, baseDate);
  if (start.dayShift !== 0 && start.dayShift === end.dayShift) {
    const startNoTag = start.formattedNe.replace(start.dayShiftNe, '');
    return `${startNoTag} - ${end.formattedNe}`;
  }
  return `${start.formattedNe} - ${end.formattedNe}`;
}

function buildDistrictLocationConfig(d: CityPreset): LocationConfig {
  const key = d.districtEn || d.nameEn;
  const minOffset = Math.round((85.3240 - d.lon) * 4);
  const provinceNe = d.provinceNe || 'नेपाल';
  let desc = provinceNe;
  if (key === 'Kathmandu') {
    desc = 'नेपाल केन्द्रीय मानक समय';
  } else if (minOffset < 0) {
    desc = `${provinceNe} (सूर्योदय ${toDevanagariDigits(Math.abs(minOffset))} मिनेट अघि)`;
  } else if (minOffset > 0) {
    desc = `${provinceNe} (सूर्योदय ${toDevanagariDigits(minOffset)} मिनेट पछि)`;
  }

  return {
    key,
    nameNe: d.nameNe,
    nameEn: d.nameEn,
    districtNe: d.districtNe || d.nameNe,
    districtEn: d.districtEn || d.nameEn,
    provinceNe,
    provinceEn: d.provinceEn || 'Nepal',
    countryNe: d.countryNe || 'नेपाल',
    countryEn: d.countryEn || 'Nepal',
    tz: d.tz,
    isInternational: false,
    category: 'nepal',
    minOffset,
    lat: d.lat,
    lon: d.lon,
    desc,
  };
}

function buildInternationalLocationConfig(d: CityPreset): LocationConfig {
  const tzLabel = formatUtcOffsetLabel(d.tz);
  const diff = formatTimeDiffFromNst(d.tz);
  const cat: LocationConfig['category'] =
    d.category === 'india' ? 'india' : d.category === 'gulf' ? 'gulf' : 'world';
  return {
    key: d.nameEn,
    nameNe: d.nameNe,
    nameEn: d.nameEn,
    districtNe: d.countryNe,
    districtEn: d.countryEn,
    provinceNe: d.countryNe,
    provinceEn: d.countryEn,
    countryNe: d.countryNe,
    countryEn: d.countryEn,
    tz: d.tz,
    isInternational: true,
    category: cat,
    minOffset: Math.round((NEPAL_STD_TZ_HOURS - d.tz) * 60),
    lat: d.lat,
    lon: d.lon,
    desc: `${tzLabel} • ${diff.labelNe}`,
  };
}

// All 77 Districts of Nepal for Panchanga calculation
export const PANCHANG_77_DISTRICTS: LocationConfig[] = NEPAL_77_DISTRICTS.map(buildDistrictLocationConfig);

// International Cities & Countries (India, Gulf, Europe, North America, East Asia, Australia)
export const PANCHANG_INTERNATIONAL_LOCATIONS: LocationConfig[] = WORLD_COUNTRIES.map(buildInternationalLocationConfig);

export const PANCHANG_INTERNATIONAL_GROUPS: {
  groupKey: string;
  groupNe: string;
  groupEn: string;
  locations: LocationConfig[];
}[] = [
  {
    groupKey: 'gulf',
    groupNe: 'खाडी तथा मध्यपूर्व (Gulf & Middle East)',
    groupEn: 'Gulf & Middle East',
    locations: PANCHANG_INTERNATIONAL_LOCATIONS.filter((l) => l.category === 'gulf'),
  },
  {
    groupKey: 'india',
    groupNe: 'भारतका प्रमुख शहरहरू (India)',
    groupEn: 'India',
    locations: PANCHANG_INTERNATIONAL_LOCATIONS.filter((l) => l.category === 'india'),
  },
  {
    groupKey: 'world',
    groupNe: 'विदेश / अन्तर्राष्ट्रिय शहरहरू (USA, UK, Europe, Australia, Asia)',
    groupEn: 'International (USA, UK, Europe, Australia, Asia)',
    locations: PANCHANG_INTERNATIONAL_LOCATIONS.filter((l) => l.category === 'world'),
  },
];

export const PANCHANG_ALL_LOCATIONS: LocationConfig[] = [
  ...PANCHANG_77_DISTRICTS,
  ...PANCHANG_INTERNATIONAL_LOCATIONS,
];

export const PANCHANG_PROVINCE_GROUPS: {
  provinceNe: string;
  provinceEn: string;
  districts: LocationConfig[];
}[] = Array.from(
  PANCHANG_77_DISTRICTS.reduce((map, dist) => {
    const existing = map.get(dist.provinceNe);
    if (existing) {
      existing.districts.push(dist);
    } else {
      map.set(dist.provinceNe, {
        provinceNe: dist.provinceNe,
        provinceEn: dist.provinceEn,
        districts: [dist],
      });
    }
    return map;
  }, new Map<string, { provinceNe: string; provinceEn: string; districts: LocationConfig[] }>()).values()
);

const DISTRICT_CONFIG_BY_KEY: { [key: string]: LocationConfig } = PANCHANG_77_DISTRICTS.reduce(
  (acc, item) => {
    acc[item.key] = item;
    return acc;
  },
  {} as { [key: string]: LocationConfig }
);

const INTL_CONFIG_BY_KEY: { [key: string]: LocationConfig } = PANCHANG_INTERNATIONAL_LOCATIONS.reduce(
  (acc, item) => {
    acc[item.key] = item;
    return acc;
  },
  {} as { [key: string]: LocationConfig }
);

// Location configurations: All 77 districts + International + backwards-compatible city keys
export const LOCATION_CONFIGS: { [key: string]: LocationConfig } = {
  ...DISTRICT_CONFIG_BY_KEY,
  ...INTL_CONFIG_BY_KEY,
  Pokhara: { ...DISTRICT_CONFIG_BY_KEY.Kaski, key: 'Pokhara', nameNe: 'पोखरा (कास्की)', nameEn: 'Pokhara (Kaski)' },
  Biratnagar: { ...DISTRICT_CONFIG_BY_KEY.Morang, key: 'Biratnagar', nameNe: 'विराटनगर (मोरङ)', nameEn: 'Biratnagar (Morang)' },
  Janakpur: { ...DISTRICT_CONFIG_BY_KEY.Dhanusha, key: 'Janakpur', nameNe: 'जनकपुर (धनुषा)', nameEn: 'Janakpur (Dhanusha)' },
  Butwal: { ...DISTRICT_CONFIG_BY_KEY.Rupandehi, key: 'Butwal', nameNe: 'बुटवल (रूपन्देही)', nameEn: 'Butwal (Rupandehi)' },
  Dhangadhi: { ...DISTRICT_CONFIG_BY_KEY.Kailali, key: 'Dhangadhi', nameNe: 'धनगढी (कैलाली)', nameEn: 'Dhangadhi (Kailali)' },
};

export function resolvePanchangLocation(
  locationName: string = 'Kathmandu',
  customTzOffsetHours?: number
): LocationConfig {
  const applyTzOverride = (loc: LocationConfig): LocationConfig => {
    if (
      typeof customTzOffsetHours === 'number' &&
      !Number.isNaN(customTzOffsetHours) &&
      customTzOffsetHours >= -12 &&
      customTzOffsetHours <= 14 &&
      Math.abs(customTzOffsetHours - loc.tz) > 0.001
    ) {
      const tzLabel = formatUtcOffsetLabel(customTzOffsetHours);
      const diff = formatTimeDiffFromNst(customTzOffsetHours);
      return {
        ...loc,
        tz: customTzOffsetHours,
        isInternational: Math.abs(customTzOffsetHours - NEPAL_STD_TZ_HOURS) > 0.01 || loc.isInternational,
        desc: `${tzLabel} • ${diff.labelNe}`,
      };
    }
    return loc;
  };

  const trimmed = (locationName || '').trim();
  if (trimmed && LOCATION_CONFIGS[trimmed]) {
    return applyTzOverride(LOCATION_CONFIGS[trimmed]);
  }

  const lower = trimmed.toLowerCase();
  if (lower) {
    const aliasMatch = Object.values(LOCATION_CONFIGS).find(
      (loc) =>
        loc.key.toLowerCase() === lower ||
        loc.districtEn.toLowerCase() === lower ||
        loc.districtNe === trimmed ||
        loc.nameEn.toLowerCase() === lower ||
        loc.nameNe === trimmed
    );
    if (aliasMatch) return applyTzOverride(aliasMatch);

    const partialMatch = PANCHANG_ALL_LOCATIONS.find(
      (loc) =>
        loc.districtEn.toLowerCase().includes(lower) ||
        loc.nameEn.toLowerCase().includes(lower) ||
        loc.countryEn.toLowerCase().includes(lower) ||
        loc.districtNe.includes(trimmed) ||
        loc.nameNe.includes(trimmed) ||
        loc.countryNe.includes(trimmed)
    );
    if (partialMatch) return applyTzOverride(partialMatch);
  }

  return applyTzOverride(LOCATION_CONFIGS.Kathmandu);
}

const IANA_CITY_HINTS: Array<{ pattern: RegExp; query: string }> = [
  { pattern: /Asia\/Kathmandu|Asia\/Katmandu/i, query: 'Kathmandu' },
  { pattern: /Asia\/Kolkata|Asia\/Calcutta/i, query: 'New Delhi' },
  { pattern: /Asia\/Dubai/i, query: 'Dubai' },
  { pattern: /Asia\/Qatar/i, query: 'Doha' },
  { pattern: /Asia\/Riyadh/i, query: 'Riyadh' },
  { pattern: /Asia\/Kuwait/i, query: 'Kuwait' },
  { pattern: /Asia\/Bahrain/i, query: 'Manama' },
  { pattern: /Asia\/Muscat/i, query: 'Muscat' },
  { pattern: /Asia\/Tokyo/i, query: 'Tokyo' },
  { pattern: /Asia\/Seoul/i, query: 'Seoul' },
  { pattern: /Asia\/Singapore/i, query: 'Singapore' },
  { pattern: /Asia\/Kuala_Lumpur/i, query: 'Kuala Lumpur' },
  { pattern: /Asia\/Bangkok/i, query: 'Bangkok' },
  { pattern: /Asia\/Hong_Kong/i, query: 'Hong Kong' },
  { pattern: /Australia\/Sydney/i, query: 'Sydney' },
  { pattern: /Australia\/Melbourne/i, query: 'Melbourne' },
  { pattern: /Australia\/Brisbane/i, query: 'Brisbane' },
  { pattern: /Australia\/Perth/i, query: 'Perth' },
  { pattern: /Australia\/Adelaide/i, query: 'Adelaide' },
  { pattern: /Pacific\/Auckland/i, query: 'Auckland' },
  { pattern: /Europe\/London/i, query: 'London' },
  { pattern: /Europe\/Paris/i, query: 'Paris' },
  { pattern: /Europe\/Berlin/i, query: 'Berlin' },
  { pattern: /America\/New_York/i, query: 'New York' },
  { pattern: /America\/Chicago/i, query: 'Chicago' },
  { pattern: /America\/Denver/i, query: 'Denver' },
  { pattern: /America\/Los_Angeles/i, query: 'Los Angeles' },
  { pattern: /America\/Toronto/i, query: 'Toronto' },
  { pattern: /America\/Vancouver/i, query: 'Vancouver' },
];

export function detectBrowserTimezoneSync(referenceDate: Date = new Date()): {
  locationKey: string;
  tzHours: number;
  ianaTimeZone: string;
  matchedLocation: LocationConfig;
} {
  let tzHours = NEPAL_STD_TZ_HOURS;
  let ianaTimeZone = 'Asia/Kathmandu';

  try {
    tzHours = -(referenceDate.getTimezoneOffset() / 60);
    const resolved = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (resolved) ianaTimeZone = resolved;
  } catch {
    tzHours = NEPAL_STD_TZ_HOURS;
  }

  for (const hint of IANA_CITY_HINTS) {
    if (hint.pattern.test(ianaTimeZone)) {
      const matched = resolvePanchangLocation(hint.query, tzHours);
      return {
        locationKey: matched.key,
        tzHours,
        ianaTimeZone,
        matchedLocation: matched,
      };
    }
  }

  // Fallback: pick location with closest UTC offset
  if (Math.abs(tzHours - NEPAL_STD_TZ_HOURS) < 0.05) {
    const ktm = resolvePanchangLocation('Kathmandu', tzHours);
    return { locationKey: ktm.key, tzHours, ianaTimeZone, matchedLocation: ktm };
  }

  let bestLoc = PANCHANG_INTERNATIONAL_LOCATIONS[0];
  let bestDiff = Infinity;
  for (const loc of PANCHANG_ALL_LOCATIONS) {
    const diff = Math.abs(loc.tz - tzHours);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestLoc = loc;
    }
  }
  const matched = resolvePanchangLocation(bestLoc.key, tzHours);
  return {
    locationKey: matched.key,
    tzHours,
    ianaTimeZone,
    matchedLocation: matched,
  };
}

// Astronomical Panchanga Calculation powered by kundaliEngine (astronomy-engine)
export function getAstronomicalPanchang(
  targetDate: Date,
  locationName: string = 'Kathmandu',
  customTzOffsetHours?: number,
  exactMoment: boolean = false
): PanchangDetail {
  const locConfig = resolvePanchangLocation(locationName, customTzOffsetHours);
  const effectiveTz = locConfig.tz;

  const rawDate = new Date(targetDate);
  const wallDate = exactMoment
    ? new Date(rawDate.getTime() + effectiveTz * 3600 * 1000)
    : rawDate;

  if (!exactMoment) {
    wallDate.setHours(12, 0, 0, 0);
  }

  const yyyy = exactMoment ? wallDate.getUTCFullYear() : wallDate.getFullYear();
  const mmNum = (exactMoment ? wallDate.getUTCMonth() : wallDate.getMonth()) + 1;
  const ddNum = exactMoment ? wallDate.getUTCDate() : wallDate.getDate();
  const mm = String(mmNum).padStart(2, '0');
  const dd = String(ddNum).padStart(2, '0');
  const adDateIso = `${yyyy}-${mm}-${dd}`;
  const birthTimeStr = exactMoment
    ? `${String(wallDate.getUTCHours()).padStart(2, '0')}:${String(wallDate.getUTCMinutes()).padStart(2, '0')}`
    : '06:30';

  const dayIndex = exactMoment ? wallDate.getUTCDay() : wallDate.getDay(); // 0 = Sun, 6 = Sat
  const dayNameNe = DAYS_NE[dayIndex];
  const dayNameEn = DAYS_EN[dayIndex];

  const bsRaw = convertADToBS(yyyy, mmNum, ddNum);
  const bsMonthName = NEPALI_MONTHS_NE[(bsRaw.month || 1) - 1] || BS_MONTHS_NE[(bsRaw.month || 1) - 1] || 'बैशाख';
  const bs = {
    year: bsRaw.year,
    month: bsRaw.month,
    day: bsRaw.day,
    monthName: bsMonthName,
    formatted: `${toDevanagariDigits(bsRaw.year)} ${bsMonthName} ${toDevanagariDigits(bsRaw.day)} गते`,
  };
  const date = new Date(yyyy, mmNum - 1, ddNum, 12, 0, 0);

  // Full astronomical Panchanga & Planetary positions (either live exactMoment OR 06:30 sunrise morning)
  const kundali = calculateFullKundali({
    name: 'दैनिक पञ्चाङ्ग',
    gender: 'other',
    birthDate: adDateIso,
    birthTime: birthTimeStr,
    birthPlace: locConfig.nameNe,
    latitude: locConfig.lat,
    longitude: locConfig.lon,
    timezone: effectiveTz,
    houseSystem: 'whole_sign',
    nodeType: 'true',
  });

  const kp = kundali.panchanga;
  const samvatsara = kp.samvatsaraNe
    ? `${kp.samvatsaraNe} (${getSamvatsaraAtBirth(kp.vikramYear || bs.year).en})`
    : getSamvatsaraName(bs.year);
  const varaNe = kp.varaNe || dayNameNe;

  // Map 9 Grahas (Sun, Moon, Guru, Mars, Mercury, Venus, Saturn, Rahu, Ketu)
  const planetOrder: { id: string; symbol: string; isHighlight?: boolean }[] = [
    { id: 'sun', symbol: '☀️', isHighlight: true },
    { id: 'moon', symbol: '🌕', isHighlight: true },
    { id: 'jupiter', symbol: '🪐', isHighlight: true },
    { id: 'mars', symbol: '🔴' },
    { id: 'mercury', symbol: '🟢' },
    { id: 'venus', symbol: '⚪' },
    { id: 'saturn', symbol: '⚫' },
    { id: 'rahu', symbol: '☊' },
    { id: 'ketu', symbol: '☋' },
  ];

  const planetaryTransits: PlanetaryTransitItem[] = planetOrder
    .map((spec) => {
      const pos = kundali.planetPositions.find((p) => p.id === spec.id);
      if (!pos) return null;
      const rInfo = RASHI_NAMES[pos.rashiIndex] || RASHI_NAMES[0];
      return {
        id: pos.id,
        nameNe: pos.nameNe,
        nameEn: pos.nameEn,
        symbol: spec.symbol,
        rashiNe: pos.rashiNe,
        rashiEn: rInfo.en,
        rashiIndex: pos.rashiIndex,
        degreeStr: pos.degreeStr,
        nakshatraNe: pos.nakshatraNe,
        nakshatraPad: pos.pad || 1,
        isRetrograde: Boolean(pos.isRetrograde),
        isHighlight: spec.isHighlight,
      } as PlanetaryTransitItem;
    })
    .filter(Boolean) as PlanetaryTransitItem[];

  const getSignLabel = (planetId: string): string => {
    const tr = planetaryTransits.find((t) => t.id === planetId);
    if (!tr) return 'मेष (Aries)';
    return `${tr.rashiNe} (${tr.rashiEn})${tr.isRetrograde ? ' · वक्री' : ''}`;
  };

  const sunSign = getSignLabel('sun');
  const moonSign = getSignLabel('moon');
  const guruSign = getSignLabel('jupiter');
  const mangalSign = getSignLabel('mars');
  const budhaSign = getSignLabel('mercury');
  const shukraSign = getSignLabel('venus');
  const shaniSign = getSignLabel('saturn');
  const rahuSign = getSignLabel('rahu');
  const ketuSign = getSignLabel('ketu');

  const paksha = kp.pakshaNe
    ? `${kp.pakshaNe} (${kp.pakshaNe.includes('कृष्ण') ? 'Krishna Paksha' : 'Shukla Paksha'})`
    : 'शुक्ल पक्ष (Shukla Paksha)';

  const tithiIndex = Math.max(0, (kp.tithiIndex || 1) - 1);
  const tithiName = kp.tithiNe || 'प्रतिपदा';
  const activeEndsToday =
    typeof kp.activeTithiEndsToday === 'boolean' ? kp.activeTithiEndsToday : undefined;
  const rawActiveEnd = kp.activeTithiTransitionTime || kp.tithiTransitionTime || 'राति/पर';
  const formattedTithiEnd = exactMoment
    ? activeEndsToday
      ? rawActiveEnd
      : rawActiveEnd !== '—' && rawActiveEnd !== 'राति/पर'
        ? `भोलि ${rawActiveEnd}`
        : 'राति/पर'
    : kp.tithiTransitionTime || 'राति/पर';
  const nakshatraName = kp.nakshatraNe || 'अश्विनी';
  const nakshatraPad = kp.nakshatraPad || 1;
  const formattedNakEnd = kp.nakshatraTransitionTime || 'राति/पर';
  const yogaName = kp.yogaNe || 'विष्कुम्भ';
  const karanaName = kp.karanaNe || 'बव';

  // Sunrise & Sunset from kundaliEngine (exact Astronomy SearchRiseSet)
  const sunriseStr = kp.sunrise || '०६:०० AM';
  const sunsetStr = kp.sunset || '०६:१५ PM';

  // Compute approximate sunrise minutes for muhurat windows
  const parseDevTimeToMin = (str: string, fallback: number): number => {
    const devMap: Record<string, string> = {
      '०': '0', '१': '1', '२': '2', '३': '3', '४': '4',
      '५': '5', '६': '6', '७': '7', '८': '8', '९': '9',
    };
    const ascii = str.replace(/[०-९]/g, (c) => devMap[c] || c);
    const m = ascii.match(/(\d{1,2}):(\d{2})/);
    if (!m) return fallback;
    let h = parseInt(m[1], 10);
    const min = parseInt(m[2], 10);
    if (ascii.includes('PM') && h < 12) h += 12;
    if (ascii.includes('AM') && h === 12) h = 0;
    return h * 60 + min;
  };

  const sunriseMin = parseDevTimeToMin(sunriseStr, 360);
  const sunsetMin = parseDevTimeToMin(sunsetStr, 1095);

  const formatTime = (mins: number) => {
    const adjusted = ((Math.round(mins) % 1440) + 1440) % 1440;
    const h = Math.floor(adjusted / 60);
    const m = adjusted % 60;
    const period = h >= 12 ? 'PM' : 'AM';
    const displayH = h % 12 || 12;
    return `${toDevanagariDigits(displayH)}:${toDevanagariDigits(m < 10 ? '0' + m : m)} ${period}`;
  };

  const moonriseStr = formatTime((sunriseMin + (tithiIndex * 48) + 60) % 1440);
  const moonsetStr = formatTime((sunriseMin + (tithiIndex * 48) + 780) % 1440);

  // Rahu Kaal timing by weekday
  const rahuOctants = [8, 2, 7, 5, 6, 4, 3]; // Sun to Sat
  const octant = rahuOctants[dayIndex];
  const dayLength = Math.max(600, sunsetMin - sunriseMin);
  const octantLen = dayLength / 8;
  const rahuStartMins = Math.floor(sunriseMin + (octant - 1) * octantLen);
  const rahuEndMins = Math.floor(sunriseMin + octant * octantLen);
  const rahuKaalStr = `${formatTime(rahuStartMins)} - ${formatTime(rahuEndMins)} (अशुभ समय)`;

  // Abhijit Muhurat
  const midday = sunriseMin + dayLength / 2;
  const abhijitStart = Math.floor(midday - 24);
  const abhijitEnd = Math.floor(midday + 24);
  const abhijitStr = `${formatTime(abhijitStart)} - ${formatTime(abhijitEnd)} (अति शुभ मुहूर्त)`;

  // Yamaganda
  const yamaOctants = [5, 4, 3, 2, 1, 7, 6];
  const yamaOct = yamaOctants[dayIndex];
  const yamaStart = Math.floor(sunriseMin + (yamaOct - 1) * octantLen);
  const yamaEnd = Math.floor(sunriseMin + yamaOct * octantLen);
  const yamagandaStr = `${formatTime(yamaStart)} - ${formatTime(yamaEnd)}`;

  // Choghadiya / Shubha Bela windows
  const shubhaBela = `${formatTime(sunriseMin + 90)} - ${formatTime(sunriseMin + 180)}`;
  const amritBela = `${formatTime(sunriseMin + 270)} - ${formatTime(sunriseMin + 360)}`;
  const labhaBela = `${formatTime(sunriseMin + 450)} - ${formatTime(sunriseMin + 540)}`;

  const isAuspiciousTithi = [1, 2, 4, 6, 9, 10, 12].includes(tithiIndex % 15);
  const isAuspiciousDay = [0, 1, 3, 4, 5].includes(dayIndex);

  const vivahaSait = (isAuspiciousTithi && isAuspiciousDay)
    ? `आज लगन तथा विवाह समारोहका लागि शुभ साईत उत्तम छ। (अभिजित्: ${formatTime(abhijitStart)} - ${formatTime(abhijitEnd)})`
    : `आज विवाहका लागि नक्षत्र/तारा मिलाएर गुरु-पुरोहितको परामर्श बमोजिम कार्य गर्नुहोला।`;

  const bratabandhaSait = (isAuspiciousDay)
    ? `आज चूडाकर्म, व्रतबन्ध तथा मन्त्र दीक्षाका लागि शुभ समय छ (अमृत बेला: ${amritBela})।`
    : `आज व्रतबन्धको लागि सामान्य समय, गुरु पूजा र शान्ति पाठ गर्नु शुभ रहनेछ।`;

  const grihaPraveshSait = (tithiIndex % 15 !== 3 && tithiIndex % 15 !== 8 && dayIndex !== 2)
    ? `नयाँ घर प्रवेश, वास्तु पूजा तथा जग पूजाको लागि आज शुभ साईत छ।`
    : `गृहप्रवेशका लागि शान्ति कर्म गरी अभिजित् मुहूर्त प्रयोग गर्नुहोला।`;

  const pasniVyaparSait = `पास्नी (अन्नप्राशन), व्यापार शुभारम्भ, नयाँ गाडी खरिद तथा यात्राका लागि लाभ बेला (${labhaBela}) शुभ छ।`;

  const dishaShools = ['पश्चिम (West)', 'पूर्व (East)', 'उत्तर (North)', 'उत्तर (North)', 'दक्षिण (South)', 'पश्चिम (West)', 'पूर्व (East)'];
  const remedies = [
    'दलिया वा दही खाएर यात्रा सुरु गर्नुहोला।',
    'दूध पिएर वा ऐना हेरेर प्रस्थान गर्नुहोला।',
    'गुड वा धनियाँ खाएर यात्रा गर्नुहोला।',
    'तिल वा मकै खाएर प्रस्थान गर्नुहोला।',
    'तोरी वा जिरा खाएर प्रस्थान गर्नुहोला।',
    'जौ वा दही-घिउ सेवन गरी प्रस्थान गर्नुहोला।',
    'अदुवा वा तेल सेवन गरी प्रस्थान गर्नुहोला।'
  ];
  const dishaShool = dishaShools[dayIndex];
  const dishaShoolRemedy = remedies[dayIndex];

  const ayana = kp.ayanaNe
    ? `${kp.ayanaNe} (${kp.ayanaNe === 'उत्तरायण' ? 'Uttarayana' : 'Dakshinayana'})`
    : 'उत्तरायण (Uttarayana)';
  const ritu = kp.rituNe || 'वसन्त';

  const specialEvents: string[] = [];
  if (tithiIndex === 10 || tithiIndex === 25) {
    specialEvents.push('आज एकादशी व्रत महात्म्य - श्री हरि विष्णु उपासना');
  } else if (tithiIndex === 14) {
    specialEvents.push('आज श्री सत्यनारायण व्रत तथा पूर्णिमा विशेष पूजा');
  } else if (tithiIndex === 29) {
    specialEvents.push('आज औंसी / अमावास्या - पितृ तर्पण तथा दान पुण्य');
  } else if (tithiIndex === 3 || tithiIndex === 18) {
    specialEvents.push('आज सङ्कष्टी श्री गणेश चतुर्थी व्रत');
  } else if (dayIndex === 1) {
    specialEvents.push('आज सोमबारी व्रत - भगवान् शिवजीको विशेष जल तथा बेलपत्र अर्पण');
  } else if (dayIndex === 5) {
    specialEvents.push('आज शुक्रबारी व्रत - श्री महालक्ष्मी आराधना');
  } else if (dayIndex === 2) {
    specialEvents.push('आज भौमव्रत - श्री हनुमान जी र मङ्गल ग्रह मन्त्र जप');
  } else if (dayIndex === 4) {
    specialEvents.push('आज गुरुवारी व्रत - श्री गुरु बृहस्पति र भगवान् विष्णु पूजन');
  } else {
    specialEvents.push(`${nakshatraName} नक्षत्र योग - नित्य शुभ कर्म र देव पूजनका लागि उत्तम`);
  }

  specialEvents.push(`गुरु गोचर: ${guruSign} | सूर्य गोचर: ${sunSign}`);
  specialEvents.push(`${yogaName} योग र ${karanaName} करण`);

  const monthNamesEn = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const englishDateStr = `${monthNamesEn[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;

  const isAbroad = locConfig.isInternational || Math.abs(effectiveTz - NEPAL_STD_TZ_HOURS) > 0.01;
  let nepalSunriseTithi = tithiName;
  if (isAbroad) {
    const ktmRef = LOCATION_CONFIGS.Kathmandu;
    const nepalKundali = calculateFullKundali({
      name: 'नेपाल मानक तुलना',
      gender: 'other',
      birthDate: adDateIso,
      birthTime: '06:30',
      birthPlace: ktmRef.nameNe,
      latitude: ktmRef.lat,
      longitude: ktmRef.lon,
      timezone: NEPAL_STD_TZ_HOURS,
      houseSystem: 'whole_sign',
      nodeType: 'true',
    });
    nepalSunriseTithi = nepalKundali.panchanga.tithiNe || tithiName;
  }

  const sunriseTithiMatchesNepal = nepalSunriseTithi === tithiName;
  const diffInfo = formatTimeDiffFromNst(effectiveTz);

  const ritualSyncNoteNe = !isAbroad
    ? 'तपाईँ नेपाल मानक समय (NST +०५:४५) अनुसार स्थानीय सूर्योदय र मुहूर्त हेर्दै हुनुहुन्छ।'
    : sunriseTithiMatchesNepal
      ? `विदेश (${locConfig.nameNe}) र नेपाल दुवै स्थानमा आज सूर्योदय तिथि "${tithiName}" समान छ। पूजा तथा व्रत स्थानीय सूर्योदय र तलको रूपान्तरित मुहूर्त अनुसार गर्नुहोस्।`
      : `ध्यान दिनुहोस्: समय क्षेत्र अन्तर (${diffInfo.labelNe}) का कारण स्थानीय सूर्योदयमा "${tithiName}" र नेपाल सूर्योदयमा "${nepalSunriseTithi}" रहेको छ। स्थानीय उदयव्यापिनी तिथि र तलको NST↔स्थानीय समय तालिका मिलाएर व्रत/पूजा संकल्प गर्नुहोस्।`;

  const ritualSyncNoteEn = !isAbroad
    ? 'Calculated directly in Nepal Standard Time (NST UTC+05:45).'
    : sunriseTithiMatchesNepal
      ? `Sunrise Tithi matches Nepal (${tithiName}). Perform daily rituals according to your local sunrise and the synced timings below.`
      : `Timezone Offset Notice (${diffInfo.labelEn}): Local sunrise Tithi is ${tithiName}, whereas Kathmandu sunrise Tithi is ${nepalSunriseTithi}. Use your local sunrise Tithi and the NST-to-Local converter for Vrata/Puja sankalpa.`;

  const nstSync: NstSyncDetail = {
    localTzHours: effectiveTz,
    localUtcLabel: formatUtcOffsetLabel(effectiveTz),
    nstUtcLabel: formatUtcOffsetLabel(NEPAL_STD_TZ_HOURS),
    diffMinutesFromNst: diffInfo.diffMinutes,
    diffLabelNe: diffInfo.labelNe,
    diffLabelEn: diffInfo.labelEn,
    isAbroad,
    sunriseNst: convertTimeBetweenZones(sunriseStr, effectiveTz, NEPAL_STD_TZ_HOURS, date).formattedNe,
    sunsetNst: convertTimeBetweenZones(sunsetStr, effectiveTz, NEPAL_STD_TZ_HOURS, date).formattedNe,
    abhijitNst: convertTimeRangeBetweenZones(abhijitStr, effectiveTz, NEPAL_STD_TZ_HOURS, date),
    rahuKaalNst: convertTimeRangeBetweenZones(rahuKaalStr, effectiveTz, NEPAL_STD_TZ_HOURS, date),
    tithiEndNst: convertTimeBetweenZones(formattedTithiEnd, effectiveTz, NEPAL_STD_TZ_HOURS, date).formattedNe,
    nakshatraEndNst: convertTimeBetweenZones(formattedNakEnd, effectiveTz, NEPAL_STD_TZ_HOURS, date).formattedNe,
    nepalSunriseTithi,
    sunriseTithiMatchesNepal,
    ritualSyncNoteNe,
    ritualSyncNoteEn,
  };

  return {
    adDate: adDateIso,
    englishDate: englishDateStr,
    bsDateStr: bs.formatted,
    bsYear: bs.year,
    bsMonthName: bs.monthName,
    bsDay: bs.day,
    dayNameNe,
    dayNameEn,
    varaNe,
    vikramSamvat: `${toDevanagariDigits(kp.vikramYear || bs.year)} (Vikram Samvat)`,
    nepalSamvat: `${toDevanagariDigits(bs.month >= 8 ? bs.year - 936 : bs.year - 937)} (Nepal Samvat)`,
    shakaSamvat: `${toDevanagariDigits(kp.shakaYear || bs.year - 135)} (Shaka Samvat)`,
    samvatsara,
    solarMasa: kp.solarMasaNe || bs.monthName,
    chandraMasa: kp.chandraMasaNe || bs.monthName,
    locationNameNe: locConfig.nameNe,
    locationDesc: locConfig.desc,
    paksha,
    ayana,
    ritu,

    tithi: `${tithiName}${kp.tithiGhatiPal ? ` (${kp.tithiGhatiPal})` : ''}`,
    tithiNumber: tithiIndex + 1,
    tithiEndApprox: formattedTithiEnd,
    tithiEndsToday: activeEndsToday,
    isExactMoment: exactMoment,

    nakshatra: nakshatraName,
    nakshatraPad,
    nakshatraEndApprox: formattedNakEnd,

    yoga: yogaName,
    karana: karanaName,

    sunrise: sunriseStr,
    sunset: sunsetStr,
    moonrise: moonriseStr,
    moonset: moonsetStr,

    sunSign,
    moonSign,
    guruSign,
    mangalSign,
    budhaSign,
    shukraSign,
    shaniSign,
    rahuSign,
    ketuSign,
    planetaryTransits,

    abhijitMuhurat: abhijitStr,
    rahuKaal: rahuKaalStr,
    yamaganda: yamagandaStr,
    gulikaiKaal: `${formatTime(sunriseMin + 120)} - ${formatTime(sunriseMin + 210)}`,

    dishaShool,
    dishaShoolRemedy,

    shubhaSait: {
      shubhaBela,
      amritBela,
      labhaBela,
      vivahaSait,
      bratabandhaSait,
      grihaPraveshSait,
      pasniVyaparSait
    },
    specialEvents,
    nstSync,
  };
}

// 12 Zodiac Signs definition
const RASHI_SPECS = [
  { rashi: 'मेष', englishName: 'Aries', symbol: '♈', element: 'Fire', lord: 'मङ्गल' },
  { rashi: 'वृष', englishName: 'Taurus', symbol: '♉', element: 'Earth', lord: 'शुक्र' },
  { rashi: 'मिथुन', englishName: 'Gemini', symbol: '♊', element: 'Air', lord: 'बुध' },
  { rashi: 'कर्कट', englishName: 'Cancer', symbol: '♋', element: 'Water', lord: 'चन्द्र' },
  { rashi: 'सिंह', englishName: 'Leo', symbol: '♌', element: 'Fire', lord: 'सूर्य' },
  { rashi: 'कन्या', englishName: 'Virgo', symbol: '♍', element: 'Earth', lord: 'बुध' },
  { rashi: 'तुला', englishName: 'Libra', symbol: '♎', element: 'Air', lord: 'शुक्र' },
  { rashi: 'वृश्चिक', englishName: 'Scorpio', symbol: '♏', element: 'Water', lord: 'मङ्गल' },
  { rashi: 'धनु', englishName: 'Sagittarius', symbol: '♐', element: 'Fire', lord: 'गुरु' },
  { rashi: 'मकर', englishName: 'Capricorn', symbol: '♑', element: 'Earth', lord: 'शनि' },
  { rashi: 'कुम्भ', englishName: 'Aquarius', symbol: '♒', element: 'Air', lord: 'शनि' },
  { rashi: 'मीन', englishName: 'Pisces', symbol: '♓', element: 'Water', lord: 'गुरु' },
];

const COLORS_POOL = [
  'रातो (Red)', 'गुलाबी (Pink)', 'हरियो (Green)', 'सेतो (White)', 'सुनौलो (Gold)',
  'पहेँलो (Yellow)', 'निलो (Blue)', 'केसरी (Saffron)', 'आसमानी (Sky Blue)', 'गाढा रातो (Maroon)',
  'बैजनी (Purple)', 'चाँदी (Silver)'
];

const REMEDIES_POOL = [
  'हनुमान चालिसाको पाठ गरी रातो फल अर्पण गर्नुहोस्।',
  'महालक्ष्मीको मन्त्र जप तथा सेतो फूल अर्पण गर्नुहोस्।',
  'तुलसीको बोटमा जल चढाउनुहोस् र ॐ बुं बुधाय नमः जप गर्नुहोस्।',
  'भगवान शिवलाई दूध र जल अर्पण गरी ॐ नमः शिवाय जप गर्नुहोस्।',
  'सूर्य देवलाई तामाको लोटाबाट जल अर्घ्य दिनुहोस्।',
  'गणेशजीलाई दूबो अर्पण गरी विघ्नहर्ताको ध्यान गर्नुहोस्।',
  'देवी दुर्गाको मन्दिरमा दीप प्रज्वलन गर्नुहोस्।',
  'पीपलको बोटमा जल चढाउनुहोस् र असहायलाई भोजन दान गर्नुहोस्।',
  'विष्णु सहस्रनाम वा गुरु मन्त्रको पाठ गर्नुहोस्।',
  'शनिदेवको मन्दिरमा तिलको तेलको दीप बाल्नुहोस्।',
  'गरीब तथा अपाङ्ग व्यक्तिलाई सहयोग वा वस्त्र दान गर्नुहोस्।',
  'केराको बोटमा जल चढाउनुहोस् र गुरुजनको आशीर्वाद लिनुहोस्।'
];

const WEEKDAY_SHORT_NE = ['आइत', 'सोम', 'मङ्गल', 'बुध', 'बिही', 'शुक्र', 'शनि'];
const WEEKDAY_SHORT_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DIRECTIONS_NE = ['पूर्व', 'आग्नेय', 'दक्षिण', 'नैऋत्य', 'पश्चिम', 'वायव्य', 'उत्तर', 'ईशान'];
const DIRECTIONS_EN = ['East', 'South-East', 'South', 'South-West', 'West', 'North-West', 'North', 'North-East'];
const COLORS_POOL_EN = [
  'Red', 'Pink', 'Green', 'White', 'Gold',
  'Yellow', 'Blue', 'Saffron', 'Sky Blue', 'Maroon',
  'Purple', 'Silver'
];
const REMEDIES_POOL_EN = [
  'Recite Hanuman Chalisa and offer red fruit.',
  'Chant Lakshmi mantra and offer white flowers.',
  'Water the Tulsi plant and chant Om Bum Budhaya Namah.',
  'Offer milk and water to Shiva Lingam while chanting Om Namah Shivaya.',
  'Offer water arghya to the rising Sun in a copper vessel.',
  'Offer Durva grass to Lord Ganesha for obstacle removal.',
  'Light a ghee lamp at a Durga temple.',
  'Water a Peepal tree and feed the needy.',
  'Read Vishnu Sahasranama or chant the Guru mantra.',
  'Light a sesame oil lamp before Lord Shani.',
  'Donate clothes or food to those in need.',
  'Water a banana plant and seek elders’ blessings.'
];

const CHANDRA_GOCHAR_NE: Record<number, {
  gen: string; car: string; lov: string; hea: string; fin: string; rating: number; tone: 'good' | 'neutral' | 'caution';
}> = {
  1: { gen: 'जन्म राशिमै चन्द्रमा रहँदा मन प्रसन्न, आत्मविश्वास बलियो र व्यक्तिगत आकर्षण उच्च रहनेछ।', car: 'नयाँ थालनी र नेतृत्वदायी जिम्मेवारीमा सफलता मिल्नेछ।', lov: 'सम्बन्धमा मधुरता र परिवारसँग रमाइलो समय बित्नेछ।', hea: 'शारीरिक ऊर्जा र मानसिक स्फूर्ति राम्रो रहनेछ।', fin: 'खानपान वा व्यक्तिगत वस्तुमा खर्च भए पनि सन्तुलन कायम रहनेछ।', rating: 4, tone: 'good' },
  2: { gen: 'द्वितीय भावमा चन्द्रमा हुँदा वाणीमा प्रभावकारिता बढ्नेछ, तर अनावश्यक विवाद र खर्चबाट जोगिनुहोला।', car: 'संवाद, परामर्श र लेखा सम्बन्धी काममा धैर्यपूर्वक अघि बढ्दा लाभ हुनेछ।', lov: 'परिवारसँग खुल्ला संवाद राख्नाले गलतफहमी हट्नेछ।', hea: 'आँखा र घाँटीको ख्याल राख्नुहोला; सात्विक भोजन लाभदायक हुनेछ।', fin: 'बचत जोगाउनुहोला; ठुलो लेनदेन आज टार्नु उचित हुनेछ।', rating: 3, tone: 'neutral' },
  3: { gen: 'तृतीय भावको चन्द्रमाले साहस, पराक्रम र छोटो यात्राको शुभ योग बनाउनेछ। दाजुभाइ तथा सहकर्मीको साथ मिल्नेछ।', car: 'नयाँ सम्झौता, मार्केटिङ र सञ्चार सम्बन्धी काम छिट्टै अघि बढ्नेछन्।', lov: 'मित्र र प्रियजनबाट हौसला तथा सहयोग प्राप्त हुनेछ।', hea: 'शारीरिक स्फूर्ति उच्च रहनेछ; बिहानको हिँडाइ फलदायी हुनेछ।', fin: 'परिश्रमको प्रत्यक्ष आर्थिक प्रतिफल र नयाँ आय अवसर देखिनेछ।', rating: 5, tone: 'good' },
  4: { gen: 'चतुर्थ भावको चन्द्रमाले मन अलि चञ्चल वा भावुक बनाउन सक्छ। घरायसी विषयमा शान्ति र धैर्य राख्नुहोला।', car: 'कार्यस्थलमा हतारमा निर्णय नलिनुहोला; नियमित काममा ध्यान केन्द्रित गर्नुहोस्।', lov: 'आमा वा घरपरिवारको स्वास्थ्य र सल्लाहमा ध्यान दिनुहोला।', hea: 'छाती वा निद्रा सम्बन्धी सामान्य कमजोरीबाट बच्न विश्राम आवश्यक छ।', fin: 'वाहन वा घरायसी मर्मतमा अचानक खर्च हुन सक्छ।', rating: 2, tone: 'caution' },
  5: { gen: 'पञ्चम भावको चन्द्रमाले बुद्धि, सिर्जनशीलता र अध्ययनमा नयाँ उत्साह ल्याउनेछ।', car: 'शिक्षा, प्रविधि, कला र योजना निर्माणमा राम्रा विचार आउनेछन्।', lov: 'सन्तान तथा प्रेम सम्बन्धमा सकारात्मक संवाद र समझदारी बढ्नेछ।', hea: 'मनमा आनन्द रहनेछ; हल्का पेट सम्बन्धी खानपान सावधानी अपनाउनुहोला।', fin: 'मध्यम लाभको दिन छ; सोचविचार गरेर मात्र लगानी गर्नुहोला।', rating: 4, tone: 'neutral' },
  6: { gen: 'छैटौं भावमा चन्द्रमा गोचर हुँदा प्रतिस्पर्धामा विजय, रोगशत्रुमाथि नियन्त्रण र रोकिएका काम पूरा हुनेछन्।', car: 'प्रशासनिक, कानुनी र प्राविधिक काममा विशेष प्रगति हुनेछ।', lov: 'अर्काको साना गल्तीलाई बेवास्ता गर्दा सम्बन्ध सुमधुर रहनेछ।', hea: 'पुराना स्वास्थ्य समस्यामा सुधार र शरीरमा नयाँ बल अनुभव हुनेछ।', fin: 'रोकिएको रकम असुली वा ऋण व्यवस्थापनमा सफलता मिल्नेछ।', rating: 5, tone: 'good' },
  7: { gen: 'सप्तम भावको चन्द्रमाले साझेदारी, यात्रा र सामाजिक भेटघाटमा विशेष अनुकूलता ल्याउनेछ।', car: 'व्यापारिक साझेदारी, ग्राहक सेवा र कूटनीतिक भेटघाट फलदायी हुनेछन्।', lov: 'दाम्पत्य र प्रेम जीवनमा आत्मीयता, सम्मान र खुसी छाउनेछ।', hea: 'स्वास्थ्य सामान्य र मन उत्साहित रहनेछ।', fin: 'साझेदारी कारोबार वा दैनिक व्यापारबाट राम्रो आमदानी हुनेछ।', rating: 4, tone: 'good' },
  8: { gen: 'अष्टम भावमा चन्द्रमा (अष्टम चन्द्र) रहँदा आज सावधानी, संयम र धीरजपूर्वक काम गर्नु सर्वाधिक उचित हुनेछ।', car: 'ठूला जोखिम, बहस र नयाँ सम्झौता आजको साटो भोलिका लागि सार्नुहोला।', lov: 'वाणीमा विनम्रता राख्नुहोला; घरपरिवारमा शान्त वातावरण बनाउनुहोला।', hea: 'थकान, चोटपटक वा तनावबाट जोगिनुहोला; यात्रामा सतर्क रहनुहोला।', fin: 'अनावश्यक खर्च वा आर्थिक जोखिमबाट पूर्ण रूपमा बच्नुहोला।', rating: 2, tone: 'caution' },
  9: { gen: 'नवम भावको चन्द्रमाले भाग्यवृद्धि, धार्मिक आस्था र उच्च अध्ययनतर्फ मन आकर्षित गर्नेछ।', car: 'वरिष्ठजन र गुरुजनको मार्गदर्शनबाट महत्त्वपूर्ण काम बन्नेछन्।', lov: 'धार्मिक यात्रा वा पारिवारिक भेटघाटले सम्बन्ध अझ बलियो बन्नेछ।', hea: 'मानसिक शान्ति र शारीरिक सन्तुलन उत्तम रहनेछ।', fin: 'दीर्घकालीन योजना र वैदेशिक कारोबारबाट शुभ संकेत मिल्नेछ।', rating: 4, tone: 'neutral' },
  10: { gen: 'दशम भावको चन्द्रमाले कर्मक्षेत्रमा मान-सम्मान, कार्यसिद्धि र नयाँ अवसर दिलाउनेछ।', car: 'जागिर, व्यवसाय र सरकारी काममा उच्च अधिकारीको विश्वास जितिनेछ।', lov: 'कामको व्यस्तताबीच परिवारका लागि पनि समय छुट्याउनुहोला।', hea: 'जोश र कार्यक्षमता उच्च रहनेछ।', fin: 'पेशागत उन्नतिसँगै आर्थिक स्रोतमा स्थायित्व आउनेछ।', rating: 5, tone: 'good' },
  11: { gen: 'लाभस्थान (एकादश भाव) को चन्द्रमा आज सर्वाधिक शुभ छ। इच्छित काम सफल हुने र आयवृद्धि हुने दिन छ।', car: 'नयाँ योजना, समूहगत काम र व्यापारिक विस्तारमा उत्कृष्ट परिणाम मिल्नेछ।', lov: 'मित्रजन, दाजुभाइ र प्रियजनसँग खुसी साटासाट गर्ने अवसर मिल्नेछ।', hea: 'आरोग्य र मनोबल निकै राम्रो रहनेछ।', fin: 'धनलाभ, बक्यौता असुली वा अतिरिक्त आयको बलियो योग छ।', rating: 5, tone: 'good' },
  12: { gen: 'व्ययस्थान (द्वादश भाव) को चन्द्रमाले आज खर्च, व्यस्तता वा निद्रामा कमी ल्याउन सक्छ। धैर्य राख्नुहोला।', car: 'विदेशी/अनलाइन काम ठिक रहे पनि स्थानीय काममा सावधानी अपनाउनुहोला।', lov: 'असमझदारी टार्न आज सानोतिनो विषयमा बहस नगर्नुहोस्।', hea: 'आँखा र खुट्टाको विश्राममा ध्यान दिनुहोला; पर्याप्त पानी पिउनुहोस्।', fin: 'योजनाबिना खर्च बढ्ने योग भएकाले बजेटमा कडाइ गर्नुहोला।', rating: 2, tone: 'caution' }
};

const CHANDRA_GOCHAR_EN: Record<number, {
  gen: string; car: string; lov: string; hea: string; fin: string; rating: number; tone: 'good' | 'neutral' | 'caution';
}> = {
  1: { gen: 'Moon transits your sign, boosting confidence, emotional clarity, and personal charm today.', car: 'A strong day to initiate new tasks and step into leadership roles.', lov: 'Warmth, mutual affection, and pleasant family time prevail.', hea: 'Good physical stamina and cheerful mental energy.', fin: 'Personal spending stays manageable with steady inflow.', rating: 4, tone: 'good' },
  2: { gen: 'Second-house Moon highlights speech and family finances; stay tactful and avoid impulse spending.', car: 'Patient communication helps accounting, advisory, and desk work.', lov: 'Calm, honest conversations dissolve minor family misunderstandings.', hea: 'Care for throat and eyes; prefer warm, simple meals.', fin: 'Protect savings and postpone large financial commitments.', rating: 3, tone: 'neutral' },
  3: { gen: 'Third-house Moon energizes courage, networking, and productive short trips.', car: 'Fast progress in marketing, contracts, media, and teamwork.', lov: 'Encouragement and cooperation from siblings and close friends.', hea: 'High vitality; a brisk morning walk boosts mood.', fin: 'Direct rewards from active effort and fresh income leads.', rating: 5, tone: 'good' },
  4: { gen: 'Fourth-house Moon may stir restlessness or domestic concerns. Move calmly and patiently.', car: 'Avoid rushed career choices; stick to steady routine work.', lov: 'Check in on elders and maintain peaceful home vibes.', hea: 'Prioritize proper sleep and avoid undue stress.', fin: 'Unexpected household or vehicle maintenance costs possible.', rating: 2, tone: 'caution' },
  5: { gen: 'Fifth-house Moon sharpens creativity, learning, and intuitive decision-making.', car: 'Fresh ideas shine in education, technology, arts, and planning.', lov: 'Supportive moments with children or romantic partners.', hea: 'Cheerful outlook; keep meals light for good digestion.', fin: 'Moderate gains; evaluate risks carefully before investing.', rating: 4, tone: 'neutral' },
  6: { gen: 'Sixth-house Moon grants victory over obstacles, smooth execution, and strong competitive edge.', car: 'Breakthroughs in legal, administrative, and technical duties.', lov: 'Letting go of minor irritations preserves harmony.', hea: 'Noticeable recovery and improved bodily resilience.', fin: 'Good day for debt management and recovering pending dues.', rating: 5, tone: 'good' },
  7: { gen: 'Seventh-house Moon favors partnerships, public interactions, and short journeys.', car: 'Productive meetings, client negotiations, and joint ventures.', lov: 'Deep harmony, mutual respect, and romance in close bonds.', hea: 'Balanced health and upbeat spirits throughout the day.', fin: 'Steady returns from daily trade and collaborative deals.', rating: 4, tone: 'good' },
  8: { gen: 'Eighth-house Moon (Ashtama Chandra) calls for patience, caution, and low-risk choices today.', car: 'Defer major launches, disputes, or big agreements for another day.', lov: 'Keep tone gentle to preserve calm at home.', hea: 'Rest well, guard against fatigue, and travel carefully.', fin: 'Avoid speculative bets and unplanned expenses.', rating: 2, tone: 'caution' },
  9: { gen: 'Ninth-house Moon opens fortune, higher learning, and spiritual serenity.', car: 'Guidance from mentors or seniors unlocks key tasks.', lov: 'Spiritual outings or family discussions strengthen trust.', hea: 'Stable wellness and calm mental focus.', fin: 'Positive signs for long-term plans and overseas contacts.', rating: 4, tone: 'neutral' },
  10: { gen: 'Tenth-house Moon elevates career recognition, authority, and accomplishment.', car: 'Trust from superiors and solid momentum in professional goals.', lov: 'Balance busy work hours with quality time for loved ones.', hea: 'Strong drive and productive energy levels.', fin: 'Career stability reinforces consistent financial security.', rating: 5, tone: 'good' },
  11: { gen: 'Eleventh-house Moon is the peak transit of the cycle—expect gains, fulfillment, and cheer.', car: 'Excellent results in teamwork, new proposals, and business expansion.', lov: 'Joyful moments shared with friends and loved ones.', hea: 'Optimal vitality and high optimism.', fin: 'Strong probability of bonuses, recovery, or extra profit.', rating: 5, tone: 'good' },
  12: { gen: 'Twelfth-house Moon raises expenses and fatigue. Pace yourself and keep plans simple.', car: 'Foreign or remote tasks fare well; double-check local details.', lov: 'Steer clear of petty arguments to protect peace of mind.', hea: 'Rest your eyes and feet; maintain steady hydration.', fin: 'Watch unbudgeted spending carefully today.', rating: 2, tone: 'caution' }
};

function getPlanetaryRashiIndices(date: Date): Record<string, number> {
  const utcDate = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), 6, 0, 0));
  const jd = calculateJulianDay(utcDate);
  const ayanamsa = calculateLahiriAyanamsa(jd);
  const planets = calculatePlanetaryPositions(utcDate, ayanamsa, 0, 'true');
  const map: Record<string, number> = {};
  planets.forEach((p) => {
    map[p.id] = p.rashiIndex;
  });
  return map;
}

const houseFromRashi = (rashiIdx: number, planetRashiIdx: number): number =>
  ((planetRashiIdx - rashiIdx + 12) % 12) + 1;

const isGoodMoonHouse = (h: number) => [1, 3, 6, 7, 10, 11].includes(h);
const isCautionMoonHouse = (h: number) => [4, 8, 12].includes(h);

// Classical Navagraha Directional Lords (Jyotish Sastra)
const PLANET_DIRECTION_INFO: Record<string, { dirIdx: number; ne: string; en: string }> = {
  sun:     { dirIdx: 0, ne: 'सूर्य',     en: 'Sun' },      // पूर्व / East
  venus:   { dirIdx: 1, ne: 'शुक्र',     en: 'Venus' },    // आग्नेय / South-East
  mars:    { dirIdx: 2, ne: 'मङ्गल',    en: 'Mars' },     // दक्षिण / South
  rahu:    { dirIdx: 3, ne: 'राहु',      en: 'Rahu' },     // नैऋत्य / South-West
  ketu:    { dirIdx: 3, ne: 'केतु',      en: 'Ketu' },     // नैऋत्य / South-West
  saturn:  { dirIdx: 4, ne: 'शनि',      en: 'Saturn' },   // पश्चिम / West
  moon:    { dirIdx: 5, ne: 'चन्द्र',    en: 'Moon' },     // वायव्य / North-West
  mercury: { dirIdx: 6, ne: 'बुध',      en: 'Mercury' },  // उत्तर / North
  jupiter: { dirIdx: 7, ne: 'बृहस्पति', en: 'Jupiter' },  // ईशान / North-East
};

const VARA_LORD_IDS = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn'];
const RASHI_LORD_IDS = [
  'mars', 'venus', 'mercury', 'moon', 'sun', 'mercury',
  'venus', 'mars', 'jupiter', 'saturn', 'saturn', 'jupiter'
];

// Classical Vedic Gochar benefic houses per planet (higher = more supportive)
const GOCHAR_GOOD_HOUSES: Record<string, number[]> = {
  sun:     [3, 6, 10, 11],
  moon:    [1, 3, 6, 7, 10, 11],
  mars:    [3, 6, 11],
  mercury: [2, 4, 6, 8, 10, 11],
  jupiter: [2, 5, 7, 9, 11],
  venus:   [1, 2, 3, 4, 5, 8, 9, 11, 12],
  saturn:  [3, 6, 11],
  rahu:    [3, 6, 11],
  ketu:    [3, 6, 11],
};

function scorePlanetTransit(planetId: string, house: number): number {
  const good = GOCHAR_GOOD_HOUSES[planetId] || [];
  if (good.includes(house)) {
    if (house === 11) return 5;
    if (house === 10 || house === 9 || house === 5) return 4;
    return 3;
  }
  if (house === 8 || house === 12) return -1;
  return 1;
}

function getDishaShoolDirIdx(dishaShool: string): number {
  if (dishaShool.includes('पूर्व') || dishaShool.includes('East')) return 0;
  if (dishaShool.includes('दक्षिण') || dishaShool.includes('South')) return 2;
  if (dishaShool.includes('पश्चिम') || dishaShool.includes('West')) return 4;
  if (dishaShool.includes('उत्तर') || dishaShool.includes('North')) return 6;
  return -1;
}

interface PeriodDirectionResult {
  ne: string;
  en: string;
  reasonNe: string;
  reasonEn: string;
  dirIdx: number;
}

function resolveAllPeriodDirections(
  rashiIdx: number,
  dayOfWeek: number,
  dishaShool: string,
  todayPlanets: Record<string, number>,
  weekMidPlanets: Record<string, number>,
  mMidPlanets: Record<string, number>,
  yMidPlanets: Record<string, number>,
  toNep: (v: number | string) => string
): Record<'daily' | 'weekly' | 'monthly' | 'yearly', PeriodDirectionResult> {
  const shoolIdx = getDishaShoolDirIdx(dishaShool);
  const rashiLord = RASHI_LORD_IDS[rashiIdx] || 'mars';
  const varaLord = VARA_LORD_IDS[dayOfWeek] || 'sun';

  const pickDistinct = (
    candidates: { planetId: string; planets: Record<string, number>; roleNe: string; roleEn: string }[],
    excluded: Set<number>
  ): PeriodDirectionResult => {
    const scored = candidates.map((c) => {
      const pInfo = PLANET_DIRECTION_INFO[c.planetId] || PLANET_DIRECTION_INFO.sun;
      const pHouse = houseFromRashi(rashiIdx, c.planets[c.planetId] ?? 0);
      const score = scorePlanetTransit(c.planetId, pHouse);
      return { ...c, pInfo, pHouse, score };
    });
    // Sort by highest Vedic transit score; preserve priority order on ties
    scored.sort((a, b) => b.score - a.score);

    const chosen = scored.find((item) => !excluded.has(item.pInfo.dirIdx));
    if (chosen) {
      return {
        dirIdx: chosen.pInfo.dirIdx,
        ne: DIRECTIONS_NE[chosen.pInfo.dirIdx],
        en: DIRECTIONS_EN[chosen.pInfo.dirIdx],
        reasonNe: `${chosen.pInfo.ne} (भाव ${toNep(chosen.pHouse)}) ${chosen.roleNe}`,
        reasonEn: `${chosen.pInfo.en} (H${chosen.pHouse}) ${chosen.roleEn}`,
      };
    }
    // Fallback: pick first unused compass direction paired with top planet
    for (let d = 0; d < DIRECTIONS_NE.length; d++) {
      if (!excluded.has(d)) {
        const ref = scored[0];
        return {
          dirIdx: d,
          ne: DIRECTIONS_NE[d],
          en: DIRECTIONS_EN[d],
          reasonNe: `${ref.pInfo.ne} गोचर-सन्तुलन`,
          reasonEn: `${ref.pInfo.en} transit balance`,
        };
      }
    }
    return {
      dirIdx: 0,
      ne: DIRECTIONS_NE[0],
      en: DIRECTIONS_EN[0],
      reasonNe: 'सूर्य-दिशा',
      reasonEn: 'Solar direction',
    };
  };

  // Daily: Moon / Vara lord / Rashi lord — strictly avoiding today's Disha Shool!
  const dailyExcl = new Set<number>(shoolIdx >= 0 ? [shoolIdx] : []);
  const daily = pickDistinct(
    [
      { planetId: 'moon', planets: todayPlanets, roleNe: 'दैनिक बल • दिशाशूल मुक्त', roleEn: 'daily strength • Shool-free' },
      { planetId: varaLord, planets: todayPlanets, roleNe: 'वार-स्वामी • दिशाशूल मुक्त', roleEn: 'day lord • Shool-free' },
      { planetId: rashiLord, planets: todayPlanets, roleNe: 'राशि-स्वामी • दिशाशूल मुक्त', roleEn: 'sign lord • Shool-free' },
      { planetId: 'jupiter', planets: todayPlanets, roleNe: 'शुभ-दृष्टि • दिशाशूल मुक्त', roleEn: 'benefic aspect • Shool-free' },
      { planetId: 'mercury', planets: todayPlanets, roleNe: 'बुद्धि-बल • दिशाशूल मुक्त', roleEn: 'mental clarity • Shool-free' },
    ],
    dailyExcl
  );

  // Weekly: Mars / Mercury / Venus / Sun mid-week transits (distinct from Daily)
  const weeklyExcl = new Set<number>([daily.dirIdx]);
  const weekly = pickDistinct(
    [
      { planetId: 'mars', planets: weekMidPlanets, roleNe: 'साप्ताहिक पराक्रम', roleEn: 'weekly drive' },
      { planetId: 'mercury', planets: weekMidPlanets, roleNe: 'साप्ताहिक संवाद', roleEn: 'weekly trade' },
      { planetId: 'venus', planets: weekMidPlanets, roleNe: 'साप्ताहिक सामञ्जस्य', roleEn: 'weekly harmony' },
      { planetId: 'sun', planets: weekMidPlanets, roleNe: 'साप्ताहिक तेज', roleEn: 'weekly vitality' },
      { planetId: 'moon', planets: weekMidPlanets, roleNe: 'मध्य-साता चन्द्रबल', roleEn: 'mid-week Moon' },
    ],
    weeklyExcl
  );

  // Monthly: Sun / Mercury / Mars / Venus / Jupiter BS month transits (distinct from Daily & Weekly)
  const monthlyExcl = new Set<number>([daily.dirIdx, weekly.dirIdx]);
  const monthly = pickDistinct(
    [
      { planetId: 'sun', planets: mMidPlanets, roleNe: 'मासिक सूर्य-दिशा', roleEn: 'monthly solar axis' },
      { planetId: 'mercury', planets: mMidPlanets, roleNe: 'मासिक व्यापार-योग', roleEn: 'monthly commerce' },
      { planetId: 'venus', planets: mMidPlanets, roleNe: 'मासिक सुख-योग', roleEn: 'monthly comfort' },
      { planetId: 'mars', planets: mMidPlanets, roleNe: 'मासिक कर्म-बल', roleEn: 'monthly action' },
      { planetId: 'jupiter', planets: mMidPlanets, roleNe: 'मासिक गुरु-कृपा', roleEn: 'monthly grace' },
      { planetId: 'saturn', planets: mMidPlanets, roleNe: 'मासिक स्थिरता', roleEn: 'monthly stability' },
    ],
    monthlyExcl
  );

  // Yearly: Jupiter / Saturn / Rahu / Sun annual transits (distinct from Daily, Weekly & Monthly)
  const yearlyExcl = new Set<number>([daily.dirIdx, weekly.dirIdx, monthly.dirIdx]);
  const yearly = pickDistinct(
    [
      { planetId: 'jupiter', planets: yMidPlanets, roleNe: 'वार्षिक गुरु-भाग्य', roleEn: 'annual Jupiter fortune' },
      { planetId: 'saturn', planets: yMidPlanets, roleNe: 'वार्षिक शनि-कर्म', roleEn: 'annual Saturn karma' },
      { planetId: 'rahu', planets: yMidPlanets, roleNe: 'वार्षिक राहु-प्रभाव', roleEn: 'annual Rahu focus' },
      { planetId: 'sun', planets: yMidPlanets, roleNe: 'वार्षिक सूर्य-बल', roleEn: 'annual solar peak' },
      { planetId: 'venus', planets: yMidPlanets, roleNe: 'वार्षिक लक्ष्मी-योग', roleEn: 'annual prosperity' },
      { planetId: 'mars', planets: yMidPlanets, roleNe: 'वार्षिक उत्साह', roleEn: 'annual momentum' },
      { planetId: 'mercury', planets: yMidPlanets, roleNe: 'वार्षिक विद्या-योग', roleEn: 'annual intellect' },
    ],
    yearlyExcl
  );

  return { daily, weekly, monthly, yearly };
}

const BS_MONTH_THEMES_NE = [
  'नयाँ ऊर्जा र संकल्प', 'धन संचय र स्थिरता', 'सञ्चार र पराक्रम', 'पारिवारिक र भावुक सन्तुलन',
  'नेतृत्व र आत्मबल', 'कार्यदक्षता र व्यवस्थापन', 'साझेदारी र सन्तुलन', 'गूढ अध्ययन र परिवर्तन',
  'भाग्य र उच्च लक्ष्य', 'कर्म र प्रतिष्ठा', 'आय र सामाजिक विस्तार', 'सेवा र आत्मचिन्तन'
];
const BS_MONTH_THEMES_EN = [
  'fresh starts and resolve', 'financial steadiness', 'communication and effort', 'domestic balance',
  'leadership and courage', 'discipline and precision', 'partnerships and diplomacy', 'research and renewal',
  'fortune and higher goals', 'career and reputation', 'gains and networking', 'reflection and service'
];

export function getLiveDailyRashifal(
  targetDate: Date,
  period: 'daily' | 'weekly' | 'monthly' | 'yearly' = 'daily',
  lang: Language = 'ne'
): RashifalItem[] {
  const safeDate = Number.isNaN(targetDate.getTime()) ? new Date() : targetDate;
  const panchang = getAstronomicalPanchang(safeDate);
  const bsNow = convertADToBS(safeDate.getFullYear(), safeDate.getMonth() + 1, safeDate.getDate());
  const isEn = lang === 'en';
  const toNep = (v: number | string) =>
    String(v).replace(/\d/g, (d) => ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'][Number(d)]);

  const bsMonthNe = NEPALI_MONTHS_NE[bsNow.month - 1] || panchang.bsMonthName;
  const bsMonthEn = NEPALI_MONTHS_EN[bsNow.month - 1] || '';

  // Precompute planetary transits OUTSIDE the 12-Rashi loop for high speed
  const todayPlanets = getPlanetaryRashiIndices(safeDate);

  // Weekly 7-day Sunday -> Saturday Moon transits
  const weekStart = new Date(safeDate.getFullYear(), safeDate.getMonth(), safeDate.getDate() - safeDate.getDay());
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() + i);
    return {
      date: d,
      bs: convertADToBS(d.getFullYear(), d.getMonth() + 1, d.getDate()),
      planets: getPlanetaryRashiIndices(d),
      shortNe: WEEKDAY_SHORT_NE[i],
      shortEn: WEEKDAY_SHORT_EN[i],
    };
  });
  const weekEnd = weekDays[6];
  const weekMidPlanets = weekDays[3].planets;
  const weekRangeNe = `${NEPALI_MONTHS_NE[weekDays[0].bs.month - 1]} ${toNep(weekDays[0].bs.day)} – ${NEPALI_MONTHS_NE[weekEnd.bs.month - 1]} ${toNep(weekEnd.bs.day)}, ${toNep(weekEnd.bs.year)}`;
  const weekRangeEn = `${weekDays[0].date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${weekEnd.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;

  // Monthly 4-week transits for the actual selected BS month
  const daysInBsMonth = getDaysInBSMonth(bsNow.year, bsNow.month);
  const mDaySamples = [1, 8, 16, Math.min(24, daysInBsMonth), daysInBsMonth];
  const mSamplePlanets = mDaySamples.map((dNum) => {
    const ad = convertBSToAD(bsNow.year, bsNow.month, dNum);
    return getPlanetaryRashiIndices(new Date(ad.year, ad.month - 1, ad.day));
  });
  const mStartPlanets = mSamplePlanets[0];
  const mWeek2Planets = mSamplePlanets[1];
  const mMidPlanets = mSamplePlanets[2];
  const mWeek4Planets = mSamplePlanets[3];
  const mEndPlanets = mSamplePlanets[4];

  // Yearly 4-quarter + 12-month mid-point transits for the ACTUAL selected BS year
  const yAllMonthPlanets = Array.from({ length: 12 }, (_, mIdx) => {
    const ad = convertBSToAD(bsNow.year, mIdx + 1, 15);
    return getPlanetaryRashiIndices(new Date(ad.year, ad.month - 1, ad.day));
  });
  const yQ1Planets = yAllMonthPlanets[1];  // जेठ (वैशाख–असार)
  const yQ2Planets = yAllMonthPlanets[4];  // भदौ (साउन–असोज)
  const yQ3Planets = yAllMonthPlanets[7];  // मंसिर (कात्तिक–पुस)
  const yQ4Planets = yAllMonthPlanets[10]; // फागुन (माघ–चैत)
  const yT1AD = convertBSToAD(bsNow.year, 1, 15);

  const daySeed = safeDate.getFullYear() * 10000 + (safeDate.getMonth() + 1) * 100 + safeDate.getDate();
  const weekSeed = weekDays[0].bs.year * 1000 + weekDays[0].bs.month * 37 + weekDays[0].bs.day;
  const monthSeed = bsNow.year * 100 + bsNow.month;
  const yearSeed = bsNow.year;

  return RASHI_SPECS.map((spec, idx) => {
    const dedicatedForecast = ALL_RASHI_FORECASTS.find(
      (f) => f.rashi === spec.rashi || f.englishName.toLowerCase() === spec.englishName.toLowerCase()
    );

    const signNe = (rIdx: number) => RASHI_NAMES[((rIdx % 12) + 12) % 12]?.ne || '';
    const signEn = (rIdx: number) => RASHI_NAMES[((rIdx % 12) + 12) % 12]?.en || '';

    // Compute astronomically grounded & STRICTLY DISTINCT directions across all 4 periods
    const directions = resolveAllPeriodDirections(
      idx,
      safeDate.getDay(),
      panchang.dishaShool,
      todayPlanets,
      weekMidPlanets,
      mMidPlanets,
      yQ2Planets,
      toNep
    );

    // ---------------------------------------------------------
    // 1. DAILY (दैनिक — संक्षिप्त, सटिक र आजको चन्द्र गोचर आधारित)
    // ---------------------------------------------------------
    if (period === 'daily') {
      const moonRashi = todayPlanets.moon ?? 0;
      const sunRashi = todayPlanets.sun ?? 0;
      const moonHouse = houseFromRashi(idx, moonRashi);
      const sunHouse = houseFromRashi(idx, sunRashi);
      const g = isEn ? CHANDRA_GOCHAR_EN[moonHouse] : CHANDRA_GOCHAR_NE[moonHouse];
      const seed = daySeed + idx * 17 + moonHouse * 13;
      const colorIdx = seed % COLORS_POOL.length;
      const luckyNumber = (seed % 9) + 1;
      const luckyColor = isEn ? COLORS_POOL_EN[colorIdx] : COLORS_POOL[colorIdx];
      const remedyIdx = (safeDate.getDay() + idx + moonHouse) % REMEDIES_POOL.length;
      const dateHeaderNe = `${panchang.bsDateStr} (${panchang.dayNameNe})`;
      const dateHeaderEn = `${panchang.englishDate} (${panchang.dayNameEn})`;

      const chandraBalNe = isGoodMoonHouse(moonHouse)
        ? `उत्तम (भाव ${toNep(moonHouse)})`
        : isCautionMoonHouse(moonHouse)
        ? `सचेत (भाव ${toNep(moonHouse)})`
        : `मध्यम (भाव ${toNep(moonHouse)})`;
      const chandraBalEn = isGoodMoonHouse(moonHouse)
        ? `Strong (H${moonHouse})`
        : isCautionMoonHouse(moonHouse)
        ? `Cautious (H${moonHouse})`
        : `Balanced (H${moonHouse})`;

      const morningTone: 'good' | 'neutral' | 'caution' = g.tone === 'caution' ? 'caution' : 'good';
      const afternoonTone: 'good' | 'neutral' | 'caution' = g.tone;
      const eveningTone: 'good' | 'neutral' | 'caution' = g.tone === 'good' ? 'good' : 'neutral';

      return {
        rashi: spec.rashi,
        englishName: spec.englishName,
        symbol: spec.symbol,
        period: 'daily',
        depthLabel: isEn ? 'Brief' : 'संक्षिप्त',
        prediction: isEn
          ? `${dateHeaderEn}: Moon in ${signEn(moonRashi)} (H${moonHouse}) for ${spec.englishName}. ${g.gen}`
          : `आज ${dateHeaderNe} मा चन्द्रमा ${signNe(moonRashi)} (${toNep(moonHouse)} भाव) मा छन्। ${g.gen}`,
        career: g.car,
        love: g.lov,
        health: g.hea,
        finance: g.fin,
        luckyNumber,
        luckyColor,
        luckyDirection: isEn ? directions.daily.en : directions.daily.ne,
        directionReason: isEn ? directions.daily.reasonEn : directions.daily.reasonNe,
        rating: g.rating,
        remedy: isEn
          ? `${REMEDIES_POOL_EN[remedyIdx]} (Moon H${moonHouse} • ${panchang.dayNameEn})`
          : `${REMEDIES_POOL[remedyIdx]} (चन्द्र भाव ${toNep(moonHouse)} • ${panchang.dayNameNe})`,
        periodLabel: isEn ? `Daily • ${dateHeaderEn}` : `दैनिक • ${dateHeaderNe}`,
        transitSummary: isEn
          ? `Moon ${signEn(moonRashi)} (H${moonHouse}) • Sun ${signEn(sunRashi)} (H${sunHouse}) • ${panchang.tithi}`
          : `चन्द्रमा: ${signNe(moonRashi)} (${toNep(moonHouse)} भाव) • सूर्य: ${signNe(sunRashi)} (${toNep(sunHouse)} भाव) • ${panchang.tithi}`,
        focusLabel: isEn ? 'Moon Strength' : 'आजको चन्द्र बल',
        focusHighlight: isEn ? chandraBalEn : chandraBalNe,
        cautionNote: isEn
          ? `Avoid major launches during Rahu Kaal (${panchang.rahuKaal}) and mind Disha Shool (${panchang.dishaShool}).`
          : `राहु काल (${panchang.rahuKaal}) मा ठूला कार्य टार्नुहोला र दिशाशूल (${panchang.dishaShool}) ख्याल गर्नुहोला।`,
        timeline: isEn
          ? [
              { label: 'Morning', detail: `${panchang.nakshatra} supports focused planning.`, tone: morningTone },
              { label: 'Afternoon', detail: g.car, tone: afternoonTone },
              { label: 'Evening', detail: g.lov, tone: eveningTone },
            ]
          : [
              { label: 'बिहान', detail: `${panchang.nakshatra} नक्षत्रको प्रभावले योजना र पूजापाठ अनुकूल छ।`, tone: morningTone },
              { label: 'दिउँसो', detail: g.car, tone: afternoonTone },
              { label: 'साँझ', detail: g.lov, tone: eveningTone },
            ],
      };
    }

    // ---------------------------------------------------------
    // 2. WEEKLY (साप्ताहिक — दैनिकभन्दा अलि विस्तृत: २ अनुच्छेद + ३ खण्ड + १ अतिरिक्त मार्गदर्शन)
    // ---------------------------------------------------------
    if (period === 'weekly') {
      const peakDaysNe: string[] = [];
      const peakDaysEn: string[] = [];
      const cautionDaysNe: string[] = [];
      const cautionDaysEn: string[] = [];

      weekDays.forEach((wd) => {
        const mh = houseFromRashi(idx, wd.planets.moon ?? 0);
        if (isGoodMoonHouse(mh)) {
          peakDaysNe.push(wd.shortNe);
          peakDaysEn.push(wd.shortEn);
        } else if (isCautionMoonHouse(mh)) {
          cautionDaysNe.push(wd.shortNe);
          cautionDaysEn.push(wd.shortEn);
        }
      });

      const sunH = houseFromRashi(idx, weekMidPlanets.sun ?? 0);
      const marsH = houseFromRashi(idx, weekMidPlanets.mars ?? 0);
      const mercH = houseFromRashi(idx, weekMidPlanets.mercury ?? 0);
      const venusH = houseFromRashi(idx, weekMidPlanets.venus ?? 0);
      const startMoonSign = weekDays[0].planets.moon ?? 0;
      const midMoonSign = weekDays[3].planets.moon ?? 0;
      const endMoonSign = weekDays[6].planets.moon ?? 0;
      const startMH = houseFromRashi(idx, startMoonSign);
      const midMH = houseFromRashi(idx, midMoonSign);
      const endMH = houseFromRashi(idx, endMoonSign);

      const w = dedicatedForecast?.weekly;
      const basePred = w ? (isEn ? w.predictionEn : w.predictionNe) : '';
      const seed = weekSeed + idx * 29 + sunH * 11 + marsH * 7;
      const luckyNumber = (seed % 9) + 1;
      const luckyColor = isEn ? COLORS_POOL_EN[(seed + 3) % COLORS_POOL_EN.length] : COLORS_POOL[(seed + 3) % COLORS_POOL.length];
      const rating = Math.max(2, Math.min(5, 2 + Math.round((peakDaysNe.length / 4) * 3)));

      const earlyTone: 'good' | 'neutral' | 'caution' = isGoodMoonHouse(startMH) ? 'good' : isCautionMoonHouse(startMH) ? 'caution' : 'neutral';
      const midTone: 'good' | 'neutral' | 'caution' = isGoodMoonHouse(midMH) ? 'good' : isCautionMoonHouse(midMH) ? 'caution' : 'neutral';
      const endTone: 'good' | 'neutral' | 'caution' = isGoodMoonHouse(endMH) ? 'good' : isCautionMoonHouse(endMH) ? 'caution' : 'neutral';

      const weeklyPredNe =
        `साप्ताहिक अवधि (${weekRangeNe}) मा सूर्य ${toNep(sunH)} भाव, मङ्गल ${toNep(marsH)} भाव, बुध ${toNep(mercH)} भाव र शुक्र ${toNep(venusH)} भावमा गोचररत रहनेछन्। ${basePred}\n\n` +
        `यस साताको शुभ गति ${peakDaysNe.slice(0, 3).join(', ') || 'मध्य-साता'} तिर उच्च रहनेछ, जसले गर्दा रोकिएका काम र भेटघाट अगाडि बढ्नेछन्। ${cautionDaysNe.length > 0 ? `${cautionDaysNe.join(', ')} बारतिर मन चञ्चल वा खर्च बढ्न सक्ने भएकाले धैर्य र बजेट अनुशासन राख्नुहोला।` : 'समग्रमा हप्ता सन्तुलित रहने भएकाले योजनाबद्ध परिश्रमबाट सन्तोषजनक परिणाम मिल्नेछ।'}`;

      const weeklyPredEn =
        `Week of ${weekRangeEn}: Sun transits H${sunH}, Mars H${marsH}, Mercury H${mercH}, and Venus H${venusH} for ${spec.englishName}. ${basePred}\n\n` +
        `Momentum peaks on ${peakDaysEn.slice(0, 3).join(', ') || 'mid-week'}, supporting important meetings and progress on pending goals. ${cautionDaysEn.length > 0 ? `Pace yourself on ${cautionDaysEn.join(', ')} to avoid rushed decisions or avoidable expenses.` : 'The overall week remains balanced—consistent effort yields reliable rewards.'}`;

      return {
        rashi: spec.rashi,
        englishName: spec.englishName,
        symbol: spec.symbol,
        period: 'weekly',
        depthLabel: isEn ? 'Moderate' : 'मध्यम विस्तृत',
        prediction: isEn ? weeklyPredEn : weeklyPredNe,
        career: w
          ? (isEn ? `${w.careerEn} Schedule key pitches or approvals around ${peakDaysEn[0] || 'Wednesday'} while Mars activates H${marsH}.` : `${w.careerNe} मङ्गलको ${toNep(marsH)} भाव सक्रियताले महत्त्वाकाङ्क्षी काममा गति दिनेछ; मुख्य बैठक ${peakDaysNe[0] || 'बुध'}बारतिर राख्नु उत्तम हुन्छ।`)
          : (isEn ? `Steady career traction led by Mars in H${marsH} and Sun in H${sunH}.` : `मङ्गल (${toNep(marsH)} भाव) र सूर्य (${toNep(sunH)} भाव) को प्रभावले कार्यक्षेत्रमा सक्रियता बढ्नेछ।`),
        love: w
          ? (isEn ? `${w.loveEn} With Venus transiting H${venusH}, open dialogue strengthens closeness across the weekend.` : `${w.loveNe} शुक्र ${toNep(venusH)} भावमा रहँदा साताको अन्त्यतिर पारिवारिक आत्मीयता र आपसी समझदारी थप बलियो बन्नेछ।`)
          : (isEn ? `Venus in H${venusH} shapes relationship harmony this week.` : `शुक्रको ${toNep(venusH)} भाव गोचरले सम्बन्धमा मधुरता ल्याउनेछ।`),
        health: w
          ? (isEn ? `${w.healthEn} Keep energy steady during ${cautionDaysEn[0] || 'the weekend'} with proper hydration and sleep.` : `${w.healthNe} विशेष गरी ${cautionDaysNe[0] || 'साताको मध्य'} तिर थकान, खानपान र निद्राको सन्तुलनमा ध्यान दिनुहोला।`)
          : (isEn ? 'Pace your energy across mid-week transitions.' : 'साताको मध्यतिर विश्राम र खानपानमा सन्तुलन राख्नुहोला।'),
        finance: w
          ? (isEn ? `${w.financeEn} Mercury in H${mercH} encourages checking paperwork and comparing prices before big purchases.` : `${w.financeNe} बुध ${toNep(mercH)} भावमा रहेकाले कारोबार गर्दा कागजात जाँचेर र योजना बनाएर मात्र खर्च गर्नुहोला।`)
          : (isEn ? `Mercury in H${mercH} guides trade and spending.` : `बुधको ${toNep(mercH)} भाव स्थिति अनुसार कारोबार गर्नुहोला।`),
        luckyNumber,
        luckyColor,
        luckyDirection: isEn ? directions.weekly.en : directions.weekly.ne,
        directionReason: isEn ? directions.weekly.reasonEn : directions.weekly.reasonNe,
        rating,
        remedy: w
          ? (isEn ? `Weekly Remedy: ${w.remedyEn} Prefer heading ${directions.weekly.en} for key weekly visits.` : `साप्ताहिक उपाय: ${w.remedyNe} महत्त्वपूर्ण काममा जाँदा ${directions.weekly.ne} दिशातर्फबाट सुरुवात गर्नु लाभदायक हुन्छ।`)
          : (isEn ? REMEDIES_POOL_EN[(idx + 4) % REMEDIES_POOL_EN.length] : REMEDIES_POOL[(idx + 4) % REMEDIES_POOL.length]),
        periodLabel: isEn ? `Weekly • ${weekRangeEn}` : `साप्ताहिक • ${weekRangeNe}`,
        transitSummary: isEn
          ? `Sun H${sunH} • Mars H${marsH} • Mercury H${mercH} • Venus H${venusH}`
          : `सूर्य: ${toNep(sunH)} • मङ्गल: ${toNep(marsH)} • बुध: ${toNep(mercH)} • शुक्र: ${toNep(venusH)} भाव`,
        focusLabel: isEn ? 'Peak Days' : 'शुभ दिनहरू',
        focusHighlight: isEn ? (peakDaysEn.join(', ') || 'Neutral week') : (peakDaysNe.join(', ') || 'सामान्य साता'),
        cautionNote: isEn
          ? `Caution days this week: ${cautionDaysEn.join(', ') || 'None major'} — avoid high-risk moves and heated arguments.`
          : `यस साता सचेत रहने दिन: ${cautionDaysNe.join(', ') || 'विशेष छैन'} — ठूला जोखिम, ऋण र विवाद टार्नुहोला।`,
        timeline: isEn
          ? [
              { label: 'Early Week (Sun–Tue)', detail: `Moon in ${signEn(startMoonSign)} (H${startMH}): Set priorities, follow up on old files, and build steady momentum.`, tone: earlyTone },
              { label: 'Mid Week (Wed–Thu)', detail: `Moon in ${signEn(midMoonSign)} (H${midMH}): Focus on key meetings, contracts, and career visibility.`, tone: midTone },
              { label: 'Weekend (Fri–Sat)', detail: `Moon in ${signEn(endMoonSign)} (H${endMH}): Prioritize family warmth, review spending, and recharge.`, tone: endTone },
            ]
          : [
              { label: 'साताको सुरु (आइत–मङ्गल)', detail: `चन्द्रमा ${signNe(startMoonSign)} (${toNep(startMH)} भाव) बाट सुरु हुन्छ; रोकिएका काम र प्राथमिकता तय गरी अघि बढ्नुहोस्।`, tone: earlyTone },
              { label: 'साताको मध्य (बुध–बिही)', detail: `चन्द्रमा ${signNe(midMoonSign)} (${toNep(midMH)} भाव) मा पुग्छ; भेटघाट, सम्झौता र कार्ययोजनामा ध्यान दिनुहोला।`, tone: midTone },
              { label: 'साताको अन्त्य (शुक्र–शनि)', detail: `चन्द्रमा ${signNe(endMoonSign)} (${toNep(endMH)} भाव) मा रहन्छ; परिवार, विश्राम र खर्च सन्तुलनमा राख्नुहोस्।`, tone: endTone },
            ],
        deepSections: isEn
          ? [
              {
                title: 'Study, Short Travel & Weekly Strategy',
                content: `Mercury in H${mercH} shapes learning and paperwork while Mars in H${marsH} governs short journeys. Travel on ${peakDaysEn[0] || 'Thursday'} yields smoother results than ${cautionDaysEn[0] || 'late weekend'}.`,
                tone: scorePlanetTransit('mercury', mercH) >= 3 ? 'good' : 'neutral',
              },
            ]
          : [
              {
                title: 'शिक्षा, छोटो यात्रा र साप्ताहिक रणनीति',
                content: `बुधको ${toNep(mercH)} भाव प्रभावले अध्ययन, परीक्षा तयारी र कागजी काममा दिशा दिन्छ। छोटो यात्रा वा भेटघाट ${peakDaysNe[0] || 'बिही'}बारतिर तय गर्दा समय र श्रम दुवैको उत्तम प्रतिफल मिल्नेछ।`,
                tone: scorePlanetTransit('mercury', mercH) >= 3 ? 'good' : 'neutral',
              },
            ],
      };
    }

    // ---------------------------------------------------------
    // 3. MONTHLY (मासिक — अझै विस्तृत: ३ अनुच्छेद + ४ हप्ताको विश्लेषण + ३ गहन खण्ड)
    // ---------------------------------------------------------
    if (period === 'monthly') {
      const sunStartH = houseFromRashi(idx, mStartPlanets.sun ?? 0);
      const sunW2H = houseFromRashi(idx, mWeek2Planets.sun ?? 0);
      const sunMidH = houseFromRashi(idx, mMidPlanets.sun ?? 0);
      const sunW4H = houseFromRashi(idx, mWeek4Planets.sun ?? 0);
      const sunEndH = houseFromRashi(idx, mEndPlanets.sun ?? 0);
      const marsMidH = houseFromRashi(idx, mMidPlanets.mars ?? 0);
      const mercMidH = houseFromRashi(idx, mMidPlanets.mercury ?? 0);
      const venusMidH = houseFromRashi(idx, mMidPlanets.venus ?? 0);
      const jupMidH = houseFromRashi(idx, mMidPlanets.jupiter ?? 0);
      const satMidH = houseFromRashi(idx, mMidPlanets.saturn ?? 0);

      const m = dedicatedForecast?.monthly;
      const monthThemeNe = BS_MONTH_THEMES_NE[(bsNow.month - 1) % 12];
      const monthThemeEn = BS_MONTH_THEMES_EN[(bsNow.month - 1) % 12];
      const favorablePakshaNe = [1, 3, 6, 10, 11].includes(sunMidH) ? 'दुवै पक्ष (शुक्ल विशेष)' : [2, 5, 9].includes(sunMidH) ? 'शुक्ल पक्ष (प्रथम अर्ध)' : 'कृष्ण पक्ष (द्वितीय अर्ध)';
      const favorablePakshaEn = [1, 3, 6, 10, 11].includes(sunMidH) ? 'Both halves (Shukla peak)' : [2, 5, 9].includes(sunMidH) ? 'Shukla Paksha (1st half)' : 'Krishna Paksha (2nd half)';

      const seed = monthSeed * 13 + idx * 41 + sunMidH * 5 + jupMidH * 3;
      const luckyNumber = (seed % 9) + 1;
      const luckyColor = isEn ? COLORS_POOL_EN[(seed + 5) % COLORS_POOL_EN.length] : COLORS_POOL[(seed + 5) % COLORS_POOL.length];
      const goodCount = [sunMidH, marsMidH, mercMidH, venusMidH, jupMidH].filter((h) => [1, 3, 5, 6, 9, 10, 11].includes(h)).length;
      const rating = Math.max(2, Math.min(5, Math.min(5, goodCount + 1)));

      const monthlyPredNe =
        `${bsMonthNe} ${toNep(bsNow.year)} वि.सं. मा तपाईँको मुख्य ग्रह-थीम «${monthThemeNe}» रहनेछ। सूर्य ${signNe(mStartPlanets.sun ?? 0)} (${toNep(sunStartH)} भाव) बाट ${signNe(mEndPlanets.sun ?? 0)} (${toNep(sunEndH)} भाव) तर्फ सर्दै गर्दा कार्यक्षेत्र र सामाजिक भूमिकामा क्रमिक परिवर्तन आउनेछ। ${m ? m.predictionNe : ''}\n\n` +
        `महिनाको मध्यतिर मङ्गल ${toNep(marsMidH)} भाव, बुध ${toNep(mercMidH)} भाव र शुक्र ${toNep(venusMidH)} भावमा सक्रिय रहने हुँदा व्यावसायिक सम्झौता, आर्थिक प्रवाह र पारिवारिक भेटघाटमा विशेष प्रभाव देखिनेछ। बृहस्पति ${toNep(jupMidH)} भावमा रहँदै विवेकपूर्ण निर्णय र दीर्घकालीन लाभको बाटो खोल्नेछन् भने शनि ${toNep(satMidH)} भावबाट धैर्य र अनुशासनको परीक्षा लिनेछन्।\n\n` +
        `मासिक रणनीति: ${bsMonthNe} १–१५ गतेसम्म नयाँ योजना, आवेदन वा महत्त्वपूर्ण बैठकहरू अघि बढाउनुहोला। १६–२४ गतेको बीचमा आय-व्यय समीक्षा र साझेदारी विषयमा स्पष्ट संवाद गर्नु उत्तम हुन्छ। महिनाको अन्तिम साता (${toNep(25)}–${toNep(daysInBsMonth)} गते) ठूलो लगानी, उधारो वा विवादबाट बचेर स्थिरता कायम राख्नुहोला।`;

      const monthlyPredEn =
        `${bsMonthEn} ${bsNow.year} BS centers on ${monthThemeEn} for ${spec.englishName}. As the Sun moves from ${signEn(mStartPlanets.sun ?? 0)} (H${sunStartH}) toward ${signEn(mEndPlanets.sun ?? 0)} (H${sunEndH}), your professional priorities and personal visibility shift meaningfully. ${m ? m.predictionEn : ''}\n\n` +
        `Mid-month finds Mars in H${marsMidH}, Mercury in H${mercMidH}, and Venus in H${venusMidH}, directly shaping contracts, cash flow, and home harmony. Jupiter from H${jupMidH} supports wise long-term decisions, while Saturn in H${satMidH} reminds you to honor steady discipline and realistic timelines.\n\n` +
        `Monthly Strategy: Launch key initiatives and negotiations during days 1–15. Use days 16–24 to audit budgets, strengthen collaborations, and clear bottlenecks. During the closing stretch (days 25–${daysInBsMonth}), avoid impulsive spending, risky lending, or rushed paperwork.`;

      const wTone = (h: number): 'good' | 'neutral' | 'caution' =>
        [1, 3, 6, 10, 11].includes(h) ? 'good' : [4, 8, 12].includes(h) ? 'caution' : 'neutral';

      return {
        rashi: spec.rashi,
        englishName: spec.englishName,
        symbol: spec.symbol,
        period: 'monthly',
        depthLabel: isEn ? 'Detailed' : 'विस्तृत',
        prediction: isEn ? monthlyPredEn : monthlyPredNe,
        career: m
          ? (isEn ? `${m.careerEn} Sun in H${sunMidH} and Mars in H${marsMidH} reward structured follow-through, clear documentation, and proactive outreach to seniors during the favorable half.` : `${m.careerNe} सूर्य (${toNep(sunMidH)} भाव) र मङ्गल (${toNep(marsMidH)} भाव) ले सक्रिय परिश्रमको राम्रो प्रतिफल दिनेछन्। काममा लिखित सहमति, समयबद्धता र वरिष्ठजनसँगको सकारात्मक समन्वय राख्नाले विशेष उन्नति मिल्नेछ।`)
          : (isEn ? `Sun in H${sunMidH} and Mars in H${marsMidH} direct monthly career momentum.` : `सूर्य (${toNep(sunMidH)} भाव) र मङ्गल (${toNep(marsMidH)} भाव) ले मासिक कार्यक्षेत्र दिशा तय गर्छन्।`),
        love: m
          ? (isEn ? `${m.loveEn} With Venus transiting H${venusMidH}, thoughtful communication and small shared celebrations restore emotional warmth in family life.` : `${m.loveNe} शुक्रको ${toNep(venusMidH)} भाव प्रभावले दाम्पत्य र पारिवारिक सम्बन्धमा आत्मीयता बढाउनेछ। आपसी शंका र हतारको प्रतिक्रियाबाट बच्दै संवादलाई खुला राख्नुहोला।`)
          : (isEn ? `Venus in H${venusMidH} guides domestic harmony.` : `शुक्रको ${toNep(venusMidH)} भाव गोचरले पारिवारिक सुख दिन्छ।`),
        health: m
          ? (isEn ? `${m.healthEn} Match meals and sleep to the changing season, and pay extra attention to stress recovery in the closing week of ${bsMonthEn}.` : `${m.healthNe} ऋतु परिवर्तनअनुसार तातो-ताजा सात्विक आहार, नियमित हिँडाइ र पर्याप्त निद्रामा ध्यान दिनुहोला; महिनाको अन्तिम साता थकान बढ्न सक्छ।`)
          : (isEn ? 'Follow seasonal diet and sleep discipline.' : 'ऋतु अनुकूल खानपान र नियमित निद्रा राख्नुहोला।'),
        finance: m
          ? (isEn ? `${m.financeEn} Mercury in H${mercMidH} favors planned savings and structured bookkeeping; avoid unplanned luxury purchases in days 25–${daysInBsMonth}.` : `${m.financeNe} बुधको ${toNep(mercMidH)} भाव स्थितिले योजनाबद्ध बचत, हिसाब-किताब र व्यापारिक संवादमा लाभ दिलाउनेछ। महिनाको अन्त्यतिर अनावश्यक विलासिता र उधारोबाट बच्नुहोला।`)
          : (isEn ? `Mercury in H${mercMidH} shapes cash flow this month.` : `बुधको ${toNep(mercMidH)} भाव गोचर अनुसार आर्थिक योजना बनाउनुहोला।`),
        luckyNumber,
        luckyColor,
        luckyDirection: isEn ? directions.monthly.en : directions.monthly.ne,
        directionReason: isEn ? directions.monthly.reasonEn : directions.monthly.reasonNe,
        rating,
        remedy: m
          ? (isEn ? `Monthly Remedy (${bsMonthEn}): ${m.remedyEn} Also align major ${bsMonthEn} initiatives toward the ${directions.monthly.en} direction for steady results.` : `${bsMonthNe} महिनाको विशेष उपाय: ${m.remedyNe} साथै यस महिनाका महत्त्वपूर्ण व्यावसायिक वा शुभ यात्रा ${directions.monthly.ne} दिशातर्फ सुरु गर्दा थप सफलता मिल्नेछ।`)
          : (isEn ? REMEDIES_POOL_EN[(bsNow.month + idx) % REMEDIES_POOL_EN.length] : REMEDIES_POOL[(bsNow.month + idx) % REMEDIES_POOL.length]),
        periodLabel: isEn ? `Monthly • ${bsMonthEn} ${bsNow.year} BS` : `मासिक • ${bsMonthNe} ${toNep(bsNow.year)} वि.सं.`,
        transitSummary: isEn
          ? `Sun ${signEn(mMidPlanets.sun ?? 0)} (H${sunMidH}) • Mars H${marsMidH} • Venus H${venusMidH} • Jupiter H${jupMidH}`
          : `सूर्य: ${signNe(mMidPlanets.sun ?? 0)} (${toNep(sunMidH)}) • मङ्गल: ${toNep(marsMidH)} • शुक्र: ${toNep(venusMidH)} • गुरु: ${toNep(jupMidH)} भाव`,
        focusLabel: isEn ? 'Favorable Half' : 'अनुकूल पक्ष',
        focusHighlight: isEn ? favorablePakshaEn : favorablePakshaNe,
        cautionNote: isEn
          ? `Watch expenses, agreements, and travel delays around ${bsMonthEn} 25–${daysInBsMonth} as the Sun transitions sign.`
          : `${bsMonthNe} ${toNep(25)}–${toNep(daysInBsMonth)} गतेतिर सूर्यको राशि परिवर्तन नजिक खर्च, कागजात र सम्झौतामा विशेष सतर्कता राख्नुहोला।`,
        timeline: isEn
          ? [
              { label: `Week 1 (1–7 ${bsMonthEn})`, detail: `Sun H${sunStartH}: Set intentions, organize pending duties, and begin core tasks cleanly.`, tone: wTone(sunStartH) },
              { label: `Week 2 (8–15 ${bsMonthEn})`, detail: `Sun H${sunW2H}, Merc ${signEn(mWeek2Planets.mercury ?? 0)}: Prime window for meetings, learning, and outreach.`, tone: wTone(sunW2H) },
              { label: `Week 3 (16–23 ${bsMonthEn})`, detail: `Sun H${sunMidH}, Mars ${signEn(mMidPlanets.mars ?? 0)}: Steady execution; track cash flow and collaboration.`, tone: wTone(sunMidH) },
              { label: `Week 4 (24–${daysInBsMonth} ${bsMonthEn})`, detail: `Sun H${sunEndH}: Close loose ends, rest well, and avoid rushed commitments.`, tone: wTone(sunW4H) },
            ]
          : [
              { label: `पहिलो साता (१–७ गते)`, detail: `सूर्य ${toNep(sunStartH)} भाव: मुख्य लक्ष्य तय गर्ने, रोकिएका काम सुल्झाउने र नयाँ सुरुवातको तयारी।`, tone: wTone(sunStartH) },
              { label: `दोस्रो साता (८–१५ गते)`, detail: `सूर्य ${toNep(sunW2H)} भाव, बुध ${signNe(mWeek2Planets.mercury ?? 0)}: भेटघाट, अध्ययन र सम्झौताका लागि उत्तम समय।`, tone: wTone(sunW2H) },
              { label: `तेस्रो साता (१६–२३ गते)`, detail: `सूर्य ${toNep(sunMidH)} भाव, मङ्गल ${signNe(mMidPlanets.mars ?? 0)}: कार्य-गति बढ्ने, आयव्यय र सहकार्यमा ध्यान दिनुपर्ने।`, tone: wTone(sunMidH) },
              { label: `चौथो साता (२४–${toNep(daysInBsMonth)} गते)`, detail: `सूर्य ${toNep(sunEndH)} भाव: बाँकी काम सम्पन्न गर्ने, स्वास्थ्य विश्राम र हतारका निर्णय टार्ने।`, tone: wTone(sunW4H) },
            ],
        deepSections: isEn
          ? [
              {
                title: 'Education, Competition & Overseas Matters',
                content: `Jupiter in H${jupMidH} and Mercury in H${mercMidH} govern exams, research, and visa/documentation progress. Organized revision and early document checks yield best gains.`,
                tone: scorePlanetTransit('jupiter', jupMidH) >= 3 ? 'good' : 'neutral',
              },
              {
                title: 'Family, Social Standing & Partnerships',
                content: `Venus in H${venusMidH} influences home peace and alliances. Listen patiently to elders and avoid ego clashes mid-month when Mars activates H${marsMidH}.`,
                tone: scorePlanetTransit('venus', venusMidH) >= 3 ? 'good' : 'neutral',
              },
              {
                title: 'Favorable Window & Monthly Caution Plan',
                content: `Favor ${favorablePakshaEn} for new launches, property visits, or big buys. Keep reserve savings ready for unplanned costs around ${bsMonthEn} 25–${daysInBsMonth}.`,
                tone: 'caution',
              },
            ]
          : [
              {
                title: 'शिक्षा, प्रतियोगिता र वैदेशिक अवसर',
                content: `गुरु (${toNep(jupMidH)} भाव) र बुध (${toNep(mercMidH)} भाव) को संयुक्त स्थितिले अध्ययन, परीक्षा तयारी, अनुसन्धान र वैदेशिक कागजात सम्बन्धी प्रक्रियामा मार्गनिर्देशन गर्छ। समयमै तयारी र कागजात जाँच फलदायी हुन्छ।`,
                tone: scorePlanetTransit('jupiter', jupMidH) >= 3 ? 'good' : 'neutral',
              },
              {
                title: 'परिवार, सामाजिक प्रतिष्ठा र साझेदारी',
                content: `शुक्रको ${toNep(venusMidH)} भाव गोचरले पारिवारिक खुसी र सामाजिक सम्बन्ध सुमधुर राख्न सहयोग गर्छ। तर मङ्गल (${toNep(marsMidH)} भाव) सक्रिय हुँदा साझेदार वा आफन्तसँग अहम् र बहसबाट बच्नुहोला।`,
                tone: scorePlanetTransit('venus', venusMidH) >= 3 ? 'good' : 'neutral',
              },
              {
                title: 'शुभ अवधि र मासिक सतर्कता योजना',
                content: `नयाँ थालनी, किनमेल वा ठूला भेटघाटका लागि ${favorablePakshaNe} अनुकूल छ। ${bsMonthNe} ${toNep(25)}–${toNep(daysInBsMonth)} गतेको आसपास आकस्मिक खर्च र यात्रालाई मध्यनजर गरी बजेटमा जगेडा राख्नुहोला।`,
                tone: 'caution',
              },
            ],
      };
    }

    // ---------------------------------------------------------
    // 4. YEARLY (वार्षिक — धेरै विस्तृत वार्षिक विश्लेषणात्मक ग्रन्थ:
    //    ४–५ अनुच्छेद + ४ त्रैमासिक/ऋतु खण्ड + १२ महिनाको वास्तविक गोचर स्कोर + ५ गहन खण्ड)
    // ---------------------------------------------------------
    const jupQ1H = houseFromRashi(idx, yQ1Planets.jupiter ?? 0);
    const jupQ2H = houseFromRashi(idx, yQ2Planets.jupiter ?? 0);
    const jupQ3H = houseFromRashi(idx, yQ3Planets.jupiter ?? 0);
    const jupQ4H = houseFromRashi(idx, yQ4Planets.jupiter ?? 0);
    const satH = houseFromRashi(idx, yQ2Planets.saturn ?? 0);
    const rahuH = houseFromRashi(idx, yQ2Planets.rahu ?? 0);
    const ketuH = houseFromRashi(idx, yQ2Planets.ketu ?? 0);

    // Dynamically score ALL 12 BS months of the selected BS year from real Sun/Mars/Merc/Venus/Jupiter transits
    const monthScores = yAllMonthPlanets.map((mp, mIdx) => {
      const total =
        scorePlanetTransit('sun', houseFromRashi(idx, mp.sun ?? 0)) +
        scorePlanetTransit('jupiter', houseFromRashi(idx, mp.jupiter ?? 0)) +
        scorePlanetTransit('mars', houseFromRashi(idx, mp.mars ?? 0)) +
        scorePlanetTransit('mercury', houseFromRashi(idx, mp.mercury ?? 0)) +
        scorePlanetTransit('venus', houseFromRashi(idx, mp.venus ?? 0));
      return {
        mIdx,
        nameNe: NEPALI_MONTHS_NE[mIdx],
        nameEn: NEPALI_MONTHS_EN[mIdx],
        total,
      };
    });
    const sortedBest = [...monthScores].sort((a, b) => b.total - a.total);
    const bestMonthsNe = sortedBest.slice(0, 4).map((m) => m.nameNe).join(', ');
    const bestMonthsEn = sortedBest.slice(0, 4).map((m) => m.nameEn).join(', ');
    const cautionMonthsNe = [...monthScores].sort((a, b) => a.total - b.total).slice(0, 3).map((m) => m.nameNe).join(', ');
    const cautionMonthsEn = [...monthScores].sort((a, b) => a.total - b.total).slice(0, 3).map((m) => m.nameEn).join(', ');

    let shaniPhaseNe = 'साढेसाती / अढैया मुक्त';
    let shaniPhaseEn = 'Free from Sade Sati / Dhaiya';
    let shaniDetailNe = `शनि ${toNep(satH)} भावमा रहँदा साढेसाती र अढैयाको प्रत्यक्ष दबाब छैन; निरन्तर परिश्रम र इमानदारीले दीर्घकालीन प्रतिष्ठा र स्थायित्व दिलाउनेछ।`;
    let shaniDetailEn = `With Saturn in H${satH}, you are free from Sade Sati or Dhaiya pressure; steady discipline translates directly into lasting recognition.`;
    if (satH === 12) {
      shaniPhaseNe = 'साढेसाती: प्रथम चरण (आद्य)';
      shaniPhaseEn = 'Sade Sati: 1st Phase (Rising)';
      shaniDetailNe = `व्ययस्थान (१२ औं भाव) मा शनि हुँदा साढेसातीको प्रथम चरण चलेको छ। खर्च, निद्रा र विदेश/दूरस्थ काममा सतर्क रही धैर्यपूर्वक अगाडि बढ्नुहोला।`;
      shaniDetailEn = `Saturn in H12 marks the rising phase of Sade Sati—monitor expenses, rest properly, and handle overseas or legal matters methodically.`;
    } else if (satH === 1) {
      shaniPhaseNe = 'साढेसाती: मध्य चरण (शिखर)';
      shaniPhaseEn = 'Sade Sati: 2nd Phase (Peak)';
      shaniDetailNe = `जन्म राशिमै शनि हुँदा साढेसातीको मध्य चरण चलिरहेको छ। मानसिक दबाब, स्वास्थ्य थकान र व्यक्तिगत निर्णयमा हतार नगर्न विशेष सावधानी अपनाउनुहोस्।`;
      shaniDetailEn = `Saturn transiting your sign marks the peak phase of Sade Sati—prioritize mental resilience, health routines, and patient decision-making.`;
    } else if (satH === 2) {
      shaniPhaseNe = 'साढेसाती: अन्तिम चरण (अस्त)';
      shaniPhaseEn = 'Sade Sati: 3rd Phase (Setting)';
      shaniDetailNe = `द्वितीय भावमा शनि रहँदा साढेसातीको अन्तिम चरण चलेको छ। वाणी संयम, पारिवारिक धैर्य र बचत सुरक्षामा ध्यान दिएमा वर्षको अन्त्यतिर ठुलो राहत मिल्नेछ।`;
      shaniDetailEn = `Saturn in H2 brings the setting phase of Sade Sati—protect family harmony and savings, and watch conditions ease steadily toward year-end.`;
    } else if (satH === 4 || satH === 8) {
      shaniPhaseNe = `शनि अढैया (${toNep(satH)} भाव)`;
      shaniPhaseEn = `Shani Dhaiya (H${satH})`;
      shaniDetailNe = `शनिको ${toNep(satH)} भाव गोचरले अढैयाको प्रभाव दिन्छ। घरजग्गा, सवारी, सहकर्मी सम्बन्ध र अचानक आउने चुनौतीमा विवेक, नियमपालन र शान्ति अपनाउनुहोला।`;
      shaniDetailEn = `Saturn in H${satH} brings Dhaiya—stay patient with domestic duties, vehicles, and sudden shifts, avoiding shortcuts or disputes.`;
    }

    const y = dedicatedForecast?.yearly;
    const replaceYearTokens = (text: string) =>
      text.replace(/२०८३/g, toNep(bsNow.year)).replace(/2083/g, String(bsNow.year));

    const seed = yearSeed * 19 + idx * 53 + jupQ2H * 7 + satH * 3;
    const luckyNumber = (seed % 9) + 1;
    const luckyColor = isEn ? COLORS_POOL_EN[(seed + 7) % COLORS_POOL_EN.length] : COLORS_POOL[(seed + 7) % COLORS_POOL.length];
    const jupGood = [2, 5, 7, 9, 11].includes(jupQ2H);
    const satTough = [12, 1, 2, 4, 8].includes(satH);
    const rating = Math.max(2, Math.min(5, (jupGood ? 4 : 3) + (satTough ? -1 : 1)));

    const jupTone = (h: number): 'good' | 'neutral' | 'caution' =>
      [2, 5, 7, 9, 11].includes(h) ? 'good' : [6, 8, 12].includes(h) ? 'caution' : 'neutral';

    const yearlyPredNe =
      `वि.सं. ${toNep(bsNow.year)} साल (${yT1AD.year}–${yT1AD.year + 1}) ${spec.rashi} राशीका लागि दीर्घकालीन मोड, आत्ममूल्याङ्कन र संरचनात्मक प्रगतिको वर्ष हुनेछ। सालको पूर्वाद्र्धदेखि उत्तराद्र्धसम्म बृहस्पति ${toNep(jupQ1H)}→${toNep(jupQ2H)}→${toNep(jupQ3H)}→${toNep(jupQ4H)} भाव हुँदै गोचर गर्नेछन्। ${y ? replaceYearTokens(y.predictionNe) : ''}\n\n` +
      `बृहस्पति र शनिको संयुक्त प्रभाव: वर्षभरि शनिदेव ${signNe(yQ2Planets.saturn ?? 0)} (${toNep(satH)} भाव) मा रही कर्म र धैर्यको आधार तयार पार्नेछन्। ${shaniDetailNe} बृहस्पति अनुकूल भावमा हुँदा विवाह, सन्तान सुख, पदोन्नति, उच्च शिक्षा र सम्पत्ति विस्तारका लागि शुभ द्वार खुल्नेछ।\n\n` +
      `राहु-केतु अक्ष (${toNep(rahuH)}/${toNep(ketuH)} भाव): राहुले ${signNe(yQ2Planets.rahu ?? 0)} (${toNep(rahuH)} भाव) बाट नयाँ प्रविधि, महत्वाकांक्षा र अनपेक्षित अवसर तर्फ प्रेरित गर्नेछ भने केतुले ${signNe(yQ2Planets.ketu ?? 0)} (${toNep(ketuH)} भाव) बाट आध्यात्मिक गहिराइ, विवेक र अनावश्यक मोहबाट मुक्ति दिनेछ। हतारमा जोखिम लिनुभन्दा प्रमाण र अनुभवमा आधारित निर्णय लिनु सर्वाधिक सुरक्षित हुनेछ।\n\n` +
      `सालभरिको मुख्य सफलता सूत्र: यस वर्ष ${bestMonthsNe} महिनाहरू तपाईँका लागि सर्वाधिक ऊर्जावान् र फलदायी रहनेछन्। यी महिनामा ठूला सम्झौता, व्यापार विस्तार र माङ्गलिक कार्य अघि बढाउनुहोला। त्यस्तै ${cautionMonthsNe} महिनातिर स्वास्थ्य, खर्च र पारिवारिक संवादमा अतिरिक्त सावधानी अपनाउँदै संयमपूर्वक अघि बढ्नाले वि.सं. ${toNep(bsNow.year)} साल यादगार र उपलब्धिमूलक बन्नेछ।`;

    const yearlyPredEn =
      `The year ${bsNow.year} BS (${yT1AD.year}–${yT1AD.year + 1}) marks a defining phase of structural growth, discernment, and steady milestones for ${spec.englishName}. Across the four quarters, Jupiter moves through H${jupQ1H} → H${jupQ2H} → H${jupQ3H} → H${jupQ4H}. ${y ? replaceYearTokens(y.predictionEn) : ''}\n\n` +
      `Jupiter–Saturn Balance: Throughout ${bsNow.year} BS, Saturn anchors ${signEn(yQ2Planets.saturn ?? 0)} (H${satH}), shaping karma, responsibility, and patience. ${shaniDetailEn} Whenever Jupiter touches supportive houses, major openings arise in career elevation, family milestones, higher learning, and asset stability.\n\n` +
      `Rahu–Ketu Axis (H${rahuH}/H${ketuH}): Rahu in ${signEn(yQ2Planets.rahu ?? 0)} (H${rahuH}) sparks ambition, technology, and unconventional opportunities, while Ketu in ${signEn(yQ2Planets.ketu ?? 0)} (H${ketuH}) cultivates detachment, inner clarity, and spiritual depth. Favor evidence-backed decisions over impulsive speculation.\n\n` +
      `Annual Success Formula: Dynamically scored transits spotlight ${bestMonthsEn} as your peak BS months for major launches, contracts, and family celebrations. Exercise extra restraint regarding health, expenses, and negotiations during ${cautionMonthsEn}. Steady pacing turns ${bsNow.year} BS into a rewarding, memorable chapter.`;

    return {
      rashi: spec.rashi,
      englishName: spec.englishName,
      symbol: spec.symbol,
      period: 'yearly',
      depthLabel: isEn ? 'Comprehensive' : 'अति विस्तृत वार्षिक',
      prediction: isEn ? yearlyPredEn : yearlyPredNe,
      career: y
        ? (isEn
            ? `${replaceYearTokens(y.careerEn)} Jupiter across H${jupQ1H}–H${jupQ4H} alongside Saturn in H${satH} rewards leadership consistency, upskilling, and transparent teamwork. Peak career momentum builds during ${bestMonthsEn}.`
            : `${replaceYearTokens(y.careerNe)} बृहस्पति (${toNep(jupQ1H)}–${toNep(jupQ4H)} भाव) र शनि (${toNep(satH)} भाव) को संयुक्त गोचरले निरन्तर परिश्रम, दक्षता वृद्धि र स्पष्ट कार्ययोजनालाई ठुलो मान-सम्मान दिलाउनेछ। ${bestMonthsNe} महिनामा पदोन्नति, नयाँ अवसर र व्यवसाय विस्तारका लागि उच्च योग छ।`)
        : (isEn ? `Jupiter in H${jupQ2H} and Saturn in H${satH} guide major career milestones.` : `गुरु (${toNep(jupQ2H)} भाव) र शनि (${toNep(satH)} भाव) ले पेशागत उचाइ तय गर्छन्।`),
      love: y
        ? (isEn
            ? `${replaceYearTokens(y.loveEn)} Jupiter’s aspect supports marriage negotiations, family expansion, and healing past misunderstandings. Stay gentle and patient around ${cautionMonthsEn} to keep home energy serene.`
            : `${replaceYearTokens(y.loveNe)} गुरुको शुभ दृष्टिले विवाह, सन्तान, पारिवारिक मिलन र पुराना मनमुटाव समाधानमा साथ दिनेछ। ${cautionMonthsNe} महिनातिर अहम् र अनावश्यक शंकाबाट बच्दै संवादमा मधुरता राख्नुहोला।`)
        : (isEn ? `Jupiter H${jupQ2H} supports marriage and family stability.` : `गुरुको ${toNep(jupQ2H)} भाव दृष्टिले पारिवारिक सुख र माङ्गलिक कार्यमा साथ दिन्छ।`),
      health: y
        ? (isEn
            ? `${replaceYearTokens(y.healthEn)} ${satTough ? 'Because of Saturn pressure, schedule regular preventive checkups, joint care, and restful sleep.' : 'Preventive exercise, seasonal diet, and calm breathing keep stamina resilient all year.'} Guard against fatigue during ${cautionMonthsEn}.`
            : `${replaceYearTokens(y.healthNe)} ${satTough ? 'शनिको प्रभावले जोर्नी, नसा, थकान र मानसिक तनावमा विशेष सचेत रहँदै नियमित स्वास्थ्य जाँच गर्नुहोला।' : 'नियमित योग, प्राणायाम, सन्तुलित आहार र पर्याप्त निद्राले वर्षभरि ऊर्जा उच्च राख्नेछ।'} विशेष गरी ${cautionMonthsNe} महिनामा खानपान र आराममा ध्यान दिनुहोला।`)
        : (isEn ? 'Maintain disciplined seasonal routines all year.' : 'वर्षभरि सन्तुलित दिनचर्या र योग-प्राणायाम अपनाउनुहोला।'),
      finance: y
        ? (isEn
            ? `${replaceYearTokens(y.financeEn)} Plan long-term savings, debt reduction, and asset diversification systematically under Saturn in H${satH}. Review contracts carefully before committing funds in ${cautionMonthsEn}.`
            : `${replaceYearTokens(y.financeNe)} शनि ${toNep(satH)} भावमा हुँदा आकस्मिक सट्टाबाजीभन्दा दीर्घकालीन बचत, ऋण व्यवस्थापन र सुरक्षित लगानी सर्वाधिक लाभदायक हुनेछ। ${cautionMonthsNe} महिनातिर ठुलो आर्थिक लेनदेन गर्दा दोहोर्याएर जाँच गर्नुहोला।`)
        : (isEn ? `Wealth grows steadily with disciplined planning under Saturn H${satH}.` : `शनि ${toNep(satH)} भावमा हुँदा अनुशासित बचत र दीर्घकालीन लगानी लाभदायक हुन्छ।`),
      luckyNumber,
      luckyColor,
      luckyDirection: isEn ? directions.yearly.en : directions.yearly.ne,
      directionReason: isEn ? directions.yearly.reasonEn : directions.yearly.reasonNe,
      rating,
      remedy: y
        ? (isEn
            ? `Annual Remedy (${bsNow.year} BS): ${replaceYearTokens(y.remedyEn)}${satTough ? ' Light a sesame-oil lamp on Saturdays and serve elders.' : ' Offer water to a Peepal tree on Thursdays.'} Orient major annual goals toward ${directions.yearly.en}.`
            : `वि.सं. ${toNep(bsNow.year)} को वार्षिक उपाय: ${replaceYearTokens(y.remedyNe)}${satTough ? ' साथै प्रत्येक शनिबार साँझ पीपलको फेदमा तिलको तेलको दीप बाली वृद्ध/असहायको सेवा गर्नु उत्तम हुन्छ।' : ' बिहीबार पहेँलो फूल वा फल अर्पण गरी गुरुजनको आशीर्वाद लिनुहोला।'} वार्षिक ठूला कार्यमा ${directions.yearly.ne} दिशाको उपयोग शुभ मानिन्छ।`)
        : (isEn ? REMEDIES_POOL_EN[(bsNow.year + idx) % REMEDIES_POOL_EN.length] : REMEDIES_POOL[(bsNow.year + idx) % REMEDIES_POOL.length]),
      periodLabel: isEn ? `Yearly • ${bsNow.year} BS (${yT1AD.year}–${yT1AD.year + 1})` : `वार्षिक • वि.सं. ${toNep(bsNow.year)} साल`,
      transitSummary: isEn
        ? `Jupiter ${signEn(yQ2Planets.jupiter ?? 0)} (H${jupQ2H}) • Saturn ${signEn(yQ2Planets.saturn ?? 0)} (H${satH}) • Rahu H${rahuH} / Ketu H${ketuH}`
        : `बृहस्पति: ${signNe(yQ2Planets.jupiter ?? 0)} (${toNep(jupQ2H)}) • शनि: ${signNe(yQ2Planets.saturn ?? 0)} (${toNep(satH)}) • राहु/केतु: ${toNep(rahuH)}/${toNep(ketuH)}`,
      focusLabel: isEn ? 'Saturn Status' : 'साढेसाती / अढैया',
      focusHighlight: isEn ? shaniPhaseEn : shaniPhaseNe,
      cautionNote: isEn
        ? (satTough ? `${shaniPhaseEn}: avoid shortcuts, disputes, and uncalculated debt throughout ${bsNow.year} BS, especially in ${cautionMonthsEn}.` : `Watch Rahu-Ketu axis (H${rahuH}/H${ketuH}) for impulsive choices in ${bsNow.year} BS, especially during ${cautionMonthsEn}.`)
        : (satTough ? `${shaniPhaseNe} को प्रभाव रहने हुँदा वि.सं. ${toNep(bsNow.year)} मा विशेष गरी ${cautionMonthsNe} महिनातिर हतार, विवाद र अनुचित ऋणबाट बच्नुहोला।` : `राहु-केतु (${toNep(rahuH)}/${toNep(ketuH)} भाव) को प्रभावले ${cautionMonthsNe} महिनातिर आकस्मिक निर्णय र भ्रमबाट संयम अपनाउनुहोला।`),
      timeline: isEn
        ? [
            { label: 'Q1 (Baisakh–Ashadh)', detail: `Jupiter ${signEn(yQ1Planets.jupiter ?? 0)} (H${jupQ1H}): Set annual foundations, career roadmaps, and education plans.`, tone: jupTone(jupQ1H) },
            { label: 'Q2 (Shrawan–Ashwin)', detail: `Jupiter ${signEn(yQ2Planets.jupiter ?? 0)} (H${jupQ2H}), Saturn H${satH}: Key decisions, festival gatherings, and visibility peaks.`, tone: jupTone(jupQ2H) },
            { label: 'Q3 (Kartik–Poush)', detail: `Jupiter ${signEn(yQ3Planets.jupiter ?? 0)} (H${jupQ3H}): Financial consolidation, travel opportunities, and relationship deepening.`, tone: jupTone(jupQ3H) },
            { label: 'Q4 (Magh–Chaitra)', detail: `Jupiter ${signEn(yQ4Planets.jupiter ?? 0)} (H${jupQ4H}): Harvest results, clear debts, and plan for ${bsNow.year + 1} BS.`, tone: jupTone(jupQ4H) },
          ]
        : [
            { label: 'प्रथम त्रैमास (वैशाख–असार)', detail: `बृहस्पति ${signNe(yQ1Planets.jupiter ?? 0)} (${toNep(jupQ1H)} भाव): वर्षको आधार, कार्ययोजना र शैक्षिक संकल्प तय गर्ने चरण।`, tone: jupTone(jupQ1H) },
            { label: 'दोस्रो त्रैमास (साउन–असोज)', detail: `बृहस्पति ${signNe(yQ2Planets.jupiter ?? 0)} (${toNep(jupQ2H)} भाव), शनि ${toNep(satH)}: महत्त्वपूर्ण निर्णय, चाडपर्व मिलन र प्रतिष्ठा वृद्धिको समय।`, tone: jupTone(jupQ2H) },
            { label: 'तेस्रो त्रैमास (कात्तिक–पुस)', detail: `बृहस्पति ${signNe(yQ3Planets.jupiter ?? 0)} (${toNep(jupQ3H)} भाव): आर्थिक संकलन, यात्रा अवसर र पारिवारिक मजबुतीको चरण।`, tone: jupTone(jupQ3H) },
            { label: 'चौथो त्रैमास (माघ–चैत)', detail: `बृहस्पति ${signNe(yQ4Planets.jupiter ?? 0)} (${toNep(jupQ4H)} भाव): उपलब्धि समेट्ने, ऋण फर्स्यौट र वि.सं. ${toNep(bsNow.year + 1)} को तयारी।`, tone: jupTone(jupQ4H) },
          ],
      deepSections: isEn
        ? [
            {
              title: `Best & Caution Months (${bsNow.year} BS)`,
              content: `Peak months by live transit scoring: ${bestMonthsEn}. Caution months requiring patience, careful budgeting, and health care: ${cautionMonthsEn}.`,
              tone: 'good',
            },
            {
              title: 'Education, Foreign Travel & Legal Matters',
              content: `Jupiter moving through H${jupQ1H}–H${jupQ4H} and Rahu in H${rahuH} strongly affect higher studies, competitive exams, visas, and international ties. Double-check legal terms and keep backup documents ready.`,
              tone: jupTone(jupQ2H),
            },
            {
              title: 'Property, Vehicle & Long-Term Investments',
              content: `Saturn in H${satH} rewards verified, tangible assets over speculative bets. Plan real estate, renovation, or vehicle purchases during ${bestMonthsEn} with disciplined financing.`,
              tone: satTough ? 'caution' : 'good',
            },
            {
              title: `Saturn Phase (${shaniPhaseEn}) Analysis`,
              content: shaniDetailEn,
              tone: satTough ? 'caution' : 'good',
            },
            {
              title: 'Spiritual Growth & Annual Life Mantra',
              content: `Ketu in H${ketuH} deepens intuition, meditation, and charitable service. Consistent morning prayer, gratitude, and truth-centered conduct unlock quiet resilience throughout ${bsNow.year} BS.`,
              tone: 'neutral',
            },
          ]
        : [
            {
              title: `शुभ र सचेत महिनाहरू (वि.सं. ${toNep(bsNow.year)})`,
              content: `वास्तविक ग्रह गोचर स्कोरअनुसार सर्वाधिक शुभ महिना: ${bestMonthsNe}। संयम, बजेट अनुशासन र स्वास्थ्य सावधानी चाहिने महिना: ${cautionMonthsNe}।`,
              tone: 'good',
            },
            {
              title: 'शिक्षा, विदेश यात्रा र कानुनी क्षेत्र',
              content: `बृहस्पतिको ${toNep(jupQ1H)}–${toNep(jupQ4H)} भाव यात्रा र राहुको ${toNep(rahuH)} भाव प्रभावले उच्च शिक्षा, लोकसेवा/प्रतियोगिता, भिसा र वैदेशिक कारोबारमा महत्त्वपूर्ण अवसर र मोड ल्याउनेछ। कानुनी कागजात राम्ररी पढेर मात्र हस्ताक्षर गर्नुहोला।`,
              tone: jupTone(jupQ2H),
            },
            {
              title: 'घरजग्गा, वाहन र दीर्घकालीन लगानी रणनीति',
              content: `शनि ${toNep(satH)} भावमा रहेकाले जोखिमयुक्त सट्टाबाजीभन्दा जग्गा, घर, शिक्षा र सुरक्षित बचतमा लगानी गर्नु उत्तम हुन्छ। सवारी वा सम्पत्ति खरिदको योजना ${bestMonthsNe} महिनातिर पार्नु शुभ मानिन्छ।`,
              tone: satTough ? 'caution' : 'good',
            },
            {
              title: `साढेसाती / अढैया विश्लेषण (${shaniPhaseNe})`,
              content: shaniDetailNe,
              tone: satTough ? 'caution' : 'good',
            },
            {
              title: 'आध्यात्मिक उन्नति र सालभरिको जीवन-मन्त्र',
              content: `केतुको ${toNep(ketuH)} भाव गोचरले ध्यान, तीर्थयात्रा, दान-पुण्य र आत्मचिन्तनमा गहिरो रुचि जगाउनेछ। धैर्य, सत्यवादिता, नियमित साधना र परिवारप्रतिको सम्मानले वि.सं. ${toNep(bsNow.year)} मा भित्री शान्ति र दीर्घकालीन प्रगति सुनिश्चित गर्नेछ।`,
              tone: 'neutral',
            },
          ],
    };
  });
}

