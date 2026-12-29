import {
  KundaliResult,
  YearlyPredictionResult,
  YearlyTopicPhalit,
  BhavaYearlyPhalit,
  ForeignDestinationRecommendation,
  DashaPeriod,
  DetailedPlanetPosition
} from '../types';
import {
  calculateJulianDay,
  calculateLahiriAyanamsa,
  calculatePlanetaryPositions,
  RASHI_NAMES
} from './kundaliEngine';

// Helper to convert English digits to Nepali Devanagari digits
export function toNepaliDigits(input: string | number): string {
  const devDigits = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];
  return String(input).replace(/\d/g, (d) => devDigits[parseInt(d, 10)]);
}

// AD to BS conversion approximation helper
export function adYearToBsYear(adYear: number): number {
  return adYear + 57;
}

type PlanetKey =
  | 'sun'
  | 'moon'
  | 'mars'
  | 'mercury'
  | 'jupiter'
  | 'venus'
  | 'saturn'
  | 'rahu'
  | 'ketu';

const PLANET_META: Record<
  PlanetKey,
  { key: PlanetKey; ne: string; en: string; years: number; mantraNe: string; mantraEn: string; remedyNe: string; remedyEn: string }
> = {
  sun: {
    key: 'sun',
    ne: 'सूर्य',
    en: 'Sun',
    years: 6,
    mantraNe: 'ॐ ह्रां ह्रीं ह्रौं सः सूर्याय नमः',
    mantraEn: 'Om Hram Hrim Hraum Sah Suryaya Namah',
    remedyNe: 'आइतबार तामाको लोटाबाट सूर्य देवलाई जल अर्पण गर्ने र आदित्य हृदय स्तोत्र पाठ गर्ने।',
    remedyEn: 'Offer morning water to the Sun in a copper vessel on Sundays and recite Aditya Hridaya Stotram.'
  },
  moon: {
    key: 'moon',
    ne: 'चन्द्र',
    en: 'Moon',
    years: 10,
    mantraNe: 'ॐ श्रां श्रीं श्रौं सः चन्द्रमसे नमः',
    mantraEn: 'Om Shram Shrim Shraum Sah Chandramase Namah',
    remedyNe: 'सोमबार शिवलिङ्गमा दूध–जल अर्पण गर्ने र सेतो चामल वा मिठाई दान गर्ने।',
    remedyEn: 'Offer milk and water to Lord Shiva on Mondays and donate white rice or sweets.'
  },
  mars: {
    key: 'mars',
    ne: 'मंगल',
    en: 'Mars',
    years: 7,
    mantraNe: 'ॐ क्रां क्रीं क्रौं सः भौमाय नमः',
    mantraEn: 'Om Kram Krim Kraum Sah Bhaumaya Namah',
    remedyNe: 'मंगलबार हनुमान चालिसा पाठ गर्ने र मुसुरोको दाल वा रातो वस्त्र दान गर्ने।',
    remedyEn: 'Recite Hanuman Chalisa on Tuesdays and donate red lentils.'
  },
  rahu: {
    key: 'rahu',
    ne: 'राहु',
    en: 'Rahu',
    years: 18,
    mantraNe: 'ॐ भ्रां भ्रीं भ्रौं सः राहवे नमः',
    mantraEn: 'Om Bhram Bhrim Bhraum Sah Rahave Namah',
    remedyNe: 'शनिबार राहु शान्तिका लागि कालो तिल दान गर्ने, दुर्गा कवच वा ॐ रां राहवे नमः जप गर्ने।',
    remedyEn: 'Donate black sesame on Saturdays and chant the Rahu Beej mantra for mental clarity.'
  },
  jupiter: {
    key: 'jupiter',
    ne: 'गुरु',
    en: 'Jupiter',
    years: 16,
    mantraNe: 'ॐ ग्रां ग्रीं ग्रौं सः गुरवे नमः',
    mantraEn: 'Om Gram Grim Graum Sah Gurave Namah',
    remedyNe: 'बिहीबार पहेँलो फल वा चनाको दाल दान गर्ने र गुरुजन तथा कुलदेवताको सेवा गर्ने।',
    remedyEn: 'Donate yellow fruits or gram lentils on Thursdays and honor teachers and Kuladevata.'
  },
  saturn: {
    key: 'saturn',
    ne: 'शनि',
    en: 'Saturn',
    years: 19,
    mantraNe: 'ॐ प्रां प्रीं प्रौं सः शनैश्चराय नमः',
    mantraEn: 'Om Pram Prim Praum Sah Shanaishcharaya Namah',
    remedyNe: 'शनिबार पीपलमा जल चढाउने, तिलको तेलको दियो बाल्ने र गरिब तथा श्रमजीवीलाई सहयोग गर्ने।',
    remedyEn: 'Offer water to a Peepal tree, light a sesame oil lamp on Saturdays, and help the needy.'
  },
  mercury: {
    key: 'mercury',
    ne: 'बुध',
    en: 'Mercury',
    years: 17,
    mantraNe: 'ॐ ब्रां ब्रीं ब्रौं सः बुधाय नमः',
    mantraEn: 'Om Bram Brim Braum Sah Budhaya Namah',
    remedyNe: 'बुधबार भगवान गणेशलाई दूबो चढाउने र हरियो मुंगको दाल दान गर्ने।',
    remedyEn: 'Offer Durva grass to Lord Ganesha on Wednesdays and donate green moong.'
  },
  ketu: {
    key: 'ketu',
    ne: 'केतु',
    en: 'Ketu',
    years: 7,
    mantraNe: 'ॐ स्रां स्रीं स्रौं सः केतवे नमः',
    mantraEn: 'Om Sram Srim Sraum Sah Ketave Namah',
    remedyNe: 'गणेश अथर्वशीर्ष पाठ गर्ने र कुकुर वा असहाय प्राणीलाई भोजन खुवाउने।',
    remedyEn: 'Recite Ganesha Atharvashirsha and feed stray dogs or vulnerable beings.'
  },
  venus: {
    key: 'venus',
    ne: 'शुक्र',
    en: 'Venus',
    years: 20,
    mantraNe: 'ॐ द्रां द्रीं द्रौं सः शुक्राय नमः',
    mantraEn: 'Om Dram Drim Draum Sah Shukraya Namah',
    remedyNe: 'शुक्रबार माँ महालक्ष्मीको पूजा गरी सेतो फूल वा खिर अर्पण गर्ने।',
    remedyEn: 'Worship Goddess Mahalakshmi on Fridays with white flowers or kheer.'
  }
};

// Vimshottari Sequence & Years for Pratyantardasha calculation
const VIMSHOTTARI_CYCLE = [
  PLANET_META.ketu,
  PLANET_META.venus,
  PLANET_META.sun,
  PLANET_META.moon,
  PLANET_META.mars,
  PLANET_META.rahu,
  PLANET_META.jupiter,
  PLANET_META.saturn,
  PLANET_META.mercury
];

// Normalize Nepali/English planet names to canonical PlanetKey
function normalizePlanetKey(raw?: string): PlanetKey {
  const s = (raw || '').toLowerCase().trim();
  if (s === 'sun' || s.includes('सूर्य') || s.includes('रवि')) return 'sun';
  if (s === 'moon' || s.includes('चन्द्र') || s.includes('सोम')) return 'moon';
  if (s === 'mars' || s.includes('मंगल') || s.includes('मङ्गल') || s.includes('भौम')) return 'mars';
  if (s === 'mercury' || s.includes('बुध')) return 'mercury';
  if (s === 'jupiter' || s.includes('गुरु') || s.includes('बृहस्पति')) return 'jupiter';
  if (s === 'venus' || s.includes('शुक्र')) return 'venus';
  if (s === 'saturn' || s.includes('शनि')) return 'saturn';
  if (s === 'rahu' || s.includes('राहु')) return 'rahu';
  if (s === 'ketu' || s.includes('केतु')) return 'ketu';
  return 'sun';
}

// Natural Vedic planetary friendship matrix (Naisargika Maitri)
const NATURAL_FRIENDS: Record<PlanetKey, PlanetKey[]> = {
  sun: ['moon', 'mars', 'jupiter'],
  moon: ['sun', 'mercury'],
  mars: ['sun', 'moon', 'jupiter'],
  mercury: ['sun', 'venus'],
  jupiter: ['sun', 'moon', 'mars'],
  venus: ['mercury', 'saturn'],
  saturn: ['mercury', 'venus'],
  rahu: ['mercury', 'venus', 'saturn'],
  ketu: ['mars', 'venus', 'saturn']
};

const NATURAL_ENEMIES: Record<PlanetKey, PlanetKey[]> = {
  sun: ['venus', 'saturn', 'rahu', 'ketu'],
  moon: ['rahu', 'ketu'],
  mars: ['mercury', 'rahu'],
  mercury: ['moon'],
  jupiter: ['mercury', 'venus'],
  venus: ['sun', 'moon'],
  saturn: ['sun', 'moon', 'mars'],
  rahu: ['sun', 'moon', 'mars'],
  ketu: ['sun', 'moon']
};

function getPlanetRelation(a: PlanetKey, b: PlanetKey): 'friend' | 'neutral' | 'enemy' {
  if (a === b) return 'friend';
  if (NATURAL_FRIENDS[a].includes(b)) return 'friend';
  if (NATURAL_ENEMIES[a].includes(b)) return 'enemy';
  return 'neutral';
}

function getHouseFromSign(targetSignIdx: number, refSignIdx: number): number {
  return ((targetSignIdx - refSignIdx + 12) % 12) + 1;
}

function findRashiIndexByName(name?: string): number {
  if (!name) return 0;
  const clean = name.trim();
  const idx = RASHI_NAMES.findIndex(
    (r) =>
      r.ne === clean ||
      r.sa === clean ||
      r.en.toLowerCase() === clean.toLowerCase() ||
      clean.includes(r.ne) ||
      clean.toLowerCase().includes(r.en.toLowerCase())
  );
  return idx >= 0 ? idx : 0;
}

function findPlanet(
  planets: DetailedPlanetPosition[],
  keyOrName?: string
): DetailedPlanetPosition | undefined {
  if (!keyOrName) return planets[0];
  const key = normalizePlanetKey(keyOrName);
  return (
    planets.find((p) => normalizePlanetKey(p.id) === key && p.id !== 'lagna') ||
    planets.find((p) => p.nameNe === keyOrName) ||
    planets.find((p) => normalizePlanetKey(p.nameNe) === key && p.id !== 'lagna')
  );
}

// Planetary dignity & natal house strength helper
function getPlanetScore(planet?: DetailedPlanetPosition): number {
  if (!planet) return 58;
  let score = 60;
  if (planet.dignity === 'उच्च') score += 26;
  else if (planet.dignity === 'मूलत्रिकोण') score += 20;
  else if (planet.dignity === 'स्वगृही') score += 16;
  else if (planet.dignity === 'मित्र') score += 9;
  else if (planet.dignity === 'सम') score += 1;
  else if (planet.dignity === 'शत्रु') score -= 12;
  else if (planet.dignity === 'नीच') score -= 24;

  if (planet.isCombust) score -= 11;
  if ([1, 4, 5, 9, 10, 11].includes(planet.houseNum)) score += 8;
  if ([6, 8, 12].includes(planet.houseNum)) score -= 9;

  return Math.max(22, Math.min(96, score));
}

// Classic Vedic Gochar score for each planet relative to Natal Moon
function getGocharScoreFromMoon(key: PlanetKey, houseFromMoon: number): number {
  switch (key) {
    case 'jupiter':
      if ([2, 5, 7, 9, 11].includes(houseFromMoon)) return 86;
      if ([1, 10].includes(houseFromMoon)) return 62;
      if ([3, 4, 12].includes(houseFromMoon)) return 46;
      return 38; // 6, 8
    case 'saturn':
      if ([3, 6, 11].includes(houseFromMoon)) return 84;
      if ([5, 9, 10].includes(houseFromMoon)) return 62;
      if ([2, 7, 12].includes(houseFromMoon)) return 45;
      return 34; // 1, 4, 8 (Sade Sati peak / Dhaiya / Ashtama)
    case 'rahu':
    case 'ketu':
      if ([3, 6, 11].includes(houseFromMoon)) return 78;
      if ([9, 10].includes(houseFromMoon)) return 58;
      if ([2, 4, 5, 12].includes(houseFromMoon)) return 48;
      return 38; // 1, 7, 8
    case 'sun':
      return [3, 6, 10, 11].includes(houseFromMoon) ? 76 : [4, 8, 12].includes(houseFromMoon) ? 44 : 58;
    case 'mars':
      return [3, 6, 11].includes(houseFromMoon) ? 76 : [1, 4, 7, 8, 12].includes(houseFromMoon) ? 42 : 58;
    case 'mercury':
      return [2, 4, 6, 8, 10, 11].includes(houseFromMoon) ? 76 : 52;
    case 'venus':
      return [1, 2, 3, 4, 5, 8, 9, 11, 12].includes(houseFromMoon) ? 76 : 48;
    case 'moon':
      return [1, 3, 6, 7, 10, 11].includes(houseFromMoon) ? 76 : 46;
    default:
      return 58;
  }
}

// Compute real sidereal Gochar positions for a given date using astronomy-engine
interface YearlyTransitSnapshot {
  referenceDateAD: string;
  planets: Record<PlanetKey, DetailedPlanetPosition>;
  byHouseFromLagna: Record<number, PlanetKey[]>;
  byHouseFromMoon: Record<number, PlanetKey[]>;
  houseFromMoon: Record<PlanetKey, number>;
  houseFromLagna: Record<PlanetKey, number>;
  sadeSatiPhaseNe?: string;
  sadeSatiPhaseEn?: string;
  saturnStatusNe: string;
  saturnStatusEn: string;
  jupiterStatusNe: string;
  jupiterStatusEn: string;
  munthaHouse: number;
  munthaSignNe: string;
  munthaSignEn: string;
  munthaScore: number;
  munthaStatusNe: string;
  munthaStatusEn: string;
}

function calculateYearlyGochar(
  targetYearAD: number,
  birthLagnaIdx: number,
  birthMoonIdx: number,
  ageYears: number
): YearlyTransitSnapshot {
  // Use current real month/day if inspecting the current calendar year, else mid-year (July 1)
  const now = new Date();
  const useToday = targetYearAD === now.getUTCFullYear();
  const refDate = useToday
    ? new Date(Date.UTC(targetYearAD, now.getUTCMonth(), Math.min(28, now.getUTCDate()), 6, 0, 0))
    : new Date(Date.UTC(targetYearAD, 6, 1, 6, 0, 0));
  const referenceDateAD = refDate.toISOString().split('T')[0];

  const jd = calculateJulianDay(refDate);
  const ayanamsa = calculateLahiriAyanamsa(jd);
  const lagnaDeg = birthLagnaIdx * 30 + 15; // reference houses from natal lagna
  const transitList = calculatePlanetaryPositions(refDate, ayanamsa, lagnaDeg, 'true');

  const planets = {} as Record<PlanetKey, DetailedPlanetPosition>;
  const houseFromLagna = {} as Record<PlanetKey, number>;
  const houseFromMoon = {} as Record<PlanetKey, number>;
  const byHouseFromLagna: Record<number, PlanetKey[]> = {};
  const byHouseFromMoon: Record<number, PlanetKey[]> = {};
  for (let h = 1; h <= 12; h++) {
    byHouseFromLagna[h] = [];
    byHouseFromMoon[h] = [];
  }

  const keys: PlanetKey[] = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'rahu', 'ketu'];
  for (const k of keys) {
    const pos = transitList.find((p) => p.id === k) || transitList[1];
    planets[k] = pos;
    const hLagna = getHouseFromSign(pos.rashiIndex, birthLagnaIdx);
    const hMoon = getHouseFromSign(pos.rashiIndex, birthMoonIdx);
    houseFromLagna[k] = hLagna;
    houseFromMoon[k] = hMoon;
    byHouseFromLagna[hLagna].push(k);
    byHouseFromMoon[hMoon].push(k);
  }

  // Saturn Sade Sati & Dhaiya (Classic Lunar Transit)
  const satMoonH = houseFromMoon.saturn;
  let sadeSatiPhaseNe: string | undefined;
  let sadeSatiPhaseEn: string | undefined;
  let saturnStatusNe = 'सामान्य गोचर';
  let saturnStatusEn = 'Neutral Transit';

  if (satMoonH === 12) {
    sadeSatiPhaseNe = 'साढेसाती (प्रथम / उदय चरण)';
    sadeSatiPhaseEn = 'Sade Sati (1st / Rising Phase)';
    saturnStatusNe = 'साढेसाती — उदय चरण (सावधानी)';
    saturnStatusEn = 'Sade Sati Rising (Caution)';
  } else if (satMoonH === 1) {
    sadeSatiPhaseNe = 'साढेसाती (मध्य / शिखर चरण)';
    sadeSatiPhaseEn = 'Sade Sati (2nd / Peak Phase)';
    saturnStatusNe = 'साढेसाती — शिखर चरण (धैर्य आवश्यक)';
    saturnStatusEn = 'Sade Sati Peak (Patience Needed)';
  } else if (satMoonH === 2) {
    sadeSatiPhaseNe = 'साढेसाती (अन्तिम / अस्त चरण)';
    sadeSatiPhaseEn = 'Sade Sati (3rd / Setting Phase)';
    saturnStatusNe = 'साढेसाती — अस्त चरण (सुधारोन्मुख)';
    saturnStatusEn = 'Sade Sati Setting (Easing)';
  } else if (satMoonH === 4) {
    sadeSatiPhaseNe = 'कण्टक शनि (अढैया)';
    sadeSatiPhaseEn = 'Kantaka Shani (4th Dhaiya)';
    saturnStatusNe = 'अढैया शनि — चौथो भाव (मेहनत र सतर्कता)';
    saturnStatusEn = '4th Dhaiya Saturn (Caution)';
  } else if (satMoonH === 8) {
    sadeSatiPhaseNe = 'अष्टम शनि (अढैया)';
    sadeSatiPhaseEn = 'Ashtama Shani (8th Dhaiya)';
    saturnStatusNe = 'अष्टम शनि अढैया — सावधानी आवश्यक';
    saturnStatusEn = '8th Dhaiya Saturn (Strong Caution)';
  } else if ([3, 6, 11].includes(satMoonH)) {
    saturnStatusNe = 'अति शुभ एवं लाभकारी गोचर';
    saturnStatusEn = 'Highly Favorable Transit';
  } else {
    saturnStatusNe = 'मिश्रित एवं कर्मफलदायक गोचर';
    saturnStatusEn = 'Mixed Karma-Driven Transit';
  }

  // Jupiter Gochar (Guru Bala)
  const jupMoonH = houseFromMoon.jupiter;
  let jupiterStatusNe = 'मध्यम गोचर';
  let jupiterStatusEn = 'Moderate Transit';
  if ([2, 5, 7, 9, 11].includes(jupMoonH)) {
    jupiterStatusNe = 'अति शुभ गुरु बल';
    jupiterStatusEn = 'Strong Auspicious Guru Bala';
  } else if ([1, 10].includes(jupMoonH)) {
    jupiterStatusNe = 'सन्तुलित एवं सचेत गोचर';
    jupiterStatusEn = 'Balanced & Mindful Transit';
  } else {
    jupiterStatusNe = 'सामान्य / उपाय आवश्यक गोचर';
    jupiterStatusEn = 'Mixed / Remedy Advised';
  }

  // Varshaphal Muntha: advances 1 sign per completed year from birth Lagna
  const munthaHouse = (ageYears % 12) + 1;
  const munthaRashi = RASHI_NAMES[(birthLagnaIdx + ageYears) % 12];
  let munthaScore = 62;
  let munthaStatusNe = 'मध्यम एवं प्रयासात्मक';
  let munthaStatusEn = 'Balanced & Effort-Based';
  if ([9, 10, 11].includes(munthaHouse)) {
    munthaScore = 88;
    munthaStatusNe = 'अति शुभ (प्रगति र सम्मान)';
    munthaStatusEn = 'Highly Auspicious (Rise & Gains)';
  } else if ([1, 2, 3, 5].includes(munthaHouse)) {
    munthaScore = 76;
    munthaStatusNe = 'शुभ एवं फलदायी';
    munthaStatusEn = 'Favorable & Productive';
  } else if ([4, 7].includes(munthaHouse)) {
    munthaScore = 54;
    munthaStatusNe = 'मिश्रित (घरेलु/साझेदारी सन्तुलन)';
    munthaStatusEn = 'Mixed (Needs Balance)';
  } else {
    // 6, 8, 12
    munthaScore = 40;
    munthaStatusNe = 'सावधानी (खर्च, स्वास्थ्य वा स्थान परिवर्तन)';
    munthaStatusEn = 'Caution (Expenses / Health / Shift)';
  }

  return {
    referenceDateAD,
    planets,
    byHouseFromLagna,
    byHouseFromMoon,
    houseFromMoon,
    houseFromLagna,
    sadeSatiPhaseNe,
    sadeSatiPhaseEn,
    saturnStatusNe,
    saturnStatusEn,
    jupiterStatusNe,
    jupiterStatusEn,
    munthaHouse,
    munthaSignNe: munthaRashi.ne,
    munthaSignEn: munthaRashi.en,
    munthaScore,
    munthaStatusNe,
    munthaStatusEn
  };
}

// Determine which Nepali months (वैशाख–चैत्र) are strongest & weakest for the target year
const NEPALI_MONTH_NAMES_NE = [
  'वैशाख', 'जेठ', 'असार', 'साउन', 'भदौ', 'असोज',
  'कार्तिक', 'मङ्सिर', 'पुस', 'माघ', 'फागुन', 'चैत्र'
];
const NEPALI_MONTH_NAMES_EN = [
  'Apr-May (Baisakh)', 'May-Jun (Jestha)', 'Jun-Jul (Asar)', 'Jul-Aug (Shrawan)',
  'Aug-Sep (Bhadra)', 'Sep-Oct (Ashwin)', 'Oct-Nov (Kartik)', 'Nov-Dec (Mangsir)',
  'Dec-Jan (Poush)', 'Jan-Feb (Magh)', 'Feb-Mar (Falgun)', 'Mar-Apr (Chaitra)'
];

function computeMonthlyScores(
  targetYearAD: number,
  birthMoonIdx: number,
  mahaKey: PlanetKey,
  antarKey: PlanetKey
): { auspiciousNe: string[]; auspiciousEn: string[]; cautionNe: string[]; cautionEn: string[]; scores: number[] } {
  // Approximate mid-month UTC date for Nepali months Baisakh (Apr 28) -> Chaitra (Mar 28 next yr)
  const scores: number[] = [];
  for (let m = 0; m < 12; m++) {
    const adMonthIndex = (3 + m) % 12; // Baisakh ~ April (index 3)
    const adYear = targetYearAD + (3 + m >= 12 ? 1 : 0);
    const d = new Date(Date.UTC(adYear, adMonthIndex, 28, 6, 0, 0));
    const jd = calculateJulianDay(d);
    const ayan = calculateLahiriAyanamsa(jd);
    const tPlanets = calculatePlanetaryPositions(d, ayan, 0, 'true');

    const sunT = tPlanets.find((p) => p.id === 'sun');
    const jupT = tPlanets.find((p) => p.id === 'jupiter');
    const merT = tPlanets.find((p) => p.id === 'mercury');
    const venT = tPlanets.find((p) => p.id === 'venus');
    const mahaT = tPlanets.find((p) => p.id === mahaKey);
    const antarT = tPlanets.find((p) => p.id === antarKey);

    let sc = 56;
    if (sunT) sc += (getGocharScoreFromMoon('sun', getHouseFromSign(sunT.rashiIndex, birthMoonIdx)) - 58) * 0.7;
    if (jupT) sc += (getGocharScoreFromMoon('jupiter', getHouseFromSign(jupT.rashiIndex, birthMoonIdx)) - 58) * 0.3;
    if (merT) sc += (getGocharScoreFromMoon('mercury', getHouseFromSign(merT.rashiIndex, birthMoonIdx)) - 58) * 0.25;
    if (venT) sc += (getGocharScoreFromMoon('venus', getHouseFromSign(venT.rashiIndex, birthMoonIdx)) - 58) * 0.25;
    if (mahaT) sc += (getGocharScoreFromMoon(mahaKey, getHouseFromSign(mahaT.rashiIndex, birthMoonIdx)) - 58) * 0.35;
    if (antarT) sc += (getGocharScoreFromMoon(antarKey, getHouseFromSign(antarT.rashiIndex, birthMoonIdx)) - 58) * 0.25;

    scores.push(Math.round(Math.max(25, Math.min(95, sc))));
  }

  const ranked = scores.map((score, idx) => ({ idx, score })).sort((a, b) => b.score - a.score);
  const topIdx = ranked.slice(0, 4).map((x) => x.idx).sort((a, b) => a - b);
  const bottomIdx = ranked.slice(-2).map((x) => x.idx).sort((a, b) => a - b);

  return {
    auspiciousNe: topIdx.map((i) => NEPALI_MONTH_NAMES_NE[i]),
    auspiciousEn: topIdx.map((i) => NEPALI_MONTH_NAMES_EN[i]),
    cautionNe: bottomIdx.map((i) => NEPALI_MONTH_NAMES_NE[i]),
    cautionEn: bottomIdx.map((i) => NEPALI_MONTH_NAMES_EN[i]),
    scores
  };
}

