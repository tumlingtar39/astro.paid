import { DetailedPlanetPosition, KundaliResult } from '../types';
import {
  calculateAscendant,
  calculateFullKundali,
  calculateJulianDay,
  calculateLahiriAyanamsa,
  NAKSHATRA_NAMES,
  normalizeDeg,
  RASHI_NAMES,
  toDevanagariDigits,
} from './kundaliEngine';
import { convertADToBS, NEPALI_MONTHS_NE } from './nepaliCalendar';
import { GOTRAWALI_DATA } from '../data/gotrawaliData';

export type CeremonyType = 'vivaha' | 'bratabandha';

export interface GotraEntry {
  gotra: string;
  aliases: string[];
  pravara: string;
  rishi: string;
  veda: string;
}

export const GOTRA_DATABASE: GotraEntry[] = [
  {
    gotra: 'कश्यप',
    aliases: ['काश्यप', 'kashyap', 'kashyapa'],
    pravara: 'कश्यप, अवत्सार, नैध्रुव (त्रिप्रवर)',
    rishi: 'महर्षि कश्यप',
    veda: 'शुक्ल यजुर्वेद (माध्यन्दिनीय)',
  },
  {
    gotra: 'भारद्वाज',
    aliases: ['भरद्वाज', 'bharadwaj', 'bhardwaj'],
    pravara: 'आङ्गिरस, बार्हस्पत्य, भारद्वाज (त्रिप्रवर)',
    rishi: 'महर्षि भारद्वाज',
    veda: 'शुक्ल यजुर्वेद',
  },
  {
    gotra: 'वशिष्ठ',
    aliases: ['बशिष्ठ', 'वसिष्ठ', 'vashistha', 'bashistha', 'vasistha'],
    pravara: 'वशिष्ठ, शक्ति, पराशर (त्रिप्रवर)',
    rishi: 'महर्षि वशिष्ठ',
    veda: 'ऋग्वेद / शुक्ल यजुर्वेद',
  },
  {
    gotra: 'विश्वामित्र',
    aliases: ['विस्वामित्र', 'vishwamitra', 'biswamitra'],
    pravara: 'विश्वामित्र, देवरात, औदल (त्रिप्रवर)',
    rishi: 'महर्षि विश्वामित्र',
    veda: 'सामवेद',
  },
  {
    gotra: 'गौतम',
    aliases: ['gautam', 'gotam'],
    pravara: 'आङ्गिरस, आयस्य, गौतम (त्रिप्रवर)',
    rishi: 'महर्षि गौतम',
    veda: 'सामवेद',
  },
  {
    gotra: 'अत्रि',
    aliases: ['आत्रेय', 'atri', 'atreya'],
    pravara: 'आत्रेय, अर्चनानस, श्यावाश्व (त्रिप्रवर)',
    rishi: 'महर्षि अत्रि',
    veda: 'ऋग्वेद',
  },
  {
    gotra: 'कौण्डिन्य',
    aliases: ['कौडिन्य', 'कोडिन्य', 'kaundinya', 'kaudinya'],
    pravara: 'वशिष्ठ, मैत्रावरुण, कौण्डिन्य (त्रिप्रवर)',
    rishi: 'महर्षि कौण्डिन्य',
    veda: 'शुक्ल यजुर्वेद',
  },
  {
    gotra: 'गर्ग',
    aliases: ['गार्ग्य', 'garga', 'garg'],
    pravara: 'आङ्गिरस, गार्ग्य, सैत्य (त्रिप्रवर)',
    rishi: 'महर्षि गर्ग',
    veda: 'यजुर्वेद',
  },
  {
    gotra: 'शाण्डिल्य',
    aliases: ['सान्डिल्य', 'shandilya', 'sandilya'],
    pravara: 'कश्यप, अवत्सार, शाण्डिल्य (त्रिप्रवर)',
    rishi: 'महर्षि शाण्डिल्य',
    veda: 'सामवेद',
  },
  {
    gotra: 'पराशर',
    aliases: ['parashar', 'parasar'],
    pravara: 'वशिष्ठ, शक्ति, पराशर (त्रिप्रवर)',
    rishi: 'महर्षि पराशर',
    veda: 'यजुर्वेद',
  },
  {
    gotra: 'उपमन्यु',
    aliases: ['upamanyu'],
    pravara: 'वशिष्ठ, इन्द्रप्रमद, भरद्वसु (त्रिप्रवर)',
    rishi: 'महर्षि उपमन्यु',
    veda: 'यजुर्वेद',
  },
  {
    gotra: 'घृतकौशिक',
    aliases: ['घृतकौसिक', 'ghritakaushik'],
    pravara: 'कुशिक, गाधि, विश्वामित्र (त्रिप्रवर)',
    rishi: 'महर्षि कुशिक',
    veda: 'यजुर्वेद',
  },
  {
    gotra: 'कौशिक',
    aliases: ['kaushik', 'kausik'],
    pravara: 'विश्वामित्र, अघमर्षण, कौशिक (त्रिप्रवर)',
    rishi: 'महर्षि कौशिक',
    veda: 'यजुर्वेद',
  },
  {
    gotra: 'भार्गव',
    aliases: ['जमदग्नि', 'जामदग्न्य', 'bhargava', 'jamadagni'],
    pravara: 'भार्गव, च्यावन, आप्नवान, और्व, जामदग्न्य (पञ्चप्रवर)',
    rishi: 'महर्षि भृगु / जमदग्नि',
    veda: 'शुक्ल यजुर्वेद',
  },
  {
    gotra: 'धनञ्जय',
    aliases: ['धनन्जय', 'dhananjaya'],
    pravara: 'विश्वामित्र, मधुच्छन्दस, धनञ्जय (त्रिप्रवर)',
    rishi: 'महर्षि धनञ्जय',
    veda: 'यजुर्वेद',
  },
  {
    gotra: 'सावर्ण',
    aliases: ['सावर्ण्य', 'savarna'],
    pravara: 'भार्गव, च्यावन, आप्नवान, और्व, जामदग्न्य (पञ्चप्रवर)',
    rishi: 'महर्षि सावर्ण',
    veda: 'शुक्ल यजुर्वेद',
  },
  {
    gotra: 'मुद्गल',
    aliases: ['मौद्गल्य', 'mudgal', 'maudgalya'],
    pravara: 'आङ्गिरस, भार्म्याश्व, मौद्गल्य (त्रिप्रवर)',
    rishi: 'महर्षि मुद्गल',
    veda: 'ऋग्वेद',
  },
  {
    gotra: 'शौनक',
    aliases: ['shaunak', 'saunak'],
    pravara: 'गार्त्समद, शौनक (पञ्चप्रवर)',
    rishi: 'महर्षि शौनक',
    veda: 'ऋग्वेद',
  },
  {
    gotra: 'माण्डव्य',
    aliases: ['मांडव्य', 'mandavya'],
    pravara: 'आङ्गिरस, बार्हस्पत्य, माण्डव्य (त्रिप्रवर)',
    rishi: 'महर्षि माण्डव्य',
    veda: 'यजुर्वेद',
  },
  {
    gotra: 'हरित',
    aliases: ['हारित', 'harit', 'harita'],
    pravara: 'आङ्गिरस, अम्बरीष, यौवनाश्व (त्रिप्रवर)',
    rishi: 'महर्षि हरित',
    veda: 'यजुर्वेद',
  },
  {
    gotra: 'अगस्त्य',
    aliases: ['agastya'],
    pravara: 'अगस्त्य, दार्ढ्याच्युत, इध्मवाह (त्रिप्रवर)',
    rishi: 'महर्षि अगस्त्य',
    veda: 'ऋग्वेद',
  },
  {
    gotra: 'कात्यायन',
    aliases: ['katyayan', 'katyayani'],
    pravara: 'विश्वामित्र, अष्टक, लौहित (त्रिप्रवर)',
    rishi: 'महर्षि कात्यायन',
    veda: 'शुक्ल यजुर्वेद',
  },
];

