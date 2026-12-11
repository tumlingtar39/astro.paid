// Accurate Astronomical Vedic Panchanga Utility for Nepal
// Supports dynamic date selection, AD to BS conversion, and precise 5 Limbs of Panchanga calculation.

import { Language, RashifalItem } from '../types';
import { ALL_RASHI_FORECASTS } from '../data/rashiForecasts';
import {
  calculateFullKundali,
  getSamvatsaraAtBirth,
  RASHI_NAMES,
} from './kundaliEngine';
import { convertADToBS, NEPALI_MONTHS_NE } from './nepaliCalendar';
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

export function getLiveDailyRashifal(targetDate: Date, period: 'daily' | 'weekly' | 'monthly' | 'yearly' = 'daily', lang: Language = 'ne'): RashifalItem[] {
  const panchang = getAstronomicalPanchang(targetDate);
  const year = targetDate.getFullYear();
  const month = targetDate.getMonth() + 1;
  const day = targetDate.getDate();
  const daySeed = year * 10000 + month * 100 + day;

  return RASHI_SPECS.map((spec, idx) => {
    // Check if we have dedicated static forecasts for weekly/monthly/yearly
    const dedicatedForecast = ALL_RASHI_FORECASTS.find(
      f => f.rashi === spec.rashi || f.englishName.toLowerCase() === spec.englishName.toLowerCase()
    );

    // Deterministic seed for each sign and period for daily dynamic calculations
    const periodMultiplier = period === 'weekly' ? 100 : period === 'monthly' ? 300 : period === 'yearly' ? 700 : 0;
    const signSeed = daySeed + (idx * 37) + periodMultiplier;
    const luckyNumber = ((signSeed % 9) + 1);
    const colorIdx = (signSeed + idx) % COLORS_POOL.length;
    const luckyColor = COLORS_POOL[colorIdx];
    const rating = 3 + (signSeed % 3); // 3, 4, or 5 stars

    const dateHeaderNe = `${panchang.bsDateStr} (${panchang.dayNameNe})`;
    const dateHeaderEn = `${panchang.englishDate} (${panchang.dayNameEn})`;

    let generalPred = '';
    let careerPred = '';
    let lovePred = '';
    let healthPred = '';
    let financePred = '';
    let remedy = REMEDIES_POOL[idx % REMEDIES_POOL.length];
    let finalLuckyNum = luckyNumber;
    let finalLuckyCol = luckyColor;
    let finalRating = rating;

    if (period === 'weekly' && dedicatedForecast) {
      // Distinct, authentic weekly forecast per zodiac sign
      const w = dedicatedForecast.weekly;
      generalPred = lang === 'en' ? w.predictionEn : w.predictionNe;
      careerPred = lang === 'en' ? w.careerEn : w.careerNe;
      lovePred = lang === 'en' ? w.loveEn : w.loveNe;
      healthPred = lang === 'en' ? w.healthEn : w.healthNe;
      financePred = lang === 'en' ? w.financeEn : w.financeNe;
      remedy = lang === 'en' ? w.remedyEn : w.remedyNe;
      finalLuckyNum = w.luckyNumber;
      finalLuckyCol = lang === 'en' ? w.luckyColorEn : w.luckyColorNe;
      finalRating = w.rating;
    } else if (period === 'monthly' && dedicatedForecast) {
      // Distinct, authentic monthly forecast per zodiac sign
      const m = dedicatedForecast.monthly;
      generalPred = lang === 'en' ? m.predictionEn : m.predictionNe;
      careerPred = lang === 'en' ? m.careerEn : m.careerNe;
      lovePred = lang === 'en' ? m.loveEn : m.loveNe;
      healthPred = lang === 'en' ? m.healthEn : m.healthNe;
      financePred = lang === 'en' ? m.financeEn : m.financeNe;
      remedy = lang === 'en' ? m.remedyEn : m.remedyNe;
      finalLuckyNum = m.luckyNumber;
      finalLuckyCol = lang === 'en' ? m.luckyColorEn : m.luckyColorNe;
      finalRating = m.rating;
    } else if (period === 'yearly' && dedicatedForecast) {
      // Distinct, authentic yearly forecast per zodiac sign
      const y = dedicatedForecast.yearly;
      generalPred = lang === 'en' ? y.predictionEn : y.predictionNe;
      careerPred = lang === 'en' ? y.careerEn : y.careerNe;
      lovePred = lang === 'en' ? y.loveEn : y.loveNe;
      healthPred = lang === 'en' ? y.healthEn : y.healthNe;
      financePred = lang === 'en' ? y.financeEn : y.financeNe;
      remedy = lang === 'en' ? y.remedyEn : y.remedyNe;
      finalLuckyNum = y.luckyNumber;
      finalLuckyCol = lang === 'en' ? y.luckyColorEn : y.luckyColorNe;
      finalRating = y.rating;
    } else {
      // Daily: Sign-specific customized dynamic forecast
      const dailySignVariationsNe = [
        // 0. मेष (Aries - Mars)
        {
          gen: `आज ${dateHeaderNe} मा राशिस्वामी मङ्गलको अनुकूल दृष्टिले साहस र पराक्रम बढ्नेछ। रोकिएका प्रशासनिक काम सम्पादन हुनेछन्।`,
          car: 'नयाँ परियोजना वा लगानी थाल्न शुभ समय छ। सहकर्मीको पूर्ण सहयोग मिल्नेछ।',
          lov: 'दाम्पत्य जीवनमा समर्पण र आत्मीयता छाउनेछ। प्रियजनसँग रमाइलो संवाद हुनेछ।',
          hea: 'शारीरिक उर्जा उच्च रहनेछ। बिहान सूर्य नमस्कार गर्दा मानसिक ताजगी मिल्नेछ।',
          fin: 'अचानक आर्थिक लाभ वा अड्किएको धन फिर्ता हुने सम्भावना छ।'
        },
        // 1. वृष (Taurus - Venus)
        {
          gen: `आज ${dateHeaderNe} मा राशिस्वामी शुक्रको शुभ प्रभावले भौतिक सुख र सौन्दर्यप्रति रुचि बढ्नेछ। पारिवारिक भेटघाट र मिष्ठान्न भोजनको योग छ।`,
          car: 'कला, बैंकिङ, डिजाइन र सञ्चार सम्बन्धी काममा ठूलो सफलता मिल्नेछ।',
          lov: 'सम्बन्धमा मधुरता र विश्वास बढ्नेछ। नयाँ प्रेम प्रस्ताव आउन सक्छ।',
          hea: 'खानपानमा ध्यान दिनुहोला। चिसो पेयबाट जोगिनु उपयुक्त हुनेछ।',
          fin: 'आम्दानीका नयाँ स्रोत पहिचान हुनेछन्। बचत वृद्धि हुने शुभ दिन छ।'
        },
        // 2. मिथुन (Gemini - Mercury)
        {
          gen: `आज ${dateHeaderNe} मा राशिस्वामी बुधको शुभ प्रभावले बौद्धिक चातुर्य र सञ्चार कलाले सबैको मन जित्न सकिनेछ।`,
          car: 'सूचना प्रविधि, अध्ययन, लेखन र व्यापारमा नयाँ उचाइ हासिल हुनेछ।',
          lov: 'मित्रता प्रेममा बदलिने सम्भावना छ। जीवनसाथीसँग रमाइलो यात्रा हुनेछ।',
          hea: 'मानसिक स्फूर्ति रहनेछ। आँखाको विश्रामका लागि स्क्रिन समय सन्तुलित राख्नुहोला।',
          fin: 'व्यापारमा राम्रो मुनाफा हुनेछ। अनलाइन वा शेयर कारोबारबाट लाभ मिल्नेछ।'
        },
        // 3. कर्कट (Cancer - Moon)
        {
          gen: `आज ${dateHeaderNe} मा राशिस्वामी चन्द्रमाको गतिशीलताले मनमा शान्ति, आन्तरिक सन्तोष र आध्यात्मिक ऊर्जा रहनेछ।`,
          car: 'शिक्षा, खाद्यन्न, होटल र सार्वजनिक सेवामा कार्यरत व्यक्तिहरूलाई उच्च सफलता मिल्नेछ।',
          lov: 'पारिवारिक सुख र आत्मीयता प्राप्त हुनेछ। जीवनसाथीको स्नेह मिल्नेछ।',
          hea: 'मौसमी रुघाखोकीबाट बच्न तातो झोलिलो खानेकुरा लाभदायक हुनेछ।',
          fin: 'घरायसी सुखसुविधामा खर्च भए पनि आम्दानीको नियमित प्रवाह सन्तोषजनक रहनेछ।'
        },
        // 4. सिंह (Leo - Sun)
        {
          gen: `आज ${dateHeaderNe} मा राशिस्वामी सूर्यदेवको प्रभावले मान-सम्मान, नेतृत्वदायी भूमिका र प्रशासनिक काममा सफलता मिल्नेछ।`,
          car: 'सरकारी तथा उच्च अधिकारीसँगको भेटघाट फलदायी हुनेछ। निर्णय क्षमताको प्रशंसा हुनेछ।',
          lov: 'सम्बन्धमा मर्यादा र स्पष्टता रहनेछ। परिवारको सल्लाह फलदायी हुनेछ।',
          hea: 'आत्मबल उच्च रहनेछ। नियमित व्यायाम र प्राणायामले ऊर्जा दोब्बर बनाउनेछ।',
          fin: 'व्यापारिक कारोबार वृद्धि हुनेछ। नयाँ सम्झौताबाट दीर्घकालीन लाभ मिल्नेछ।'
        },
        // 5. कन्या (Virgo - Mercury)
        {
          gen: `आज ${dateHeaderNe} मा वित्तीय व्यवस्थापन र कार्यदक्षतामा वृद्धि हुनेछ। रोकिएका व्यावहारिक कामहरू सुचारु हुनेछन्।`,
          car: 'लेखा, विश्लेषण, कानुनी मामिला र अनुसन्धानमा अग्रता मिल्नेछ।',
          lov: 'पारिवारिक दायित्व पूरा गर्दा आत्मसन्तुष्टि मिल्नेछ। आफन्तको सहयोग रहनेछ।',
          hea: 'पाचन प्रणालीको ख्याल राख्नुहोला। हरियो सागपात र स्वच्छ जल सेवन गर्नुहोला।',
          fin: 'बचत र लगानी योजनाहरू सफल हुनेछन्। पुराना ऋण असुली हुने योग छ।'
        },
        // 6. तुला (Libra - Venus)
        {
          gen: `आज ${dateHeaderNe} मा व्यक्तित्व विकास र साझेदारी कार्यमा सफलता मिल्नेछ। सामाजिक मान-प्रतिष्ठा अभिवृद्धि हुनेछ।`,
          car: 'साझेदारी व्यापार, फेसन र कूटनीतिक कार्यमा अभूतपूर्व लाभ मिल्नेछ।',
          lov: 'दाम्पत्य जीवनमा प्रगाढ प्रेम र रोमान्स छाउनेछ। सम्बन्ध सुमधुर रहनेछ।',
          hea: 'पर्याप्त पानी पिउनुहोला र दिनचर्यालाई अनुशासित राख्नुहोला।',
          fin: 'आर्थिक अवस्था सन्तोषजनक रहनेछ। भौतिक साधन खरिदमा खर्च हुन सक्छ।'
        },
        // 7. वृश्चिक (Scorpio - Mars)
        {
          gen: `आज ${dateHeaderNe} मा गूढ ज्ञान, अनुसन्धान र प्राविधिक काममा ठूलो प्रगति हुनेछ। पराक्रमले कठिन काम सहजै बन्नेछन्।`,
          car: 'इन्जिनियरिङ, चिकित्सा, सुरक्षा र खोजमूलक काममा विजय मिल्नेछ।',
          lov: 'सम्बन्धमा निष्ठा र गहिरो समझदारी रहनेछ। खुला हृदयले संवाद गर्नुहोला।',
          hea: 'शारीरिक स्फूर्ति उच्च रहनेछ। नियमित कसरत फलदायी हुनेछ।',
          fin: 'अचानक धनलाभ वा पुर्ख्यौली सम्पत्तिबाट लाभ हुने सम्भावना छ।'
        },
        // 8. धनु (Sagittarius - Jupiter)
        {
          gen: `आज ${dateHeaderNe} मा राशिस्वामी बृहस्पतिको अनुकूलताले भाग्यवृद्धि, उच्च अध्ययन र आध्यात्मिक आनन्द प्राप्त हुनेछ।`,
          car: 'शिक्षण, परामर्श, न्याय र कूटनीतिमा नयाँ उचाइ हासिल हुनेछ।',
          lov: 'पारिवारिक सम्बन्धमा सुख-शान्ति छाउनेछ। मित्रजनको स्नेह मिल्नेछ।',
          hea: 'आरोग्य राम्रो रहनेछ। सात्विक खानपानले मनमा शान्ति दिलाउनेछ।',
          fin: 'आम्दानीका नयाँ बाटा खुल्नेछन्। दीर्घकालीन लगानी फलदायी हुनेछ।'
        },
        // 9. मकर (Capricorn - Saturn)
        {
          gen: `आज ${dateHeaderNe} मा कर्मयोग, धैर्य र मिहिनेतको उच्च मूल्याङ्कन हुनेछ। उद्योग र प्रशासनिक क्षेत्रमा प्रगति हुनेछ।`,
          car: 'सार्वजनिक प्रशासन, निर्माण र प्राविधिक काममा वरिष्ठको विश्वास जितिनेछ।',
          lov: 'पारिवारिक जिम्मेवारी कुशलतापूर्वक पूरा हुनेछ। जीवनसाथीको साथ मिल्नेछ।',
          hea: 'जोर्नी र ढाडको ख्याल राख्नुहोला। हल्का स्ट्रेचिङ फलदायी हुनेछ।',
          fin: 'स्थिर सम्पत्ति जोडिने वा पुराना लगानीबाट प्रतिफल मिल्ने समय छ।'
        },
        // 10. कुम्भ (Aquarius - Saturn)
        {
          gen: `आज ${dateHeaderNe} मा नवप्रवर्तन, सामाजिक कार्य र भाग्यवृद्धिको शुभ योग छ। साथीभाइको पूर्ण साथ रहनेछ।`,
          car: 'सफ्टवेयर, अनुसन्धान, मिडिया र प्राविधिक स्टार्टअपमा सफलता मिल्नेछ।',
          lov: 'सम्बन्धमा नयाँ उल्लास रहनेछ। प्रियजनसँग विचारको सामञ्जस्य हुनेछ।',
          hea: 'मानसिक ताजगी र ऊर्जा उच्च रहनेछ। बिहान हिँड्ने बानीले लाभ दिनेछ।',
          fin: 'सामूहिक लगानी तथा नयाँ योजनाबाट राम्रो आर्थिक मुनाफा मिल्नेछ।'
        },
        // 11. मीन (Pisces - Jupiter)
        {
          gen: `आज ${dateHeaderNe} मा राशिस्वामी गुरुको कृपाले आध्यात्मिक जागरण, परोपकार र वैदेशिक कार्यमा सफलता मिल्नेछ।`,
          car: 'अध्यापन, परामर्श, स्वास्थ्य र परोपकारी संस्थामा नयाँ उचाइ हासिल हुनेछ।',
          lov: 'सम्बन्धमा समर्पण, विश्वास र मधुरता छाउनेछ। हार्दिक सहयोग पाइनेछ।',
          hea: 'ध्यान र शान्त वातावरणले शारीरिक तथा मानसिक आरोग्य बढाउनेछ।',
          fin: 'आर्थिक स्थिति सुदृढ रहनेछ। धार्मिक कार्यमा खर्च भए पनि आम्दानी वृद्धि हुनेछ।'
        }
      ];

      const signVar = dailySignVariationsNe[idx % dailySignVariationsNe.length];
      generalPred = signVar.gen;
      careerPred = signVar.car;
      lovePred = signVar.lov;
      healthPred = signVar.hea;
      financePred = signVar.fin;

      if (lang === 'en') {
        generalPred = `On ${dateHeaderEn}, favorable planetary transits bring smooth progress in ongoing tasks and positive vitality for ${spec.englishName}.`;
        careerPred = `Great prospects for career advancement, professional leadership, and fruitful agreements.`;
        lovePred = `Harmonious emotional understanding, mutual respect, and warm family bonding.`;
        healthPred = `High vitality and good health through balanced routine and mindfulness.`;
        financePred = `Positive financial returns, improved savings, and potential recovery of delayed funds.`;
      }
    }

    return {
      rashi: spec.rashi,
      englishName: spec.englishName,
      symbol: spec.symbol,
      prediction: generalPred,
      luckyNumber: finalLuckyNum,
      luckyColor: finalLuckyCol,
      rating: finalRating,
      career: careerPred,
      love: lovePred,
      health: healthPred,
      finance: financePred,
      remedy,
      periodLabel: lang === 'en'
        ? (period === 'daily'
            ? `Daily Horoscope (${dateHeaderEn})`
            : period === 'weekly'
            ? `Weekly Horoscope (${panchang.englishDate})`
            : period === 'monthly'
            ? `Monthly Horoscope (${panchang.bsMonthName})`
            : `Yearly Horoscope (Year 2026-2027)`)
        : (period === 'daily'
            ? `आजको दैनिक राशिफल (${dateHeaderNe})`
            : period === 'weekly'
            ? `साप्ताहिक राशिफल (${panchang.bsMonthName} महिना)`
            : period === 'monthly'
            ? `मासिक राशिफल (${panchang.bsMonthName} महिना)`
            : `वार्षिक राशिफल (नेपाली संवत् २०८३ साल)`)
    };
  });
}