// Check if a planet aspects a target house (1-based) from its occupied house (1-based)
function doesPlanetAspectHouse(key: PlanetKey, fromHouse: number, targetHouse: number): boolean {
  const diff = ((targetHouse - fromHouse + 12) % 12) + 1; // 1 = conjunction, 7 = opposition
  if (diff === 1 || diff === 7) return true;
  if (key === 'jupiter' && (diff === 5 || diff === 9)) return true;
  if (key === 'mars' && (diff === 4 || diff === 8)) return true;
  if (key === 'saturn' && (diff === 3 || diff === 10)) return true;
  if ((key === 'rahu' || key === 'ketu') && (diff === 5 || diff === 9)) return true;
  return false;
}

// Parse date string YYYY-MM-DD or YYYY/MM/DD into UTC ms safely
function parseDateMs(dateStr?: string): number {
  if (!dateStr) return 0;
  const norm = dateStr.replace(/\//g, '-').trim();
  const ms = new Date(`${norm}T00:00:00Z`).getTime();
  return Number.isFinite(ms) ? ms : 0;
}

// Determine active dasha, antardasha, and pratyantardasha for a target year
export function getActiveDashaForYear(
  dashaHierarchy: DashaPeriod[],
  birthDateStr: string,
  targetYearAD: number
): {
  maha: DashaPeriod;
  antar: DashaPeriod;
  pratyantar: DashaPeriod;
  periodSummaryNe: string;
  periodSummaryEn: string;
} {
  const now = new Date();
  const useToday = targetYearAD === now.getUTCFullYear();
  const targetTime = useToday
    ? Date.UTC(targetYearAD, now.getUTCMonth(), Math.min(28, now.getUTCDate()))
    : Date.UTC(targetYearAD, 6, 1);

  let activeMaha: DashaPeriod | undefined;
  for (const maha of dashaHierarchy) {
    const sTime = parseDateMs(maha.startDate);
    const eTime = parseDateMs(maha.endDate);
    if (targetTime >= sTime && targetTime <= eTime) {
      activeMaha = maha;
      break;
    }
  }

  if (!activeMaha) {
    // If target year is after last dasha or before first dasha, pick closest boundary period
    const birthMs = parseDateMs(birthDateStr);
    if (dashaHierarchy.length > 0 && targetTime < birthMs) {
      activeMaha = dashaHierarchy[0];
    } else if (dashaHierarchy.length > 0) {
      activeMaha = dashaHierarchy[dashaHierarchy.length - 1];
    } else {
      activeMaha = {
        id: 'sun_1',
        planetKey: 'sun',
        planetNe: 'सूर्य',
        planetEn: 'Sun',
        startDate: `${targetYearAD}-01-01`,
        endDate: `${targetYearAD + 6}-01-01`,
        durationYears: 6,
        isActive: true
      };
    }
  }

  let activeAntar: DashaPeriod | undefined;
  if (activeMaha.antardashas && activeMaha.antardashas.length > 0) {
    for (const antar of activeMaha.antardashas) {
      const sTime = parseDateMs(antar.startDate);
      const eTime = parseDateMs(antar.endDate);
      if (targetTime >= sTime && targetTime <= eTime) {
        activeAntar = antar;
        break;
      }
    }
    if (!activeAntar) {
      activeAntar = activeMaha.antardashas[0];
    }
  }

  if (!activeAntar) {
    // Fallback compute exact 9 Vimshottari Antardashas if missing
    const mahaStart = parseDateMs(activeMaha.startDate);
    const mahaEnd = parseDateMs(activeMaha.endDate);
    const mahaDur = Math.max(1000 * 3600 * 24 * 365, mahaEnd - mahaStart);
    const startIdx = Math.max(
      0,
      VIMSHOTTARI_CYCLE.findIndex((p) => p.key === normalizePlanetKey(activeMaha?.planetKey || activeMaha?.planetNe))
    );
    let cur = mahaStart;
    for (let i = 0; i < 9; i++) {
      const pInfo = VIMSHOTTARI_CYCLE[(startIdx + i) % 9];
      const dur = mahaDur * (pInfo.years / 120);
      if (targetTime >= cur && targetTime <= cur + dur) {
        activeAntar = {
          id: `${activeMaha.planetKey}_${pInfo.key}_antar`,
          planetKey: pInfo.key,
          planetNe: pInfo.ne,
          planetEn: pInfo.en,
          startDate: new Date(cur).toISOString().split('T')[0],
          endDate: new Date(cur + dur).toISOString().split('T')[0],
          durationYears: ((activeMaha.durationYears || 10) * pInfo.years) / 120,
          isActive: true
        };
        break;
      }
      cur += dur;
    }
  }

  if (!activeAntar) {
    const mMeta = PLANET_META[normalizePlanetKey(activeMaha.planetKey || activeMaha.planetNe)];
    activeAntar = {
      id: `${mMeta.key}_antar`,
      planetKey: mMeta.key,
      planetNe: mMeta.ne,
      planetEn: mMeta.en,
      startDate: activeMaha.startDate,
      endDate: activeMaha.endDate,
      durationYears: 1,
      isActive: true
    };
  }

  // Exact Mathematical Vimshottari Pratyantardasha (प्रत्यन्तर दशा) breakdown
  let activePratyantar: DashaPeriod | undefined;
  try {
    const antarStartTime = parseDateMs(activeAntar.startDate);
    const antarEndTime = parseDateMs(activeAntar.endDate);
    const antarDurationMs = Math.max(1000 * 3600 * 24 * 30, antarEndTime - antarStartTime);

    const startKey = normalizePlanetKey(activeAntar.planetKey || activeAntar.planetNe);
    let startIdx = VIMSHOTTARI_CYCLE.findIndex((p) => p.key === startKey);
    if (startIdx === -1) startIdx = 0;

    let currentPratTime = antarStartTime;
    for (let i = 0; i < 9; i++) {
      const pInfo = VIMSHOTTARI_CYCLE[(startIdx + i) % 9];
      const fraction = pInfo.years / 120.0;
      const pratDurMs = antarDurationMs * fraction;
      const pratStartTime = currentPratTime;
      const pratEndTime = currentPratTime + pratDurMs;

      if (targetTime >= pratStartTime && targetTime <= pratEndTime) {
        activePratyantar = {
          id: `${activeAntar.planetKey}_${pInfo.key}_prat`,
          planetKey: pInfo.key,
          planetNe: pInfo.ne,
          planetEn: pInfo.en,
          startDate: new Date(pratStartTime).toISOString().split('T')[0],
          endDate: new Date(pratEndTime).toISOString().split('T')[0],
          durationYears: fraction * (activeAntar.durationYears || 1),
          isActive: true
        };
        break;
      }
      currentPratTime = pratEndTime;
    }
  } catch {
    // fallback safe
  }

  if (!activePratyantar) {
    const aMeta = PLANET_META[normalizePlanetKey(activeAntar.planetKey || activeAntar.planetNe)];
    activePratyantar = {
      id: `${aMeta.key}_prat`,
      planetKey: aMeta.key,
      planetNe: aMeta.ne,
      planetEn: aMeta.en,
      startDate: activeAntar.startDate,
      endDate: activeAntar.endDate,
      durationYears: 0.2,
      isActive: true
    };
  }

  // Canonical Nepali names matching kundaliEngine.ts ('चन्द्र', 'गुरु', etc.)
  const mahaMeta = PLANET_META[normalizePlanetKey(activeMaha.planetKey || activeMaha.planetNe)];
  const antarMeta = PLANET_META[normalizePlanetKey(activeAntar.planetKey || activeAntar.planetNe)];
  const pratMeta = PLANET_META[normalizePlanetKey(activePratyantar.planetKey || activePratyantar.planetNe)];

  const normalizedMaha: DashaPeriod = { ...activeMaha, planetKey: mahaMeta.key, planetNe: mahaMeta.ne, planetEn: mahaMeta.en };
  const normalizedAntar: DashaPeriod = { ...activeAntar, planetKey: antarMeta.key, planetNe: antarMeta.ne, planetEn: antarMeta.en };
  const normalizedPrat: DashaPeriod = { ...activePratyantar, planetKey: pratMeta.key, planetNe: pratMeta.ne, planetEn: pratMeta.en };

  const periodSummaryNe = `${mahaMeta.ne} महादशा अन्तर्गत ${antarMeta.ne} अन्तर्दशा र ${pratMeta.ne} प्रत्यन्तर दशा`;
  const periodSummaryEn = `${mahaMeta.en} Mahadasha with ${antarMeta.en} Antardasha & ${pratMeta.en} Pratyantardasha`;

  return {
    maha: normalizedMaha,
    antar: normalizedAntar,
    pratyantar: normalizedPrat,
    periodSummaryNe,
    periodSummaryEn
  };
}

// 12 BHAVAS TEMPLATE
const BHAVAS_INFO = [
  {
    houseNum: 1,
    titleNe: 'प्रथम भाव (लग्न)',
    titleEn: '1st House (Lagna / Ascendant)',
    coreThemesNe: 'व्यक्तित्व, शरीर, स्वास्थ्य, स्वभाव, जीवनको समग्र दिशा, आत्मसम्मान, दीर्घायु',
    coreThemesEn: 'Personality, Physical Body, Health, Vitality, Temperament, Life Direction',
    goodEventsNe: ['शारीरिक उर्जा र आरोग्यतामा वृद्धि', 'आत्मविश्वास र सामाजिक छवि सुदृढ', 'सही समयमा व्यक्तिगत निर्णय लिन सकिने'],
    cautionEventsNe: ['स्वास्थ्य तथा निद्रामा विशेष ध्यान दिनुपर्ने', 'हतारमा महत्वपूर्ण निर्णय नलिनुहोस्', 'मानसिक तनाव र थकान कम गर्न ध्यान/योग अपनाउनुहोस्'],
    goodEventsEn: ['Strong physical energy & vitality', 'Boosted self-confidence and reputation', 'Clear personal decision making'],
    cautionEventsEn: ['Prioritize health and restful sleep', 'Avoid impulsive personal decisions', 'Manage stress through routine and yoga']
  },
  {
    houseNum: 2,
    titleNe: 'द्वितीय भाव (धन स्थान)',
    titleEn: '2nd House (Dhana / Wealth & Family)',
    coreThemesNe: 'धन, परिवार, बोली, खानपान, बचत, सम्पत्ति, बहुमूल्य धातु, पारिवारिक सम्बन्ध',
    coreThemesEn: 'Wealth, Liquid Cash, Family Harmony, Speech, Food, Savings, Accumulated Assets',
    goodEventsNe: ['स्थिर बचत र बैंक ब्यालेन्स बढ्ने', 'पारिवारिक सुख र एकता कायम रहने', 'बोली र सञ्चारको प्रभावबाट लाभ'],
    cautionEventsNe: ['अनपेक्षित पारिवारिक खर्च बढ्न सक्ने', 'बोल्दा संयम अपनाएर असमझदारी टार्नुहोस्', 'बचत जोगाउन बजेट अनुशासन राख्नुहोस्'],
    goodEventsEn: ['Growing savings & liquid balance', 'Family harmony and warmth', 'Positive influence through speech'],
    cautionEventsEn: ['Watch unexpected family expenses', 'Speak tactfully to avoid friction', 'Maintain disciplined monthly savings']
  },
  {
    houseNum: 3,
    titleNe: 'तृतीय भाव (पराक्रम स्थान)',
    titleEn: '3rd House (Sahasa / Courage & Siblings)',
    coreThemesNe: 'साहस, पराक्रम, भाइबहिनी, सञ्चार, लेखन, छोटो यात्रा, मिडिया, सहकर्मी',
    coreThemesEn: 'Courage, Valor, Younger Siblings, Communication, Writing, Short Travels, Media',
    goodEventsNe: ['नयाँ कार्य थाल्ने साहस र आँट बढ्ने', 'भाइबहिनी र सहकर्मीहरूको सहयोग मिल्ने', 'छोटो व्यावसायिक यात्रा लाभदायक हुने'],
    cautionEventsNe: ['सहकर्मी वा भाइबहिनीसँग मतभेदबाट जोगिनुहोस्', 'छोटो यात्रामा कागजात र सुरक्षा जाँच्नुहोस्', 'हतारका सञ्चार/म्यासेजमा सावधानी'],
    goodEventsEn: ['Bold initiative and fresh starts', 'Support from siblings and colleagues', 'Fruitful short distance travels'],
    cautionEventsEn: ['Avoid friction with siblings or peers', 'Double check documents during travel', 'Communicate clearly before signing deals']
  },
  {
    houseNum: 4,
    titleNe: 'चतुर्थ भाव (सुख स्थान)',
    titleEn: '4th House (Sukha / Mother & Real Estate)',
    coreThemesNe: 'आमा, घर, जग्गा–जमिन, वाहन, सुख–शान्ति, मातृभूमि, घरको वातावरण, मानसिक सुख',
    coreThemesEn: 'Mother, Home, Land, Real Estate, Vehicles, Inner Peace, Homeland, Domestic Comfort',
    goodEventsNe: ['घर–जग्गा खरिद वा मर्मतमा अनुकूलता', 'सवारी साधनको सुख र लाभ', 'आमाको स्वास्थ्य र घरमा शान्ति'],
    cautionEventsNe: ['घर वा वाहन मर्मतमा खर्च बढ्न सक्ने', 'आमाको स्वास्थ्यप्रति नियमित ख्याल राख्नुहोस्', 'जग्गा/घर सम्झौता गर्दा कानूनी जाँच गर्नुहोस्'],
    goodEventsEn: ['Favorable for land or home upgrades', 'Vehicle comfort and acquisition', 'Domestic peace and mother’s well-being'],
    cautionEventsEn: ['Budget for home or vehicle upkeep', 'Care attentively for mother’s health', 'Verify titles carefully in property deals']
  },
  {
    houseNum: 5,
    titleNe: 'पञ्चम भाव (सुत / विद्या स्थान)',
    titleEn: '5th House (Vidya & Santana / Wisdom & Progeny)',
    coreThemesNe: 'शिक्षा, बुद्धि, प्रेम, सन्तान, सिर्जनशीलता, पूर्वपुण्य, शेयर बजार, मन्त्र–साधना',
    coreThemesEn: 'Education, Intellect, Romance/Love, Children, Creativity, Past Merits, Speculation',
    goodEventsNe: ['परीक्षा, प्रतिस्पर्धा र उच्च शिक्षामा सफलता', 'प्रेम सम्बन्धमा प्रगाढता र समझदारी', 'सन्तान सुख तथा सिर्जनशील लाभ'],
    cautionEventsNe: ['पढाइ वा योजनामा एकाग्रता कायम राख्नुहोस्', 'जोखिमयुक्त सट्टेबाजी/शेयरबाट जोगिनुहोस्', 'प्रेम सम्बन्धमा शङ्का र अहंकार हटाउनुहोस्'],
    goodEventsEn: ['Strong exam and academic performance', 'Deeper romantic warmth and joy', 'Happiness from children and creativity'],
    cautionEventsEn: ['Guard focus during studies and exams', 'Avoid high-risk speculation this year', 'Keep patience and clarity in romance']
  },
  {
    houseNum: 6,
    titleNe: 'षष्ठ भाव (रिपु / शत्रु स्थान)',
    titleEn: '6th House (Ripu / Debts, Health & Competition)',
    coreThemesNe: 'रोग, ऋण, शत्रु, प्रतिस्पर्धा, सेवा, दैनिक काम, कानुनी झमेला, विजय',
    coreThemesEn: 'Health Issues, Debts/Loans, Enemies, Competition, Daily Service, Legal Matters',
    goodEventsNe: ['प्रतिस्पर्धीमाथि विजय र कार्य सिद्धि', 'ऋण व्यवस्थापन तथा भुक्तानीमा सहजता', 'दैनिक दिनचर्या र स्वास्थ्य सुधारोन्मुख'],
    cautionEventsNe: ['नयाँ ऋण वा अनावश्यक विवादबाट टाढा रहनुहोस्', 'खानपान र पेट/मौसमी स्वास्थ्यमा सतर्कता', 'अदालत वा प्रशासनिक काममा धैर्य राख्नुहोस्'],
    goodEventsEn: ['Victory over competition', 'Steady debt reduction and discipline', 'Improved daily health routine'],
    cautionEventsEn: ['Avoid unnecessary loans or disputes', 'Watch digestion and seasonal ailments', 'Handle legal paperwork patiently']
  },
  {
    houseNum: 7,
    titleNe: 'सप्तम भाव (जाया / साझेदारी स्थान)',
    titleEn: '7th House (Jaya / Marriage & Partnership)',
    coreThemesNe: 'विवाह, जीवनसाथी, प्रेम सम्बन्ध, साझेदारी, व्यापारिक पार्टनरसिप, जनसम्पर्क',
    coreThemesEn: 'Marriage, Spouse, Romantic Union, Business Partnerships, Public Relations',
    goodEventsNe: ['वैवाहिक जीवनमा सामञ्जस्य र विश्वास', 'व्यापारिक साझेदारीमा नयाँ अवसर', 'विवाहयोग्यका लागि योग्य प्रस्ताव आउने'],
    cautionEventsNe: ['जीवनसाथी वा साझेदारसँग अनावश्यक तर्क नगर्नुहोस्', 'साझेदारी सम्झौता लिखित रूपमा स्पष्ट गर्नुहोस्', 'विवाह निर्णयमा हतार नगरी राम्ररी बुझ्नुहोस्'],
    goodEventsEn: ['Marital warmth and cooperation', 'Rewarding business partnerships', 'Positive marriage talks for singles'],
    cautionEventsEn: ['Avoid ego clashes with spouse/partner', 'Keep partnership terms strictly written', 'Evaluate marriage proposals thoroughly']
  },
  {
    houseNum: 8,
    titleNe: 'अष्टम भाव (आयु / परिवर्तन स्थान)',
    titleEn: '8th House (Ayur / Longevity & Transformation)',
    coreThemesNe: 'आयु, अचानक परिवर्तन, गोप्य कुरा, उत्तराधिकार, दुर्घटना, अनुसन्धान, गुप्त ज्ञान',
    coreThemesEn: 'Longevity, Sudden Transitions, Occult Knowledge, Inheritance, Research, Hidden Assets',
    goodEventsNe: ['गहिरो अनुसन्धान र आध्यात्मिक बोध', 'बीमा, पैतृक धन वा अड्किएको रकम लाभ', 'कठिन परिस्थितिबाट सकारात्मक रूपान्तरण'],
    cautionEventsNe: ['सवारी चलाउँदा र यात्रामा उच्च सतर्कता अपनाउनुहोस्', 'गोप्य योजना र आर्थिक कागजात सुरक्षित राख्नुहोस्', 'अचानक आउने परिवर्तनलाई शान्त भई सम्हाल्नुहोस्'],
    goodEventsEn: ['Deep research & inner transformation', 'Progress in insurance/inheritance claims', 'Resilient turnaround from past hurdles'],
    cautionEventsEn: ['Drive cautiously and follow safety rules', 'Keep financial secrets well protected', 'Adapt calmly to sudden transitions']
  },
  {
    houseNum: 9,
    titleNe: 'नवम भाव (भाग्य / धर्म स्थान)',
    titleEn: '9th House (Bhagya & Dharma / Fortune & Guru)',
    coreThemesNe: 'भाग्य, धर्म, गुरु, उच्च शिक्षा, लामो यात्रा, पिता, सत्कर्म, तीर्थाटन',
    coreThemesEn: 'Fortune, Dharma, Spiritual Preceptor, Higher Learning, Long Travels, Father, Pilgrimage',
    goodEventsNe: ['भाग्यको बलियो साथ र अड्किएका काम बन्ने', 'धार्मिक यात्रा, तीर्थ वा उच्च शिक्षा लाभ', 'गुरु र पिताको आशीर्वाद तथा सहयोग'],
    cautionEventsNe: ['काम बन्न अतिरिक्त परिश्रम र धैर्य लाग्न सक्छ', 'पिताको स्वास्थ्य र सम्मानमा विशेष ध्यान दिनुहोस्', 'लामो यात्राको योजना पहिल्यै व्यवस्थित बनाउनुहोस्'],
    goodEventsEn: ['Strong luck and breakthrough chances', 'Pilgrimage and higher education gains', 'Guidance from father and mentors'],
    cautionEventsEn: ['Back up luck with steady extra effort', 'Attend to father’s health and wishes', 'Plan long journeys well in advance']
  },
  {
    houseNum: 10,
    titleNe: 'दशम भाव (कर्म / राज्य स्थान)',
    titleEn: '10th House (Karma / Career & Status)',
    coreThemesNe: 'कर्म, करियर, जागिर, व्यवसाय, पद–प्रतिष्ठा, सफलता, सरकार, सामाजिक पहिचान',
    coreThemesEn: 'Career, Profession, Job Promotion, Business Leadership, Fame, Government Recognition',
    goodEventsNe: ['कार्यक्षेत्रमा पदोन्नति र नयाँ जिम्मेवारी', 'व्यावसायिक प्रतिष्ठा र सम्मानमा वृद्धि', 'सरकारी वा संस्थागत काममा सफलता'],
    cautionEventsNe: ['कार्यस्थलमा राजनीति र हतारको निर्णयबाट बच्नुहोस्', 'जिम्मेवारीको भार बढ्दा समय व्यवस्थापन गर्नुहोस्', 'जागिर/व्यवसाय परिवर्तन गर्नुअघि गहिरो मूल्याङ्कन गर्नुहोस्'],
    goodEventsEn: ['Promotion, honors, and career rise', 'Strong business leadership & status', 'Institutional and government favor'],
    cautionEventsEn: ['Stay clear of workplace politics', 'Pace workload and meet deadlines steadily', 'Assess risks before quitting current roles']
  },
  {
    houseNum: 11,
    titleNe: 'एकादश भाव (आय / लाभ स्थान)',
    titleEn: '11th House (Labha / Income & Network)',
    coreThemesNe: 'आम्दानी, लाभ, इच्छा पूर्ति, मित्र, नेटवर्क, ठूला उपलब्धि, जेष्ठ दाजुभाइ',
    coreThemesEn: 'Income, Gains, Fulfillment of Desires, Large Networks, High Achievements, Elder Siblings',
    goodEventsNe: ['आम्दानीका बहुआयामिक स्रोत खुल्ने', 'लामो समयदेखिको लक्ष्य पूर्ति हुने', 'मित्र तथा प्रभावशाली नेटवर्कबाट लाभ'],
    cautionEventsNe: ['आम्दानी ढिलाइ हुन सक्ने भएकाले नगद प्रवाह जोगाउनुहोस्', 'मित्रहरूसँग आर्थिक लेनदेन गर्दा सतर्क रहनुहोस्', 'लक्ष्य प्राप्तिमा निरन्तर धैर्य कायम राख्नुहोस्'],
    goodEventsEn: ['Expanded and steady income streams', 'Fulfillment of cherished ambitions', 'Valuable support from key networks'],
    cautionEventsEn: ['Manage cashflow in case payouts delay', 'Be cautious lending money to friends', 'Stay patient with long-range targets']
  },
  {
    houseNum: 12,
    titleNe: 'द्वादश भाव (व्यय / विदेश स्थान)',
    titleEn: '12th House (Vyaya / Foreign & Expenses)',
    coreThemesNe: 'खर्च, विदेश, एकान्त, निद्रा, त्याग, अस्पताल/बन्द स्थान, मोक्ष, वैदेशिक बसाइ',
    coreThemesEn: 'Expenses, Foreign Lands, Isolation, Sleep/Bed Pleasures, Renunciation, Global Migration',
    goodEventsNe: ['वैदेशिक भिसा, यात्रा वा अध्ययन प्रक्रियामा सफलता', 'शुभ, धार्मिक र परोपकारी कार्यमा सार्थक खर्च', 'आध्यात्मिक शान्ति, ध्यान र आत्मचिन्तन'],
    cautionEventsNe: ['फजुल खर्च र अनावश्यक लगानीमा कडा नियन्त्रण', 'निद्रा र मानसिक थकानबाट बच्न आराम लिनुहोस्', 'विदेश कागजातमा गल्ती नहोस् भनी पटक–पटक जाँच्नुहोस्'],
    goodEventsEn: ['Smooth foreign travel, visa, or study plans', 'Meaningful spending on auspicious goals', 'Deep spiritual peace and rest'],
    cautionEventsEn: ['Strictly curb impulsive expenses', 'Protect sleep quality and mental rest', 'Double check all immigration paperwork']
  }
];

function scoreToTopicRating(score: number): {
  ratingNe: YearlyTopicPhalit['ratingNe'];
  ratingEn: YearlyTopicPhalit['ratingEn'];
  toneNe: string;
  toneEn: string;
} {
  if (score >= 80) {
    return {
      ratingNe: 'अति शुभ',
      ratingEn: 'Excellent',
      toneNe: 'अत्यन्त सकारात्मक र फलदायी',
      toneEn: 'strongly positive and rewarding'
    };
  }
  if (score >= 67) {
    return {
      ratingNe: 'शुभ',
      ratingEn: 'Good',
      toneNe: 'उत्तम र प्रगतिशील',
      toneEn: 'favorable and steady'
    };
  }
  if (score >= 54) {
    return {
      ratingNe: 'सन्तुलित',
      ratingEn: 'Balanced',
      toneNe: 'मिश्रित तथा प्रयासमा आधारित',
      toneEn: 'mixed and effort-dependent'
    };
  }
  if (score >= 42) {
    return {
      ratingNe: 'सावधानी',
      ratingEn: 'Caution',
      toneNe: 'धैर्य, संयम र सतर्कता आवश्यक',
      toneEn: 'cautious and requiring patience'
    };
  }
  return {
    ratingNe: 'चुनौतीपूर्ण',
    ratingEn: 'Challenging',
    toneNe: 'चुनौतीपूर्ण र उपाय गर्नुपर्ने',
    toneEn: 'challenging, requiring remedies'
  };
}

function getTopicMonths(
  monthlyScores: number[],
  topicOffset: number,
  isChallenging: boolean
): { ne: string; en: string } {
  // Combine general year monthly flow with topic house/ruling offset for realistic variation
  const adjusted = monthlyScores.map((s, i) => ({
    i,
    s: s + (((i + topicOffset) % 3 === 0 ? 5 : (i + topicOffset) % 3 === 1 ? 0 : -4))
  }));
  adjusted.sort((a, b) => (isChallenging ? a.s - b.s : b.s - a.s));
  const picked = adjusted.slice(0, 3).map((x) => x.i).sort((a, b) => a - b);
  return {
    ne: isChallenging
      ? `सतर्क रहने: ${picked.map((i) => NEPALI_MONTH_NAMES_NE[i]).join(', ')}`
      : picked.map((i) => NEPALI_MONTH_NAMES_NE[i]).join(', '),
    en: isChallenging
      ? `Be cautious: ${picked.map((i) => NEPALI_MONTH_NAMES_EN[i]).join(', ')}`
      : picked.map((i) => NEPALI_MONTH_NAMES_EN[i]).join(', ')
  };
}

// Calculation of Comprehensive Yearly Predictions
export function generateYearlyPrediction(
  kundali: KundaliResult,
  targetYearAD: number
): YearlyPredictionResult {
  const birthDate = kundali.birthDate || '2000-01-01';
  const birthYear = parseInt(birthDate.split('-')[0] || '2000', 10);
  const targetYearBS = adYearToBsYear(targetYearAD);
  const ageYears = Math.max(0, targetYearAD - birthYear);

  const planets = kundali.planetPositions || kundali.planets || [];
  const houses = kundali.houseDetails || [];
  const dashaHierarchy = kundali.dashaHierarchy || [];

  // Identify natal Lagna and Moon Rashi indices
  const lagnaPlanet = planets.find((p) => p.id === 'lagna');
  const moonPlanet = findPlanet(planets, 'moon');
  const birthLagnaIdx = lagnaPlanet?.rashiIndex ?? findRashiIndexByName(kundali.lagna);
  const birthMoonIdx = moonPlanet?.rashiIndex ?? findRashiIndexByName(kundali.rashi);

  // Active Dasha (Maha / Antar / Pratyantar) for the selected year
  const activeDasha = getActiveDashaForYear(dashaHierarchy, birthDate, targetYearAD);
  const mahaKey = normalizePlanetKey(activeDasha.maha.planetKey);
  const antarKey = normalizePlanetKey(activeDasha.antar.planetKey);
  const pratKey = normalizePlanetKey(activeDasha.pratyantar.planetKey);

  const dashaLordPlanet = findPlanet(planets, mahaKey) || planets[0];
  const antarLordPlanet = findPlanet(planets, antarKey) || planets[0];
  const pratyantarLordPlanet = findPlanet(planets, pratKey) || planets[0];

  // Real astronomical Gochar (Transit) positions for the selected year!
  const gochar = calculateYearlyGochar(targetYearAD, birthLagnaIdx, birthMoonIdx, ageYears);

  // Dasha friendship between running Maha, Antar, and Pratyantar lords
  const mahaAntarRel = getPlanetRelation(mahaKey, antarKey);
  const antarPratRel = getPlanetRelation(antarKey, pratKey);
  const dashaRelationBonus =
    (mahaAntarRel === 'friend' ? 6 : mahaAntarRel === 'enemy' ? -8 : 0) +
    (antarPratRel === 'friend' ? 3 : antarPratRel === 'enemy' ? -4 : 0);

  const dashaRelationNe =
    mahaAntarRel === 'friend'
      ? `${activeDasha.maha.planetNe}–${activeDasha.antar.planetNe} मित्र सम्बन्ध (शुभ तालमेल)`
      : mahaAntarRel === 'enemy'
      ? `${activeDasha.maha.planetNe}–${activeDasha.antar.planetNe} शत्रु सम्बन्ध (संघर्ष/धैर्य)`
      : `${activeDasha.maha.planetNe}–${activeDasha.antar.planetNe} सम सम्बन्ध (सन्तुलित)`;

  const dashaRelationEn =
    mahaAntarRel === 'friend'
      ? `${activeDasha.maha.planetEn}–${activeDasha.antar.planetEn} Friendly synergy`
      : mahaAntarRel === 'enemy'
      ? `${activeDasha.maha.planetEn}–${activeDasha.antar.planetEn} Hostile friction (patience needed)`
      : `${activeDasha.maha.planetEn}–${activeDasha.antar.planetEn} Neutral balance`;

  // Combine Natal Strength + Live Transit (Gochar) Strength of the Running Planets!
  const mahaNatal = getPlanetScore(dashaLordPlanet);
  const antarNatal = getPlanetScore(antarLordPlanet);
  const pratNatal = getPlanetScore(pratyantarLordPlanet);

  const mahaTransit = getGocharScoreFromMoon(mahaKey, gochar.houseFromMoon[mahaKey]);
  const antarTransit = getGocharScoreFromMoon(antarKey, gochar.houseFromMoon[antarKey]);
  const pratTransit = getGocharScoreFromMoon(pratKey, gochar.houseFromMoon[pratKey]);

  const jupTransitScore = getGocharScoreFromMoon('jupiter', gochar.houseFromMoon.jupiter);
  const satTransitScore = getGocharScoreFromMoon('saturn', gochar.houseFromMoon.saturn);
  const rahuTransitScore = getGocharScoreFromMoon('rahu', gochar.houseFromMoon.rahu);
  const ketuTransitScore = getGocharScoreFromMoon('ketu', gochar.houseFromMoon.ketu);

  const combinedMaha = mahaNatal * 0.55 + mahaTransit * 0.45;
  const combinedAntar = antarNatal * 0.5 + antarTransit * 0.5;
  const combinedPrat = pratNatal * 0.45 + pratTransit * 0.55;
  const combinedGochar =
    jupTransitScore * 0.42 +
    satTransitScore * 0.34 +
    rahuTransitScore * 0.12 +
    ketuTransitScore * 0.12;

  const combinedDashaScore = Math.round(
    Math.max(
      28,
      Math.min(
        96,
        combinedMaha * 0.34 +
          combinedAntar * 0.28 +
          combinedPrat * 0.1 +
          combinedGochar * 0.22 +
          gochar.munthaScore * 0.06 +
          dashaRelationBonus
      )
    )
  );

  // Monthly auspicious & caution timings for the selected year
  const monthly = computeMonthlyScores(targetYearAD, birthMoonIdx, mahaKey, antarKey);

  // Overall Score & Rating strictly driven by score
  const overallScore = combinedDashaScore;
  let overallRatingNe = 'सन्तुलित एवं सामान्य';
  let overallRatingEn = 'Balanced & Steady';
  if (overallScore >= 80) {
    overallRatingNe = 'अत्यन्त शुभ एवं फलदायी';
    overallRatingEn = 'Highly Auspicious & Progressive';
  } else if (overallScore >= 68) {
    overallRatingNe = 'उत्तम एवं प्रगतिशील';
    overallRatingEn = 'Favorable & Growth Oriented';
  } else if (overallScore >= 55) {
    overallRatingNe = 'सन्तुलित एवं मिश्रित';
    overallRatingEn = 'Balanced & Mixed';
  } else if (overallScore >= 44) {
    overallRatingNe = 'सावधानी एवं धैर्य आवश्यक';
    overallRatingEn = 'Requires Caution & Patience';
  } else {
    overallRatingNe = 'संघर्षपूर्ण — ग्रह शान्ति आवश्यक';
    overallRatingEn = 'Challenging — Remedies Advised';
  }

  // Key natal planets
  const jupiter = findPlanet(planets, 'jupiter') || planets[0];
  const saturn = findPlanet(planets, 'saturn') || planets[0];
  const venus = findPlanet(planets, 'venus') || planets[0];
  const mercury = findPlanet(planets, 'mercury') || planets[0];
  const mars = findPlanet(planets, 'mars') || planets[0];
  const sun = findPlanet(planets, 'sun') || planets[0];
  const moon = findPlanet(planets, 'moon') || planets[0];
  const rahu = findPlanet(planets, 'rahu') || planets[0];
  const ketu = findPlanet(planets, 'ketu') || planets[0];
  const lagna = lagnaPlanet || planets[0];

  const getHouseDetail = (num: number) =>
    houses[num - 1] || {
      signNe: RASHI_NAMES[(birthLagnaIdx + num - 1) % 12].ne,
      signEn: RASHI_NAMES[(birthLagnaIdx + num - 1) % 12].en,
      signLordNe: RASHI_NAMES[(birthLagnaIdx + num - 1) % 12].lordNe,
      signLordEn: RASHI_NAMES[(birthLagnaIdx + num - 1) % 12].lordEn
    };

  const h1 = getHouseDetail(1);
  const h2 = getHouseDetail(2);
  const h4 = getHouseDetail(4);
  const h5 = getHouseDetail(5);
  const h6 = getHouseDetail(6);
  const h7 = getHouseDetail(7);
  const h8 = getHouseDetail(8);
  const h9 = getHouseDetail(9);
  const h10 = getHouseDetail(10);
  const h11 = getHouseDetail(11);
  const h12 = getHouseDetail(12);

  // Calculate dynamic influence score for any house (1..12) based on running Dasha & Gochar!
  const evaluateHouseYearStrength = (houseNum: number): {
    score: number;
    reasonsNe: string[];
    reasonsEn: string[];
    transitingInHouse: PlanetKey[];
    guruAspects: boolean;
    saturnAspects: boolean;
    rahuOrKetuInHouse: boolean;
    isMuntha: boolean;
    isDashaActive: boolean;
  } => {
    const hDet = getHouseDetail(houseNum);
    const lordKey = normalizePlanetKey(hDet.signLordNe);
    const lordPlanet = findPlanet(planets, lordKey);
    const lordNatalScore = getPlanetScore(lordPlanet);
    const lordTransitScore = getGocharScoreFromMoon(lordKey, gochar.houseFromMoon[lordKey]);
    const transitingInHouse = gochar.byHouseFromLagna[houseNum] || [];

    const reasonsNe: string[] = [];
    const reasonsEn: string[] = [];

    let score = lordNatalScore * 0.36 + lordTransitScore * 0.24 + combinedDashaScore * 0.28 + 12 * 0.55;

    // Running Maha / Antar / Pratyantar activation on this house (owner, natal occupant, or transiting!)
    const isMahaOwner = lordKey === mahaKey;
    const isAntarOwner = lordKey === antarKey;
    const isPratOwner = lordKey === pratKey;
    const isMahaInHouse = dashaLordPlanet?.houseNum === houseNum || gochar.houseFromLagna[mahaKey] === houseNum;
    const isAntarInHouse = antarLordPlanet?.houseNum === houseNum || gochar.houseFromLagna[antarKey] === houseNum;
    const isPratInHouse = pratyantarLordPlanet?.houseNum === houseNum || gochar.houseFromLagna[pratKey] === houseNum;
    const isDashaActive = isMahaOwner || isAntarOwner || isPratOwner || isMahaInHouse || isAntarInHouse || isPratInHouse;

    if (isMahaOwner || isMahaInHouse) {
      const mDelta = mahaTransit >= 65 ? 9 : mahaTransit <= 46 ? -8 : 3;
      score += mDelta;
      reasonsNe.push(`${activeDasha.maha.planetNe} महादशा (${mDelta >= 0 ? 'सक्रिय बल' : 'दबाब/परीक्षा'})`);
      reasonsEn.push(`${activeDasha.maha.planetEn} Mahadasha activation`);
    }
    if (isAntarOwner || isAntarInHouse) {
      const aDelta = antarTransit >= 65 ? 8 : antarTransit <= 46 ? -7 : 3;
      score += aDelta;
      reasonsNe.push(`${activeDasha.antar.planetNe} अन्तर्दशा`);
      reasonsEn.push(`${activeDasha.antar.planetEn} Antardasha activation`);
    }
    if (isPratOwner || isPratInHouse) {
      const pDelta = pratTransit >= 65 ? 5 : pratTransit <= 46 ? -5 : 2;
      score += pDelta;
      reasonsNe.push(`${activeDasha.pratyantar.planetNe} प्रत्यन्तर दशा`);
      reasonsEn.push(`${activeDasha.pratyantar.planetEn} Pratyantardasha`);
    }

    // Jupiter Gochar blessing
    const guruAspects = doesPlanetAspectHouse('jupiter', gochar.houseFromLagna.jupiter, houseNum);
    if (guruAspects) {
      const gBonus = jupTransitScore >= 65 ? 11 : 5;
      score += gBonus;
      reasonsNe.push(`गुरु गोचर ${gochar.planets.jupiter.rashiNe} बाट शुभ दृष्टि`);
      reasonsEn.push(`Jupiter transit aspect from ${gochar.planets.jupiter.rashiEn}`);
    }

    // Saturn Gochar pressure or discipline
    const saturnAspects = doesPlanetAspectHouse('saturn', gochar.houseFromLagna.saturn, houseNum);
    if (saturnAspects) {
      const sDelta = satTransitScore >= 75 ? 4 : houseNum === 10 || houseNum === 11 ? -2 : -10;
      score += sDelta;
      reasonsNe.push(`शनि गोचर (${gochar.planets.saturn.rashiNe}) को प्रभाव`);
      reasonsEn.push(`Saturn transit influence from ${gochar.planets.saturn.rashiEn}`);
    }

    // Rahu / Ketu in house
    const rahuOrKetuInHouse =
      gochar.houseFromLagna.rahu === houseNum || gochar.houseFromLagna.ketu === houseNum;
    if (gochar.houseFromLagna.rahu === houseNum) {
      score += [3, 6, 10, 11, 12].includes(houseNum) ? 6 : -8;
      reasonsNe.push(`राहु गोचर ${houseNum} औँ भावमा`);
      reasonsEn.push(`Rahu transiting house ${houseNum}`);
    }
    if (gochar.houseFromLagna.ketu === houseNum) {
      score += [3, 6, 12].includes(houseNum) ? 3 : -6;
      reasonsNe.push(`केतु गोचर ${houseNum} औँ भावमा`);
      reasonsEn.push(`Ketu transiting house ${houseNum}`);
    }

    // Muntha in house
    const isMuntha = gochar.munthaHouse === houseNum;
    if (isMuntha) {
      const munDelta = gochar.munthaScore >= 70 ? 8 : gochar.munthaScore <= 45 ? -9 : 1;
      score += munDelta;
      reasonsNe.push(`वार्षिक मुन्था (${gochar.munthaSignNe}) यही भावमा`);
      reasonsEn.push(`Annual Muntha (${gochar.munthaSignEn}) here`);
    }

    // Sade Sati extra dampening on sensitive houses (1, 2, 4, 7, 8)
    if (gochar.sadeSatiPhaseNe && [1, 2, 4, 7, 8].includes(houseNum)) {
      score -= 6;
    }

    return {
      score: Math.round(Math.max(26, Math.min(96, score))),
      reasonsNe,
      reasonsEn,
      transitingInHouse,
      guruAspects,
      saturnAspects,
      rahuOrKetuInHouse,
      isMuntha,
      isDashaActive
    };
  };

  // Precompute all 12 houses for reuse across topics & bhavas
  const houseEvals: Record<number, ReturnType<typeof evaluateHouseYearStrength>> = {};
  for (let h = 1; h <= 12; h++) {
    houseEvals[h] = evaluateHouseYearStrength(h);
  }

  // =========================================================================
  // 1. INDIVIDUALIZED FOREIGN DESTINATION RECOMMENDATION ALGORITHM
  // Evaluates real world destinations based on 12th, 9th, 10th, 7th, 4th,
  // 2nd & 11th houses, planetary lords, active Dasha AND live Gochar!
  // =========================================================================
  const waterySigns = ['कर्कट', 'वृश्चिक', 'मीन', 'Cancer', 'Scorpio', 'Pisces'];
  const airySigns = ['मिथुन', 'तुला', 'कुम्भ', 'Gemini', 'Libra', 'Aquarius'];
  const earthySigns = ['वृष', 'कन्या', 'मकर', 'Taurus', 'Virgo', 'Capricorn'];
  const fierySigns = ['मेष', 'सिंह', 'धनु', 'Aries', 'Leo', 'Sagittarius'];
  const movableSigns = ['मेष', 'कर्कट', 'तुला', 'मकर', 'Aries', 'Cancer', 'Libra', 'Capricorn'];

  const is12Water = waterySigns.includes(h12.signNe);
  const is12Air = airySigns.includes(h12.signNe);
  const is12Earth = earthySigns.includes(h12.signNe);
  const is12Fire = fierySigns.includes(h12.signNe);

  const is9Water = waterySigns.includes(h9.signNe);
  const is9Air = airySigns.includes(h9.signNe);
  const is9Earth = earthySigns.includes(h9.signNe);
  const is9Fire = fierySigns.includes(h9.signNe);

  const is10Water = waterySigns.includes(h10.signNe);
  const is10Earth = earthySigns.includes(h10.signNe);
  const is10Fire = fierySigns.includes(h10.signNe);

  const is4Movable = movableSigns.includes(h4.signNe);
  const is11Earth = earthySigns.includes(h11.signNe);

  const rahuFavorable = [3, 6, 9, 10, 11, 12].includes(rahu.houseNum);
  const moonFavorable = [1, 4, 7, 9, 11, 12].includes(moon.houseNum);
  const jupiterStrong = jupiter.dignity === 'उच्च' || jupiter.dignity === 'स्वगृही' || [1, 5, 9, 11].includes(jupiter.houseNum);
  const saturnStrong = saturn.dignity === 'उच्च' || saturn.dignity === 'स्वगृही' || [6, 10, 11].includes(saturn.houseNum);
  const marsStrong = mars.dignity === 'उच्च' || mars.dignity === 'स्वगृही' || [3, 6, 10, 11].includes(mars.houseNum);
  const venusStrong = venus.dignity === 'उच्च' || venus.dignity === 'स्वगृही' || [2, 4, 7, 12].includes(venus.houseNum);
  const mercuryStrong = mercury.dignity === 'उच्च' || mercury.dignity === 'स्वगृही' || [1, 5, 10, 11].includes(mercury.houseNum);
  const sunStrong = sun.dignity === 'उच्च' || sun.dignity === 'स्वगृही' || [1, 9, 10, 11].includes(sun.houseNum);

  // Active Dasha + Gochar resonance check for selected year
  const isDasha = (pName: string) => {
    const k = normalizePlanetKey(pName);
    return k === mahaKey || k === antarKey || k === pratKey;
  };
  const dashaTransitBoost = (keys: PlanetKey[]) => {
    let b = 0;
    for (const k of keys) {
      if (k === mahaKey) b += 6;
      if (k === antarKey) b += 5;
      if (k === pratKey) b += 3;
      const g = getGocharScoreFromMoon(k, gochar.houseFromMoon[k]);
      if (g >= 75) b += 3;
      else if (g <= 42) b -= 3;
    }
    return b;
  };
  const foreignTransitFactor = Math.round(((houseEvals[12].score + houseEvals[9].score) / 2 - 62) * 0.25);
  const chartSeed =
    (kundali.rashi.charCodeAt(0) * 13 +
      kundali.lagna.charCodeAt(0) * 19 +
      (targetYearAD % 17) +
      gochar.planets.jupiter.rashiIndex * 7 +
      gochar.planets.saturn.rashiIndex * 5) %
    11;

  interface DestinationCandidate {
    countryNe: string;
    countryEn: string;
    regionNe: string;
    regionEn: string;
    directionNe: string;
    directionEn: string;
    favorablePurposeNe: string;
    favorablePurposeEn: string;
    favorableMonthsNe: string;
    favorableMonthsEn: string;
    planetaryReasonNe: string;
    planetaryReasonEn: string;
    remedyNe: string;
    remedyEn: string;
    rawScore: number;
  }

  const destMonthsNe = monthly.auspiciousNe.join(', ');
  const destMonthsEn = monthly.auspiciousEn.join(', ');

  const allDestinations: DestinationCandidate[] = [
    {
      countryNe: 'संयुक्त अरब इमिरेट्स (UAE)',
      countryEn: 'UAE (United Arab Emirates)',
      regionNe: 'खाडी क्षेत्र (Gulf)',
      regionEn: 'Gulf',
      directionNe: 'पश्चिम–दक्षिण (West-South)',
      directionEn: 'West-South',
      favorablePurposeNe: 'व्यापार, रियल स्टेट, हस्पिटालिटी, फाइनान्स, करमुक्त उच्च आम्दानी र गोल्डेन भिसा',
      favorablePurposeEn: 'Business, Real Estate, Luxury Hospitality, Finance, Tax-Free High Income & Golden Visa',
      favorableMonthsNe: destMonthsNe,
      favorableMonthsEn: destMonthsEn,
      planetaryReasonNe: `${activeDasha.maha.planetNe}–${activeDasha.antar.planetNe} दशा, २ औँ (धन), ११ औँ (लाभ) र शुक्रको प्रभावका कारण वर्ष ${targetYearAD} मा UAE मा आम्दानी र व्यापार विस्तार अनुकूल देखिन्छ।`,
      planetaryReasonEn: `${activeDasha.maha.planetEn}–${activeDasha.antar.planetEn} dasha with 2nd/11th wealth houses favors rapid growth in the UAE in ${targetYearAD}.`,
      remedyNe: 'शुक्रबार माँ महालक्ष्मीको पूजा गर्ने, सेतो वस्त्र लगाउने र सुगन्ध प्रयोग गर्ने।',
      remedyEn: 'Worship Goddess Lakshmi on Fridays and use pleasant fragrance.',
      rawScore: 60 + foreignTransitFactor + (is12Fire || is10Earth || is12Air ? 13 : 5) + (venusStrong || mercuryStrong ? 8 : 2) + dashaTransitBoost(['venus', 'mercury', 'rahu']) + ((chartSeed + 1) % 5)
    },
    {
      countryNe: 'कतार (Qatar)',
      countryEn: 'Qatar',
      regionNe: 'खाडी क्षेत्र (Gulf)',
      regionEn: 'Gulf',
      directionNe: 'पश्चिम–दक्षिण (West-South)',
      directionEn: 'West-South',
      favorablePurposeNe: 'इन्जिनियरिङ, प्रोजेक्ट म्यानेजमेन्ट, एभिएसन, हस्पिटालिटी, करमुक्त उच्च बचत',
      favorablePurposeEn: 'Engineering, Project Management, Aviation, Hospitality & High Tax-Free Savings',
      favorableMonthsNe: destMonthsNe,
      favorableMonthsEn: destMonthsEn,
      planetaryReasonNe: `${activeDasha.maha.planetNe} दशा र सूर्य–मंगल–शनिको वर्ष ${targetYearAD} गोचर अनुसार कतारमा इन्जिनियरिङ, एभिएसन वा व्यवस्थापनमा बचतको अवसर बन्छ।`,
      planetaryReasonEn: `Solar-Saturn alignments under ${activeDasha.maha.planetEn} dasha create saving prospects in Qatar during ${targetYearAD}.`,
      remedyNe: 'आइतबार सूर्य गायत्री मन्त्र जप गर्ने र रातो चन्दनको तिलक लगाउने।',
      remedyEn: 'Chant Surya Gayatri mantra on Sundays.',
      rawScore: 58 + foreignTransitFactor + (is12Fire || is10Fire ? 13 : 5) + (sunStrong || marsStrong ? 8 : 2) + dashaTransitBoost(['sun', 'mars', 'saturn']) + ((chartSeed + 2) % 5)
    },
    {
      countryNe: 'साउदी अरेबिया (Saudi Arabia)',
      countryEn: 'Saudi Arabia',
      regionNe: 'खाडी क्षेत्र (Gulf)',
      regionEn: 'Gulf',
      directionNe: 'पश्चिम–दक्षिण (West-South)',
      directionEn: 'West-South',
      favorablePurposeNe: 'मेगा प्रोजेक्ट्स, निर्माण तथा सिभिल इन्जिनियरिङ, स्वास्थ्य सेवा, प्राविधिक सम्झौता',
      favorablePurposeEn: 'Mega Infrastructure Projects, Civil Engineering, Healthcare & Corporate Contracts',
      favorableMonthsNe: destMonthsNe,
      favorableMonthsEn: destMonthsEn,
      planetaryReasonNe: `१० औँ भाव र शनि (${gochar.planets.saturn.rashiNe} गोचर)–मंगलको प्रभावले साउदी अरेबियाका प्राविधिक/विकास परियोजनामा वर्ष ${targetYearAD} अनुकूल छ।`,
      planetaryReasonEn: `10th house strength with Saturn transiting ${gochar.planets.saturn.rashiEn} enables engineering and executive contracts in Saudi Arabia.`,
      remedyNe: 'मंगलबार हनुमान जीको दर्शन गर्ने र शनिवार गरिबलाई भोजन गराउने।',
      remedyEn: 'Worship Lord Hanuman on Tuesdays and feed the needy on Saturdays.',
      rawScore: 57 + foreignTransitFactor + (is12Fire || is10Earth ? 13 : 5) + (marsStrong || saturnStrong ? 8 : 2) + dashaTransitBoost(['mars', 'saturn']) + ((chartSeed + 3) % 5)
    },
    {
      countryNe: 'कुवेत (Kuwait)',
      countryEn: 'Kuwait',
      regionNe: 'खाडी क्षेत्र (Gulf)',
      regionEn: 'Gulf',
      directionNe: 'पश्चिम–दक्षिण (West-South)',
      directionEn: 'West-South',
      favorablePurposeNe: 'उच्च मुद्रा विनिमय दर (Highest KWD), वित्तीय क्षेत्र, तेल/ग्यास, कर्पोरेट रोजगारी',
      favorablePurposeEn: 'High Purchasing Power (KWD), Finance, Oil & Gas, Corporate Employment',
      favorableMonthsNe: destMonthsNe,
      favorableMonthsEn: destMonthsEn,
      planetaryReasonNe: `गुरु (${gochar.planets.jupiter.rashiNe} गोचर) र २/११ औँ भावको सक्रियताले कुवेतमा उच्च पारिश्रमिक र ऋण मुक्तिको अवसर दिन्छ।`,
      planetaryReasonEn: `Jupiter transiting ${gochar.planets.jupiter.rashiEn} with wealth houses supports KWD earnings and debt clearance.`,
      remedyNe: 'बिहीबार विष्णु मन्त्र ॐ नमो भगवते वासुदेवाय जप गर्ने।',
      remedyEn: 'Chant Om Namo Bhagavate Vasudevaya on Thursdays.',
      rawScore: 57 + foreignTransitFactor + (is12Fire || is11Earth ? 13 : 5) + (jupiterStrong || sunStrong ? 8 : 2) + dashaTransitBoost(['jupiter', 'sun']) + ((chartSeed + 4) % 5)
    },
    {
      countryNe: 'ओमान (Oman)',
      countryEn: 'Oman',
      regionNe: 'खाडी क्षेत्र (Gulf)',
      regionEn: 'Gulf',
      directionNe: 'पश्चिम–दक्षिण (West-South)',
      directionEn: 'West-South',
      favorablePurposeNe: 'शान्त एवं सुरक्षित रोजगारी, व्यावसायिक व्यापार, निर्माण सुपरभिजन, हस्पिटालिटी',
      favorablePurposeEn: 'Peaceful & Secure Employment, Trading Business, Construction Supervision',
      favorableMonthsNe: destMonthsNe,
      favorableMonthsEn: destMonthsEn,
      planetaryReasonNe: `गुरु र चन्द्रमाको प्रभावले वर्ष ${targetYearAD} मा ओमानमा सुरक्षित कार्य वातावरण र स्थिर आयको योग छ।`,
      planetaryReasonEn: `Jupiter-Moon serenity supports safe work conditions and stable income in Oman in ${targetYearAD}.`,
      remedyNe: 'बिहीबार पहेँलो वस्तु दान गर्ने र कुलदेवताको पूजा गर्ने।',
      remedyEn: 'Donate yellow items on Thursdays and pray to Kuladevata.',
      rawScore: 56 + foreignTransitFactor + (is12Water || is11Earth ? 12 : 5) + (jupiterStrong ? 7 : 2) + dashaTransitBoost(['jupiter', 'moon']) + ((chartSeed + 5) % 5)
    },
    {
      countryNe: 'बहराइन (Bahrain)',
      countryEn: 'Bahrain',
      regionNe: 'खाडी क्षेत्र (Gulf)',
      regionEn: 'Gulf',
      directionNe: 'पश्चिम–दक्षिण (West-South)',
      directionEn: 'West-South',
      favorablePurposeNe: 'बैंकिङ, वित्तीय सेवा, रिटेल म्यानेजमेन्ट, आतिथ्य, करमुक्त बचत',
      favorablePurposeEn: 'Banking, Financial Services, Retail Management, Hospitality & Savings',
      favorableMonthsNe: destMonthsNe,
      favorableMonthsEn: destMonthsEn,
      planetaryReasonNe: `बुध र शुक्रको दशा/गोचर अनुकूलताले बहराइनमा बैंकिङ र कर्पोरेट सेवा क्षेत्रमा प्रगति गराउँछ।`,
      planetaryReasonEn: `Mercury-Venus alignment favors banking and commercial services career in Bahrain.`,
      remedyNe: 'बुधबार गणेश जीको पूजा गर्ने र हरियो मूंग दान गर्ने।',
      remedyEn: 'Worship Lord Ganesha on Wednesdays.',
      rawScore: 56 + foreignTransitFactor + (is12Air || is10Earth ? 12 : 5) + (mercuryStrong || venusStrong ? 7 : 2) + dashaTransitBoost(['mercury', 'venus']) + ((chartSeed + 6) % 5)
    },
    {
      countryNe: 'संयुक्त राज्य अमेरिका (USA)',
      countryEn: 'USA (United States)',
      regionNe: 'उत्तर अमेरिका (North America)',
      regionEn: 'North America',
      directionNe: 'पश्चिम तथा उत्तर–पश्चिम (West / North-West)',
      directionEn: 'West / North-West',
      favorablePurposeNe: 'उच्च शिक्षा (Masters/PhD), आईटी, सफ्टवेयर अनुसन्धान, प्राविधिक रोजगारी, ग्रीनकार्ड (PR)',
      favorablePurposeEn: 'Higher Education (Masters/PhD), IT, Tech Career & Green Card (PR)',
      favorableMonthsNe: destMonthsNe,
      favorableMonthsEn: destMonthsEn,
      planetaryReasonNe: `१२ औँ भाव (${h12.signNe}), ९ औँ भाव (${h9.signNe}) र राहुको ${gochar.planets.rahu.rashiNe} गोचरले वर्ष ${targetYearAD} मा अमेरिकामा उच्च अध्ययन/प्रविधि अवसर प्रभावित पार्छ।`,
      planetaryReasonEn: `12th house (${h12.signEn}) and Rahu transiting ${gochar.planets.rahu.rashiEn} shape IT, research, and PR pathways in the USA in ${targetYearAD}.`,
      remedyNe: 'शनिबार पिपलको बोटमा जल चढाउने र राहु मन्त्र ॐ रां राहवे नमः जप गर्ने।',
      remedyEn: 'Offer water to Peepal tree on Saturdays and chant Rahu Beej mantra.',
      rawScore: 60 + foreignTransitFactor + (is12Air || is12Water ? 14 : 5) + (rahuFavorable ? 8 : 0) + dashaTransitBoost(['rahu', 'mercury', 'jupiter']) + ((chartSeed + 1) % 4)
    },
    {
      countryNe: 'क्यानडा (Canada)',
      countryEn: 'Canada',
      regionNe: 'उत्तर अमेरिका (North America)',
      regionEn: 'North America',
      directionNe: 'उत्तर तथा वायव्य (North / North-West)',
      directionEn: 'North / North-West',
      favorablePurposeNe: 'स्थायी बसोबास (Express Entry / PNP PR), विश्वविद्यालय अध्ययन, पारिवारिक बसोबास',
      favorablePurposeEn: 'Permanent Residency (Express Entry / PNP PR), University Studies & Family Settlement',
      favorableMonthsNe: destMonthsNe,
      favorableMonthsEn: destMonthsEn,
      planetaryReasonNe: `चन्द्रमा र गुरु (${gochar.planets.jupiter.rashiNe} गोचर) को जलराशीय प्रभावले वर्ष ${targetYearAD} मा क्यानडामा अध्ययन तथा स्थायी बसोबासको सम्भावना निर्धारण गर्छ।`,
      planetaryReasonEn: `Lunar and Jupiter transit (${gochar.planets.jupiter.rashiEn}) shape PR and settlement prospects in Canada for ${targetYearAD}.`,
      remedyNe: 'सोमबार भगवान शिवलाई दुध-जल अर्पण गर्ने र चाँदीको औंठी वा बाला धारण गर्ने।',
      remedyEn: 'Offer milk and water to Lord Shiva on Mondays and wear silver.',
      rawScore: 61 + foreignTransitFactor + (is12Water || is4Movable ? 14 : 6) + (moonFavorable ? 7 : 2) + dashaTransitBoost(['moon', 'jupiter']) + ((chartSeed + 2) % 4)
    },
    {
      countryNe: 'अष्ट्रेलिया (Australia)',
      countryEn: 'Australia',
      regionNe: 'ओशिनिया (Oceania)',
      regionEn: 'Oceania',
      directionNe: 'दक्षिण–पूर्व तथा दक्षिण (South-East / South)',
      directionEn: 'South-East / South',
      favorablePurposeNe: 'स्नातक तथा मास्टर्स अध्ययन, नर्सिङ/हेल्थकेयर, इन्जिनियरिङ, दक्ष जनशक्ति (Skilled PR)',
      favorablePurposeEn: 'Bachelor/Masters Studies, Nursing/Healthcare, Engineering & Skilled PR',
      favorableMonthsNe: destMonthsNe,
      favorableMonthsEn: destMonthsEn,
      planetaryReasonNe: `९ औँ भाव (भाग्य) र गुरु गोचर (${gochar.planets.jupiter.rashiNe}) को प्रभावले वर्ष ${targetYearAD} मा अष्ट्रेलियामा अध्ययन, स्वास्थ्य क्षेत्र वा PR प्रक्रिया अघि बढ्छ।`,
      planetaryReasonEn: `9th house and Jupiter in ${gochar.planets.jupiter.rashiEn} shape study, nursing, and skilled PR outcomes in Australia in ${targetYearAD}.`,
      remedyNe: 'बिहीबार पहेँलो फलफूल वा चनेको दाल दान गर्ने र ॐ बृं बृहस्पतये नमः जप गर्ने।',
      remedyEn: 'Donate yellow fruits on Thursdays and chant Jupiter Beej mantra.',
      rawScore: 60 + foreignTransitFactor + (is9Water || is9Fire ? 13 : 6) + (jupiterStrong ? 8 : 3) + dashaTransitBoost(['jupiter', 'mars']) + ((chartSeed + 3) % 4)
    },
    {
      countryNe: 'न्युजिल्याण्ड (New Zealand)',
      countryEn: 'New Zealand',
      regionNe: 'ओशिनिया (Oceania)',
      regionEn: 'Oceania',
      directionNe: 'दक्षिण–पूर्व (South-East)',
      directionEn: 'South-East',
      favorablePurposeNe: 'पर्यावरण/कृषि/भेटेरिनरी अध्ययन, आईटी, उच्च गुणस्तरीय शान्त जीवनशैली र पीआर',
      favorablePurposeEn: 'Environmental/Agricultural Studies, IT, Tranquil Lifestyle & PR',
      favorableMonthsNe: destMonthsNe,
      favorableMonthsEn: destMonthsEn,
      planetaryReasonNe: `शुक्र र चन्द्रमाको प्रभावले न्युजिल्याण्डको स्वच्छ वातावरणमा अध्ययन तथा स्थायी बसोबासको योजना वर्ष ${targetYearAD} मा अनुकूल रहन्छ।`,
      planetaryReasonEn: `Venus and Moon synergy supports academic life and peaceful PR in New Zealand in ${targetYearAD}.`,
      remedyNe: 'शुक्रबार माँ लक्ष्मीलाई सेतो मिष्ठान्न अर्पण गर्ने र सेतो चन्दन प्रयोग गर्ने।',
      remedyEn: 'Offer white sweets to Goddess Lakshmi on Fridays.',
      rawScore: 58 + foreignTransitFactor + (is12Water || is12Earth ? 13 : 5) + (venusStrong ? 7 : 2) + dashaTransitBoost(['venus', 'moon']) + ((chartSeed + 4) % 4)
    },
    {
      countryNe: 'बेलायत / संयुक्त अधिराज्य (UK)',
      countryEn: 'United Kingdom (UK)',
      regionNe: 'पश्चिम युरोप (Western Europe)',
      regionEn: 'Western Europe',
      directionNe: 'उत्तर–पश्चिम (North-West)',
      directionEn: 'North-West',
      favorablePurposeNe: 'मास्टर्स अध्ययन, म्यानेजमेन्ट, फाइनान्स, कानून, स्किल्ड वर्कर भिसा (Skilled Worker)',
      favorablePurposeEn: 'Masters Education, Management, Finance, Legal & Skilled Worker Visa',
      favorableMonthsNe: destMonthsNe,
      favorableMonthsEn: destMonthsEn,
      planetaryReasonNe: `बुध र गुरुको बौद्धिक प्रभावले वर्ष ${targetYearAD} मा बेलायतका विश्वविद्यालय, वित्त र व्यवस्थापन क्षेत्रमा अवसर दिन्छ।`,
      planetaryReasonEn: `Mercury-Jupiter intellectual synergy boosts UK higher education and finance pathways in ${targetYearAD}.`,
      remedyNe: 'बुधबार भगवान गणेशलाई २१ वटा दूबो चढाउने र ॐ गं गणपतये नमः जप गर्ने।',
      remedyEn: 'Offer Durva grass to Lord Ganesha on Wednesdays.',
      rawScore: 59 + foreignTransitFactor + (is12Air || is9Air ? 13 : 5) + (mercuryStrong ? 7 : 3) + dashaTransitBoost(['mercury', 'jupiter']) + ((chartSeed + 5) % 4)
    },
    {
      countryNe: 'जर्मनी (Germany)',
      countryEn: 'Germany',
      regionNe: 'मध्य युरोप (Central Europe)',
      regionEn: 'Central Europe',
      directionNe: 'उत्तर तथा उत्तर–पश्चिम (North / North-West)',
      directionEn: 'North / North-West',
      favorablePurposeNe: 'निःशुल्क/न्यून शुल्क उच्च शिक्षा, मेकानिकल/अटोमोबाइल/रोबोटिक्स इन्जिनियरिङ, EU Blue Card',
      favorablePurposeEn: 'Tuition-Free Studies, Mechanical/Robotics Engineering & EU Blue Card',
      favorableMonthsNe: destMonthsNe,
      favorableMonthsEn: destMonthsEn,
      planetaryReasonNe: `शनि (${gochar.planets.saturn.rashiNe} गोचर), बुध र मंगलको प्राविधिक प्रभावले वर्ष ${targetYearAD} मा जर्मनीमा इन्जिनियरिङ तथा ब्लूकार्ड अवसर बढाउँछ।`,
      planetaryReasonEn: `Technical placements of Saturn (${gochar.planets.saturn.rashiEn}), Mercury, and Mars favor Germany in ${targetYearAD}.`,
      remedyNe: 'शनिबार तेलको दियो बाल्ने र प्राविधिक औजार सफा राख्ने।',
      remedyEn: 'Light a sesame oil lamp on Saturdays and keep tools clean.',
      rawScore: 60 + foreignTransitFactor + (is10Earth || is12Earth ? 14 : 6) + (saturnStrong || marsStrong ? 8 : 3) + dashaTransitBoost(['saturn', 'mercury', 'mars']) + ((chartSeed + 6) % 4)
    },
    {
      countryNe: 'नेदरल्याण्ड्स (Netherlands)',
      countryEn: 'Netherlands',
      regionNe: 'पश्चिम युरोप (Western Europe)',
      regionEn: 'Western Europe',
      directionNe: 'उत्तर–पश्चिम (North-West)',
      directionEn: 'North-West',
      favorablePurposeNe: 'अन्तर्राष्ट्रिय व्यापार, कृषि प्रविधि, आईटी अनुसन्धान, अंग्रेजी माध्यम अध्ययन, उच्च जीवनस्तर',
      favorablePurposeEn: 'International Trade, Agri-Tech, IT Innovation, English-Medium Studies',
      favorableMonthsNe: destMonthsNe,
      favorableMonthsEn: destMonthsEn,
      planetaryReasonNe: `बुध र शुक्रको दशा/गोचर अनुकूलताले नेदरल्याण्ड्समा प्रविधि, व्यापार र अन्तर्राष्ट्रिय करियर बनाउँछ।`,
      planetaryReasonEn: `Mercury-Venus harmony supports tech and trade opportunities in the Netherlands in ${targetYearAD}.`,
      remedyNe: 'बुधबार हरियो वस्तु दान गर्ने र श्रीयन्त्रको पूजा गर्ने।',
      remedyEn: 'Donate green pulses on Wednesdays.',
      rawScore: 59 + foreignTransitFactor + (is12Air || is12Water ? 13 : 5) + (mercuryStrong && venusStrong ? 8 : 3) + dashaTransitBoost(['mercury', 'venus']) + (chartSeed % 4)
    },
    {
      countryNe: 'स्विट्जरल्याण्ड (Switzerland)',
      countryEn: 'Switzerland',
      regionNe: 'मध्य युरोप (Central Europe)',
      regionEn: 'Central Europe',
      directionNe: 'उत्तर–पश्चिम (North-West)',
      directionEn: 'North-West',
      favorablePurposeNe: 'लक्जरी हस्पिटालिटी म्यानेजमेन्ट, बैंकिङ/फाइनान्स, फार्मास्युटिकल अनुसन्धान र उच्च प्रतिष्ठा',
      favorablePurposeEn: 'Luxury Hospitality Management, Elite Banking/Finance, Pharma & Prestige',
      favorableMonthsNe: destMonthsNe,
      favorableMonthsEn: destMonthsEn,
      planetaryReasonNe: `शुक्र र गुरुको प्रभावले स्विट्जरल्याण्डमा हस्पिटालिटी तथा वित्तीय क्षेत्रमा उच्च प्रतिष्ठा दिलाउन सक्छ।`,
      planetaryReasonEn: `Venus-Jupiter trine fosters hospitality and finance prestige in Switzerland.`,
      remedyNe: 'शुक्रबार माँ लक्ष्मीको श्रीयन्त्रमा जल छर्किने र कपूर बाल्ने।',
      remedyEn: 'Worship Shree Yantra with camphor on Fridays.',
      rawScore: 58 + foreignTransitFactor + (is12Water || is12Earth ? 13 : 5) + (venusStrong && jupiterStrong ? 8 : 3) + dashaTransitBoost(['venus', 'jupiter']) + ((chartSeed + 2) % 4)
    },
    {
      countryNe: 'नर्वे (Norway)',
      countryEn: 'Norway',
      regionNe: 'उत्तरी युरोप (Northern Europe)',
      regionEn: 'Northern Europe',
      directionNe: 'उत्तर (North)',
      directionEn: 'North',
      favorablePurposeNe: 'उच्च वैज्ञानिक अनुसन्धान, ऊर्जा/वातावरण, समुद्री प्रविधि, विश्वकै शीर्ष जीवनस्तर',
      favorablePurposeEn: 'Scientific Research, Green Energy, Marine Tech & Highest Quality of Life',
      favorableMonthsNe: destMonthsNe,
      favorableMonthsEn: destMonthsEn,
      planetaryReasonNe: `गुरु र चन्द्रमाको प्रभावले नर्वेमा अनुसन्धान, नवीकरणीय ऊर्जा र कल्याणकारी जीवनशैली दिलाउँछ।`,
      planetaryReasonEn: `Jupiter-Moon polarity supports research and tranquil living in Norway.`,
      remedyNe: 'बिहीबार पहेँलो चामल वा फल दान गर्ने।',
      remedyEn: 'Donate yellow rice on Thursdays.',
      rawScore: 58 + foreignTransitFactor + (is12Water || is9Water ? 13 : 5) + (jupiterStrong ? 7 : 2) + dashaTransitBoost(['jupiter', 'moon']) + ((chartSeed + 3) % 4)
    },
    {
      countryNe: 'स्विडेन (Sweden)',
      countryEn: 'Sweden',
      regionNe: 'उत्तरी युरोप (Northern Europe)',
      regionEn: 'Northern Europe',
      directionNe: 'उत्तर (North)',
      directionEn: 'North',
      favorablePurposeNe: 'इन्नोभेसन, सफ्टवेयर इन्जिनियरिङ, बायोटेक, दिगो विकास, वर्क-लाइफ ब्यालेन्स',
      favorablePurposeEn: 'Innovation, Software Engineering, Biotech, Sustainability & Work-Life Balance',
      favorableMonthsNe: destMonthsNe,
      favorableMonthsEn: destMonthsEn,
      planetaryReasonNe: `बुध, शनि र केतुको शोधपरक दृष्टिले स्विडेनमा प्राविधिक र सुरक्षित करियरमा मद्दत पुर्‍याउँछ।`,
      planetaryReasonEn: `Mercury-Saturn focus facilitates tech opportunities in Sweden.`,
      remedyNe: 'बुधबार गणेश मन्त्र ॐ गं गणपतये नमः १०८ पटक जप गर्ने।',
      remedyEn: 'Chant Ganesha Beej mantra on Wednesdays.',
      rawScore: 58 + foreignTransitFactor + (is12Air || is10Earth ? 12 : 5) + (mercuryStrong || saturnStrong ? 7 : 2) + dashaTransitBoost(['mercury', 'saturn']) + ((chartSeed + 4) % 4)
    },
    {
      countryNe: 'फिनल्याण्ड (Finland)',
      countryEn: 'Finland',
      regionNe: 'उत्तरी युरोप (Northern Europe)',
      regionEn: 'Northern Europe',
      directionNe: 'उत्तर (North)',
      directionEn: 'North',
      favorablePurposeNe: 'विश्वस्तरीय शिक्षा प्रणाली, कम्प्युटर साइन्स, क्लिनटेक, विश्वको सबैभन्दा खुसी देशमा बसोबास',
      favorablePurposeEn: 'World-Class Education, Computer Science, CleanTech & Happiest Country Residence',
      favorableMonthsNe: destMonthsNe,
      favorableMonthsEn: destMonthsEn,
      planetaryReasonNe: `गुरु र बुधको बौद्धिक प्रभावले फिनल्याण्डमा अध्ययन तथा शान्तिमय बसोबासमा सहयोग पुग्छ।`,
      planetaryReasonEn: `Jupiterian wisdom aligns with education and peaceful settlement in Finland.`,
      remedyNe: 'बिहीबार विद्यार्थी वा बालबालिकालाई शैक्षिक सामग्री दान गर्ने।',
      remedyEn: 'Donate stationery to students on Thursdays.',
      rawScore: 58 + foreignTransitFactor + (is12Water || is9Air ? 13 : 5) + (jupiterStrong ? 7 : 2) + dashaTransitBoost(['jupiter', 'mercury']) + ((chartSeed + 5) % 4)
    },
    {
      countryNe: 'फ्रान्स (France)',
      countryEn: 'France',
      regionNe: 'पश्चिम युरोप (Western Europe)',
      regionEn: 'Western Europe',
      directionNe: 'पश्चिम तथा उत्तर–पश्चिम (West / North-West)',
      directionEn: 'West / North-West',
      favorablePurposeNe: 'लक्जरी ब्रान्ड म्यानेजमेन्ट, कुलिनरी/शेफ, एरोस्पेस, फेसन डिजाइनिङ र युरोपेली करियर',
      favorablePurposeEn: 'Luxury Brand Management, Culinary Arts, Aerospace, Fashion Design & EU Career',
      favorableMonthsNe: destMonthsNe,
      favorableMonthsEn: destMonthsEn,
      planetaryReasonNe: `शुक्र र सूर्यको कलात्मक प्रभावले फ्रान्समा आतिथ्य, पाककला वा इन्जिनियरिङ क्षेत्रमा प्रगति गराउँछ।`,
      planetaryReasonEn: `Venus-Sun configuration supports hospitality, culinary arts, and aerospace in France.`,
      remedyNe: 'शुक्रबार माँ लक्ष्मीको पूजा गर्ने र सेतो चन्दनको प्रयोग गर्ने।',
      remedyEn: 'Worship Goddess Lakshmi on Fridays.',
      rawScore: 58 + foreignTransitFactor + (is12Water || is12Air ? 12 : 5) + (venusStrong ? 7 : 2) + dashaTransitBoost(['venus', 'sun']) + ((chartSeed + 6) % 4)
    },
    {
      countryNe: 'जापान (Japan)',
      countryEn: 'Japan',
      regionNe: 'पूर्वी एसिया (East Asia)',
      regionEn: 'East Asia',
      directionNe: 'पूर्व तथा उत्तर–पूर्व (East / North-East)',
      directionEn: 'East / North-East',
      favorablePurposeNe: 'भाषा तथा प्राविधिक अध्ययन (SSW / TITP), रोबोटिक्स, कम्प्युटर इन्जिनियरिङ, होटल व्यवस्थापन',
      favorablePurposeEn: 'Language & Vocational Studies (SSW/TITP), Robotics, IT & Hospitality',
      favorableMonthsNe: destMonthsNe,
      favorableMonthsEn: destMonthsEn,
      planetaryReasonNe: `सूर्य, मंगल र शनिको गोचर अनुशासनले वर्ष ${targetYearAD} मा जापानमा प्राविधिक ज्ञान र परिश्रमबाट राम्रो आय दिलाउँछ।`,
      planetaryReasonEn: `Solar-Mars-Saturn discipline supports technical studies and strong earnings in Japan in ${targetYearAD}.`,
      remedyNe: 'मंगलबार हनुमान चालिसा पाठ गर्ने र नित्य सूर्यलाई जल चढाउने।',
      remedyEn: 'Recite Hanuman Chalisa on Tuesdays and offer water to Sun.',
      rawScore: 59 + foreignTransitFactor + (is12Earth || is10Fire ? 13 : 6) + (marsStrong || saturnStrong ? 8 : 3) + dashaTransitBoost(['mars', 'sun', 'saturn']) + (chartSeed % 4)
    },
    {
      countryNe: 'दक्षिण कोरिया (South Korea)',
      countryEn: 'South Korea',
      regionNe: 'पूर्वी एसिया (East Asia)',
      regionEn: 'East Asia',
      directionNe: 'पूर्व (East)',
      directionEn: 'East',
      favorablePurposeNe: 'ईपीएस (EPS) सरकारी रोजगारी, उत्पादन तथा निर्माण, उच्च प्राविधिक अध्ययन, इलेक्ट्रोनिक्स',
      favorablePurposeEn: 'EPS Government Employment, High-Tech Electronics & Manufacturing',
      favorableMonthsNe: destMonthsNe,
      favorableMonthsEn: destMonthsEn,
      planetaryReasonNe: `मंगल र शनिको पराक्रम योगले वर्ष ${targetYearAD} मा दक्षिण कोरियामा औद्योगिक र प्राविधिक कामबाट बचतको अवसर दिन्छ।`,
      planetaryReasonEn: `Mars-Saturn courage supports industrial employment and savings in South Korea.`,
      remedyNe: 'मंगलबार रातो वस्तु दान गर्ने र हनुमान जीको सिन्दूर तिलक लगाउने।',
      remedyEn: 'Donate red lentils on Tuesdays and chant Hanuman mantra.',
      rawScore: 58 + foreignTransitFactor + (is10Fire || is12Earth ? 13 : 5) + (marsStrong ? 8 : 2) + dashaTransitBoost(['mars', 'saturn']) + ((chartSeed + 1) % 4)
    },
    {
      countryNe: 'सिङ्गापुर (Singapore)',
      countryEn: 'Singapore',
      regionNe: 'दक्षिण–पूर्वी एसिया (South-East Asia)',
      regionEn: 'South-East Asia',
      directionNe: 'दक्षिण–पूर्व (South-East)',
      directionEn: 'South-East',
      favorablePurposeNe: 'फिनटेक, अन्तर्राष्ट्रिय व्यापार, लजिस्टिक, कर्पोरेट म्यानेजमेन्ट, उच्च तलब',
      favorablePurposeEn: 'Fintech, International Trade, Logistics, Corporate Headquarters Career',
      favorableMonthsNe: destMonthsNe,
      favorableMonthsEn: destMonthsEn,
      planetaryReasonNe: `बुध र शुक्रको व्यापारिक प्रभावले वर्ष ${targetYearAD} मा सिङ्गापुरमा वित्त र प्रविधि क्षेत्रमा अवसर दिलाउँछ।`,
      planetaryReasonEn: `Mercury-Venus energy supports international trade and fintech in Singapore.`,
      remedyNe: 'बुधबार गणेश जीलाई लड्डु चढाउने र हरियो वस्त्र दान गर्ने।',
      remedyEn: 'Offer Motichoor Laddus to Lord Ganesha on Wednesdays.',
      rawScore: 58 + foreignTransitFactor + (is12Air || is10Water ? 12 : 5) + (mercuryStrong ? 7 : 3) + dashaTransitBoost(['mercury', 'venus']) + ((chartSeed + 2) % 4)
    },
    {
      countryNe: 'मलेसिया (Malaysia)',
      countryEn: 'Malaysia',
      regionNe: 'दक्षिण–पूर्वी एसिया (South-East Asia)',
      regionEn: 'South-East Asia',
      directionNe: 'दक्षिण–पूर्व (South-East)',
      directionEn: 'South-East',
      favorablePurposeNe: 'हस्पिटालिटी इन्टर्नसिप, आईटी, उत्पादन सुपरभिजन, उच्च शिक्षा क्रेडिट ट्रान्सफर',
      favorablePurposeEn: 'Hospitality Internships, IT, Manufacturing Supervision, Credit Transfer Studies',
      favorableMonthsNe: destMonthsNe,
      favorableMonthsEn: destMonthsEn,
      planetaryReasonNe: `शुक्र र शनिको व्यावहारिक प्रभावले मलेसियामा सेवा तथा उद्योग क्षेत्रमा स्थिर रोजगारीको सम्भावना बनाउँछ।`,
      planetaryReasonEn: `Venus-Saturn practical alignment supports hospitality and industrial work in Malaysia.`,
      remedyNe: 'शुक्रबार माँ दुर्गाको मन्त्र जप गर्ने।',
      remedyEn: 'Chant Durga mantra on Fridays.',
      rawScore: 56 + foreignTransitFactor + (is12Water || is10Earth ? 11 : 4) + (venusStrong ? 6 : 2) + dashaTransitBoost(['venus', 'saturn']) + ((chartSeed + 3) % 4)
    },
    {
      countryNe: 'पोर्चुगल (Portugal)',
      countryEn: 'Portugal',
      regionNe: 'दक्षिण–पश्चिम युरोप (South-Western Europe)',
      regionEn: 'South-Western Europe',
      directionNe: 'पश्चिम तथा दक्षिण–पश्चिम (West / South-West)',
      directionEn: 'West / South-West',
      favorablePurposeNe: 'सहज स्थायी बसोबास (Easy Residency / D7 / Job Seeker), कृषि, व्यापार र पारिवारिक सेटलमेन्ट',
      favorablePurposeEn: 'Direct Pathway to EU Permanent Residency (D7/Job Seeker), Agriculture & Business',
      favorableMonthsNe: destMonthsNe,
      favorableMonthsEn: destMonthsEn,
      planetaryReasonNe: `शुक्र र शनिको प्रभावले वर्ष ${targetYearAD} मा पोर्चुगलमा युरोपेली बसोबास प्रक्रिया अघि बढाउन सहयोग गर्छ।`,
      planetaryReasonEn: `Venus-Saturn harmony supports EU residency pathways in Portugal.`,
      remedyNe: 'शुक्रबार माँ दुर्गाको मन्त्र ॐ दुं दुर्गायै नमः जप गर्ने।',
      remedyEn: 'Chant Durga Beej mantra on Fridays.',
      rawScore: 59 + foreignTransitFactor + (is12Water || is9Water ? 13 : 5) + (venusStrong ? 7 : 3) + dashaTransitBoost(['venus', 'saturn']) + ((chartSeed + 3) % 4)
    },
    {
      countryNe: 'स्पेन (Spain)',
      countryEn: 'Spain',
      regionNe: 'दक्षिण–पश्चिम युरोप (South-Western Europe)',
      regionEn: 'South-Western Europe',
      directionNe: 'पश्चिम तथा दक्षिण–पश्चिम (West / South-West)',
      directionEn: 'West / South-West',
      favorablePurposeNe: 'हस्पिटालिटी, कृषि उद्यम, अध्ययन, स्पेनिश भाषा दक्षता, युरोपेली बसोबास',
      favorablePurposeEn: 'Hospitality, Agri-Business, University Studies & European Settlement',
      favorableMonthsNe: destMonthsNe,
      favorableMonthsEn: destMonthsEn,
      planetaryReasonNe: `सूर्य र शुक्रको प्रभावले स्पेनमा पर्यटन, सेवा र व्यवसायमा राम्रो प्रगति दिलाउँछ।`,
      planetaryReasonEn: `Solar-Venus energy fosters tourism and business growth in Spain.`,
      remedyNe: 'आइतबार सूर्य नमस्कार गर्ने र शुक्रबार सेतो फूल चढाउने।',
      remedyEn: 'Perform Surya Namaskar on Sundays and offer white flowers on Fridays.',
      rawScore: 57 + foreignTransitFactor + (is12Fire || is9Water ? 12 : 4) + (venusStrong || sunStrong ? 7 : 2) + dashaTransitBoost(['venus', 'sun']) + ((chartSeed + 4) % 4)
    },
    {
      countryNe: 'माल्टा (Malta)',
      countryEn: 'Malta',
      regionNe: 'भूमध्यसागरीय युरोप (Mediterranean Europe)',
      regionEn: 'Mediterranean Europe',
      directionNe: 'दक्षिण–पश्चिम तथा पश्चिम (South-West / West)',
      directionEn: 'South-West / West',
      favorablePurposeNe: 'हस्पिटालिटी, पर्यटन, शेनजेन अध्ययन, अंग्रेजी भाषी युरोपेली रोजगारी',
      favorablePurposeEn: 'Hospitality, Tourism Management, Schengen Studies & English-Medium Work',
      favorableMonthsNe: destMonthsNe,
      favorableMonthsEn: destMonthsEn,
      planetaryReasonNe: `शुक्र र चन्द्रमाको सामुद्रिक प्रभावले वर्ष ${targetYearAD} मा माल्टामा पर्यटन तथा सेवा क्षेत्रका अवसर दिलाउँछ।`,
      planetaryReasonEn: `Venus-Moon harmony supports visa and hospitality openings in Malta.`,
      remedyNe: 'शुक्रबार माँ दुर्गालाई सेतो वा गुलाबी फूल अर्पण गर्ने।',
      remedyEn: 'Offer pink or white flowers to Goddess Durga on Fridays.',
      rawScore: 58 + foreignTransitFactor + (is12Water || is9Water ? 13 : 5) + (venusStrong || moonFavorable ? 7 : 2) + dashaTransitBoost(['venus', 'moon']) + (chartSeed % 4)
    },
    {
      countryNe: 'साइप्रस (Cyprus)',
      countryEn: 'Cyprus',
      regionNe: 'भूमध्यसागरीय युरोप (Mediterranean Europe)',
      regionEn: 'Mediterranean Europe',
      directionNe: 'पश्चिम–दक्षिण (West-South)',
      directionEn: 'West-South',
      favorablePurposeNe: 'कलेज अध्ययन, होटल म्यानेजमेन्ट, सेवा क्षेत्र रोजगारी, युरोपेली अनुभव',
      favorablePurposeEn: 'College Education, Hotel Management, Service Sector Employment',
      favorableMonthsNe: destMonthsNe,
      favorableMonthsEn: destMonthsEn,
      planetaryReasonNe: `चन्द्रमा र शुक्रको अनुकूलताले साइप्रसमा अध्ययन र आतिथ्य क्षेत्रमा सहज प्रवेश दिलाउँछ।`,
      planetaryReasonEn: `Lunar-Venusian alignment facilitates academic and hospitality entry in Cyprus.`,
      remedyNe: 'सोमबार भगवान शिवलाई जल अर्पण गर्ने।',
      remedyEn: 'Offer water to Lord Shiva on Mondays.',
      rawScore: 57 + foreignTransitFactor + (is12Water || is9Water ? 12 : 4) + (moonFavorable ? 6 : 2) + dashaTransitBoost(['moon', 'venus']) + ((chartSeed + 5) % 4)
    },
    {
      countryNe: 'पोल्याण्ड (Poland)',
      countryEn: 'Poland',
      regionNe: 'मध्य युरोप (Central Europe)',
      regionEn: 'Central Europe',
      directionNe: 'उत्तर तथा उत्तर–पूर्व (North / North-East)',
      directionEn: 'North / North-East',
      favorablePurposeNe: 'शेनजेन वर्क पर्मिट (Work Permit), लजिस्टिक, उत्पादन तथा युरोपेली युनियनमा प्रवेश',
      favorablePurposeEn: 'Schengen Work Permit, Logistics, Manufacturing & EU Entry Gateway',
      favorableMonthsNe: destMonthsNe,
      favorableMonthsEn: destMonthsEn,
      planetaryReasonNe: `शनि र बुधको अनुकूलताले पोल्याण्डमा कामदार भिसा र स्थिर रोजगारीको आधार बनाउँछ।`,
      planetaryReasonEn: `Saturnian persistence facilitates Schengen work permit processing in Poland.`,
      remedyNe: 'शनिबार कालो तिल दान गर्ने र हनुमान चालिसा पाठ गर्ने।',
      remedyEn: 'Donate black sesame on Saturdays.',
      rawScore: 58 + foreignTransitFactor + (is12Earth || is9Earth ? 13 : 5) + (saturnStrong ? 7 : 3) + dashaTransitBoost(['saturn', 'rahu', 'mercury']) + ((chartSeed + 6) % 4)
    },
    {
      countryNe: 'माल्दिभ्स (Maldives)',
      countryEn: 'Maldives',
      regionNe: 'हिन्द महासागर (Indian Ocean)',
      regionEn: 'Indian Ocean',
      directionNe: 'दक्षिण (South)',
      directionEn: 'South',
      favorablePurposeNe: 'लक्जरी रिसोर्ट/होटल म्यानेजमेन्ट, शेफ/पर्यटन सेवा, करमुक्त अमेरिकी डलर (USD) बचत',
      favorablePurposeEn: 'Luxury Island Resort Management, Culinary Arts & Tax-Free USD Savings',
      favorableMonthsNe: destMonthsNe,
      favorableMonthsEn: destMonthsEn,
      planetaryReasonNe: `जलतत्व चन्द्रमा र शुक्रको संयोजनले माल्दिभ्सका रिसोर्ट तथा पर्यटन क्षेत्रमा आकर्षक आय दिलाउन सक्छ।`,
      planetaryReasonEn: `Watery Moon and Venus support hospitality earnings in the Maldives.`,
      remedyNe: 'सोमबार सेतो चामल वा दूध दान गर्ने र शिव पञ्चाक्षर मन्त्र जप गर्ने।',
      remedyEn: 'Donate white rice on Mondays.',
      rawScore: 57 + foreignTransitFactor + (is12Water || is9Water ? 13 : 4) + (moonFavorable && venusStrong ? 8 : 2) + dashaTransitBoost(['moon', 'venus']) + ((chartSeed + 5) % 4)
    }
  ];

  // Keep isDasha used for clean typing if referenced
  void isDasha;

  const scoredDestinations: ForeignDestinationRecommendation[] = allDestinations.map((cand) => {
    const finalScore = Math.max(52, Math.min(97, Math.round(cand.rawScore)));
    const gradeNe: 'सर्वोत्तम' | 'उत्तम' | 'मध्यम' = finalScore >= 88 ? 'सर्वोत्तम' : finalScore >= 76 ? 'उत्तम' : 'मध्यम';
    const gradeEn: 'Highly Auspicious' | 'Favorable' | 'Moderate' = finalScore >= 88 ? 'Highly Auspicious' : finalScore >= 76 ? 'Favorable' : 'Moderate';

    return {
      countryNe: cand.countryNe,
      countryEn: cand.countryEn,
      regionNe: cand.regionNe,
      regionEn: cand.regionEn,
      suitabilityScore: finalScore,
      gradeNe,
      gradeEn,
      favorablePurposeNe: cand.favorablePurposeNe,
      favorablePurposeEn: cand.favorablePurposeEn,
      directionNe: cand.directionNe,
      directionEn: cand.directionEn,
      favorableMonthsNe: cand.favorableMonthsNe,
      favorableMonthsEn: cand.favorableMonthsEn,
      planetaryReasonNe: cand.planetaryReasonNe,
      planetaryReasonEn: cand.planetaryReasonEn,
      remedyNe: cand.remedyNe,
      remedyEn: cand.remedyEn
    };
  });

  scoredDestinations.sort((a, b) => b.suitabilityScore - a.suitabilityScore);
  let topCount = 3;
  if (scoredDestinations[0].suitabilityScore >= 94 && scoredDestinations[0].suitabilityScore - scoredDestinations[1].suitabilityScore >= 7) {
    topCount = 2;
  } else if (
    scoredDestinations[3] &&
    scoredDestinations[3].suitabilityScore >= 84 &&
    scoredDestinations[2].suitabilityScore - scoredDestinations[3].suitabilityScore <= 2
  ) {
    topCount = 4;
  }
  const recommendedDestinations = scoredDestinations.slice(0, topCount);
  recommendedDestinations.forEach((dest, idx) => {
    if (idx === 0) {
      dest.priorityLabelNe = '१. पहिलो प्राथमिकता — विशेष रूपमा अनुकूल';
      dest.priorityLabelEn = '1. First Priority — Highly Auspicious';
      dest.gradeNe = 'सर्वोत्तम';
      dest.gradeEn = 'Highly Auspicious';
    } else if (idx === 1) {
      dest.priorityLabelNe = '२. दोस्रो प्राथमिकता — राम्रो विकल्प';
      dest.priorityLabelEn = '2. Second Priority — Favorable Option';
      dest.gradeNe = 'उत्तम';
      dest.gradeEn = 'Favorable';
    } else if (idx === 2) {
      dest.priorityLabelNe = '३. तेस्रो प्राथमिकता — अनुकूल';
      dest.priorityLabelEn = '3. Third Priority — Suitable';
      dest.gradeNe = 'उत्तम';
      dest.gradeEn = 'Favorable';
    } else {
      dest.priorityLabelNe = '४. चौथो प्राथमिकता — थप विकल्प';
      dest.priorityLabelEn = '4. Fourth Priority — Additional Option';
      dest.gradeNe = 'मध्यम';
      dest.gradeEn = 'Moderate';
    }
  });

  // =========================================================================
  // 2. ALL 30 TOPICAL PREDICTIONS — 100% DYNAMIC BY RUNNING DASHA & GOCHAR
  // =========================================================================
  const buildTopic = (cfg: {
    id: string;
    topicNe: string;
    topicEn: string;
    categoryNe: string;
    categoryEn: string;
    iconName: string;
    houses: number[];
    karakas: PlanetKey[];
    offset: number;
    highNe: string;
    midNe: string;
    lowNe: string;
    highEn: string;
    midEn: string;
    lowEn: string;
    rulingExtraNe: string;
    rulingExtraEn: string;
    baseRemedyNe: string;
    baseRemedyEn: string;
  }): YearlyTopicPhalit => {
    const houseScore =
      cfg.houses.reduce((sum, h) => sum + (houseEvals[h]?.score ?? combinedDashaScore), 0) /
      cfg.houses.length;
    const karakaTransitScore =
      cfg.karakas.reduce(
        (sum, k) => sum + getGocharScoreFromMoon(k, gochar.houseFromMoon[k]),
        0
      ) / cfg.karakas.length;
    const karakaNatalScore =
      cfg.karakas.reduce((sum, k) => sum + getPlanetScore(findPlanet(planets, k)), 0) /
      cfg.karakas.length;

    const dashaMatchesKaraka =
      cfg.karakas.includes(mahaKey) || cfg.karakas.includes(antarKey) || cfg.karakas.includes(pratKey);
    const matchBonus = dashaMatchesKaraka ? (combinedAntar >= 60 ? 7 : -6) : 0;

    const finalScore = Math.round(
      Math.max(
        26,
        Math.min(
          96,
          houseScore * 0.48 +
            karakaTransitScore * 0.24 +
            karakaNatalScore * 0.16 +
            combinedDashaScore * 0.12 +
            matchBonus
        )
      )
    );

    const tier = scoreToTopicRating(finalScore);
    const primaryH = cfg.houses[0];
    const hDet = getHouseDetail(primaryH);
    const hReasons = houseEvals[primaryH].reasonsNe;
    const reasonClauseNe =
      hReasons.length > 0
        ? `विशेष सक्रिय ग्रह: ${hReasons.slice(0, 2).join(', ')}। `
        : `गोचरमा गुरु ${gochar.planets.jupiter.rashiNe} (चन्द्रबाट ${toNepaliDigits(gochar.houseFromMoon.jupiter)} औँ) र शनि ${gochar.planets.saturn.rashiNe} (चन्द्रबाट ${toNepaliDigits(gochar.houseFromMoon.saturn)} औँ) मा छन्। `;

    const coreTextNe = finalScore >= 68 ? cfg.highNe : finalScore >= 52 ? cfg.midNe : cfg.lowNe;
    const coreTextEn = finalScore >= 68 ? cfg.highEn : finalScore >= 52 ? cfg.midEn : cfg.lowEn;

    const sadeSatiNoteNe =
      gochar.sadeSatiPhaseNe && [1, 2, 4, 6, 7, 8, 10, 12].includes(primaryH)
        ? ` (${gochar.sadeSatiPhaseNe} चलिरहेकाले धैर्य र अनुशासन कायम राख्नुहोस्।)`
        : '';

    const predictionNe = `वर्ष ${targetYearAD} AD (वि.सं. ${toNepaliDigits(targetYearBS)}) मा ${activeDasha.maha.planetNe} महादशा, ${activeDasha.antar.planetNe} अन्तर्दशा र ${activeDasha.pratyantar.planetNe} प्रत्यन्तर दशा चलिरहेको छ। ${toNepaliDigits(primaryH)} औँ भाव (${hDet.signNe}) र कारक ग्रहको अवस्था ${tier.toneNe} (${toNepaliDigits(finalScore)}%) छ। ${coreTextNe} ${reasonClauseNe}${sadeSatiNoteNe}`.trim();

    const predictionEn = `In ${targetYearAD} AD (BS ${targetYearBS}), running ${activeDasha.maha.planetEn}–${activeDasha.antar.planetEn}–${activeDasha.pratyantar.planetEn} dasha with Jupiter in ${gochar.planets.jupiter.rashiEn} and Saturn in ${gochar.planets.saturn.rashiEn} makes house ${primaryH} (${hDet.signEn}) ${tier.toneEn} (${finalScore}%). ${coreTextEn}`;

    const months = getTopicMonths(monthly.scores, cfg.offset, finalScore < 50);

    // Tailor remedies to the running planets + any active Saturn Sade Sati/Dhaiya
    const remediesNe: string[] = [cfg.baseRemedyNe];
    const remediesEn: string[] = [cfg.baseRemedyEn];
    if (finalScore < 60) {
      remediesNe.push(PLANET_META[antarKey].remedyNe);
      remediesEn.push(PLANET_META[antarKey].remedyEn);
    } else {
      remediesNe.push(`${activeDasha.maha.planetNe} मन्त्र "${PLANET_META[mahaKey].mantraNe}" नियमित जप गर्दा फल अझै बढ्नेछ।`);
      remediesEn.push(`Chant ${activeDasha.maha.planetEn} mantra "${PLANET_META[mahaKey].mantraEn}" regularly.`);
    }
    if (gochar.sadeSatiPhaseNe && finalScore < 62) {
      remediesNe.push(PLANET_META.saturn.remedyNe);
      remediesEn.push(PLANET_META.saturn.remedyEn);
    }

    return {
      id: cfg.id,
      topicNe: cfg.topicNe,
      topicEn: cfg.topicEn,
      categoryNe: cfg.categoryNe,
      categoryEn: cfg.categoryEn,
      iconName: cfg.iconName,
      score: finalScore,
      ratingNe: tier.ratingNe,
      ratingEn: tier.ratingEn,
      predictionNe,
      predictionEn,
      rulingPlanetsNe: `${cfg.rulingExtraNe} | चलिरहेको: ${activeDasha.maha.planetNe}–${activeDasha.antar.planetNe}`,
      rulingPlanetsEn: `${cfg.rulingExtraEn} | Active: ${activeDasha.maha.planetEn}–${activeDasha.antar.planetEn}`,
      auspiciousMonthsNe: months.ne,
      auspiciousMonthsEn: months.en,
      remediesNe,
      remediesEn
    };
  };

  const topics: YearlyTopicPhalit[] = [
    buildTopic({
      id: 'marriage',
      topicNe: 'विवाह तथा लगन',
      topicEn: 'Marriage & Partner Timing',
      categoryNe: 'सम्बन्ध तथा परिवार',
      categoryEn: 'Relationships & Family',
      iconName: 'Heart',
      houses: [7, 2],
      karakas: ['venus', 'jupiter'],
      offset: 1,
      highNe: 'विवाह योग्य व्यक्तिहरूका लागि योग्य प्रस्ताव आउने र परिवारको पूर्ण समर्थन मिल्ने बलियो योग छ।',
      midNe: 'विवाहको कुरा अगाडि बढे पनि समय र समझदारी मिलाउन केही ढिलाइ हुन सक्छ। राम्ररी बुझेर मात्र निर्णय गर्नुहोस्।',
      lowNe: 'वैवाहिक निर्णयमा ढिलाइ वा असमझदारी देखिन सक्छ। यस वर्ष हतार नगरी ग्रह शान्ति र परिवारको सल्लाह लिनु उत्तम हुन्छ।',
      highEn: 'Strong proposals and family support favor marriage finalization this year.',
      midEn: 'Marriage discussions progress steadily but require patience and careful alignment.',
      lowEn: 'Delays or confusion in marriage talks are possible; avoid rushing commitments.',
      rulingExtraNe: `शुक्र, गुरु, ७ औँ स्वामी (${h7.signLordNe})`,
      rulingExtraEn: `Venus, Jupiter, 7th Lord (${h7.signLordEn})`,
      baseRemedyNe: 'शुक्रबार माँ लक्ष्मीलाई सेतो फूल अर्पण गरी शुक्र मन्त्र जप गर्ने।',
      baseRemedyEn: 'Offer white flowers to Goddess Lakshmi on Fridays.'
    }),
    buildTopic({
      id: 'love',
      topicNe: 'प्रेम सम्बन्ध',
      topicEn: 'Love & Romance',
      categoryNe: 'सम्बन्ध तथा परिवार',
      categoryEn: 'Relationships & Family',
      iconName: 'HeartHandshake',
      houses: [5, 7],
      karakas: ['venus', 'mercury'],
      offset: 2,
      highNe: 'प्रेम सम्बन्धमा आत्मीयता, विश्वास र समझदारी बढ्नेछ। मनको कुरा व्यक्त गर्न अनुकूल वर्ष हो।',
      midNe: 'प्रेम जीवन सामान्य रहनेछ; साना असमझदारीलाई खुला संवादबाट सुल्झाएमा सम्बन्ध मजबुत बन्छ।',
      lowNe: 'प्रेममा शङ्का, दूरी वा भावनात्मक तनाव बढ्न सक्छ। अहंकार त्यागेर धैर्य राख्नु आवश्यक छ।',
      highEn: 'Romance thrives with deep emotional closeness and mutual trust.',
      midEn: 'Love life remains balanced when backed by honest, calm communication.',
      lowEn: 'Watch for misunderstandings or emotional distance in romantic matters.',
      rulingExtraNe: `शुक्र, बुध, ५ औँ स्वामी (${h5.signLordNe})`,
      rulingExtraEn: `Venus, Mercury, 5th Lord (${h5.signLordEn})`,
      baseRemedyNe: 'राधा–कृष्णको ध्यान गर्ने र शुक्रवार सेतो मिठाई दान गर्ने।',
      baseRemedyEn: 'Meditate on Radha-Krishna and maintain kindness in speech.'
    }),
    buildTopic({
      id: 'career',
      topicNe: 'करियर तथा कार्यक्षेत्र',
      topicEn: 'Career & Professional Direction',
      categoryNe: 'पेशा तथा व्यवसाय',
      categoryEn: 'Career & Business',
      iconName: 'Briefcase',
      houses: [10, 6],
      karakas: ['sun', 'saturn'],
      offset: 3,
      highNe: 'कार्यक्षेत्रमा नयाँ जिम्मेवारी, नेतृत्वदायी भूमिका र उच्च पदस्थ व्यक्तिहरूको सहयोग प्राप्त हुने समय छ।',
      midNe: 'करियरमा स्थिर प्रगति हुनेछ तर नतिजा आउन निरन्तर परिश्रम र समय व्यवस्थापन आवश्यक पर्छ।',
      lowNe: 'कार्यस्थलमा दबाब, प्रतिस्पर्धा वा ढिलाइ बढ्न सक्छ। हतारमा जागिर/व्यवसाय परिवर्तन नगर्नुहोस्।',
      highEn: 'Major leadership growth, recognition, and solid career momentum await.',
      midEn: 'Steady career movement fueled by disciplined, consistent effort.',
      lowEn: 'Workplace pressure or delays rise; avoid impulsive career shifts.',
      rulingExtraNe: `सूर्य, शनि, १० औँ स्वामी (${h10.signLordNe})`,
      rulingExtraEn: `Sun, Saturn, 10th Lord (${h10.signLordEn})`,
      baseRemedyNe: 'नित्य बिहान सूर्य देवलाई तामाको लोटाबाट जल अर्पण गर्ने।',
      baseRemedyEn: 'Offer morning water to Lord Surya with a copper vessel.'
    }),
    buildTopic({
      id: 'job',
      topicNe: 'जागिर, बढुवा र सरुवा',
      topicEn: 'Job, Promotion & Transfers',
      categoryNe: 'पेशा तथा व्यवसाय',
      categoryEn: 'Career & Business',
      iconName: 'Building',
      houses: [6, 10],
      karakas: ['sun', 'mercury', 'saturn'],
      offset: 4,
      highNe: 'जागिरे जीवनमा पदोन्नति (Promotion), तलब वृद्धि र इच्छित स्थानमा सरुवा वा नयाँ अवसर मिल्ने प्रबल योग छ।',
      midNe: 'नियमित काम सन्तोषजनक रहनेछ। बढुवा वा नयाँ जागिरका लागि अन्तर्वार्ता र तयारी अझै मजबूत बनाउनुहोस्।',
      lowNe: 'कामको बोझ बढ्ने र सरुवा/बढुवामा ढिलाइ हुन सक्ने संकेत छ। सहकर्मीसँग अनावश्यक विवाद टार्नुहोस्।',
      highEn: 'Strong prospects for promotion, increments, or desirable new job offers.',
      midEn: 'Stable employment; extra preparation boosts interview and transfer odds.',
      lowEn: 'Expect heavier workload or delayed promotions; avoid office politics.',
      rulingExtraNe: `सूर्य, बुध, ६ औँ स्वामी (${h6.signLordNe})`,
      rulingExtraEn: `Sun, Mercury, 6th Lord (${h6.signLordEn})`,
      baseRemedyNe: 'काम सुरु गर्नुअघि इष्टदेवको स्मरण गर्ने र समयनिष्ठ रहने।',
      baseRemedyEn: 'Begin each workday remembering your Ishta Devata.'
    }),
    buildTopic({
      id: 'business',
      topicNe: 'व्यापार तथा व्यवसाय',
      topicEn: 'Business & Commercial Ventures',
      categoryNe: 'पेशा तथा व्यवसाय',
      categoryEn: 'Career & Business',
      iconName: 'TrendingUp',
      houses: [7, 10, 11],
      karakas: ['mercury', 'jupiter'],
      offset: 5,
      highNe: 'व्यापार विस्तार, ग्राहक वृद्धि र नाफा आर्जनका लागि अति उत्तम समय छ। नयाँ सम्झौता लाभदायक हुनेछन्।',
      midNe: 'व्यवसाय सामान्य र स्थिर चल्नेछ। उधारो कारोबार र साझेदारी सम्झौतामा स्पष्ट लिखित नियम राख्नुहोस्।',
      lowNe: 'बजारमा प्रतिस्पर्धा र नगद प्रवाहमा चुनौती आउन सक्छ। ठूलो विस्तार वा ऋण लिएर लगानी नगर्नुहोस्।',
      highEn: 'Profitable trade expansion, client growth, and solid partnerships stand out.',
      midEn: 'Steady business volume; keep credit and partner terms clearly documented.',
      lowEn: 'Tighter cashflow and competition advise holding off on aggressive expansion.',
      rulingExtraNe: `बुध, गुरु, ७ औँ स्वामी (${h7.signLordNe})`,
      rulingExtraEn: `Mercury, Jupiter, 7th Lord (${h7.signLordEn})`,
      baseRemedyNe: 'बुधबार गणेश जीको पूजा गरी हरियो मुंग दाल दान गर्ने।',
      baseRemedyEn: 'Worship Lord Ganesha on Wednesdays and donate green moong.'
    }),
    buildTopic({
      id: 'education',
      topicNe: 'पढाइ तथा उच्च शिक्षा',
      topicEn: 'Education & Competitive Exams',
      categoryNe: 'ज्ञान तथा विद्या',
      categoryEn: 'Knowledge & Learning',
      iconName: 'GraduationCap',
      houses: [5, 9, 4],
      karakas: ['jupiter', 'mercury'],
      offset: 6,
      highNe: 'एकाग्रता र स्मरणशक्ति बलियो रहनेछ। परीक्षा, लोकसेवा, विश्वविद्यालय वा छात्रवृत्तिमा उत्कृष्ट नतिजा आउनेछ।',
      midNe: 'पढाइमा मध्यम प्रगति रहनेछ; दैनिक समय तालिका बनाएर दोहोर्‍याएर अध्ययन गर्दा राम्रो सफलता मिल्छ।',
      lowNe: 'मन विचलित हुने र आलस्य बढ्ने सम्भावना छ। मोबाइल/भटकाउ घटाएर अनुशासित अभ्यास गर्नुहोस्।',
      highEn: 'High concentration boosts success in exams, universities, and scholarships.',
      midEn: 'Moderate academic flow improves noticeably with strict study schedules.',
      lowEn: 'Distractions may disrupt focus; maintain strict discipline and revision.',
      rulingExtraNe: `गुरु, बुध, ५ औँ स्वामी (${h5.signLordNe})`,
      rulingExtraEn: `Jupiter, Mercury, 5th Lord (${h5.signLordEn})`,
      baseRemedyNe: 'नित्य बिहान सरस्वती वन्दना वा गायत्री मन्त्र जप गर्ने।',
      baseRemedyEn: 'Recite Saraswati Vandana or Gayatri mantra every morning.'
    }),
    buildTopic({
      id: 'foreign_travel',
      topicNe: 'विदेश यात्रा तथा भिसा',
      topicEn: 'Foreign Travel & Visa Prospects',
      categoryNe: 'वैदेशिक तथा यात्रा',
      categoryEn: 'Foreign & Travel',
      iconName: 'Plane',
      houses: [12, 9],
      karakas: ['rahu', 'moon'],
      offset: 7,
      highNe: 'वैदेशिक भिसा स्वीकृति, अध्ययन वा रोजगारीका लागि लामो यात्राको अत्यन्त बलियो योग सक्रिय छ।',
      midNe: 'विदेश प्रक्रिया अगाडि बढ्नेछ, तर कागजात पूरा गर्न र अपोइन्टमेन्टमा केही समय लाग्न सक्छ।',
      lowNe: 'भिसा प्रक्रियामा ढिलाइ वा अवरोध देखिन सक्छ। कागजात त्रुटिरहित राखी विशेषज्ञ सल्लाह लिनुहोस्।',
      highEn: 'Strong overseas transit supports visa approvals and timely international travel.',
      midEn: 'Foreign applications move forward gradually with extra documentation effort.',
      lowEn: 'Possible visa delays; review every paper carefully before submission.',
      rulingExtraNe: `राहु, चन्द्र, १२ औँ स्वामी (${h12.signLordNe})`,
      rulingExtraEn: `Rahu, Moon, 12th Lord (${h12.signLordEn})`,
      baseRemedyNe: 'राहु मन्त्र जप गर्ने र यात्रा/आवेदन अघि गणेश दर्शन गर्ने।',
      baseRemedyEn: 'Seek Lord Ganesha’s blessings before submitting visa applications.'
    }),
    buildTopic({
      id: 'foreign_settlement',
      topicNe: 'विदेश बसाइ र कुन देश जाँदा राम्रो',
      topicEn: 'Foreign Settlement & Best Countries',
      categoryNe: 'वैदेशिक तथा यात्रा',
      categoryEn: 'Foreign & Travel',
      iconName: 'Globe',
      houses: [12, 9, 4],
      karakas: ['rahu', 'jupiter', 'moon'],
      offset: 8,
      highNe: `स्थायी बसोबास (PR) का लागि ${recommendedDestinations[0].countryNe} र ${recommendedDestinations[1]?.countryNe || 'क्यानडा'} सर्वाधिक अनुकूल छन्।`,
      midNe: `${recommendedDestinations[0].countryNe} विकल्प राम्रो देखिए पनि दीर्घकालीन बसोबासका लागि तयारी र धैर्य बढाउनुहोस्।`,
      lowNe: `यस वर्ष स्थायी बसोबासमा ढिलाइ हुन सक्छ; ${recommendedDestinations[0].countryNe} तर्फ योजना बनाउँदा कागजात र आर्थिक पक्ष बलियो राख्नुहोस्।`,
      highEn: `${recommendedDestinations[0].countryEn} and ${recommendedDestinations[1]?.countryEn || 'Canada'} show strongest settlement prospects.`,
      midEn: `${recommendedDestinations[0].countryEn} remains viable with careful planning and patience.`,
      lowEn: 'Settlement milestones may take longer this year; strengthen financial prep first.',
      rulingExtraNe: `१२ औँ स्वामी (${h12.signLordNe}), राहु, गुरु`,
      rulingExtraEn: `12th Lord (${h12.signLordEn}), Rahu, Jupiter`,
      baseRemedyNe: 'वैदेशिक कागजात तयार गर्दा पूर्व वा उत्तर फर्केर हस्ताक्षर गर्ने।',
      baseRemedyEn: 'Maintain clarity and seek blessings before finalizing relocation papers.'
    }),
    buildTopic({
      id: 'finance',
      topicNe: 'आर्थिक अवस्था र आम्दानी',
      topicEn: 'Financial Status & Income Flow',
      categoryNe: 'आर्थिक तथा सम्पत्ति',
      categoryEn: 'Finance & Assets',
      iconName: 'DollarSign',
      houses: [2, 11],
      karakas: ['jupiter', 'venus'],
      offset: 9,
      highNe: 'आम्दानीका नयाँ स्रोत थपिनेछन् र नगद प्रवाह (Cashflow) अत्यन्त सुदृढ रहनेछ।',
      midNe: 'आम्दानी र खर्च सन्तुलित रहनेछ। योजना बनाएर खर्च गर्दा बचत स्थिर रहन्छ।',
      lowNe: 'अनपेक्षित खर्च बढ्न र आम्दानीमा ढिलाइ हुन सक्छ। जोखिमपूर्ण ऋण वा उधारोबाट बच्नुहोस्।',
      highEn: 'Multiple income channels open up with strong positive cash flow.',
      midEn: 'Income and expenses balance out nicely with structured budgeting.',
      lowEn: 'Unexpected expenses may strain liquidity; tighten spending and avoid risky lending.',
      rulingExtraNe: `गुरु, शुक्र, ११ औँ स्वामी (${h11.signLordNe})`,
      rulingExtraEn: `Jupiter, Venus, 11th Lord (${h11.signLordEn})`,
      baseRemedyNe: 'शुक्रबार वा बिहीबार कनकधारा स्तोत्र पाठ गर्ने र बजेट अनुशासन राख्ने।',
      baseRemedyEn: 'Recite Kanakadhara Stotram and track monthly finances closely.'
    }),
    buildTopic({
      id: 'wealth_assets',
      topicNe: 'धन–सम्पत्ति तथा बचत',
      topicEn: 'Wealth, Fixed Assets & Gold',
      categoryNe: 'आर्थिक तथा सम्पत्ति',
      categoryEn: 'Finance & Assets',
      iconName: 'Coins',
      houses: [2, 4, 11],
      karakas: ['jupiter', 'venus'],
      offset: 10,
      highNe: 'स्थिर सम्पत्ति, सुनचाँदी र बैंक बचतमा उल्लेखनीय वृद्धि हुने अनुकूल वर्ष हो।',
      midNe: 'बचत क्रमशः बढ्नेछ तर विलासी र अनावश्यक खर्चमा सन्तुलन राख्नुपर्नेछ।',
      lowNe: 'पुरानो बचत टिकाउन ध्यान दिनुहोस्; ठूलो खर्च र अनावश्यक खरिद अर्को वर्ष सार्नु राम्रो हुन्छ।',
      highEn: 'Strong potential to grow gold, fixed deposits, and family wealth reserves.',
      midEn: 'Savings grow gradually when luxury expenses remain restrained.',
      lowEn: 'Focus on capital preservation rather than heavy discretionary spending.',
      rulingExtraNe: `गुरु, २ औँ स्वामी (${h2.signLordNe})`,
      rulingExtraEn: `Jupiter, 2nd Lord (${h2.signLordEn})`,
      baseRemedyNe: 'साँझ तुलसीमा घिउको दियो बाल्ने र अनावश्यक खर्च नियन्त्रण गर्ने।',
      baseRemedyEn: 'Light an evening ghee lamp near Tulsi and guard savings.'
    }),
    buildTopic({
      id: 'property',
      topicNe: 'घर–जग्गा तथा सवारी साधन',
      topicEn: 'Land, Real Estate & Vehicles',
      categoryNe: 'आर्थिक तथा सम्पत्ति',
      categoryEn: 'Finance & Assets',
      iconName: 'Home',
      houses: [4, 2],
      karakas: ['mars', 'venus'],
      offset: 11,
      highNe: 'नयाँ जग्गा–जमिन, घर निर्माण वा सवारी साधन खरिदका लागि अत्यन्त शुभ समय छ।',
      midNe: 'घर मर्मत वा सवारी सुधारको काम बन्नेछ; ठूलो खरिद गर्नुअघि कानूनी कागजात पूरा जाँच्नुहोस्।',
      lowNe: 'जग्गा/घर सम्बन्धी काममा ढिलाइ वा मर्मत खर्च बढ्न सक्छ। हतारमा सम्झौता नगर्नुहोस्।',
      highEn: 'Excellent period for buying real estate, building a home, or upgrading a vehicle.',
      midEn: 'Good for renovations; verify legal documentation before major purchases.',
      lowEn: 'Property transactions may stall or run over budget; avoid rushed deals.',
      rulingExtraNe: `मंगल, शुक्र, ४ औँ स्वामी (${h4.signLordNe})`,
      rulingExtraEn: `Mars, Venus, 4th Lord (${h4.signLordEn})`,
      baseRemedyNe: 'मंगलबार भूमि पूजन वा रातो दाल दान गर्ने।',
      baseRemedyEn: 'Donate red lentils on Tuesdays and verify property titles thoroughly.'
    }),
    buildTopic({
      id: 'health',
      topicNe: 'स्वास्थ्य तथा आरोग्यता',
      topicEn: 'Health, Vitality & Wellness',
      categoryNe: 'आरोग्यता तथा जीवन',
      categoryEn: 'Health & Vitality',
      iconName: 'Activity',
      houses: [1, 6, 8],
      karakas: ['sun', 'moon'],
      offset: 12,
      highNe: 'रोग प्रतिरोधात्मक क्षमता बलियो रहनेछ र पुराना स्वास्थ्य समस्यामा सुधार आउनेछ।',
      midNe: 'स्वास्थ्य सामान्य रहनेछ। खानपान, निद्रा र दैनिक हल्का व्यायाममा नियमितता राख्नुहोस्।',
      lowNe: 'थकान, तनाव, पेट वा मौसमी समस्याले सताउन सक्छ। नियमित स्वास्थ्य परीक्षण र आरामलाई प्राथमिकता दिनुहोस्।',
      highEn: 'Resilient immunity, mental clarity, and recovery from lingering ailments.',
      midEn: 'Steady health maintained through balanced diet, sleep, and exercise.',
      lowEn: 'Guard against fatigue, stress, or seasonal illness; keep regular checkups.',
      rulingExtraNe: `सूर्य, लग्नेश (${lagna.rashiLordNe})`,
      rulingExtraEn: `Sun, Lagna Lord (${lagna.rashiLordEn})`,
      baseRemedyNe: 'दैनिक योग–प्राणायाम र महामृत्युञ्जय मन्त्रको स्मरण गर्ने।',
      baseRemedyEn: 'Practice daily pranayama and chant Maha Mrityunjaya mantra.'
    }),
    buildTopic({
      id: 'children',
      topicNe: 'सन्तान सुख तथा वंश वृद्धि',
      topicEn: 'Children & Progeny Bliss',
      categoryNe: 'सम्बन्ध तथा परिवार',
      categoryEn: 'Relationships & Family',
      iconName: 'Baby',
      houses: [5],
      karakas: ['jupiter'],
      offset: 13,
      highNe: 'सन्तान प्राप्तिको चाहना राख्ने दम्पतीका लागि शुभ योग र सन्तानको पढाइ/करियरमा प्रगतिको समय छ।',
      midNe: 'सन्तान पक्षबाट सन्तुलित फल मिल्नेछ। उनीहरूको स्वास्थ्य र पढाइमा समय दिनु उपयोगी हुनेछ।',
      lowNe: 'सन्तानको स्वास्थ्य वा पढाइप्रति बढी ध्यान दिनुपर्ने र धैर्यपूर्वक मार्गदर्शन गर्नुपर्ने समय छ।',
      highEn: 'Joyful prospects around childbirth and proud milestones for children.',
      midEn: 'Balanced year for children; attentive time strengthens their progress.',
      lowEn: 'Give extra patience and care toward children’s health and studies.',
      rulingExtraNe: `गुरु, ५ औँ स्वामी (${h5.signLordNe})`,
      rulingExtraEn: `Jupiter, 5th Lord (${h5.signLordEn})`,
      baseRemedyNe: 'बिहीबार गाईलाई चनाको दाल र गुड खुवाउने।',
      baseRemedyEn: 'Feed soaked gram lentils and jaggery to cows on Thursdays.'
    }),
    buildTopic({
      id: 'family',
      topicNe: 'परिवार तथा पारिवारिक सुख',
      topicEn: 'Family Harmony & Peace',
      categoryNe: 'सम्बन्ध तथा परिवार',
      categoryEn: 'Relationships & Family',
      iconName: 'Users',
      houses: [2, 4],
      karakas: ['moon', 'jupiter'],
      offset: 14,
      highNe: 'घरपरिवारमा मेलमिलाप, उत्सव तथा शुभ माङ्गलिक कार्य सम्पन्न हुने सुखद् वातावरण बन्नेछ।',
      midNe: 'पारिवारिक वातावरण शान्त र सामान्य रहनेछ। अग्रजहरूको सल्लाह सुन्नु लाभदायक हुन्छ।',
      lowNe: 'घरेलु खर्च वा विचार भिन्नताका कारण हल्का तनाव आउन सक्छ। संवाद र धैर्यले एकता जोगाउनुहोस्।',
      highEn: 'Domestic harmony, celebrations, and supportive elders brighten home life.',
      midEn: 'Peaceful family routine benefited by listening to elders.',
      lowEn: 'Minor domestic friction or expenses call for calm dialogue.',
      rulingExtraNe: `चन्द्र, गुरु, ४ औँ स्वामी (${h4.signLordNe})`,
      rulingExtraEn: `Moon, Jupiter, 4th Lord (${h4.signLordEn})`,
      baseRemedyNe: 'आमा–बुबाको सम्मान गर्ने र घरमा कुलदेवताको पूजा गर्ने।',
      baseRemedyEn: 'Honor parents and perform regular family Kuladevata prayers.'
    }),
    buildTopic({
      id: 'marital_life',
      topicNe: 'दाम्पत्य जीवन तथा समझदारी',
      topicEn: 'Marital Life & Mutual Harmony',
      categoryNe: 'सम्बन्ध तथा परिवार',
      categoryEn: 'Relationships & Family',
      iconName: 'HeartHandshake',
      houses: [7],
      karakas: ['venus', 'jupiter'],
      offset: 15,
      highNe: 'जीवनसाथीसँगको सम्बन्ध प्रगाढ रहनेछ र संयुक्त योजनाहरूले सफलता दिलाउनेछन्।',
      midNe: 'दाम्पत्य जीवन सन्तुलित रहनेछ। एकअर्काको समय र भावनालाई प्राथमिकता दिनुहोस्।',
      lowNe: 'दाम्पत्यमा तर्क–वितर्क र अविश्वास बढ्न सक्छ। सानो कुरा नबढाई शान्त भई समाधान गर्नुहोस्।',
      highEn: 'Warm affection, mutual trust, and rewarding joint plans with your spouse.',
      midEn: 'Stable married life strengthened by quality time together.',
      lowEn: 'Guard against petty arguments; practice calm listening with your spouse.',
      rulingExtraNe: `शुक्र, ७ औँ स्वामी (${h7.signLordNe})`,
      rulingExtraEn: `Venus, 7th Lord (${h7.signLordEn})`,
      baseRemedyNe: 'जीवनसाथीलाई सम्मान गर्ने र शुक्रबार सेतो मिठाई अर्पण गर्ने।',
      baseRemedyEn: 'Show consistent respect and care toward your spouse.'
    }),
    buildTopic({
      id: 'social_relations',
      topicNe: 'सम्बन्ध तथा मित्रमण्डली',
      topicEn: 'Social Relationships & Friends',
      categoryNe: 'सम्बन्ध तथा परिवार',
      categoryEn: 'Relationships & Family',
      iconName: 'Share2',
      houses: [11, 3],
      karakas: ['mercury'],
      offset: 16,
      highNe: 'नयाँ प्रभावशाली मित्रहरूसँग चिनजान हुनेछ र नेटवर्कबाट प्रत्यक्ष सहयोग मिल्नेछ।',
      midNe: 'मित्रमण्डली सामान्य र सहयोगी रहनेछ। गोप्य योजना अनावश्यक व्यक्तिसँग नसाट्नुहोस्।',
      lowNe: 'साथीभाइसँग आर्थिक लेनदेन वा गलतफहमीबाट जोगिनु आवश्यक छ।',
      highEn: 'Expanding social circles and loyal friends open helpful doors.',
      midEn: 'Friendly social support; keep sensitive plans private.',
      lowEn: 'Be careful lending money or over-trusting acquaintances this year.',
      rulingExtraNe: `बुध, ११ औँ स्वामी (${h11.signLordNe})`,
      rulingExtraEn: `Mercury, 11th Lord (${h11.signLordEn})`,
      baseRemedyNe: 'मित्रहरूसँग स्पष्ट र पारदर्शी व्यवहार गर्ने।',
      baseRemedyEn: 'Keep clear, transparent boundaries in friendships.'
    }),
    buildTopic({
      id: 'future',
      topicNe: 'भविष्य तथा दीर्घकालीन योजना',
      topicEn: 'Future Prospects & Long-term Vision',
      categoryNe: 'ज्ञान तथा विद्या',
      categoryEn: 'Knowledge & Learning',
      iconName: 'Compass',
      houses: [1, 9, 10],
      karakas: ['jupiter', 'sun'],
      offset: 17,
      highNe: 'यो वर्ष दीर्घकालीन योजना, शिक्षा वा व्यवसायको बलियो जग बसाल्न अत्यन्त उपयुक्त छ।',
      midNe: 'नयाँ योजना बनाउन ठीक समय छ, तर कार्यान्वयन सानो–सानो चरणमा गर्नु बुद्धिमानी हुन्छ।',
      lowNe: 'ठूला जोखिम लिनुभन्दा हालको आधार सुरक्षित राख्ने र सीप अभिवृद्धिमा ध्यान दिने वर्ष हो।',
      highEn: 'Ideal year to lay durable foundations for the next 5–10 years.',
      midEn: 'Roll out major plans in measured phases while tracking milestones.',
      lowEn: 'Focus on stabilizing your base and upgrading skills over risky leaps.',
      rulingExtraNe: `गुरु, सूर्य, लग्नेश (${lagna.rashiLordNe})`,
      rulingExtraEn: `Jupiter, Sun, Lagna Lord (${lagna.rashiLordEn})`,
      baseRemedyNe: 'नियमित लक्ष्य समीक्षा र इष्टदेवको आराधना गर्ने।',
      baseRemedyEn: 'Review goals calmly every month with disciplined routine.'
    }),
    buildTopic({
      id: 'luck',
      topicNe: 'भाग्य तथा ईश्वर कृपा',
      topicEn: 'Fortune, Luck & Divine Grace',
      categoryNe: 'ज्ञान तथा विद्या',
      categoryEn: 'Knowledge & Learning',
      iconName: 'Sparkles',
      houses: [9],
      karakas: ['jupiter'],
      offset: 18,
      highNe: 'भाग्यको बलियो साथ मिल्नेछ; रोकिएका काम बन्ने र अचानक शुभ अवसर आउनेछन्।',
      midNe: 'भाग्य मध्यम रहनेछ; कर्म र परिश्रमले नै सफलता सुनिश्चित गर्नेछ।',
      lowNe: 'भाग्यभन्दा बढी मेहनतमा भर पर्नुपर्ने समय छ। शुभ काम गर्दा अनुभवीको सल्लाह लिनुहोस्।',
      highEn: 'Strong 9th house luck clears hurdles and unlocks sudden openings.',
      midEn: 'Moderate fortune rewards steady effort and consistency.',
      lowEn: 'Rely on hard work rather than chance; seek experienced guidance.',
      rulingExtraNe: `गुरु, ९ औँ स्वामी (${h9.signLordNe})`,
      rulingExtraEn: `Jupiter, 9th Lord (${h9.signLordEn})`,
      baseRemedyNe: 'गुरुजन तथा मातापिताको आशीर्वाद लिने र धार्मिक कार्यमा सहभागी हुने।',
      baseRemedyEn: 'Respect mentors, elders, and maintain dharmic conduct.'
    }),
    buildTopic({
      id: 'dasha_influence',
      topicNe: 'ग्रहदशा तथा गोचर प्रभाव',
      topicEn: 'Current Planetary Dasha Synergy',
      categoryNe: 'दशा तथा ज्योतिषीय स्थिति',
      categoryEn: 'Dasha & Astrological Synergy',
      iconName: 'Clock',
      houses: [dashaLordPlanet?.houseNum || 1, antarLordPlanet?.houseNum || 1],
      karakas: [mahaKey, antarKey, pratKey],
      offset: 19,
      highNe: `चलेको ${activeDasha.maha.planetNe}–${activeDasha.antar.planetNe} दशा र गोचर दुवै अनुकूल रहेकाले मुख्य कार्यमा तीव्र प्रगति मिल्नेछ।`,
      midNe: `चलेको ${activeDasha.maha.planetNe}–${activeDasha.antar.planetNe} दशा मिश्रित फलदायी छ; सही योजना र संयमले शुभ परिणाम निकाल्न सकिन्छ।`,
      lowNe: `चलेको ${activeDasha.maha.planetNe}–${activeDasha.antar.planetNe} दशा गोचरमा दबाबपूर्ण छ; नियमित ग्रह शान्ति र सावधानी अपनाउनुहोस्।`,
      highEn: `Running ${activeDasha.maha.planetEn}–${activeDasha.antar.planetEn} dasha aligns warmly with current transits.`,
      midEn: `Running ${activeDasha.maha.planetEn}–${activeDasha.antar.planetEn} dasha yields balanced, effort-linked results.`,
      lowEn: `Running ${activeDasha.maha.planetEn}–${activeDasha.antar.planetEn} dasha faces transit pressure; follow remedies.`,
      rulingExtraNe: `${activeDasha.maha.planetNe} (महादशा), ${activeDasha.antar.planetNe} (अन्तर्दशा), ${activeDasha.pratyantar.planetNe} (प्रत्यन्तर)`,
      rulingExtraEn: `${activeDasha.maha.planetEn} (Maha), ${activeDasha.antar.planetEn} (Antar), ${activeDasha.pratyantar.planetEn} (Pratyantar)`,
      baseRemedyNe: PLANET_META[mahaKey].remedyNe,
      baseRemedyEn: PLANET_META[mahaKey].remedyEn
    }),
    buildTopic({
      id: 'kundali_synergy',
      topicNe: 'कुण्डली तथा ग्रह सामर्थ्य',
      topicEn: 'Birth Chart Planetary Strength',
      categoryNe: 'दशा तथा ज्योतिषीय स्थिति',
      categoryEn: 'Dasha & Astrological Synergy',
      iconName: 'ShieldCheck',
      houses: [1, gochar.munthaHouse],
      karakas: [normalizePlanetKey(h1.signLordNe), 'moon'],
      offset: 20,
      highNe: `लग्न (${kundali.lagna}), राशी (${kundali.rashi}) र वर्ष मुन्था (${gochar.munthaSignNe}) को संयोजन बलियो छ; राजयोगहरू सक्रिय हुन्छन्।`,
      midNe: `कुण्डलीका शुभ योगहरूले सन्तुलित फल दिनेछन्; वर्ष मुन्था (${gochar.munthaSignNe}) को भाव अनुसार प्रयास केन्द्रित गर्नुहोस्।`,
      lowNe: `वर्ष मुन्था (${gochar.munthaSignNe}) र गोचर ग्रहको दबाबले कार्यमा ढिलाइ हुन सक्छ; धैर्यपूर्वक अघि बढ्नुहोस्।`,
      highEn: `Natal Lagna, Moon, and Muntha (${gochar.munthaSignEn}) amplify positive yogas this year.`,
      midEn: `Balanced chart activation centered around Muntha in house ${gochar.munthaHouse}.`,
      lowEn: `Muntha in house ${gochar.munthaHouse} asks for measured pacing and caution.`,
      rulingExtraNe: `लग्नेश (${h1.signLordNe}), राशी स्वामी (${moon.rashiLordNe})`,
      rulingExtraEn: `Lagna Lord (${h1.signLordEn}), Moon Lord (${moon.rashiLordEn})`,
      baseRemedyNe: 'इष्टदेवताको नित्य स्मरण र धर्म सम्मत आचरण गर्ने।',
      baseRemedyEn: 'Maintain disciplined daily prayers and ethical conduct.'
    }),
    buildTopic({
      id: 'auspicious_timing',
      topicNe: 'शुभ समय र मुख्य महिनाहरू',
      topicEn: 'Auspicious Months & Peak Timing',
      categoryNe: 'दशा तथा ज्योतिषीय स्थिति',
      categoryEn: 'Dasha & Astrological Synergy',
      iconName: 'Calendar',
      houses: [11, 9],
      karakas: ['sun', 'moon', 'jupiter'],
      offset: 21,
      highNe: `नयाँ कार्य थालनीका लागि ${monthly.auspiciousNe.join(', ')} महिनाहरू सर्वाधिक शुभ छन्।`,
      midNe: `महत्त्वपूर्ण कार्यका लागि ${monthly.auspiciousNe.slice(0, 3).join(', ')} अनुकूल छन्; ${monthly.cautionNe.join(', ')} मा सचेत रहनुहोस्।`,
      lowNe: `यस वर्ष ${monthly.cautionNe.join(', ')} मा ठूला जोखिम नलिनुहोस्; तुलनात्मक रूपमा ${monthly.auspiciousNe.slice(0, 2).join(', ')} ठीक रहन्छन्।`,
      highEn: `Best months this year: ${monthly.auspiciousEn.join(', ')}.`,
      midEn: `Favorable: ${monthly.auspiciousEn.slice(0, 3).join(', ')}; caution in ${monthly.cautionEn.join(', ')}.`,
      lowEn: `Avoid big risks in ${monthly.cautionEn.join(', ')}; prefer ${monthly.auspiciousEn.slice(0, 2).join(', ')}.`,
      rulingExtraNe: `सूर्य गोचर, चन्द्र बल, गुरु (${gochar.planets.jupiter.rashiNe})`,
      rulingExtraEn: `Sun & Moon transits, Jupiter (${gochar.planets.jupiter.rashiEn})`,
      baseRemedyNe: 'शुभ मुहूर्त हेरेर मात्र महत्त्वपूर्ण सम्झौता वा यात्रा प्रारम्भ गर्ने।',
      baseRemedyEn: 'Select favorable muhurat before starting major ventures.'
    }),
    buildTopic({
      id: 'investments',
      topicNe: 'लगानी तथा शेयर बजार',
      topicEn: 'Investments, Stock Market & Trading',
      categoryNe: 'आर्थिक तथा सम्पत्ति',
      categoryEn: 'Finance & Assets',
      iconName: 'TrendingUp',
      houses: [5, 11],
      karakas: ['mercury', 'jupiter', 'rahu'],
      offset: 22,
      highNe: 'दीर्घकालीन लगानी, सुरक्षित कोष र अध्ययनसहितको शेयर लगानीबाट राम्रो लाभ मिल्ने योग छ।',
      midNe: 'सन्तुलित र विविध (Diversified) लगानी मात्र ठीक छ; छिटो नाफाको लोभमा नपर्नुहोस्।',
      lowNe: 'उच्च जोखिमयुक्त ट्रेडिङ र उधारो लगानीबाट नोक्सानी हुन सक्छ; सुरक्षित बचत रोज्नुहोस्।',
      highEn: 'Researched, long-term equity and balanced investments yield solid returns.',
      midEn: 'Stick to diversified, low-risk investments this year.',
      lowEn: 'Avoid high-risk trading and leveraged bets; favor safe deposits.',
      rulingExtraNe: `बुध, गुरु, राहु`,
      rulingExtraEn: `Mercury, Jupiter, Rahu`,
      baseRemedyNe: 'बुधबार गणेश मन्दिरमा हरियो फल वा दुबो चढाउने।',
      baseRemedyEn: 'Offer green fruits or Durva grass to Lord Ganesha on Wednesdays.'
    }),
    buildTopic({
      id: 'debts_loans',
      topicNe: 'ऋण, कर्जा र मुक्ति',
      topicEn: 'Debts, Loans & Debt Clearance',
      categoryNe: 'आर्थिक तथा सम्पत्ति',
      categoryEn: 'Finance & Assets',
      iconName: 'CheckCircle2',
      houses: [6, 2],
      karakas: ['mars', 'saturn'],
      offset: 23,
      highNe: 'पुराना ऋणहरू क्रमशः चुक्ता हुने र उत्पादक कामका लागि कर्जा व्यवस्थापन सहज हुने समय छ।',
      midNe: 'किस्ता र ऋण व्यवस्थापन नियमित राख्न कडा बजेट बनाउनु उपयोगी हुनेछ।',
      lowNe: 'नयाँ ऋणको भार बढ्न सक्ने भएकाले अनावश्यक कर्जा लिनुअघि दोहोर्‍याएर सोच्नुहोस्।',
      highEn: 'Good momentum for clearing old liabilities and managing healthy credit.',
      midEn: 'Maintain strict repayment schedules and avoid piling new debt.',
      lowEn: 'Guard against rising debt pressure; pause non-essential borrowing.',
      rulingExtraNe: `मंगल, शनि, ६ औँ स्वामी (${h6.signLordNe})`,
      rulingExtraEn: `Mars, Saturn, 6th Lord (${h6.signLordEn})`,
      baseRemedyNe: 'मंगलबार ऋणमोचक मंगल स्तोत्र पाठ गर्ने।',
      baseRemedyEn: 'Recite Rina Mochaka Mangala Stotram on Tuesdays.'
    }),
    buildTopic({
      id: 'legal_disputes',
      topicNe: 'कानुनी मुद्दा तथा प्रतिस्पर्धा',
      topicEn: 'Legal Matters, Disputes & Victory',
      categoryNe: 'पेशा तथा व्यवसाय',
      categoryEn: 'Career & Business',
      iconName: 'ShieldAlert',
      houses: [6, 8],
      karakas: ['mars', 'sun'],
      offset: 24,
      highNe: 'प्रतिस्पर्धा तथा विवादमा तपाईँको पक्ष बलियो रहनेछ र अड्किएका विषय सुल्झिनेछन्।',
      midNe: 'वार्ता र समझदारीबाट विवाद समाधान गर्नु खर्च र समय दुवै जोगाउन उत्तम हुन्छ।',
      lowNe: 'कागजी वा कानुनी झमेला लम्बिन सक्छ। प्रमाण सुरक्षित राख्नुहोस् र झगडाबाट टाढा रहनुहोस्।',
      highEn: 'Strong edge in competitions and resolving legal or formal disputes.',
      midEn: 'Favor calm negotiation and clean paperwork over escalation.',
      lowEn: 'Legal delays are possible; organize records and avoid unnecessary conflict.',
      rulingExtraNe: `मंगल, सूर्य, ६ औँ स्वामी (${h6.signLordNe})`,
      rulingExtraEn: `Mars, Sun, 6th Lord (${h6.signLordEn})`,
      baseRemedyNe: 'मंगलबार हनुमान चालिसा वा बगलामुखी स्मरण गर्ने।',
      baseRemedyEn: 'Recite Hanuman Chalisa for protection and resilience.'
    }),
    buildTopic({
      id: 'social_fame',
      topicNe: 'सामाजिक प्रतिष्ठा र सम्मान',
      topicEn: 'Social Fame, Honor & Recognition',
      categoryNe: 'पेशा तथा व्यवसाय',
      categoryEn: 'Career & Business',
      iconName: 'Award',
      houses: [10, 11],
      karakas: ['sun', 'jupiter'],
      offset: 25,
      highNe: 'समाज वा कार्यक्षेत्रमा कामको कदर भई सम्मान, पुरस्कार वा लोकप्रियता बढ्नेछ।',
      midNe: 'सामाजिक छवि स्थिर रहनेछ; इमानदारीपूर्वक काम गर्दा विश्वास बढ्नेछ।',
      lowNe: 'अनावश्यक आलोचना वा भ्रम फैलन सक्छ। विवादित बहसबाट टाढा रही काममा केन्द्रित रहनुहोस्।',
      highEn: 'Recognition, respect, and public appreciation strengthen your standing.',
      midEn: 'Steady reputation supported by sincere and consistent actions.',
      lowEn: 'Stay discreet and avoid unnecessary public controversies.',
      rulingExtraNe: `सूर्य, गुरु, १० औँ स्वामी (${h10.signLordNe})`,
      rulingExtraEn: `Sun, Jupiter, 10th Lord (${h10.signLordEn})`,
      baseRemedyNe: 'पिता तथा गुरुजनलाई आदर गर्ने र सूर्य अर्घ्य दिने।',
      baseRemedyEn: 'Honor elders and offer morning Arghya to the Sun.'
    }),
    buildTopic({
      id: 'spirituality',
      topicNe: 'आध्यात्मिक साधना र तीर्थाटन',
      topicEn: 'Spiritual Life, Meditation & Pilgrimage',
      categoryNe: 'ज्ञान तथा विद्या',
      categoryEn: 'Knowledge & Learning',
      iconName: 'Sparkle',
      houses: [9, 12],
      karakas: ['ketu', 'jupiter'],
      offset: 26,
      highNe: 'ध्यान, पूजा, साधना र तीर्थयात्रामा गहिरो मन लाग्ने र मानसिक शान्ति प्राप्त हुने समय छ।',
      midNe: 'नियमित प्रार्थना र ध्यानले दैनिक तनाव घटाई सकारात्मक उर्जा दिनेछ।',
      lowNe: 'मन अस्थिर रहन सक्छ; बिहान–बेलुका केही मिनेट मौन ध्यान र इष्ट स्मरण गर्नुहोस्।',
      highEn: 'Deep spiritual fulfillment, meditation, and auspicious pilgrimage chances.',
      midEn: 'Consistent prayers bring inner steadiness and clarity.',
      lowEn: 'Mental restlessness benefits from quiet daily meditation.',
      rulingExtraNe: `केतु, गुरु, १२ औँ स्वामी (${h12.signLordNe})`,
      rulingExtraEn: `Ketu, Jupiter, 12th Lord (${h12.signLordEn})`,
      baseRemedyNe: 'सोमबार ॐ नमः शिवाय मन्त्र जप र रुद्राभिषेक गर्ने।',
      baseRemedyEn: 'Chant Om Namah Shivaya on Mondays for peace.'
    }),
    buildTopic({
      id: 'major_transitions',
      topicNe: 'जीवनका ठूला परिवर्तन',
      topicEn: 'Major Life Transformations & Turning Points',
      categoryNe: 'दशा तथा ज्योतिषीय स्थिति',
      categoryEn: 'Dasha & Astrological Synergy',
      iconName: 'Shuffle',
      houses: [8, 12, gochar.munthaHouse],
      karakas: ['rahu', 'ketu', 'saturn'],
      offset: 27,
      highNe: 'स्थान, पेशा वा जीवनशैलीमा सकारात्मक र उन्नतिदायक मोड आउने बलियो संकेत छ।',
      midNe: 'सानो–तिनो परिवर्तन आइरहन्छ; लचिलो बनेर अनुकूलता खोज्दा फाइदा मिल्छ।',
      lowNe: 'अचानक आउने फेरबदलले चुनौती दिन सक्छ; हतार नगरी शान्त र योजनाबद्ध तरिकाले अघि बढ्नुहोस्।',
      highEn: 'Constructive turning points usher in long-term elevation.',
      midEn: 'Adapt flexibly to gradual changes across home or work.',
      lowEn: 'Sudden shifts require calm planning and resilience.',
      rulingExtraNe: `राहु, केतु, ८ औँ स्वामी (${h8.signLordNe})`,
      rulingExtraEn: `Rahu, Ketu, 8th Lord (${h8.signLordEn})`,
      baseRemedyNe: 'परिवर्तनलाई धैर्यपूर्वक स्वीकार्दै शनिबार दीप प्रज्ज्वलन गर्ने।',
      baseRemedyEn: 'Adapt patiently and light a sesame lamp on Saturdays.'
    }),
    buildTopic({
      id: 'dasha_synergy',
      topicNe: 'दशा–अन्तर्दशा तालमेल',
      topicEn: 'Dasha-Antardasha Harmony & Synergy',
      categoryNe: 'दशा तथा ज्योतिषीय स्थिति',
      categoryEn: 'Dasha & Astrological Synergy',
      iconName: 'Layers',
      houses: [dashaLordPlanet?.houseNum || 1, antarLordPlanet?.houseNum || 1],
      karakas: [mahaKey, antarKey],
      offset: 28,
      highNe: `${dashaRelationNe}। दुवै ग्रहको सहयोगले काममा स्थायित्व र सन्तोषजनक उपलब्धि दिलाउँछ।`,
      midNe: `${dashaRelationNe}। काम समयमा पूरा गर्न निरन्तर प्रयास र अनुशासन चाहिन्छ।`,
      lowNe: `${dashaRelationNe}। दुवै दशा स्वामीको बीचमा तालमेल कमजोर भएकाले नियमित जप र धैर्य आवश्यक छ।`,
      highEn: `${dashaRelationEn}. Both dasha lords cooperate smoothly for steady gains.`,
      midEn: `${dashaRelationEn}. Balanced pacing yields reliable outcomes.`,
      lowEn: `${dashaRelationEn}. Regular mantra practice helps harmonize opposing energies.`,
      rulingExtraNe: `${activeDasha.maha.planetNe} र ${activeDasha.antar.planetNe}`,
      rulingExtraEn: `${activeDasha.maha.planetEn} & ${activeDasha.antar.planetEn}`,
      baseRemedyNe: `${PLANET_META[mahaKey].remedyNe}`,
      baseRemedyEn: `${PLANET_META[mahaKey].remedyEn}`
    }),
    buildTopic({
      id: 'planetary_transits',
      topicNe: 'गोचर ग्रह प्रभाव (Transits)',
      topicEn: 'Planetary Transits & Cosmic Angles',
      categoryNe: 'दशा तथा ज्योतिषीय स्थिति',
      categoryEn: 'Dasha & Astrological Synergy',
      iconName: 'Orbit',
      houses: [gochar.houseFromLagna.jupiter, gochar.houseFromLagna.saturn],
      karakas: ['jupiter', 'saturn', 'rahu', 'ketu'],
      offset: 29,
      highNe: `चन्द्र राशी (${kundali.rashi}) बाट गुरु ${toNepaliDigits(gochar.houseFromMoon.jupiter)} औँ (${gochar.planets.jupiter.rashiNe}) र शनि ${toNepaliDigits(gochar.houseFromMoon.saturn)} औँ (${gochar.planets.saturn.rashiNe}) भावमा गोचररत भई शुभ सहयोग दिँदैछन्।`,
      midNe: `गुरु ${gochar.planets.jupiter.rashiNe} (चन्द्रबाट ${toNepaliDigits(gochar.houseFromMoon.jupiter)} औँ) र शनि ${gochar.planets.saturn.rashiNe} (चन्द्रबाट ${toNepaliDigits(gochar.houseFromMoon.saturn)} औँ) ले मिश्रित फल दिन्छन्।`,
      lowNe: `गुरु ${gochar.planets.jupiter.rashiNe} र शनि ${gochar.planets.saturn.rashiNe} (${gochar.saturnStatusNe}) को गोचरले गर्दा सावधानी र नियमित शान्ति उपाय आवश्यक छ।`,
      highEn: `Jupiter in ${gochar.planets.jupiter.rashiEn} (H${gochar.houseFromMoon.jupiter} from Moon) and Saturn in ${gochar.planets.saturn.rashiEn} (H${gochar.houseFromMoon.saturn}) support growth.`,
      midEn: `Jupiter (${gochar.planets.jupiter.rashiEn}) and Saturn (${gochar.planets.saturn.rashiEn}) deliver mixed transit results.`,
      lowEn: `Transit pressure from Saturn (${gochar.saturnStatusEn}) advises steady caution and remedies.`,
      rulingExtraNe: `गुरु (${gochar.planets.jupiter.rashiNe}), शनि (${gochar.planets.saturn.rashiNe}), राहु (${gochar.planets.rahu.rashiNe})`,
      rulingExtraEn: `Jupiter (${gochar.planets.jupiter.rashiEn}), Saturn (${gochar.planets.saturn.rashiEn}), Rahu (${gochar.planets.rahu.rashiEn})`,
      baseRemedyNe: gochar.sadeSatiPhaseNe ? PLANET_META.saturn.remedyNe : PLANET_META.jupiter.remedyNe,
      baseRemedyEn: gochar.sadeSatiPhaseNe ? PLANET_META.saturn.remedyEn : PLANET_META.jupiter.remedyEn
    }),
    buildTopic({
      id: 'dosha_remedies',
      topicNe: 'दोष तथा निवारण उपाय',
      topicEn: 'Dosha Rectification & Remedial Measures',
      categoryNe: 'दशा तथा ज्योतिषीय स्थिति',
      categoryEn: 'Dasha & Astrological Synergy',
      iconName: 'Flame',
      houses: [6, 8, 12],
      karakas: [mahaKey, antarKey, 'saturn'],
      offset: 30,
      highNe: `वर्ष ${targetYearAD} मा ग्रहदोष न्यून छन्; ${activeDasha.maha.planetNe} मन्त्र जप र कुलदेवता पूजाले शुभ फल अझै बलियो हुन्छ।`,
      midNe: `${activeDasha.maha.planetNe}–${activeDasha.antar.planetNe} शान्ति र नियमित कुलदेवता स्मरणले सानातिना बाधा स्वतः कम हुन्छन्।`,
      lowNe: `${gochar.sadeSatiPhaseNe ? `${gochar.sadeSatiPhaseNe} तथा ` : ''}${activeDasha.maha.planetNe}–${activeDasha.antar.planetNe} दशाको प्रतिकूल प्रभाव कम गर्न नियमित जप, दान र शान्ति आवश्यक छ।`,
      highEn: `Minimal doshas in ${targetYearAD}; ${activeDasha.maha.planetEn} mantra and Kuladevata prayers amplify blessings.`,
      midEn: `Regular pacification for ${activeDasha.maha.planetEn} and ${activeDasha.antar.planetEn} smooths obstacles.`,
      lowEn: `Prioritize Saturn/Rahu/Dasha remedies to soften pressure in ${targetYearAD}.`,
      rulingExtraNe: `${activeDasha.maha.planetNe}, ${activeDasha.antar.planetNe}, शनि`,
      rulingExtraEn: `${activeDasha.maha.planetEn}, ${activeDasha.antar.planetEn}, Saturn`,
      baseRemedyNe: `${activeDasha.maha.planetNe} बीज मन्त्र (${PLANET_META[mahaKey].mantraNe}) र इष्टदेवको नित्य स्मरण गर्ने।`,
      baseRemedyEn: `Chant ${activeDasha.maha.planetEn} mantra (${PLANET_META[mahaKey].mantraEn}) daily.`
    })
  ];

  // =========================================================================
  // 3. COMPLETE 12 BHAVAS YEARLY INTERPRETATION — DYNAMIC BY TRANSIT & DASHA
  // =========================================================================
  const bhavas: BhavaYearlyPhalit[] = BHAVAS_INFO.map((bInfo) => {
    const hDetail = getHouseDetail(bInfo.houseNum);
    const ev = houseEvals[bInfo.houseNum];
    const bScore = ev.score;

    const transitNamesNe = ev.transitingInHouse.map((k) => PLANET_META[k].ne);
    const transitNamesEn = ev.transitingInHouse.map((k) => PLANET_META[k].en);

    const transitClauseNe =
      transitNamesNe.length > 0
        ? `यस वर्ष गोचरमा ${transitNamesNe.join(', ')} यही भावमा भ्रमण गरिरहेका छन्।`
        : ev.guruAspects
        ? `देवगुरु बृहस्पति (${gochar.planets.jupiter.rashiNe}) को शुभ दृष्टि यस भावमा परेको छ।`
        : ev.saturnAspects
        ? `शनि (${gochar.planets.saturn.rashiNe}) को दृष्टि यस भावमा रहेकाले धैर्य र अनुशासन आवश्यक छ।`
        : `भाव स्वामी ${hDetail.signLordNe} र वर्तमान ${activeDasha.maha.planetNe}–${activeDasha.antar.planetNe} दशाको प्रभाव सक्रिय छ।`;

    const outcomeNe =
      bScore >= 72
        ? `${bInfo.coreThemesNe} सम्बन्धी कार्यमा उत्साहजनक सफलता र शुभ लाभ मिल्नेछ।`
        : bScore >= 56
        ? `${bInfo.coreThemesNe} मा मिश्रित र प्रयासमा आधारित प्रगति हुनेछ।`
        : `${bInfo.coreThemesNe} सम्बन्धी विषयमा ढिलाइ, खर्च वा सावधानी आवश्यक पर्न सक्छ; धैर्यपूर्वक कदम चाल्नुहोस्।`;

    const outcomeEn =
      bScore >= 72
        ? `Strong positive momentum across ${bInfo.coreThemesEn}.`
        : bScore >= 56
        ? `Balanced, effort-driven outcomes in ${bInfo.coreThemesEn}.`
        : `Extra caution and patience advised regarding ${bInfo.coreThemesEn}.`;

    const munthaNoteNe = ev.isMuntha
      ? ` वार्षिक मुन्था (${gochar.munthaSignNe}) यही भावमा भएकाले यस भावका विषय वर्षभरि केन्द्रमा रहनेछन्।`
      : '';

    const analysisNe = `वर्ष ${targetYearAD} AD (वि.सं. ${toNepaliDigits(targetYearBS)}) मा ${bInfo.titleNe} (${hDetail.signNe} राशी, स्वामी ${hDetail.signLordNe}) को शुभता ${toNepaliDigits(bScore)}% छ। ${transitClauseNe} ${outcomeNe}${munthaNoteNe}`;

    const transitClauseEn =
      transitNamesEn.length > 0
        ? `Transiting planets in this house: ${transitNamesEn.join(', ')}.`
        : ev.guruAspects
        ? `Jupiter casts an auspicious aspect from ${gochar.planets.jupiter.rashiEn}.`
        : ev.saturnAspects
        ? `Saturn aspects this house from ${gochar.planets.saturn.rashiEn}, calling for discipline.`
        : `Driven by house lord ${hDetail.signLordEn} and running ${activeDasha.maha.planetEn}–${activeDasha.antar.planetEn} dasha.`;

    const analysisEn = `In ${targetYearAD} AD (BS ${targetYearBS}), ${bInfo.titleEn} (Sign: ${hDetail.signEn}, Lord: ${hDetail.signLordEn}) scores ${bScore}%. ${transitClauseEn} ${outcomeEn}`;

    return {
      houseNum: bInfo.houseNum,
      signNe: hDetail.signNe,
      signEn: hDetail.signEn,
      signLordNe: hDetail.signLordNe,
      signLordEn: hDetail.signLordEn,
      titleNe: bInfo.titleNe,
      titleEn: bInfo.titleEn,
      coreThemesNe: bInfo.coreThemesNe,
      coreThemesEn: bInfo.coreThemesEn,
      statusScore: bScore,
      analysisNe,
      analysisEn,
      keyEventsNe: bScore >= 60 ? bInfo.goodEventsNe : bInfo.cautionEventsNe,
      keyEventsEn: bScore >= 60 ? bInfo.goodEventsEn : bInfo.cautionEventsEn
    };
  });

  // Dynamic Overall Summary matching actual year score, running Dasha, Gochar & Muntha
  const summaryToneNe =
    overallScore >= 80
      ? 'यो वर्ष प्रगति, सम्मान र सफलताका दृष्टिले अत्यन्त शुभ एवं फलदायी रहनेछ।'
      : overallScore >= 68
      ? 'यो वर्ष निरन्तर प्रगति, अवसर विस्तार र सकारात्मक परिणाम दिनेछ।'
      : overallScore >= 55
      ? 'यो वर्ष मिश्रित फलदायी रहनेछ — योजनाबद्ध परिश्रम र धैर्यले अपेक्षित लाभ मिल्नेछ।'
      : 'यो वर्ष चुनौती र धैर्यको परीक्षा लिने देखिन्छ — ठूला जोखिम नलिई ग्रह शान्ति र सावधानी अपनाउनु उत्तम हुन्छ।';

  const summaryToneEn =
    overallScore >= 80
      ? 'This stands out as a highly auspicious year for progress and rewards.'
      : overallScore >= 68
      ? 'This year brings solid growth and constructive opportunities.'
      : overallScore >= 55
      ? 'Expect mixed, effort-based results supported by steady planning.'
      : 'This year calls for patience, caution, and planetary remedies over big risks.';

  const sadeSatiSummaryNe = gochar.sadeSatiPhaseNe ? ` हाल ${gochar.sadeSatiPhaseNe} पनि सक्रिय छ।` : '';
  const sadeSatiSummaryEn = gochar.sadeSatiPhaseEn ? ` ${gochar.sadeSatiPhaseEn} is also active.` : '';

  const overallSummaryNe = `${kundali.name} ज्यू, वर्ष ${targetYearAD} AD (वि.सं. ${toNepaliDigits(targetYearBS)}) मा उमेर ${toNepaliDigits(ageYears)} वर्ष पुग्दा ${activeDasha.maha.planetNe} महादशा, ${activeDasha.antar.planetNe} अन्तर्दशा र ${activeDasha.pratyantar.planetNe} प्रत्यन्तर दशा चलिरहेको छ। गोचरमा गुरु ${gochar.planets.jupiter.rashiNe} (चन्द्रबाट ${toNepaliDigits(gochar.houseFromMoon.jupiter)} औँ), शनि ${gochar.planets.saturn.rashiNe} (चन्द्रबाट ${toNepaliDigits(gochar.houseFromMoon.saturn)} औँ), राहु ${gochar.planets.rahu.rashiNe} र मुन्था ${gochar.munthaSignNe} (${toNepaliDigits(gochar.munthaHouse)} औँ भाव) मा छन्।${sadeSatiSummaryNe} ${summaryToneNe}`;

  const overallSummaryEn = `For ${kundali.name}, in ${targetYearAD} AD (BS ${targetYearBS}) at age ${ageYears}, running ${activeDasha.maha.planetEn}–${activeDasha.antar.planetEn}–${activeDasha.pratyantar.planetEn} dasha with Jupiter in ${gochar.planets.jupiter.rashiEn} (H${gochar.houseFromMoon.jupiter} from Moon), Saturn in ${gochar.planets.saturn.rashiEn} (H${gochar.houseFromMoon.saturn}), Rahu in ${gochar.planets.rahu.rashiEn}, and Muntha in ${gochar.munthaSignEn} (H${gochar.munthaHouse}).${sadeSatiSummaryEn} ${summaryToneEn}`;

  // Dynamic Foreign Travel Summary
  const foreignScore = Math.round((houseEvals[12].score + houseEvals[9].score) / 2);
  const travelYogaStrengthNe =
    foreignScore >= 78
      ? `अति प्रबल (${toNepaliDigits(foreignScore)}%)`
      : foreignScore >= 62
      ? `प्रबल (${toNepaliDigits(foreignScore)}%)`
      : foreignScore >= 48
      ? `मध्यम (${toNepaliDigits(foreignScore)}%)`
      : `सावधानी / ढिलाइ (${toNepaliDigits(foreignScore)}%)`;
  const travelYogaStrengthEn =
    foreignScore >= 78
      ? `Very Strong (${foreignScore}%)`
      : foreignScore >= 62
      ? `Strong (${foreignScore}%)`
      : foreignScore >= 48
      ? `Moderate (${foreignScore}%)`
      : `Caution / Delays (${foreignScore}%)`;

  const yearlyRemediesNe = [
    `कुलदेवता तथा इष्टदेवको नित्य पूजा आराधना गर्ने।`,
    `चालु महादशा स्वामी ${activeDasha.maha.planetNe}: ${PLANET_META[mahaKey].remedyNe}`,
    `चालु अन्तर्दशा स्वामी ${activeDasha.antar.planetNe}: ${PLANET_META[antarKey].remedyNe}`,
    gochar.sadeSatiPhaseNe
      ? `${gochar.sadeSatiPhaseNe} शान्तिका लागि: ${PLANET_META.saturn.remedyNe}`
      : `गोचर गुरु (${gochar.planets.jupiter.rashiNe}) शुभताका लागि: ${PLANET_META.jupiter.remedyNe}`
  ];

  const yearlyRemediesEn = [
    `Daily worship of Kuladevata and Ishta Devata.`,
    `Running Mahadasha Lord (${activeDasha.maha.planetEn}): ${PLANET_META[mahaKey].remedyEn}`,
    `Running Antardasha Lord (${activeDasha.antar.planetEn}): ${PLANET_META[antarKey].remedyEn}`,
    gochar.sadeSatiPhaseEn
      ? `${gochar.sadeSatiPhaseEn} remedy: ${PLANET_META.saturn.remedyEn}`
      : `Transiting Jupiter (${gochar.planets.jupiter.rashiEn}): ${PLANET_META.jupiter.remedyEn}`
  ];

  return {
    yearAD: targetYearAD,
    yearBS: targetYearBS,
    ageYears,
    ageTextNe: `${toNepaliDigits(ageYears)} वर्ष`,
    ageTextEn: `${ageYears} Years`,
    dashaInfo: {
      mahadashaNe: activeDasha.maha.planetNe,
      mahadashaEn: activeDasha.maha.planetEn,
      antardashaNe: activeDasha.antar.planetNe,
      antardashaEn: activeDasha.antar.planetEn,
      pratyantardashaNe: activeDasha.pratyantar.planetNe,
      pratyantardashaEn: activeDasha.pratyantar.planetEn,
      periodSummaryNe: activeDasha.periodSummaryNe,
      periodSummaryEn: activeDasha.periodSummaryEn,
      mahadashaLordHouse: dashaLordPlanet?.houseNum || 1,
      antardashaLordHouse: antarLordPlanet?.houseNum || 1,
      pratyantardashaLordHouse: pratyantarLordPlanet?.houseNum || 1,
      dashaLordDignityNe: dashaLordPlanet?.dignity || 'सम',
      dashaLordDignityEn: dashaLordPlanet?.dignityEn || 'Neutral'
    },
    overallSummaryNe,
    overallSummaryEn,
    overallScore,
    overallRatingNe,
    overallRatingEn,
    keyAuspiciousMonthsNe: monthly.auspiciousNe,
    keyAuspiciousMonthsEn: monthly.auspiciousEn,
    cautionMonthsNe: monthly.cautionNe,
    cautionMonthsEn: monthly.cautionEn,
    topics,
    bhavas,
    foreignTravelAnalysis: {
      travelYogaStrengthNe,
      travelYogaStrengthEn,
      settlementProspectsNe:
        foreignScore >= 72
          ? `वर्ष ${targetYearAD} मा विदेश यात्रा, अध्ययन र स्थायी बसोबासको बलियो योग छ।`
          : foreignScore >= 55
          ? `वर्ष ${targetYearAD} मा विदेश प्रयास क्रमशः अघि बढ्छ; कागजात र समय चयनमा ध्यान दिनुहोस्।`
          : `वर्ष ${targetYearAD} मा विदेश प्रक्रियामा ढिलाइ हुन सक्छ; धैर्यपूर्वक तयारी बलियो बनाउनुहोस्।`,
      settlementProspectsEn:
        foreignScore >= 72
          ? `Strong yoga for overseas travel, study, and settlement in ${targetYearAD}.`
          : foreignScore >= 55
          ? `Steady overseas progress in ${targetYearAD} with careful planning.`
          : `Possible delays in ${targetYearAD}; strengthen preparation and timing.`,
      visaSuccessTimingNe: `${monthly.auspiciousNe.join(', ')} महिनामा भिसा आवेदन गर्दा सबैभन्दा अनुकूल रहनेछ।`,
      visaSuccessTimingEn: `Visa filing during ${monthly.auspiciousEn.join(', ')} is most favorable.`,
      bestCountryAdviceNe: `तपाईँको कुण्डली (लग्न: ${kundali.lagna}, राशी: ${kundali.rashi}) र वर्ष ${targetYearAD} को ${activeDasha.maha.planetNe}–${activeDasha.antar.planetNe} दशा तथा राहु (${gochar.planets.rahu.rashiNe}) गोचर अनुसार ${recommendedDestinations[0]?.countryNe || 'UAE'} विशेष अनुकूल देखिन्छ। ${recommendedDestinations[1] ? `${recommendedDestinations[1].countryNe} दोस्रो राम्रो विकल्प हो।` : ''}`,
      bestCountryAdviceEn: `For ${targetYearAD} under ${activeDasha.maha.planetEn}–${activeDasha.antar.planetEn} dasha and Rahu in ${gochar.planets.rahu.rashiEn}, ${recommendedDestinations[0]?.countryEn || 'UAE'} ranks highest.${recommendedDestinations[1] ? ` ${recommendedDestinations[1].countryEn} is a strong second option.` : ''}`,
      recommendedDestinations
    },
    yearlyRemediesNe,
    yearlyRemediesEn,
    gocharInfo: {
      referenceDateAD: gochar.referenceDateAD,
      jupiterSignNe: gochar.planets.jupiter.rashiNe,
      jupiterSignEn: gochar.planets.jupiter.rashiEn,
      jupiterHouseFromMoon: gochar.houseFromMoon.jupiter,
      jupiterHouseFromLagna: gochar.houseFromLagna.jupiter,
      jupiterStatusNe: gochar.jupiterStatusNe,
      jupiterStatusEn: gochar.jupiterStatusEn,
      saturnSignNe: gochar.planets.saturn.rashiNe,
      saturnSignEn: gochar.planets.saturn.rashiEn,
      saturnHouseFromMoon: gochar.houseFromMoon.saturn,
      saturnHouseFromLagna: gochar.houseFromLagna.saturn,
      saturnStatusNe: gochar.saturnStatusNe,
      saturnStatusEn: gochar.saturnStatusEn,
      sadeSatiPhaseNe: gochar.sadeSatiPhaseNe,
      sadeSatiPhaseEn: gochar.sadeSatiPhaseEn,
      rahuSignNe: gochar.planets.rahu.rashiNe,
      rahuSignEn: gochar.planets.rahu.rashiEn,
      rahuHouseFromMoon: gochar.houseFromMoon.rahu,
      rahuHouseFromLagna: gochar.houseFromLagna.rahu,
      ketuSignNe: gochar.planets.ketu.rashiNe,
      ketuSignEn: gochar.planets.ketu.rashiEn,
      ketuHouseFromMoon: gochar.houseFromMoon.ketu,
      ketuHouseFromLagna: gochar.houseFromLagna.ketu,
      munthaHouse: gochar.munthaHouse,
      munthaSignNe: gochar.munthaSignNe,
      munthaSignEn: gochar.munthaSignEn,
      munthaStatusNe: gochar.munthaStatusNe,
      munthaStatusEn: gochar.munthaStatusEn,
      dashaRelationNe,
      dashaRelationEn
    }
  };
}