export interface GotraResolution {
  gotra: string;
  pravara: string;
  rishi: string;
  veda: string;
  isKnown: boolean;
}

export function lookupGotraInfo(gotraInput: string): GotraResolution {
  const clean = (gotraInput || '').trim().replace(/गोत्र$/u, '').trim();
  if (!clean) {
    return {
      gotra: '',
      pravara: 'त्रिप्रवर (गोत्रानुसार)',
      rishi: 'कुलर्षि',
      veda: 'शुक्ल यजुर्वेद',
      isKnown: false,
    };
  }
  const lower = clean.toLowerCase();
  const match = GOTRA_DATABASE.find(
    (g) =>
      g.gotra === clean ||
      g.gotra.toLowerCase() === lower ||
      g.aliases.some((a) => a.toLowerCase() === lower || clean.includes(a))
  );
  if (match) {
    return {
      gotra: match.gotra,
      pravara: match.pravara,
      rishi: match.rishi,
      veda: match.veda,
      isKnown: true,
    };
  }
  const extendedMatch = GOTRAWALI_DATA.find(
    (g) =>
      g.gotra === clean ||
      g.gotra.toLowerCase() === lower ||
      g.gotraEn.toLowerCase() === lower ||
      g.aliases.some((a) => a.toLowerCase() === lower || clean.includes(a))
  );
  if (extendedMatch) {
    return {
      gotra: extendedMatch.gotra,
      pravara: extendedMatch.pravara,
      rishi: extendedMatch.moolRishi,
      veda: extendedMatch.veda,
      isKnown: true,
    };
  }
  return {
    gotra: clean,
    pravara: `${clean} त्रिप्रवर (शास्त्रीय परम्परानुसार)`,
    rishi: `महर्षि ${clean}`,
    veda: 'शुक्ल यजुर्वेद',
    isKnown: false,
  };
}

export interface DetectedRashiInfo {
  rashiIndex: number;
  rashiNe: string;
  rashiEn: string;
  lordNe: string;
  matchedSyllable: string;
  isAutoDetected: boolean;
}

const DEVANAGARI_RASHI_RULES: { rashiIndex: number; prefixes: string[] }[] = [
  { rashiIndex: 0, prefixes: ['चु', 'चे', 'चो', 'ला', 'लि', 'ली', 'लु', 'लू', 'ले', 'लो', 'ल', 'अ', 'आ'] },
  { rashiIndex: 1, prefixes: ['इ', 'ई', 'उ', 'ऊ', 'ए', 'ऐ', 'ओ', 'औ', 'वा', 'वि', 'वी', 'वु', 'वू', 'वे', 'वो', 'बा', 'बि', 'बी', 'बु', 'बे', 'बो', 'ब'] },
  { rashiIndex: 2, prefixes: ['का', 'कि', 'की', 'कु', 'कू', 'क', 'घ', 'ङ', 'छ', 'के', 'को', 'हा', 'ह'] },
  { rashiIndex: 3, prefixes: ['हि', 'ही', 'हु', 'हू', 'हे', 'हो', 'डा', 'डि', 'डी', 'डु', 'डू', 'डे', 'डो', 'ड'] },
  { rashiIndex: 4, prefixes: ['मा', 'मि', 'मी', 'मु', 'मू', 'मे', 'मो', 'म', 'टा', 'टि', 'टी', 'टु', 'टू', 'टे', 'ट'] },
  { rashiIndex: 5, prefixes: ['टो', 'पा', 'पि', 'पी', 'पु', 'पू', 'प', 'ष', 'ण', 'ठा', 'ठ', 'पे', 'पो', 'प्र'] },
  { rashiIndex: 6, prefixes: ['रा', 'रि', 'री', 'रु', 'रू', 'रे', 'रो', 'र', 'ता', 'ति', 'ती', 'तु', 'तू', 'ते', 'त'] },
  { rashiIndex: 7, prefixes: ['तो', 'ना', 'नि', 'नी', 'नु', 'नू', 'ने', 'नो', 'न', 'या', 'यि', 'यी', 'यु', 'यू', 'य'] },
  { rashiIndex: 8, prefixes: ['ये', 'यो', 'भा', 'भि', 'भी', 'भु', 'भू', 'भ', 'धा', 'धि', 'धु', 'ध', 'फा', 'फ', 'ढा', 'भे'] },
  { rashiIndex: 9, prefixes: ['भो', 'जा', 'जि', 'जी', 'जु', 'जे', 'जो', 'ज', 'खा', 'खि', 'खी', 'खु', 'खू', 'खे', 'खो', 'ख', 'गा', 'गि', 'गी', 'ग'] },
  { rashiIndex: 10, prefixes: ['गु', 'गू', 'गे', 'गो', 'सा', 'सि', 'सी', 'सु', 'सू', 'से', 'सो', 'स', 'श', 'दा', 'द'] },
  { rashiIndex: 11, prefixes: ['दि', 'दी', 'दु', 'दू', 'थ', 'झ', 'ञ', 'दे', 'दो', 'चा', 'चि', 'ची', 'च'] },
];

const ROMAN_RASHI_RULES: { rashiIndex: number; prefixes: string[] }[] = [
  { rashiIndex: 0, prefixes: ['chu', 'che', 'cho', 'la', 'li', 'lu', 'le', 'lo', 'a'] },
  { rashiIndex: 1, prefixes: ['i', 'ee', 'u', 'oo', 'e', 'o', 'va', 'vi', 'vu', 've', 'vo', 'ba', 'bi', 'bu', 'be', 'bo'] },
  { rashiIndex: 2, prefixes: ['ka', 'ki', 'ku', 'gh', 'chh', 'ke', 'ko', 'ha'] },
  { rashiIndex: 3, prefixes: ['hi', 'hu', 'he', 'ho', 'da', 'di', 'du', 'de', 'do'] },
  { rashiIndex: 4, prefixes: ['ma', 'mi', 'mu', 'me', 'mo', 'ta', 'ti', 'tu', 'te'] },
  { rashiIndex: 5, prefixes: ['to', 'pa', 'pi', 'pu', 'pe', 'po', 'pr', 'sh', 'th'] },
  { rashiIndex: 6, prefixes: ['ra', 'ri', 'ru', 're', 'ro', 'ta', 'ti', 'tu', 'te'] },
  { rashiIndex: 7, prefixes: ['na', 'ni', 'nu', 'ne', 'no', 'ya', 'yi', 'yu'] },
  { rashiIndex: 8, prefixes: ['ye', 'yo', 'bha', 'bhi', 'bhu', 'bhe', 'dha', 'pha', 'dh'] },
  { rashiIndex: 9, prefixes: ['bho', 'ja', 'ji', 'ju', 'je', 'jo', 'kha', 'khi', 'khu', 'khe', 'kho', 'ga', 'gi'] },
  { rashiIndex: 10, prefixes: ['gu', 'ge', 'go', 'sa', 'si', 'su', 'se', 'so', 'da', 's'] },
  { rashiIndex: 11, prefixes: ['di', 'du', 'tha', 'jha', 'de', 'do', 'cha', 'chi'] },
];

export function detectNameRashi(name: string, overrideRashiIndex?: number): DetectedRashiInfo {
  if (typeof overrideRashiIndex === 'number' && overrideRashiIndex >= 0 && overrideRashiIndex < 12) {
    const r = RASHI_NAMES[overrideRashiIndex];
    return {
      rashiIndex: overrideRashiIndex,
      rashiNe: r.ne,
      rashiEn: r.en,
      lordNe: r.lordNe,
      matchedSyllable: (name || '').trim().slice(0, 2) || r.ne,
      isAutoDetected: false,
    };
  }

  const clean = (name || '').trim();
  if (!clean) {
    return {
      rashiIndex: 0,
      rashiNe: RASHI_NAMES[0].ne,
      rashiEn: RASHI_NAMES[0].en,
      lordNe: RASHI_NAMES[0].lordNe,
      matchedSyllable: '',
      isAutoDetected: false,
    };
  }

  const stripped = clean
    .replace(/^(श्री|श्रीमती|सुश्री|कु\.|कुमारी|आयुष्मान्|चि\.|चिरञ्जीवी|Mr\.|Mrs\.|Ms\.)\s+/iu, '')
    .trim();

  let bestDevanagariMatch: { rashiIndex: number; len: number; sym: string } | null = null;
  for (const rule of DEVANAGARI_RASHI_RULES) {
    for (const prefix of rule.prefixes) {
      if (stripped.startsWith(prefix)) {
        if (!bestDevanagariMatch || prefix.length > bestDevanagariMatch.len) {
          bestDevanagariMatch = { rashiIndex: rule.rashiIndex, len: prefix.length, sym: prefix };
        }
      }
    }
  }
  if (bestDevanagariMatch) {
    const r = RASHI_NAMES[bestDevanagariMatch.rashiIndex];
    return {
      rashiIndex: bestDevanagariMatch.rashiIndex,
      rashiNe: r.ne,
      rashiEn: r.en,
      lordNe: r.lordNe,
      matchedSyllable: bestDevanagariMatch.sym,
      isAutoDetected: true,
    };
  }

  const lower = stripped.toLowerCase();
  let bestRomanMatch: { rashiIndex: number; len: number; sym: string } | null = null;
  for (const rule of ROMAN_RASHI_RULES) {
    for (const prefix of rule.prefixes) {
      if (lower.startsWith(prefix)) {
        if (!bestRomanMatch || prefix.length > bestRomanMatch.len) {
          bestRomanMatch = { rashiIndex: rule.rashiIndex, len: prefix.length, sym: prefix };
        }
      }
    }
  }
  if (bestRomanMatch) {
    const r = RASHI_NAMES[bestRomanMatch.rashiIndex];
    return {
      rashiIndex: bestRomanMatch.rashiIndex,
      rashiNe: r.ne,
      rashiEn: r.en,
      lordNe: r.lordNe,
      matchedSyllable: bestRomanMatch.sym,
      isAutoDetected: true,
    };
  }

  return {
    rashiIndex: 0,
    rashiNe: RASHI_NAMES[0].ne,
    rashiEn: RASHI_NAMES[0].en,
    lordNe: RASHI_NAMES[0].lordNe,
    matchedSyllable: stripped.slice(0, 2),
    isAutoDetected: false,
  };
}

/**
 * Compute Parashari Navamsha (D9) Sign from sidereal Lagna degree (0..360)
 */
export function calculateLagnaNavamsha(lagnaDeg: number): {
  signIndex: number;
  signNe: string;
  signEn: string;
} {
  const norm = normalizeDeg(lagnaDeg);
  const rashiIdx = Math.floor(norm / 30);
  const degInSign = norm % 30;
  const navPart = Math.min(8, Math.floor(degInSign / (30 / 9)));
  const modality = rashiIdx % 3; // 0 = Movable (Chara), 1 = Fixed (Sthira), 2 = Dual (Dwiswabhava)
  const startSign =
    modality === 0 ? rashiIdx : modality === 1 ? (rashiIdx + 8) % 12 : (rashiIdx + 4) % 12;
  const navSign = (startSign + navPart) % 12;
  return {
    signIndex: navSign,
    signNe: RASHI_NAMES[navSign].ne,
    signEn: RASHI_NAMES[navSign].en,
  };
}

export interface DailyLagnaWindow {
  rashiIndex: number;
  rashiNe: string;
  rashiEn: string;
  startTimeStr: string;
  endTimeStr: string;
  midTime24: string;
  isAuspicious: boolean;
}

const SHUBHA_LAGNA_INDICES = new Set([1, 2, 3, 4, 5, 6, 8, 11]); // वृष, मिथुन, कर्कट, सिंह, कन्या, तुला, धनु, मीन

function formatTime12Devanagari(totalMinutes: number): string {
  const mNorm = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const h24 = Math.floor(mNorm / 60);
  const mins = mNorm % 60;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 || 12;
  const periodNe = h24 < 12 ? 'बिहान' : h24 < 17 ? 'दिउँसो' : h24 < 20 ? 'साँझ' : 'राति';
  return `${periodNe} ${toDevanagariDigits(String(h12).padStart(2, '0'))}:${toDevanagariDigits(String(mins).padStart(2, '0'))} ${period}`;
}

function formatTime24Ascii(totalMinutes: number): string {
  const mNorm = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const h24 = Math.floor(mNorm / 60);
  const mins = mNorm % 60;
  return `${String(h24).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

function parseTime24(timeStr: string): number {
  const [h, m] = (timeStr || '10:15').split(':').map(Number);
  return (isNaN(h) ? 10 : h) * 60 + (isNaN(m) ? 15 : m);
}

function shiftADDate(adDateStr: string, deltaDays: number): string {
  const [y, m, d] = adDateStr.split('-').map(Number);
  if (!y || !m || !d) return adDateStr;
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays, 12, 0, 0));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

function parseSunriseMinutes(sunriseStr?: string): number {
  if (!sunriseStr) return 360; // 06:00 default
  // Convert Devanagari digits to ASCII if needed
  const devMap: Record<string, string> = {
    '०': '0', '१': '1', '२': '2', '३': '3', '४': '4',
    '५': '5', '६': '6', '७': '7', '८': '8', '९': '9',
  };
  const ascii = sunriseStr.replace(/[०-९]/g, (c) => devMap[c] || c);
  const match = ascii.match(/(\d{1,2}):(\d{2})/);
  if (!match) return 360;
  let h = parseInt(match[1], 10);
  const m = parseInt(match[2], 10);
  if (ascii.includes('PM') && h < 12) h += 12;
  if (ascii.includes('AM') && h === 12) h = 0;
  return h * 60 + m;
}

function computeGhatiPalaFromSunrise(
  sunriseStr: string | undefined,
  targetTime24: string
): { ghati: number; pala: number; ghatiDevanagari: string; palaDevanagari: string } {
  const srMin = parseSunriseMinutes(sunriseStr);
  const tMin = parseTime24(targetTime24);
  const diffMin = tMin >= srMin ? tMin - srMin : tMin + 1440 - srMin;
  const ghatiFloat = diffMin / 24;
  const ghati = Math.floor(ghatiFloat);
  const pala = Math.min(59, Math.round((ghatiFloat - ghati) * 60));
  return {
    ghati,
    pala,
    ghatiDevanagari: toDevanagariDigits(ghati),
    palaDevanagari: toDevanagariDigits(String(pala).padStart(2, '0')),
  };
}

function stripEnglishParen(text: string): string {
  return (text || '').replace(/\s*\([^)]*\)/g, '').trim();
}

function getSanskritVaraStem(varaNe: string): string {
  if (varaNe.includes('रवि') || varaNe.includes('आइत') || varaNe.includes('आदित्य')) return 'आदित्य';
  if (varaNe.includes('सोम')) return 'सोम';
  if (varaNe.includes('भौम') || varaNe.includes('मङ्गल') || varaNe.includes('मंगल')) return 'भौम';
  if (varaNe.includes('सौम्य') || varaNe.includes('बुध')) return 'बुध';
  if (varaNe.includes('गुरु') || varaNe.includes('बिही')) return 'गुरु';
  if (varaNe.includes('भृगु') || varaNe.includes('शुक्र')) return 'शुक्र';
  if (varaNe.includes('स्थिर') || varaNe.includes('शनि')) return 'शनि';
  return stripEnglishParen(varaNe).replace(/वार$/, '');
}

function getCleanPakshaWord(pakshaNe: string): string {
  return pakshaNe.includes('कृष्ण') ? 'कृष्ण' : 'शुक्ल';
}

function getCleanTithiWord(tithiNe: string): string {
  const cleaned = stripEnglishParen(tithiNe)
    .replace(/शुक्ल पक्ष|कृष्ण पक्ष/g, '')
    .trim();
  return cleaned || 'पञ्चमी';
}

function getCleanYogaWord(yogaNe: string): string {
  return stripEnglishParen(yogaNe).trim() || 'शुभ';
}

function getCleanKaranaWord(karanaNe: string): string {
  return stripEnglishParen(karanaNe).trim() || 'बव';
}

function getCleanNakshatraWord(nakNe: string): string {
  return stripEnglishParen(nakNe).trim() || 'रोहिणी';
}

/**
 * Compute all Lagna transition windows from 05:00 AM to 22:30 PM on the chosen date & location
 */
export function calculateDailyLagnaWindows(
  adDate: string,
  lat: number,
  lon: number,
  tzOffset: number
): DailyLagnaWindow[] {
  const [y, m, d] = adDate.split('-').map(Number);
  if (!y || !m || !d) return [];

  const baseLocalMidnightUtcMs = Date.UTC(y, m - 1, d, 0, 0, 0) - tzOffset * 3600 * 1000;

  const getLagnaIdxAtMin = (minOffset: number): number => {
    const utc = new Date(baseLocalMidnightUtcMs + minOffset * 60 * 1000);
    const jd = calculateJulianDay(utc);
    const ayan = calculateLahiriAyanamsa(jd);
    const asc = calculateAscendant(utc, lat, lon, ayan);
    return Math.floor(normalizeDeg(asc) / 30);
  };

  const windows: DailyLagnaWindow[] = [];
  let currentIdx = getLagnaIdxAtMin(300);
  let blockStart = 300;

  for (let min = 305; min <= 1350; min += 5) {
    const idx = getLagnaIdxAtMin(min);
    if (idx !== currentIdx) {
      const r = RASHI_NAMES[currentIdx];
      const mid = Math.floor((blockStart + min) / 2);
      windows.push({
        rashiIndex: currentIdx,
        rashiNe: r.ne,
        rashiEn: r.en,
        startTimeStr: formatTime12Devanagari(blockStart),
        endTimeStr: formatTime12Devanagari(min),
        midTime24: formatTime24Ascii(mid),
        isAuspicious: SHUBHA_LAGNA_INDICES.has(currentIdx),
      });
      currentIdx = idx;
      blockStart = min;
    }
  }
  const lastR = RASHI_NAMES[currentIdx];
  const lastMid = Math.floor((blockStart + 1350) / 2);
  windows.push({
    rashiIndex: currentIdx,
    rashiNe: lastR.ne,
    rashiEn: lastR.en,
    startTimeStr: formatTime12Devanagari(blockStart),
    endTimeStr: formatTime12Devanagari(1350),
    midTime24: formatTime24Ascii(lastMid),
    isAuspicious: SHUBHA_LAGNA_INDICES.has(currentIdx),
  });

  return windows;
}

export interface MahurInput {
  ceremonyType: CeremonyType;
  adDate: string; // Main Ceremony AD Date YYYY-MM-DD
  lagnaTime: string; // Main Ceremony Time HH:MM (24-hr)
  // Purvanga (Day-before / morning Ganesh-Mandap-Matrika-Nandi-Grahamakh)
  purvangaMode?: 'day_before' | 'same_day_morning' | 'custom';
  purvangaAdDate?: string;
  purvangaTime?: string; // HH:MM
  facingDirection?: 'पूर्व' | 'उत्तर' | 'पश्चिम' | 'दक्षिण' | 'ईशान';
  placeName: string;
  latitude: number;
  longitude: number;
  timezone: number;
  // Groom (Var) / Batuk fields
  groomName: string;
  groomGotra: string;
  groomFatherName?: string;
  groomGrandfatherName?: string;
  groomRashiOverride?: number;
  // Bride (Kanya) fields (for Vivaha)
  brideName?: string;
  brideGotra?: string;
  brideFatherName?: string;
  brideGrandfatherName?: string;
  brideRashiOverride?: number;
  // Bratabandha mother name
  motherName?: string;
  // Optional sender & Pandit
  senderSide?: 'bride_to_groom' | 'groom_to_bride';
  panditName?: string;
}

export interface MahurScheduleItem {
  titleNe: string;
  timeStr: string;
  detailNe: string;
  isMainLagna?: boolean;
}

export interface PatrikaTextSegment {
  text: string;
  isDynamic?: boolean;
}

export interface MahurPatrikaResult {
  ceremonyType: CeremonyType;
  bsDateFormatted: string;
  bsYearDevanagari: string;
  adDateFormatted: string;
  kundali: KundaliResult;
  purvangaKundali: KundaliResult;
  uditLagna: DetailedPlanetPosition;
  mainNavamshaNe: string;
  mainGhatiPala: { ghatiDevanagari: string; palaDevanagari: string };
  purvangaLagnaNe: string;
  purvangaNavamshaNe: string;
  purvangaGhatiPala: { ghatiDevanagari: string; palaDevanagari: string };
  purvangaBsDateStr: string;
  lagnaWindowText: string;
  dailyLagnas: DailyLagnaWindow[];
  groomGotraInfo: GotraResolution;
  brideGotraInfo: GotraResolution;
  groomRashiInfo: DetectedRashiInfo;
  brideRashiInfo: DetectedRashiInfo;
  isSagotraWarning: boolean;
  rashiCompatibilityNote: string;
  muhuratQualityNotes: { label: string; value: string; isAuspicious: boolean }[];
  scheduleItems: MahurScheduleItem[];
  ritualOpeningShloka: string;
  ritualOpeningShlokaSegments: PatrikaTextSegment[];
  ritualParagraph1Purvanga: string;
  ritualParagraph1PurvangaSegments: PatrikaTextSegment[];
  ritualParagraph2Main: string;
  ritualParagraph2MainSegments: PatrikaTextSegment[];
  lineageSummaryLine: string;
  sanskritOpeningLine: string;
  patrikaBodyParagraphs: string[];
  patrikaBodyParagraphSegments: PatrikaTextSegment[][];
  blessingShloka: string;
  panditSignature: string;
  plainTextForCopy: string;
}

const VIVAHA_SHUBHA_NAKSHATRAS = new Set([3, 4, 9, 11, 12, 14, 16, 18, 20, 25, 26]);
const BRATABANDHA_SHUBHA_NAKSHATRAS = new Set([0, 3, 4, 6, 7, 12, 13, 14, 21, 22, 23, 26]);

export function generateMahurPatrika(input: MahurInput): MahurPatrikaResult {
  const lat = input.latitude || 27.7172;
  const lon = input.longitude || 85.324;
  const tz = input.timezone ?? 5.75;
  const placeClean = input.placeName || 'काठमाडौँ';
  const mainTime24 = input.lagnaTime || '10:15';
  const facingDir = input.facingDirection || 'पूर्व';

  // 1. Main Ceremony Astronomical Calculation
  const kundali = calculateFullKundali({
    name: input.ceremonyType === 'vivaha' ? 'विवाह लग्न मुहूर्त' : 'व्रतबन्ध लग्न मुहूर्त',
    gender: 'other',
    birthDate: input.adDate,
    birthTime: mainTime24,
    birthPlace: placeClean,
    latitude: lat,
    longitude: lon,
    timezone: tz,
    houseSystem: 'whole_sign',
    nodeType: 'true',
  });

  // 2. Purvanga (Day-before or Same-day morning) Astronomical Calculation
  const purvangaMode = input.purvangaMode || 'day_before';
  const purvangaAdDate =
    purvangaMode === 'custom' && input.purvangaAdDate
      ? input.purvangaAdDate
      : purvangaMode === 'same_day_morning'
      ? input.adDate
      : shiftADDate(input.adDate, -1);

  const purvangaTime24 =
    input.purvangaTime ||
    (purvangaMode === 'same_day_morning' ? '07:30' : '09:15');

  const purvangaKundali = calculateFullKundali({
    name: 'पूर्वाङ्ग लग्न मुहूर्त',
    gender: 'other',
    birthDate: purvangaAdDate,
    birthTime: purvangaTime24,
    birthPlace: placeClean,
    latitude: lat,
    longitude: lon,
    timezone: tz,
    houseSystem: 'whole_sign',
    nodeType: 'true',
  });

  // 3. Chooda Karma (for Bratabandha — morning of main day, ~90 mins before Gayatri Daan)
  const mainMinutes = parseTime24(mainTime24);
  const choodaMinutes = Math.max(375, mainMinutes - 90);
  const choodaTime24 = formatTime24Ascii(choodaMinutes);
  const choodaKundali =
    input.ceremonyType === 'bratabandha'
      ? calculateFullKundali({
          name: 'चूडा कर्म मुहूर्त',
          gender: 'other',
          birthDate: input.adDate,
          birthTime: choodaTime24,
          birthPlace: placeClean,
          latitude: lat,
          longitude: lon,
          timezone: tz,
          houseSystem: 'whole_sign',
          nodeType: 'true',
        })
      : kundali;

  const panchanga = kundali.panchanga;
  const purvPanchanga = purvangaKundali.panchanga;

  const uditLagna =
    kundali.planetPositions.find((p) => p.id === 'lagna') || kundali.planetPositions[0];
  const purvLagna =
    purvangaKundali.planetPositions.find((p) => p.id === 'lagna') ||
    purvangaKundali.planetPositions[0];
  const choodaLagna =
    choodaKundali.planetPositions.find((p) => p.id === 'lagna') || choodaKundali.planetPositions[0];

  const mainNavamsha = calculateLagnaNavamsha(uditLagna.degree);
  const purvNavamsha = calculateLagnaNavamsha(purvLagna.degree);
  const choodaNavamsha = calculateLagnaNavamsha(choodaLagna.degree);

  const mainGhatiPala = computeGhatiPalaFromSunrise(panchanga.sunrise, mainTime24);
  const purvangaGhatiPala = computeGhatiPalaFromSunrise(purvPanchanga.sunrise, purvangaTime24);
  const choodaGhatiPala = computeGhatiPalaFromSunrise(panchanga.sunrise, choodaTime24);

  const [y, m, d] = input.adDate.split('-').map(Number);
  const bsObj = convertADToBS(y || 2026, m || 5, d || 15);
  const bsMonthName = panchanga.bsMonthName || NEPALI_MONTHS_NE[(bsObj.month || 1) - 1] || 'वैशाख';
  const bsYearDevanagari = toDevanagariDigits(panchanga.vikramYear || bsObj.year);
  const bsDayDevanagari = toDevanagariDigits(panchanga.bsDay || bsObj.day);
  const bsDateFormatted = `वि.सं. ${bsYearDevanagari} साल ${bsMonthName} ${bsDayDevanagari} गते ${panchanga.varaNe}`;
  const adDateFormatted = `${toDevanagariDigits(y)}-${toDevanagariDigits(String(m).padStart(2, '0'))}-${toDevanagariDigits(String(d).padStart(2, '0'))} ई.सं.`;

  const [py, pm, pd] = purvangaAdDate.split('-').map(Number);
  const purvBsObj = convertADToBS(py || 2026, pm || 5, pd || 14);
  const purvBsMonthName = purvPanchanga.bsMonthName || NEPALI_MONTHS_NE[(purvBsObj.month || 1) - 1] || 'वैशाख';
  const purvBsYearDev = toDevanagariDigits(purvPanchanga.vikramYear || purvBsObj.year);
  const purvBsDayDev = toDevanagariDigits(purvPanchanga.bsDay || purvBsObj.day);
  const purvangaBsDateStr = `वि.सं. ${purvBsYearDev} ${purvBsMonthName} ${purvBsDayDev} गते`;

  const dailyLagnas = calculateDailyLagnaWindows(input.adDate, lat, lon, tz);
  const matchingWindow = dailyLagnas.find((w) => w.rashiIndex === uditLagna.rashiIndex);
  const exactTimeLabel = formatTime12Devanagari(mainMinutes);
  const lagnaWindowText = matchingWindow
    ? `${exactTimeLabel} (${uditLagna.rashiNe} लग्न: ${matchingWindow.startTimeStr} – ${matchingWindow.endTimeStr})`
    : `${exactTimeLabel} (${uditLagna.rashiNe} लग्न)`;

  const groomGotraInfo = lookupGotraInfo(input.groomGotra);
  const brideGotraInfo = lookupGotraInfo(input.brideGotra || '');
  const groomRashiInfo = detectNameRashi(input.groomName, input.groomRashiOverride);
  const brideRashiInfo = detectNameRashi(input.brideName || '', input.brideRashiOverride);

  const isSagotraWarning =
    input.ceremonyType === 'vivaha' &&
    Boolean(groomGotraInfo.gotra && brideGotraInfo.gotra) &&
    groomGotraInfo.gotra === brideGotraInfo.gotra;

  let rashiCompatibilityNote = '';
  if (input.ceremonyType === 'vivaha' && input.groomName.trim() && (input.brideName || '').trim()) {
    const diff = ((brideRashiInfo.rashiIndex - groomRashiInfo.rashiIndex + 12) % 12) + 1;
    if ([1, 3, 4, 7, 10, 11].includes(diff)) {
      rashiCompatibilityNote = `वर (${groomRashiInfo.rashiNe}) र कन्या (${brideRashiInfo.rashiNe}) बीच राशि भाव दूरी ${toDevanagariDigits(diff)}/${toDevanagariDigits(14 - diff)} — शुभ मैत्री तथा भकूट उत्तम।`;
    } else if (diff === 5 || diff === 9) {
      rashiCompatibilityNote = `वर (${groomRashiInfo.rashiNe}) र कन्या (${brideRashiInfo.rashiNe}) बीच नवपञ्चक (${toDevanagariDigits(diff)}/${toDevanagariDigits(14 - diff)}) — पारिवारिक सुख व प्रगतिकारक।`;
    } else {
      rashiCompatibilityNote = `वर (${groomRashiInfo.rashiNe}) र कन्या (${brideRashiInfo.rashiNe}) बीच ${toDevanagariDigits(diff)}/${toDevanagariDigits(14 - diff)} स्थिति — जन्म कुण्डली मिलानबाट तारा/ग्रह मैत्री पुष्टि गर्नुहोस्।`;
    }
  }

  // Muhurat Quality checks
  const tithiNum = panchanga.tithiNumInPaksha || ((panchanga.tithiIndex - 1) % 15) + 1;
  const isRikta = [4, 9, 14].includes(tithiNum) || panchanga.tithiIndex === 30;
  const isTithiShubha = !isRikta;
  const nakIdx = NAKSHATRA_NAMES.findIndex((n) => n.ne === panchanga.nakshatraNe);
  const isNakShubha =
    input.ceremonyType === 'vivaha'
      ? VIVAHA_SHUBHA_NAKSHATRAS.has(nakIdx)
      : BRATABANDHA_SHUBHA_NAKSHATRAS.has(nakIdx);
  const isLagnaShubha = SHUBHA_LAGNA_INDICES.has(uditLagna.rashiIndex);
  const isVaraShubha = !panchanga.varaNe.includes('मङ्गलबार') && !panchanga.varaNe.includes('शनिबार');

  const muhuratQualityNotes = [
    {
      label: 'तिथि शुद्धि',
      value: isTithiShubha
        ? `${panchanga.tithiNe} — माङ्गलिक कार्यका लागि शुभ`
        : `${panchanga.tithiNe} — रिक्ता/अमावास्या परेकाले पण्डित परामर्श लिनुहोस्`,
      isAuspicious: isTithiShubha,
    },
    {
      label: 'नक्षत्र शुद्धि',
      value: isNakShubha
        ? `${panchanga.nakshatraNe} (पाद ${toDevanagariDigits(panchanga.nakshatraPad || 1)}) — शास्त्रोक्त शुभ नक्षत्र`
        : `${panchanga.nakshatraNe} (पाद ${toDevanagariDigits(panchanga.nakshatraPad || 1)}) — ताराबल विचार गरी प्रयोग गर्नुहोस्`,
      isAuspicious: isNakShubha,
    },
    {
      label: 'लग्न शुद्धि',
      value: isLagnaShubha
        ? `${uditLagna.rashiNe} लग्न (${mainNavamsha.signNe} नवमांश) — स्थिर/शुभ लग्न उत्तम`
        : `${uditLagna.rashiNe} लग्न (${mainNavamsha.signNe} नवमांश) — चर/मिश्र लग्न`,
      isAuspicious: isLagnaShubha,
    },
    {
      label: 'वार शुद्धि',
      value: isVaraShubha
        ? `${panchanga.varaNe} — सौम्य एवं शुभ वार`
        : `${panchanga.varaNe} — आवश्यकतानुसार दिनशुद्धि विचार गर्नुहोस्`,
      isAuspicious: isVaraShubha,
    },
  ];

  const seg = (text: string, isDynamic = false): PatrikaTextSegment => ({ text, isDynamic });
  const joinSegs = (segs: PatrikaTextSegment[]): string => segs.map((s) => s.text).join('');

  // Build EXACT classical Sanskrit-Nepali Patrika Riti text matching the traditional format
  const patrikaWord = input.ceremonyType === 'vivaha' ? 'लग्नपत्रिका' : 'व्रतपत्रिका';
  const ritualOpeningShlokaSegments: PatrikaTextSegment[] = [
    seg('श्री गणेशायनमः । आदित्यादि ग्रहाः सर्वे ज्योतिश्चक्रनिवासिनः । कुर्वन्तु दीर्घमायुष्यं यस्येयं '),
    seg(patrikaWord, true),
    seg(' ।'),
  ];
  const ritualOpeningShloka = joinSegs(ritualOpeningShlokaSegments);

  const shakaStr = toDevanagariDigits(
    purvPanchanga.shakaYear || (purvPanchanga.vikramYear || purvBsObj.year) - 135
  );
  const purvSolarMasa = purvPanchanga.solarMasaNe || purvBsMonthName;
  const purvPaksha = getCleanPakshaWord(purvPanchanga.pakshaNe || 'शुक्ल');
  const purvTithi = getCleanTithiWord(purvPanchanga.tithiNe || 'चतुर्थी');
  const purvVaraStem = getSanskritVaraStem(purvPanchanga.varaNe || '');

  const ritualParagraph1PurvangaSegments: PatrikaTextSegment[] = [
    seg('श्री शाके '),
    seg(shakaStr, true),
    seg(' संवत् '),
    seg(purvBsYearDev, true),
    seg(' मासे '),
    seg(purvSolarMasa, true),
    seg(' गते '),
    seg(purvBsDayDev, true),
    seg(' '),
    seg(purvPaksha, true),
    seg(' पक्षे '),
    seg(purvTithi, true),
    seg(' तिथौ '),
    seg(purvVaraStem, true),
    seg('वासरे श्री सूर्योदयाद्गतघटिकासु '),
    seg(purvangaGhatiPala.ghatiDevanagari, true),
    seg(' पलेषु '),
    seg(purvangaGhatiPala.palaDevanagari, true),
    seg(' तस्मिन् समये '),
    seg(purvLagna.rashiNe, true),
    seg(' लग्ने '),
    seg(purvNavamsha.signNe, true),
    seg(
      ' नवमांशके दधिमत्स्येक्षुदण्डादीनि शुभ शकुननि सम्पाद्य श्रीगणेशपूजनपुरस्सरं, गणेशलङ्करणं, भारबन्धनं, धान्यप्रतापनम्, वस्त्रच्छेदनं, मङ्गलमृत्तिकानयनं, यज्ञवेदीनिर्माणं च '
    ),
    seg(facingDir, true),
    seg('मुखः कुर्यात्, मातृकापूजनं नान्दीश्राद्धं ग्रहमखञ्च च कुर्यात् ।'),
  ];
  const ritualParagraph1Purvanga = joinSegs(ritualParagraph1PurvangaSegments);

  const mainSolarMasa = panchanga.solarMasaNe || bsMonthName;
  const mainChandraMasa = panchanga.chandraMasaNe || mainSolarMasa;
  const mainPaksha = getCleanPakshaWord(panchanga.pakshaNe || 'शुक्ल');
  const mainTithi = getCleanTithiWord(panchanga.tithiNe || 'पञ्चमी');
  const mainVaraStem = getSanskritVaraStem(panchanga.varaNe || '');
  const mainNakshatra = getCleanNakshatraWord(panchanga.nakshatraNe || 'रोहिणी');
  const mainYoga = getCleanYogaWord(panchanga.yogaNe || 'शुभ');
  const mainKarana = getCleanKaranaWord(panchanga.karanaNe || 'बव');

  const mainH24 = Math.floor(mainMinutes / 60);
  const mainH12 = mainH24 % 12 || 12;
  const mainMin = mainMinutes % 60;
  const mainHourDev = toDevanagariDigits(mainH12);
  const mainMinDev = toDevanagariDigits(String(mainMin).padStart(2, '0'));

  const ritualParagraph2MainSegments: PatrikaTextSegment[] =
    input.ceremonyType === 'bratabandha'
      ? [
          seg('पुनः '),
          seg(mainPaksha, true),
          seg(' पक्षे '),
          seg(mainTithi, true),
          seg(' तिथौ '),
          seg(mainVaraStem, true),
          seg('वासरे '),
          seg(mainNakshatra, true),
          seg(' नक्षत्रे '),
          seg(mainYoga, true),
          seg(' योगे '),
          seg(mainKarana, true),
          seg(' करणे सौरेण '),
          seg(mainSolarMasa, true),
          seg(' गतदिनेषु '),
          seg(bsDayDevanagari, true),
          seg(' श्री सूर्योदयाद्गतघटिकासु '),
          seg(choodaGhatiPala.ghatiDevanagari, true),
          seg(' पलेषु '),
          seg(choodaGhatiPala.palaDevanagari, true),
          seg(' अस्मिन्समये शुभलग्ने ('),
          seg(choodaLagna.rashiNe, true),
          seg(') शुभांशके ('),
          seg(choodaNavamsha.signNe, true),
          seg(') चूडा शुभा । तस्मिन्नेवाहनि श्री सूर्योदयाद्गतघटिकासु '),
          seg(mainGhatiPala.ghatiDevanagari, true),
          seg(' पलेषु '),
          seg(mainGhatiPala.palaDevanagari, true),
          seg(' तदनुसारेण घण्टासु '),
          seg(mainHourDev, true),
          seg(' मिनटेसु '),
          seg(mainMinDev, true),
          seg(' तस्मिन् समये '),
          seg(uditLagna.rashiNe, true),
          seg(' लग्ने '),
          seg(mainNavamsha.signNe, true),
          seg(' नवमांशके स्वगृह्योक्तविधिना '),
          seg(facingDir, true),
          seg('मुखेन गायत्रीदानं शुभम् ।'),
        ]
      : [
          seg('पुनः '),
          seg(mainChandraMasa, true),
          seg(' मासे '),
          seg(mainPaksha, true),
          seg(' पक्षे '),
          seg(mainTithi, true),
          seg(' तिथौ '),
          seg(mainNakshatra, true),
          seg(' नक्षत्रे सौरेण '),
          seg(mainSolarMasa, true),
          seg(' गत दिनेषु '),
          seg(bsDayDevanagari, true),
          seg(' श्री सूर्योदयाद्गतघटिकासु '),
          seg(mainGhatiPala.ghatiDevanagari, true),
          seg(' पलेषु '),
          seg(mainGhatiPala.palaDevanagari, true),
          seg(' तदनुसार घण्टासु '),
          seg(mainHourDev, true),
          seg(' मिनटेसु '),
          seg(mainMinDev, true),
          seg(' अस्मिन् समये '),
          seg(uditLagna.rashiNe, true),
          seg(' लग्ने '),
          seg(mainNavamsha.signNe, true),
          seg(' नवमांशके शाखोच्चारणं कन्यादानं लग्नग्रन्थीकरणं, पाणिग्रहणं गोदानञ्च स्वगृह्योक्तविधिना '),
          seg(facingDir, true),
          seg('मुखेन कुर्यादिति शुभम् ।'),
        ];
  const ritualParagraph2Main = joinSegs(ritualParagraph2MainSegments);

  // Name, Gotra & Lineage Summary
  const groomNameClean =
    input.groomName.trim() || (input.ceremonyType === 'vivaha' ? 'आयुष्मान् वर' : 'चिरञ्जीवी वटुक');
  const brideNameClean = (input.brideName || '').trim() || 'आयुष्मती कन्या';
  const panditClean = (input.panditName || '').trim() || 'पण्डित शम्भु प्रसाद लम्साल';

  let lineageSummaryLine = '';
  let patrikaBodyParagraphSegments: PatrikaTextSegment[][] = [];

  if (input.ceremonyType === 'vivaha') {
    const groomLineage = [
      input.groomGrandfatherName?.trim() ? `नाति ${input.groomGrandfatherName.trim()}का` : '',
      input.groomFatherName?.trim() ? `सुपुत्र ${input.groomFatherName.trim()}का` : '',
    ]
      .filter(Boolean)
      .join(', ');

    const brideLineage = [
      input.brideGrandfatherName?.trim() ? `नातिनी ${input.brideGrandfatherName.trim()}की` : '',
      input.brideFatherName?.trim() ? `सुपुत्री ${input.brideFatherName.trim()}की` : '',
    ]
      .filter(Boolean)
      .join(', ');

    lineageSummaryLine = `वर: ${groomNameClean} (${groomGotraInfo.gotra || 'स्व'} गोत्र · ${groomGotraInfo.pravara} · ${groomRashiInfo.rashiNe} राशि)  ॥  कन्या: ${brideNameClean} (${brideGotraInfo.gotra || 'स्व'} गोत्र · ${brideGotraInfo.pravara} · ${brideRashiInfo.rashiNe} राशि)`;

    const groomSegs: PatrikaTextSegment[] = [
      seg('वर पक्ष: '),
      seg(groomGotraInfo.gotra ? `${groomGotraInfo.gotra} गोत्रोत्पन्न` : 'स्वगोत्रोत्पन्न', true),
      seg(' ('),
      seg(groomGotraInfo.pravara, true),
      seg(', '),
      seg(groomGotraInfo.veda, true),
      seg('), '),
      ...(groomLineage ? [seg(groomLineage, true), seg(' ')] : []),
      seg('चिरञ्जीवी वर श्री '),
      seg(groomNameClean, true),
      seg(' ('),
      seg(`${groomRashiInfo.rashiNe} राशि`, true),
      seg(') तथा'),
    ];

    const brideSegs: PatrikaTextSegment[] = [
      seg('कन्या पक्ष: '),
      seg(brideGotraInfo.gotra ? `${brideGotraInfo.gotra} गोत्रोत्पन्ना` : 'स्वगोत्रोत्पन्ना', true),
      seg(' ('),
      seg(brideGotraInfo.pravara, true),
      seg(', '),
      seg(brideGotraInfo.veda, true),
      seg('), '),
      ...(brideLineage ? [seg(brideLineage, true), seg(' ')] : []),
      seg('आयुष्मती कन्या सुश्री '),
      seg(brideNameClean, true),
      seg(' ('),
      seg(`${brideRashiInfo.rashiNe} राशि`, true),
      seg(') को शुभ पाणिग्रहण संस्कारार्थम् —'),
    ];

    patrikaBodyParagraphSegments = [groomSegs, brideSegs];
  } else {
    const lineageParts = [
      input.groomFatherName?.trim() ? `पिता श्री ${input.groomFatherName.trim()}` : '',
      input.motherName?.trim() ? `माता श्रीमती ${input.motherName.trim()}` : '',
    ]
      .filter(Boolean)
      .join(' एवं ');

    lineageSummaryLine = `वटुक: ${groomNameClean} (${groomGotraInfo.gotra || 'स्व'} गोत्र · ${groomGotraInfo.pravara} · ${groomRashiInfo.rashiNe} राशि)`;
    patrikaBodyParagraphSegments = [
      [
        seg(groomGotraInfo.gotra ? `${groomGotraInfo.gotra} गोत्रोत्पन्न` : 'स्वगोत्रोत्पन्न', true),
        seg(' ('),
        seg(groomGotraInfo.pravara, true),
        seg(', '),
        seg(groomGotraInfo.veda, true),
        seg(') '),
        ...(lineageParts ? [seg(lineageParts, true), seg(' का सुपुत्र ')] : []),
        seg('आयुष्मान् वटुक श्री '),
        seg(groomNameClean, true),
        seg(' ('),
        seg(`${groomRashiInfo.rashiNe} राशि`, true),
        seg(') को शुभ उपनयन / व्रतबन्ध संस्कारार्थम् —'),
      ],
    ];
  }
  const patrikaBodyParagraphs = patrikaBodyParagraphSegments.map(joinSegs);

  // Schedule Items aligned to Purvanga + Chooda/Baraat + Main Lagna
  const scheduleItems: MahurScheduleItem[] =
    input.ceremonyType === 'vivaha'
      ? [
          {
            titleNe: `पूर्वाङ्ग: गणेशलङ्करण, यज्ञवेदी निर्माण, मातृकापूजन, नान्दीश्राद्ध र ग्रहमख`,
            timeStr: `${purvangaBsDateStr} · ${formatTime12Devanagari(parseTime24(purvangaTime24))}`,
            detailNe: `${purvLagna.rashiNe} लग्न (${purvNavamsha.signNe} नवमांश) · सूर्योदयगत ${purvangaGhatiPala.ghatiDevanagari} घडी ${purvangaGhatiPala.palaDevanagari} पला · ${facingDir}मुख`,
          },
          {
            titleNe: 'बरियात / जन्त स्वागत एवं द्वार पूजा',
            timeStr: `${bsDateFormatted.split('गते')[0]}गते · ${formatTime12Devanagari(mainMinutes - 45)}`,
            detailNe: 'वर स्वागत, वरमाला तथा स्वयंवर कार्यक्रम',
          },
          {
            titleNe: `मूल शुभ विवाह लग्न (${uditLagna.rashiNe} लग्न · ${mainNavamsha.signNe} नवमांश — कन्यादान, लग्नग्रन्थी र पाणिग्रहण)`,
            timeStr: `${exactTimeLabel} (${mainGhatiPala.ghatiDevanagari} घडी ${mainGhatiPala.palaDevanagari} पला)`,
            detailNe: `शाखोच्चारण, कन्यादान, लग्नग्रन्थीकरण, पाणिग्रहण र गोदान (${facingDir}मुख)`,
            isMainLagna: true,
          },
          {
            titleNe: 'सप्तपदी, बधू प्रवेश एवं आशीर्वाद',
            timeStr: formatTime12Devanagari(mainMinutes + 50),
            detailNe: 'अग्नि परिक्रमा र मान्यजनबाट आशीर्वाद ग्रहण',
          },
        ]
      : [
          {
            titleNe: `पूर्वाङ्ग: गणेशलङ्करण, भारबन्धन, मङ्गलमृत्तिका, मातृकापूजन, नान्दीश्राद्ध र ग्रहमख`,
            timeStr: `${purvangaBsDateStr} · ${formatTime12Devanagari(parseTime24(purvangaTime24))}`,
            detailNe: `${purvLagna.rashiNe} लग्न (${purvNavamsha.signNe} नवमांश) · सूर्योदयगत ${purvangaGhatiPala.ghatiDevanagari} घडी ${purvangaGhatiPala.palaDevanagari} पला · ${facingDir}मुख`,
          },
          {
            titleNe: `चूडाकर्म (${choodaLagna.rashiNe} लग्न · ${choodaNavamsha.signNe} नवमांश)`,
            timeStr: formatTime12Devanagari(choodaMinutes),
            detailNe: `सूर्योदयगत ${choodaGhatiPala.ghatiDevanagari} घडी ${choodaGhatiPala.palaDevanagari} पलामा शुभ चूडाकर्म`,
          },
          {
            titleNe: `मूल शुभ उपनयन लग्न (${uditLagna.rashiNe} लग्न · ${mainNavamsha.signNe} नवमांश — गायत्रीदानम् एवं यज्ञोपवीत)`,
            timeStr: `${exactTimeLabel} (${mainGhatiPala.ghatiDevanagari} घडी ${mainGhatiPala.palaDevanagari} पला)`,
            detailNe: `स्वगृह्योक्तविधिना ${facingDir}मुखेन गायत्रीदान एवं जनै धारण`,
            isMainLagna: true,
          },
          {
            titleNe: 'भिक्षा ग्रहण, मेखला बन्धन र आशीर्वाद',
            timeStr: formatTime12Devanagari(mainMinutes + 45),
            detailNe: 'मातृ-भिक्षा तथा वेद-अध्ययन संकल्प र आशीर्वाद समारोह',
          },
        ];

  const ayanaWord = panchanga.ayanaNe || 'उत्तरायण';
  const rituWord = panchanga.rituNe || 'वसन्त';
  const sanskritOpeningLine = `स्वस्ति श्री शालिवाहनीय शाके ${toDevanagariDigits(panchanga.shakaYear || 1948)} विक्रम संवत् ${bsYearDevanagari} ${panchanga.samvatsaraNe || 'रौद्र'} नाम संवत्सरे ${ayanaWord}े ${rituWord} ऋतौ ${mainChandraMasa} मासे ${mainPaksha} पक्षे ${mainTithi} तिथौ (${panchanga.tithiGhatiPal || ''}) ${panchanga.varaNe} ${panchanga.nakshatraNe} नक्षत्रे।`;

  const blessingShloka =
    input.ceremonyType === 'vivaha'
      ? 'मङ्गलं भगवान् विष्णुः मङ्गलं गरुडध्वजः। मङ्गलं पुण्डरीकाक्षः मङ्गलायतनो हरिः॥'
      : 'यज्ञोपवीतं परमं पवित्रं प्रजापतेर्यत्सहजं पुरस्तात्। आयुष्यमग्र्यं प्रतिमुञ्च शुभ्रं यज्ञोपवीतं बलमस्तु तेजः॥';

  const titleLabel =
    input.ceremonyType === 'vivaha'
      ? 'शुभ विवाह लग्नपत्रिका (माहुर)'
      : 'शुभ व्रतबन्ध (उपनयन) व्रतपत्रिका (माहुर)';

  const plainTextForCopy = [
    ritualOpeningShloka,
    titleLabel,
    '━━━━━━━━━━━━━━━━━━━━━━━━━━',
    ...patrikaBodyParagraphs,
    '',
    ritualParagraph1Purvanga,
    '',
    ritualParagraph2Main,
    '',
    blessingShloka,
    `स्थान: ${placeClean} | लग्न: ${uditLagna.rashiNe} (${mainNavamsha.signNe} नवमांश)`,
    `दैवज्ञ / पण्डित: ${panditClean}`,
  ].join('\n');

  return {
    ceremonyType: input.ceremonyType,
    bsDateFormatted,
    bsYearDevanagari,
    adDateFormatted,
    kundali,
    purvangaKundali,
    uditLagna,
    mainNavamshaNe: mainNavamsha.signNe,
    mainGhatiPala,
    purvangaLagnaNe: purvLagna.rashiNe,
    purvangaNavamshaNe: purvNavamsha.signNe,
    purvangaGhatiPala,
    purvangaBsDateStr,
    lagnaWindowText,
    dailyLagnas,
    groomGotraInfo,
    brideGotraInfo,
    groomRashiInfo,
    brideRashiInfo,
    isSagotraWarning,
    rashiCompatibilityNote,
    muhuratQualityNotes,
    scheduleItems,
    ritualOpeningShloka,
    ritualOpeningShlokaSegments,
    ritualParagraph1Purvanga,
    ritualParagraph1PurvangaSegments,
    ritualParagraph2Main,
    ritualParagraph2MainSegments,
    lineageSummaryLine,
    sanskritOpeningLine,
    patrikaBodyParagraphs,
    patrikaBodyParagraphSegments,
    blessingShloka,
    panditSignature: panditClean,
    plainTextForCopy,
  };
}
