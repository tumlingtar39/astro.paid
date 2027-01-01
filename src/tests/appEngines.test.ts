import { describe, expect, it, vi } from 'vitest';
import React from 'react';
import { KundaliInput } from '../types';
import {
  BEADS_PER_MALA,
  MALA_MATERIALS,
  computeDigitalMalaState,
  stepDigitalMala,
} from '../utils/digitalMala';
import {
  GOTRAWALI_DATA,
  getGotraById,
  searchGotrawali,
} from '../data/gotrawaliData';
import {
  calculateJulianDay,
  calculateLahiriAyanamsa,
  calculateAscendant,
  calculatePlanetaryPositions,
  calculateDivisionalCharts,
  detectYogas,
  calculateVimshottariDasha,
  calculateHouseDetails,
  calculateFullKundali,
  calculateAvakhada,
  calculateTribhagiDasha,
  calculateYoginiDasha,
  getNakshatraAndPada,
} from '../utils/kundaliEngine';
import { isDynamicImportError, lazyWithRetry } from '../utils/lazyWithRetry';
import { getCachedPujaChapters, loadAgnisthapanaChapters } from '../utils/pujaEngine';
import {
  lookupGotraInfo,
  detectNameRashi,
  calculateLagnaNavamsha,
  generateMahurPatrika,
} from '../utils/mahurLagnaEngine';
import {
  calculateAshtakootGuna,
  matchKundalis,
  matchKundalisFromBirthDetails,
} from '../utils/milanEngine';
import {
  NAVAGRAHA_MANTRAS,
  NAVAGRAHA_MANDALA_LAYOUT,
  YOGINI_MANTRAS,
  calculateJapaPlan,
  calculateYoginiJapaPlan,
  getNavagrahaMantraByNameNe,
  getYoginiMantraByNameNe,
} from '../data/navagrahaMantras';
import {
  convertBSToAD,
  convertADToBS,
  getDaysInBSMonth,
  formatADDate,
  formatBSDate,
  getWeekdayInfo,
} from '../utils/nepaliCalendar';
import {
  convertTimeBetweenZones,
  formatTimeDiffFromNst,
  getAstronomicalPanchang,
  getLiveDailyRashifal,
  NEPAL_STD_TZ_HOURS,
  PANCHANG_77_DISTRICTS,
  PANCHANG_INTERNATIONAL_LOCATIONS,
  PANCHANG_PROVINCE_GROUPS,
  resolvePanchangLocation,
} from '../utils/panchang';
import {
  buildSankalpaText,
  createDefaultSankalpaInput,
  extractBaseRashiName,
  extractPanchangSankalpaFields,
  formatMultiKarmaPhrase,
  getLocalSacredSuggestions,
  getNextTithiNumber,
  getSanskritTithiLocative,
  getSanskritVaraStem,
  KARMA_EMPTY_PLACEHOLDER,
  normalizeAddedItems,
  normalizeKarmaItems,
  resolveLiveSankalpaBlockSegments,
  resolveLiveSankalpaBlockText,
  SANKSHIPTA_KARMA_PRESETS,
} from '../utils/sankalpaEngine';
import {
  analyzeVastuPlacement,
  VASTU_COMPASS_GRID,
  VASTU_ROOMS,
} from '../utils/vastuEngine';

// --- digitalMala.test.ts ---
describe('Digital Mala (108-Bead Rosary) Logic', () => {
  it('defines 108 beads per mala and 5 distinct mala material presets', () => {
    expect(BEADS_PER_MALA).toBe(108);
    expect(MALA_MATERIALS).toHaveLength(5);
    const ids = new Set(MALA_MATERIALS.map((m) => m.id));
    expect(ids.size).toBe(5);
  });

  it('computes initial state cleanly at 0 count', () => {
    const state = computeDigitalMalaState(0, 108);
    expect(state.completedMalas).toBe(0);
    expect(state.currentBead).toBe(0);
    expect(state.displayBeadsLit).toBe(0);
    expect(state.justCompletedMala).toBe(false);
    expect(state.remainingInCurrentMala).toBe(108);
    expect(state.remainingToTarget).toBe(108);
    expect(state.progressPct).toBe(0);
    expect(state.isTargetReached).toBe(false);
  });

  it('tracks mid-mala bead progress accurately (54 beads)', () => {
    const state = computeDigitalMalaState(54, 108);
    expect(state.completedMalas).toBe(0);
    expect(state.currentBead).toBe(54);
    expect(state.displayBeadsLit).toBe(54);
    expect(state.justCompletedMala).toBe(false);
    expect(state.remainingInCurrentMala).toBe(54);
    expect(state.progressPct).toBe(50);
  });

  it('highlights all 108 beads and Sumeru turnaround on exact completion boundary (108)', () => {
    const state = computeDigitalMalaState(108, 1080);
    expect(state.completedMalas).toBe(1);
    expect(state.currentBead).toBe(0);
    expect(state.displayBeadsLit).toBe(108);
    expect(state.justCompletedMala).toBe(true);
    expect(state.remainingInCurrentMala).toBe(108);
    expect(state.targetMalas).toBe(10);
    expect(state.progressPct).toBe(10);
    expect(state.isTargetReached).toBe(false);
  });

  it('starts the next mala cleanly at bead 109', () => {
    const state = computeDigitalMalaState(109, 216);
    expect(state.completedMalas).toBe(1);
    expect(state.currentBead).toBe(1);
    expect(state.displayBeadsLit).toBe(1);
    expect(state.justCompletedMala).toBe(false);
    expect(state.remainingInCurrentMala).toBe(107);
  });

  it('marks target reached when totalCount meets or exceeds targetJapa', () => {
    const state = computeDigitalMalaState(7000, 7000);
    expect(state.isTargetReached).toBe(true);
    expect(state.remainingToTarget).toBe(0);
    expect(state.progressPct).toBe(100);
  });

  it('steps forward across 108-bead Sumeru boundary and detects newly completed malas', () => {
    const hitSumeru = stepDigitalMala(107, 1);
    expect(hitSumeru.nextCount).toBe(108);
    expect(hitSumeru.completedNewMala).toBe(true);
    expect(hitSumeru.malasAdded).toBe(1);

    const doubleMala = stepDigitalMala(0, 216);
    expect(doubleMala.nextCount).toBe(216);
    expect(doubleMala.completedNewMala).toBe(true);
    expect(doubleMala.malasAdded).toBe(2);
  });

  it('clamps decrements at 0 and never emits mala completion on negative steps', () => {
    const clampZero = stepDigitalMala(0, -1);
    expect(clampZero.nextCount).toBe(0);
    expect(clampZero.completedNewMala).toBe(false);
    expect(clampZero.malasAdded).toBe(0);

    const stepBack = stepDigitalMala(108, -1);
    expect(stepBack.nextCount).toBe(107);
    expect(stepBack.completedNewMala).toBe(false);
    expect(stepBack.malasAdded).toBe(0);
  });
});

// --- gotrawali.test.ts ---
describe('Gotrawali Database & Search Logic', () => {
  it('finds matching Gotra when searching by Nepali surname (थर)', () => {
    const adhikariResults = searchGotrawali('अधिकारी');
    expect(adhikariResults.length).toBeGreaterThanOrEqual(2);
    expect(adhikariResults.some((r) => r.entry.gotra === 'कश्यप')).toBe(true);
    expect(adhikariResults.every((r) => r.matchedBy === 'surname')).toBe(true);
    expect(adhikariResults[0].matchedSurnames.some((s) => s.includes('अधिकारी'))).toBe(true);

    const poudelResults = searchGotrawali('पौडेल');
    expect(poudelResults.some((r) => r.entry.gotra === 'आत्रेय')).toBe(true);

    const bhattaraiResults = searchGotrawali('भट्टराई');
    expect(bhattaraiResults.some((r) => r.entry.gotra === 'वशिष्ठ')).toBe(true);
  });

  it('finds matching Gotra when searching by Romanized/English surname', () => {
    const khanalResults = searchGotrawali('khanal');
    expect(khanalResults.length).toBeGreaterThanOrEqual(1);
    expect(khanalResults.some((r) => r.entry.gotra === 'घृतकौशिक')).toBe(true);
    expect(khanalResults[0].matchedBy).toBe('surname');
  });

  it('returns full Pravara, Rishis, Veda, Shakha, and Sutra when opening a Gotra', () => {
    expect(GOTRAWALI_DATA.length).toBeGreaterThanOrEqual(25);

    const kashyapa = getGotraById('kashyapa');
    expect(kashyapa).toBeDefined();
    expect(kashyapa!.pravara).toContain('कश्यप');
    expect(kashyapa!.pravaraRishis.length).toBeGreaterThanOrEqual(3);
    expect(kashyapa!.moolRishi).toBeTruthy();
    expect(kashyapa!.veda).toBeTruthy();
    expect(kashyapa!.shakha).toBeTruthy();
    expect(kashyapa!.sutra).toBeTruthy();
    expect(kashyapa!.surnames.length).toBeGreaterThan(10);
  });

  it('filters cleanly by lineage group', () => {
    const bhriguResults = searchGotrawali('', 'bhrigu');
    expect(bhriguResults.length).toBeGreaterThanOrEqual(4);
    expect(bhriguResults.every((r) => r.entry.lineageGroup === 'bhrigu')).toBe(true);
  });

  it('includes newly added Gotras and surnames in both Nepali and English searches', () => {
    expect(getGotraById('kautsa')).toBeDefined();
    expect(getGotraById('krishnatreya')).toBeDefined();
    expect(getGotraById('bhrigu')).toBeDefined();
    expect(getGotraById('angiras')).toBeDefined();
    expect(GOTRAWALI_DATA.length).toBeGreaterThanOrEqual(29);

    expect(searchGotrawali('संग्रौला').some((r) => r.entry.gotra === 'भारद्वाज')).toBe(true);
    expect(searchGotrawali('ढुङ्गाना').some((r) => r.entry.gotra === 'कौशिक')).toBe(true);
    expect(searchGotrawali('खरेल').some((r) => r.entry.gotra === 'वशिष्ठ')).toBe(true);
    expect(searchGotrawali('katuwal').some((r) => r.entry.gotra === 'शाण्डिल्य' || r.entry.gotra === 'माण्डव्य')).toBe(true);
  });
});

// --- kundaliEngine.test.ts ---
describe('Astrology Calculation Engine Accuracy Tests', () => {

  it('1. Julian Day and Lahiri Ayanamsa Calculation Accuracy', () => {
    // Test J2000.0 (2000-01-01 12:00 UTC)
    const j2000Date = new Date(Date.UTC(2000, 0, 1, 12, 0, 0));
    const jd = calculateJulianDay(j2000Date);
    expect(jd).toBeCloseTo(2451545.0, 4);

    const ayanamsaJ2000 = calculateLahiriAyanamsa(jd);
    // Standard Chitrapaksha Lahiri Ayanamsa at J2000.0 is ~23.85709° (23° 51' 25")
    expect(ayanamsaJ2000).toBeCloseTo(23.857, 2);

    // Test Historical Date: 1947-08-15 00:00 UTC
    const date1947 = new Date(Date.UTC(1947, 7, 15, 0, 0, 0));
    const jd1947 = calculateJulianDay(date1947);
    const ayanamsa1947 = calculateLahiriAyanamsa(jd1947);
    // Ayanamsa in 1947 should be around ~23.12°
    expect(ayanamsa1947).toBeGreaterThan(23.0);
    expect(ayanamsa1947).toBeLessThan(23.3);
  });

  it('2. Ascendant (Lagna) Sidereal Calculation for Kathmandu Coordinates', () => {
    // Birth in Kathmandu: 27.7172° N, 85.3240° E
    const testDate = new Date(Date.UTC(1995, 4, 15, 2, 45, 0)); // 08:30 NPT (+5:45)
    const ayanamsa = calculateLahiriAyanamsa(calculateJulianDay(testDate));
    const lagnaDeg = calculateAscendant(testDate, 27.7172, 85.3240, ayanamsa);

    expect(lagnaDeg).toBeGreaterThanOrEqual(0);
    expect(lagnaDeg).toBeLessThan(360);
  });

  it('3. True Node vs Mean Node Planetary Calculation', () => {
    const testDate = new Date(Date.UTC(1995, 4, 15, 2, 45, 0));
    const ayanamsa = calculateLahiriAyanamsa(calculateJulianDay(testDate));
    const lagnaDeg = 65.4; // Example Gemini lagna

    const trueNodePlanets = calculatePlanetaryPositions(testDate, ayanamsa, lagnaDeg, 'true');
    const meanNodePlanets = calculatePlanetaryPositions(testDate, ayanamsa, lagnaDeg, 'mean');

    const rahuTrue = trueNodePlanets.find((p) => p.id === 'rahu');
    const rahuMean = meanNodePlanets.find((p) => p.id === 'rahu');

    expect(rahuTrue).toBeDefined();
    expect(rahuMean).toBeDefined();

    // True vs Mean node should differ slightly (usually by 0.1° to 1.5°)
    const diff = Math.abs((rahuTrue?.degree || 0) - (rahuMean?.degree || 0));
    expect(diff).toBeLessThan(3.0);
  });

  it('4. All 16 Divisional Charts (Shodashvarga) Generation', () => {
    const testDate = new Date(Date.UTC(1995, 4, 15, 2, 45, 0));
    const ayanamsa = calculateLahiriAyanamsa(calculateJulianDay(testDate));
    const planets = calculatePlanetaryPositions(testDate, ayanamsa, 45.0, 'true');

    const vargaCharts = calculateDivisionalCharts(planets);

    expect(vargaCharts.length).toBe(16);
    const codes = vargaCharts.map((c) => c.code);
    expect(codes).toContain('D1');
    expect(codes).toContain('D9');
    expect(codes).toContain('D10');
    expect(codes).toContain('D20');
    expect(codes).toContain('D60');

    // Check that each divisional chart has exactly 12 houses
    for (const varga of vargaCharts) {
      expect(varga.houses.length).toBe(12);
    }
  });

  it('5. Rigorous Yoga Detection Engine', () => {
    const testDate = new Date(Date.UTC(1995, 4, 15, 2, 45, 0));
    const ayanamsa = calculateLahiriAyanamsa(calculateJulianDay(testDate));
    const planets = calculatePlanetaryPositions(testDate, ayanamsa, 45.0, 'true');
    const houseDetails = calculateHouseDetails(planets);

    const yogas = detectYogas(planets, houseDetails);

    expect(yogas.length).toBeGreaterThanOrEqual(10);

    const budhaditya = yogas.find((y) => y.id === 'budhaditya');
    expect(budhaditya).toBeDefined();
    expect(budhaditya?.exactRuleNe).toBeDefined();
    expect(budhaditya?.requiredConditionNe).toBeDefined();
    expect(budhaditya?.actualConditionNe).toBeDefined();

    const gajakesari = yogas.find((y) => y.id === 'gajakesari');
    expect(gajakesari).toBeDefined();
    expect(typeof gajakesari?.isPresent).toBe('boolean');
  });

  it('6. Vimshottari Dasha Hierarchy', () => {
    const testDate = new Date(Date.UTC(1995, 4, 15, 2, 45, 0));
    const moonDeg = 215.5; // Scorpio Moon in Anuradha Nakshatra (Saturn lord)

    const dashas = calculateVimshottariDasha(moonDeg, testDate);
    expect(dashas.length).toBeGreaterThanOrEqual(9);
    const totalYears = dashas.reduce((sum, d) => sum + d.durationYears, 0);
    expect(Math.round(totalYears)).toBe(120);

    // First dasha should be Saturn (Saturn is lord of Anuradha)
    expect(dashas[0].planetKey).toBe('saturn');

    // Each Mahadasha should have 9 Antardashas
    expect(dashas[0].antardashas?.length).toBe(9);
  });

  it('7. Full Kundali Master Execution & Edge Cases (Midnight Birth & Leap Year)', () => {
    // Test Leap Year Midnight Birth: 2024-02-29 00:01
    const leapYearInput: KundaliInput = {
      name: 'Leap Year Test',
      gender: 'female',
      birthDate: '2024-02-29',
      birthTime: '00:01',
      birthPlace: 'Kathmandu',
      latitude: 27.7172,
      longitude: 85.3240,
      timezone: 5.75,
      nodeType: 'true'
    };

    const result = calculateFullKundali(leapYearInput);

    expect(result).toBeDefined();
    expect(result.planetPositions.length).toBe(10); // Lagna + 9 Grahas
    expect(result.audit.nodeType).toBe('true');
    expect(result.yogas.length).toBeGreaterThan(0);
    expect(result.divisionalCharts.length).toBe(16);
  });

  it('8. Deterministic UTC Date Conversion & Lagna Calculation for Nepal (UTC+05:45)', () => {
    const nepalInput: KundaliInput = {
      name: 'Ram Prasad Sharma',
      gender: 'male',
      birthDate: '1995-05-15',
      birthTime: '08:30',
      birthPlace: 'Kathmandu',
      latitude: 27.7172,
      longitude: 85.3240,
      timezone: 5.75,
      nodeType: 'true'
    };

    const result = calculateFullKundali(nepalInput);

    // 08:30 AM NPT (+5:45) on 1995-05-15 must convert to exactly 02:45:00 UTC
    expect(result.audit.utcDateStr).toBe('1995-05-15T02:45:00.000Z');

    // Verify Lagna is Gemini (Mithuna)
    expect(result.lagna).toBe('मिथुन');
    expect(result.lagnaEnglish).toBe('Gemini');
  });

  it('9. Verify Avakhada Chakra & Revati 2nd Pada Namakshar ("दो")', () => {
    // Mock planet position for Moon in Revati 2nd Pada
    const revatiMoon = {
      id: 'moon',
      nameNe: 'चन्द्र',
      nameEn: 'Moon',
      nameSa: 'चन्द्र',
      degree: 350.0, // In Pisces (Revati)
      degreeInSign: 20.0,
      degreeStr: '20° 00\'',
      tropLongitude: 14.0,
      siderealLongitude: 350.0,
      rashiIndex: 11, // Pisces (मीन)
      rashiNe: 'मीन',
      rashiEn: 'Pisces',
      rashiLordNe: 'गुरु',
      rashiLordEn: 'Jupiter',
      nakshatraIndex: 26, // Revati (रेवती)
      nakshatraNe: 'रेवती',
      nakshatraEn: 'Revati',
      nakshatraLordNe: 'बुध',
      nakshatraLordEn: 'Mercury',
      pad: 2, // 2nd pada
      isRetrograde: false,
      houseNum: 10,
      awastha: 'युवा' as const,
      dignity: 'स्वगृही' as const,
      dignityEn: 'Own Sign' as const,
      speed: 13.2
    };

    const avakhada = calculateAvakhada(revatiMoon);
    expect(avakhada.nakshatra).toBe('रेवती');
    expect(avakhada.nakshatraPad).toBe(2);
    expect(avakhada.namakshar).toBe('दो'); // Correct 2nd pada for Revati (दे, दो, च, ची)
    expect(avakhada.gana).toBe('देव'); // Revati is Deva Gana
    expect(avakhada.yoni).toBe('गज'); // Revati is Gaja Yoni
    expect(avakhada.nadi).toBe('अन्त्य'); // Revati is Antya Nadi
  });

  it('10. Independent Tribhagi (80-yr) & Yogini (36/72-yr) Dasha Systems', () => {
    const testDate = new Date(Date.UTC(1995, 4, 15, 2, 45, 0));
    const moonDeg = 215.5; // Anuradha Nakshatra (Index 16 + 1 = 17)

    // Vimshottari Dasha (120-yr)
    const vimshottari = calculateVimshottariDasha(moonDeg, testDate);
    const vimTotalYears = vimshottari.reduce((sum, d) => sum + d.durationYears, 0);
    expect(Math.round(vimTotalYears)).toBe(120);

    // Tribhagi Dasha (80-yr)
    const tribhagi = calculateTribhagiDasha(moonDeg, testDate);
    const triTotalYears = tribhagi.reduce((sum, d) => sum + d.durationYears, 0);
    expect(Math.round(triTotalYears)).toBe(80);
    expect(tribhagi[0].planetKey).toBe('saturn');
    expect(tribhagi[0].antardashas?.length).toBe(9);

    // Yogini Dasha (1 cycle = 36 yrs, 2 cycles = 72 yrs)
    const yoginiSingle = calculateYoginiDasha(moonDeg, testDate, false);
    const yogSingleYears = yoginiSingle.reduce((sum, d) => sum + d.durationYears, 0);
    expect(Math.round(yogSingleYears)).toBe(36);

    const yoginiExtended = calculateYoginiDasha(moonDeg, testDate, true);
    const yogExtYears = yoginiExtended.reduce((sum, d) => sum + d.durationYears, 0);
    expect(Math.round(yogExtYears)).toBe(72);

    // Nakshatra 17 (Anuradha): ((17 + 3 - 1) % 8) = 19 % 8 = 3 (0-indexed: 3 = Bhramari / Mars)
    expect(yoginiSingle[0].nameEn).toBe('Bhramari');
    expect(yoginiSingle[0].subPeriods.length).toBe(8);
  });

  it('11. Exact Pada Boundary Precision & Namakshar Consistency', () => {
    // Test 0° (Ashwini 1)
    const p0 = getNakshatraAndPada(0.0);
    expect(p0.nakIdx).toBe(0);
    expect(p0.pad).toBe(1);

    // Test 20° (Bharani 3: 13°20' + 6°40' = 20°)
    const p20 = getNakshatraAndPada(20.0);
    expect(p20.nakIdx).toBe(1);
    expect(p20.pad).toBe(3);

    // Test 40° (Rohini 1)
    const p40 = getNakshatraAndPada(40.0);
    expect(p40.nakIdx).toBe(3);
    expect(p40.pad).toBe(1);

    // Test 80° (Punarvasu 1)
    const p80 = getNakshatraAndPada(80.0);
    expect(p80.nakIdx).toBe(6);
    expect(p80.pad).toBe(1);

    // Test 120° (Magha 1)
    const p120 = getNakshatraAndPada(120.0);
    expect(p120.nakIdx).toBe(9);
    expect(p120.pad).toBe(1);

    // Test 350° (Revati 2)
    const p350 = getNakshatraAndPada(350.0);
    expect(p350.nakIdx).toBe(26);
    expect(p350.pad).toBe(2);
  });

  it('12. Rahu-Ketu Divisional Charts: Parashari Math Conjunction & Opposite Mode', () => {
    const testDate = new Date(Date.UTC(1995, 4, 15, 2, 45, 0));
    const ayanamsa = calculateLahiriAyanamsa(calculateJulianDay(testDate));
    const planets = calculatePlanetaryPositions(testDate, ayanamsa, 45.0, 'true');

    // Default: Parashari Mode
    const parashariCharts = calculateDivisionalCharts(planets, 'parashari');
    const d20 = parashariCharts.find((c) => c.code === 'D20');
    expect(d20).toBeDefined();

    // In Parashari D20, Rahu and Ketu naturally land in the exact same house
    const d20RahuHouse = d20?.houses.find((h) => h.planets.includes('राहु'));
    const d20KetuHouse = d20?.houses.find((h) => h.planets.includes('केतु'));
    expect(d20RahuHouse?.houseNum).toBe(d20KetuHouse?.houseNum);

    // Opposite Mode: Ketu is strictly placed in the 7th house (6 signs away) from Rahu
    const oppositeCharts = calculateDivisionalCharts(planets, 'opposite');
    const d20Opp = oppositeCharts.find((c) => c.code === 'D20');
    const oppRahuHouse = d20Opp?.houses.find((h) => h.planets.includes('राहु'));
    const oppKetuHouse = d20Opp?.houses.find((h) => h.planets.includes('केतु'));
    expect(oppRahuHouse).toBeDefined();
    expect(oppKetuHouse).toBeDefined();
    // 7th house is (houseNum + 6 - 1) % 12 + 1
    const expectedKetuHouse = ((oppRahuHouse!.houseNum - 1 + 6) % 12) + 1;
    expect(oppKetuHouse!.houseNum).toBe(expectedKetuHouse);
  });

  it('13. Shodashvarga Accuracy: D30 BPHS Odd/Even Table & All 9 Planets Present in D1-D60', () => {
    const testDate = new Date(Date.UTC(1995, 4, 15, 2, 45, 0));
    const ayanamsa = calculateLahiriAyanamsa(calculateJulianDay(testDate));
    const planets = calculatePlanetaryPositions(testDate, ayanamsa, 45.0, 'true');

    // Verify all 16 divisional charts have strictly all 9 Grahas (no dropped or duplicated planets)
    for (const mode of ['parashari', 'opposite'] as const) {
      const charts = calculateDivisionalCharts(planets, mode);
      expect(charts.length).toBe(16);

      for (const chart of charts) {
        const allPlacedPlanets = chart.houses.flatMap((h) => h.planets);
        expect(allPlacedPlanets.length).toBe(9);
        expect(new Set(allPlacedPlanets).size).toBe(9);

        const rahuH = chart.houses.find((h) => h.planets.includes('राहु'))!;
        const ketuH = chart.houses.find((h) => h.planets.includes('केतु'))!;
        const diff = (ketuH.signIndex - rahuH.signIndex + 12) % 12;

        if (mode === 'opposite') {
          expect(diff).toBe(6); // Strictly 7th house opposite in ALL 16 charts
        } else {
          if (['D2', 'D16', 'D20', 'D24', 'D30', 'D40', 'D45'].includes(chart.code)) {
            expect(diff).toBe(0);
          } else {
            expect(diff).toBe(6);
          }
        }
      }
    }

    // Verify exact BPHS D30 (Trimsamsa) for all 10 odd/even degree bands + boundary edge cases
    const makePlanet = (id: string, nameNe: string, rashiIndex: number, degreeInSign: number) => ({
      ...planets.find((p) => p.id === id)!,
      id,
      nameNe,
      rashiIndex,
      degree: rashiIndex * 30 + degreeInSign,
      degreeInSign,
    });

    const d30ProbePlanets = [
      makePlanet('lagna', 'लग्न', 0, 2.0),         // Odd (Aries) 0-5° -> Aries (0)
      makePlanet('sun', 'सूर्य', 0, 2.0),          // Odd 0-5° -> Aries (0)
      makePlanet('moon', 'चन्द्र', 0, 7.5),        // Odd 5-10° -> Aquarius (10)
      makePlanet('mars', 'मंगल', 0, 14.0),         // Odd 10-18° -> Sagittarius (8)
      makePlanet('mercury', 'बुध', 0, 22.0),       // Odd 18-25° -> Gemini (2)
      makePlanet('jupiter', 'गुरु', 0, 29.9999),   // Odd 25-30° -> Libra (6)
      makePlanet('venus', 'शुक्र', 1, 2.5),        // Even (Taurus) 0-5° -> Taurus (1)
      makePlanet('saturn', 'शनि', 1, 8.0),         // Even 5-12° -> Virgo (5)
      makePlanet('rahu', 'राहु', 1, 15.0),         // Even 12-20° -> Pisces (11)
      makePlanet('ketu', 'केतु', 1, 22.0),         // Even 20-25° -> Capricorn (9)
    ];

    const d30Charts = calculateDivisionalCharts(d30ProbePlanets, 'parashari');
    const d30 = d30Charts.find((c) => c.code === 'D30')!;
    const getSign = (name: string) => d30.houses.find((h) => h.planets.includes(name))!.signIndex;

    expect(d30.houses[0].signIndex).toBe(0);   // Lagna: Aries
    expect(getSign('सूर्य')).toBe(0);          // Odd 0-5° -> Aries
    expect(getSign('चन्द्र')).toBe(10);        // Odd 5-10° -> Aquarius
    expect(getSign('मंगल')).toBe(8);           // Odd 10-18° -> Sagittarius
    expect(getSign('बुध')).toBe(2);            // Odd 18-25° -> Gemini
    expect(getSign('गुरु')).toBe(6);           // Odd 25-30° -> Libra
    expect(getSign('शुक्र')).toBe(1);          // Even 0-5° -> Taurus
    expect(getSign('शनि')).toBe(5);            // Even 5-12° -> Virgo
    expect(getSign('राहु')).toBe(11);          // Even 12-20° -> Pisces
    expect(getSign('केतु')).toBe(9);           // Even 20-25° -> Capricorn

    // Even 25-30° -> Scorpio (7)
    const even25to30 = calculateDivisionalCharts(
      [...d30ProbePlanets.filter((p) => p.id !== 'sun'), makePlanet('sun', 'सूर्य', 1, 29.5)],
      'parashari'
    ).find((c) => c.code === 'D30')!;
    expect(even25to30.houses.find((h) => h.planets.includes('सूर्य'))!.signIndex).toBe(7);
  });

});

// --- lazyWithRetry.test.ts ---
describe('lazyWithRetry helpers', () => {
  it('recognizes dynamic import and chunk fetch failures', () => {
    expect(
      isDynamicImportError(
        new TypeError(
          'Failed to fetch dynamically imported module: https://example.com/src/components/PujaSection.tsx'
        )
      )
    ).toBe(true);
    expect(isDynamicImportError(new Error('Importing a module script failed.'))).toBe(true);
    expect(isDynamicImportError(new Error('Loading chunk 42 failed.'))).toBe(true);
    expect(isDynamicImportError(new Error('Invalid birth date input'))).toBe(false);
  });

  it('renders resolved component synchronously after preload without triggering importer again', async () => {
    const DummyComponent: React.FC<{ label: string }> = ({ label }) =>
      React.createElement('span', null, label);
    const importer = vi.fn(async () => ({ default: DummyComponent }));

    const LazyComp = lazyWithRetry(importer);

    // Preload once
    const loaded = await LazyComp.preload();
    expect(loaded).toBe(DummyComponent);
    expect(importer).toHaveBeenCalledTimes(1);

    // Subsequent preloads & renders use the synchronous cache and never re-import
    await LazyComp.preload();
    expect(importer).toHaveBeenCalledTimes(1);

    const rendered = (LazyComp as any)({ label: 'ok' });
    expect(rendered.type).toBe(DummyComponent);
  });

  it('exposes synchronous Puja chapter cache after initial load', async () => {
    const chapters = await loadAgnisthapanaChapters();
    expect(chapters.length).toBeGreaterThan(0);
    expect(getCachedPujaChapters('agnisthapana')).toBe(chapters);
  });
});

// --- mahurLagnaEngine.test.ts ---
describe('Mahur / Lagna Patrika Auto-Fill Engine', () => {
  it('1. Auto-fills Pravara and Veda from Gotra name & aliases', () => {
    const kashyap = lookupGotraInfo('कश्यप');
    expect(kashyap.isKnown).toBe(true);
    expect(kashyap.pravara).toContain('कश्यप');
    expect(kashyap.veda).toContain('यजुर्वेद');

    const aliasBashistha = lookupGotraInfo('बशिष्ठ');
    expect(aliasBashistha.isKnown).toBe(true);
    expect(aliasBashistha.gotra).toBe('वशिष्ठ');

    const custom = lookupGotraInfo('तुलसीदास');
    expect(custom.isKnown).toBe(false);
    expect(custom.gotra).toBe('तुलसीदास');
    expect(custom.pravara).toContain('तुलसीदास');
  });

  it('2. Auto-detects Rashi from Devanagari and Romanized names', () => {
    const ram = detectNameRashi('रामप्रसाद शर्मा');
    expect(ram.rashiNe).toBe('तुला');
    expect(ram.isAutoDetected).toBe(true);

    const sita = detectNameRashi('सीता लम्साल');
    expect(sita.rashiNe).toBe('कुम्भ');
    expect(sita.isAutoDetected).toBe(true);

    const bikash = detectNameRashi('Bikash Thapa');
    expect(bikash.rashiNe).toBe('वृष');
    expect(bikash.isAutoDetected).toBe(true);
  });

  it('3. Computes Parashari Navamsha (D9) sign accurately for Lagna degree', () => {
    // 0 deg Aries (Movable) -> Aries Navamsha
    expect(calculateLagnaNavamsha(1).signNe).toBe('मेष');
    // 15 deg Aries (5th Navamsha from Aries) -> Leo
    expect(calculateLagnaNavamsha(15).signNe).toBe('सिंह');
    // 31 deg Taurus (Fixed, starts 9th from Taurus = Capricorn) -> Capricorn
    expect(calculateLagnaNavamsha(31).signNe).toBe('मकर');
  });

  it('4. Auto-fills complete Vivaha classical Lagna Patrika text without unfilled blanks', () => {
    const res = generateMahurPatrika({
      ceremonyType: 'vivaha',
      adDate: '2026-05-07',
      lagnaTime: '10:30',
      purvangaMode: 'day_before',
      purvangaTime: '09:15',
      facingDirection: 'उत्तर',
      placeName: 'काठमाडौँ',
      latitude: 27.7172,
      longitude: 85.324,
      timezone: 5.75,
      groomName: 'रामप्रसाद शर्मा',
      groomGotra: 'कश्यप',
      brideName: 'सीता लम्साल',
      brideGotra: 'भारद्वाज',
    });

    expect(res.ceremonyType).toBe('vivaha');
    expect(res.bsYearDevanagari).toBe('२०८३');
    expect(res.ritualOpeningShloka).toContain('यस्येयं लग्नपत्रिका');
    expect(res.ritualParagraph1Purvanga).toContain('श्री शाके');
    expect(res.ritualParagraph1Purvanga).toContain('उत्तरमुखः कुर्यात्');
    expect(res.ritualParagraph1Purvanga).toContain('ग्रहमखञ्च च कुर्यात् ।');
    expect(res.ritualParagraph2Main).toContain('शाखोच्चारणं कन्यादानं लग्नग्रन्थीकरणं');
    expect(res.ritualParagraph2Main).toContain('पाणिग्रहणं गोदानञ्च स्वगृह्योक्तविधिना उत्तरमुखेन कुर्यादिति शुभम् ।');
    expect(res.ritualParagraph1Purvanga).not.toContain('...');
    expect(res.ritualParagraph2Main).not.toContain('...');
    expect(res.ritualOpeningShlokaSegments.some((s) => s.isDynamic && s.text === 'लग्नपत्रिका')).toBe(true);
    expect(res.ritualParagraph1PurvangaSegments.some((s) => s.isDynamic && s.text === 'उत्तर')).toBe(true);
    expect(res.ritualParagraph1PurvangaSegments.map((s) => s.text).join('')).toBe(
      res.ritualParagraph1Purvanga
    );
    expect(res.ritualParagraph2MainSegments.map((s) => s.text).join('')).toBe(
      res.ritualParagraph2Main
    );
    expect(res.isSagotraWarning).toBe(false);
    expect(res.dailyLagnas.length).toBeGreaterThanOrEqual(7);
    expect(res.scheduleItems.length).toBe(4);
    expect(res.patrikaBodyParagraphs.join(' ')).toContain('रामप्रसाद शर्मा');
    expect(res.patrikaBodyParagraphs.join(' ')).toContain('सीता लम्साल');
    expect(res.plainTextForCopy).toContain('शुभ विवाह लग्नपत्रिका (माहुर)');
  });

  it('5. Detects Sagotra warning and generates exact Bratabandha classical Bratapatrika text', () => {
    const sagotraRes = generateMahurPatrika({
      ceremonyType: 'vivaha',
      adDate: '2026-05-07',
      lagnaTime: '10:30',
      placeName: 'काठमाडौँ',
      latitude: 27.7172,
      longitude: 85.324,
      timezone: 5.75,
      groomName: 'हरि अधिकारी',
      groomGotra: 'कश्यप',
      brideName: 'गीता भट्टराई',
      brideGotra: 'काश्यप',
    });
    expect(sagotraRes.isSagotraWarning).toBe(true);

    const bratRes = generateMahurPatrika({
      ceremonyType: 'bratabandha',
      adDate: '2026-05-07',
      lagnaTime: '10:30',
      purvangaMode: 'same_day_morning',
      purvangaTime: '07:30',
      facingDirection: 'पूर्व',
      placeName: 'काठमाडौँ',
      latitude: 27.7172,
      longitude: 85.324,
      timezone: 5.75,
      groomName: 'आरव पौडेल',
      groomGotra: 'वशिष्ठ',
      groomFatherName: 'रमेश पौडेल',
      motherName: 'कमला पौडेल',
    });
    expect(bratRes.ceremonyType).toBe('bratabandha');
    expect(bratRes.ritualOpeningShloka).toContain('यस्येयं व्रतपत्रिका');
    expect(bratRes.ritualParagraph1Purvanga).toContain('पूर्वमुखः कुर्यात्');
    expect(bratRes.ritualParagraph1Purvanga).toContain('ग्रहमखञ्च च कुर्यात् ।');
    expect(bratRes.ritualParagraph2Main).toContain('चूडा शुभा');
    expect(bratRes.ritualParagraph2Main).toContain('पूर्वमुखेन गायत्रीदानं शुभम् ।');
    expect(bratRes.ritualParagraph2Main).not.toContain('...');
    expect(bratRes.patrikaBodyParagraphs.join(' ')).toContain('आरव पौडेल');
    expect(bratRes.patrikaBodyParagraphs.join(' ')).toContain('उपनयन / व्रतबन्ध संस्कारार्थम्');
    expect(bratRes.plainTextForCopy).toContain('शुभ व्रतबन्ध (उपनयन) व्रतपत्रिका (माहुर)');
  });
});

// --- milanEngine.test.ts ---
describe('Kundali Milan Engine Tests', () => {
  it('1. Calculates full Kundali Milan from Boy & Girl Birth Date, Time, and Place', () => {
    const boy: KundaliInput = {
      name: 'राम प्रसाद',
      gender: 'male',
      birthDate: '1998-04-14',
      birthTime: '06:30',
      birthPlace: 'काठमाडौँ (Kathmandu)',
      latitude: 27.7172,
      longitude: 85.324,
      timezone: 5.75
    };

    const girl: KundaliInput = {
      name: 'सीता देवी',
      gender: 'female',
      birthDate: '2000-08-20',
      birthTime: '14:15',
      birthPlace: 'पोखरा (कास्की)',
      latitude: 28.2096,
      longitude: 83.9856,
      timezone: 5.75
    };

    const result = matchKundalisFromBirthDetails(boy, girl);

    expect(result).toBeDefined();
    expect(result.boyInfo.name).toBe('राम प्रसाद');
    expect(result.girlInfo.name).toBe('सीता देवी');
    expect(result.boyInfo.lagnaNe).toBeTruthy();
    expect(result.girlInfo.lagnaNe).toBeTruthy();
    expect(result.boyInfo.rashiNe).toBeTruthy();
    expect(result.girlInfo.nakshatraNe).toBeTruthy();
    expect(result.totalPoints).toBeGreaterThanOrEqual(0);
    expect(result.totalPoints).toBeLessThanOrEqual(36);
    expect(result.kootas.length).toBe(8);
    expect(result.manglikAnalysis).toBeDefined();
  });

  it('2. Respects international timezone differences when matching from birth details', () => {
    const boyNepal: KundaliInput = {
      name: 'वर',
      gender: 'male',
      birthDate: '1996-06-15',
      birthTime: '08:00',
      birthPlace: 'काठमाडौँ (Kathmandu)',
      latitude: 27.7172,
      longitude: 85.324,
      timezone: 5.75
    };

    const girlTokyo: KundaliInput = {
      name: 'वधू',
      gender: 'female',
      birthDate: '1998-11-22',
      birthTime: '23:30',
      birthPlace: 'टोकियो, जापान (Tokyo, Japan)',
      latitude: 35.6762,
      longitude: 139.6503,
      timezone: 9.0
    };

    const girlLondon: KundaliInput = {
      ...girlTokyo,
      birthPlace: 'लण्डन, बेलायत (London, UK)',
      latitude: 51.5074,
      longitude: -0.1278,
      timezone: 0.0
    };

    const resTokyo = matchKundalisFromBirthDetails(boyNepal, girlTokyo);
    const resLondon = matchKundalisFromBirthDetails(boyNepal, girlLondon);

    expect(resTokyo.girlInfo.lagnaNe).toBeTruthy();
    expect(resLondon.girlInfo.lagnaNe).toBeTruthy();
    // 9-hour UTC difference shifts Moon longitude (~5 deg) & latitude/Lagna cusp
    expect(
      resTokyo.girlInfo.lagnaNe !== resLondon.girlInfo.lagnaNe ||
      resTokyo.girlInfo.nakshatraNe !== resLondon.girlInfo.nakshatraNe ||
      resTokyo.girlInfo.pad !== resLondon.girlInfo.pad ||
      resTokyo.totalPoints !== resLondon.totalPoints
    ).toBe(true);
  });

  it('3. Throws descriptive Nepali validation error if birth date or time is missing', () => {
    const validGirl: KundaliInput = {
      name: 'वधू',
      gender: 'female',
      birthDate: '2000-01-10',
      birthTime: '10:00',
      birthPlace: 'काठमाडौँ (Kathmandu)',
      latitude: 27.7172,
      longitude: 85.324,
      timezone: 5.75
    };

    const missingTimeBoy: KundaliInput = {
      ...validGirl,
      gender: 'male',
      birthTime: ''
    };

    expect(() => matchKundalisFromBirthDetails(missingTimeBoy, validGirl)).toThrow(
      /जन्म मिति र जन्म समय अनिवार्य छ/
    );
  });

  it('4. Evaluates Ashtakoot Nadi Parihar when same Rashi but different Nakshatras', () => {
    // Aries (0): Ashwini (0, Aadi Nadi) vs Krittika (2, Antya) - let's test Bharani (1, Madhya) vs Mrigashira?
    // Wait: Same Nadi + Same Rashi => Taurus (1): Rohini (3, Antya) vs Krittika (2, Antya)!
    const res = calculateAshtakootGuna(1, 2, 2, 1, 3, 1);
    expect(res.nadiAnalysis.isNadiDosha).toBe(true);
    expect(res.nadiAnalysis.isParihar).toBe(true);
    const nadiKoot = res.kootas.find((k) => k.kootId === 'nadi');
    expect(nadiKoot?.obtainedPoints).toBe(8);
  });

  it('5. Matches quick sign & nakshatra without planetary Manglik data cleanly', () => {
    const res = matchKundalis(
      { rashiIdx: 0, nakIdx: 0, pad: 1, name: 'केटा' },
      { rashiIdx: 6, nakIdx: 14, pad: 2, name: 'केटी' }
    );

    expect(res.bhakootRelation.type).toBe('samasaptaka');
    expect(res.totalPoints).toBeGreaterThanOrEqual(18);
    expect(res.manglikAnalysis).toBeUndefined();
    expect(res.boyInfo.lagnaNe).toBeUndefined();
  });
});

// --- navagrahaMantras.test.ts ---
describe('Navagraha Tantric & Vedic Mantras + Japa Count Logic', () => {
  it('provides all 9 planets with distinct Tantric and Vedic mantras and accurate Japa counts', () => {
    expect(NAVAGRAHA_MANTRAS).toHaveLength(9);

    const expectedCounts: Record<string, { mool: number; kaliyuga: number }> = {
      sun: { mool: 7000, kaliyuga: 28000 },
      moon: { mool: 11000, kaliyuga: 44000 },
      mars: { mool: 10000, kaliyuga: 40000 },
      mercury: { mool: 9000, kaliyuga: 36000 },
      jupiter: { mool: 19000, kaliyuga: 76000 },
      venus: { mool: 16000, kaliyuga: 64000 },
      saturn: { mool: 23000, kaliyuga: 92000 },
      rahu: { mool: 18000, kaliyuga: 72000 },
      ketu: { mool: 17000, kaliyuga: 68000 },
    };

    const uniqueTantrik = new Set(NAVAGRAHA_MANTRAS.map((g) => g.tantrikMantra));
    const uniqueVaidik = new Set(NAVAGRAHA_MANTRAS.map((g) => g.vaidikMantra));
    expect(uniqueTantrik.size).toBe(9);
    expect(uniqueVaidik.size).toBe(9);

    for (const g of NAVAGRAHA_MANTRAS) {
      expect(g.japaCountMool).toBe(expectedCounts[g.id].mool);
      expect(g.japaCountKaliyuga).toBe(expectedCounts[g.id].kaliyuga);
      expect(g.japaCountKaliyuga).toBe(g.japaCountMool * 4);
    }
  });

  it('arranges all 9 planets in the classical East-facing 3x3 Navagraha Vedi chart', () => {
    expect(NAVAGRAHA_MANDALA_LAYOUT).toHaveLength(9);
    const ids = new Set(NAVAGRAHA_MANDALA_LAYOUT.map((c) => c.grahaId));
    expect(ids.size).toBe(9);

    const byPos = (r: number, c: number) =>
      NAVAGRAHA_MANDALA_LAYOUT.find((cell) => cell.row === r && cell.col === c)?.grahaId;

    expect(byPos(0, 0)).toBe('mercury'); // ईशाने बुधः (Top-Left)
    expect(byPos(0, 1)).toBe('venus');   // पूर्वे शुक्रः (Top-Center / पू.)
    expect(byPos(0, 2)).toBe('moon');    // आग्नेये चन्द्रमा (Top-Right)
    expect(byPos(1, 0)).toBe('jupiter'); // उत्तरे वृहस्पतिः (Mid-Left / उ.)
    expect(byPos(1, 1)).toBe('sun');     // मध्ये सूर्यः (Center)
    expect(byPos(1, 2)).toBe('mars');    // दक्षिणे मङ्गलः (Mid-Right / द.)
    expect(byPos(2, 0)).toBe('ketu');    // वायव्ये केतुः (Bottom-Left)
    expect(byPos(2, 1)).toBe('saturn');  // पश्चिमे शनिः (Bottom-Center / प.)
    expect(byPos(2, 2)).toBe('rahu');    // नैऋत्ये राहुः (Bottom-Right)
  });

  it('computes Dashansh Havan, Tarpan, Marjan, and daily Mala plan cleanly', () => {
    const sunMool = calculateJapaPlan('sun', 'mool', 7);
    expect(sunMool.targetJapa).toBe(7000);
    expect(sunMool.havanCount).toBe(700);
    expect(sunMool.tarpanCount).toBe(70);
    expect(sunMool.marjanCount).toBe(7);
    expect(sunMool.totalMalas).toBe(Math.ceil(7000 / 108));
    expect(sunMool.dailyJapa).toBe(1000);
    expect(sunMool.dailyMalas).toBe(Math.ceil(1000 / 108));

    const saturnKaliyuga = calculateJapaPlan('saturn', 'kaliyuga', 40);
    expect(saturnKaliyuga.targetJapa).toBe(92000);
    expect(saturnKaliyuga.havanCount).toBe(9200);
    expect(saturnKaliyuga.tarpanCount).toBe(920);
  });

  it('resolves exact planet Tantric mantra and Trayakshari Beej mantra by Nepali Graha name', () => {
    expect(getNavagrahaMantraByNameNe('सूर्य').tantrikMantra).toBe('ॐ घृणीं सूर्याय नमः॥');
    expect(getNavagrahaMantraByNameNe('चन्द्रमा').tantrikMantra).toBe('ॐ सों सोमाय नमः॥');
    expect(getNavagrahaMantraByNameNe('मङ्गल').tantrikMantra).toBe('ॐ अं अङ्गारकाय नमः॥');
    expect(getNavagrahaMantraByNameNe('बुध').tantrikMantra).toBe('ॐ बुं बुधाय नमः॥');
    expect(getNavagrahaMantraByNameNe('बृहस्पति').tantrikMantra).toBe('ॐ बृं बृहस्पतये नमः॥');
    expect(getNavagrahaMantraByNameNe('शुक्र').tantrikMantra).toBe('ॐ शुं शुक्राय नमः॥');
    expect(getNavagrahaMantraByNameNe('शनि').tantrikMantra).toBe('ॐ शं शनैश्चराय नमः॥');
    expect(getNavagrahaMantraByNameNe('राहु').tantrikMantra).toBe('ॐ रां राहवे नमः॥');
    expect(getNavagrahaMantraByNameNe('केतु').tantrikMantra).toBe('ॐ कें केतवे नमः॥');

    expect(getNavagrahaMantraByNameNe('सूर्य').beejLaghupadMantra).toContain('ह्रां ह्रीं ह्रौं');
    expect(getNavagrahaMantraByNameNe('चन्द्रमा').beejLaghupadMantra).toContain('श्रां श्रीं श्रौं');
  });

  it('provides all 9 Tantric Yogini Mantras (36-yr Dasha cycle + Vikata) with Japa & Dashansh calculations', () => {
    expect(YOGINI_MANTRAS).toHaveLength(9);
    const totalYears = YOGINI_MANTRAS.reduce((sum, y) => sum + y.years, 0);
    expect(totalYears).toBe(36);

    const uniqueBeej = new Set(YOGINI_MANTRAS.map((y) => y.beejMantra));
    const uniqueSadhana = new Set(YOGINI_MANTRAS.map((y) => y.tantrikSadhanaMantra));
    expect(uniqueBeej.size).toBe(9);
    expect(uniqueSadhana.size).toBe(9);

    expect(getYoginiMantraByNameNe('मङ्गला').beejMantra).toBe('ॐ ह्रीं मंगले मंगलायै स्वाहा ।');
    expect(getYoginiMantraByNameNe('पिङ्गला').beejMantra).toBe('ॐ ग्लौं पिंगले वैरिकारिणि प्रसीद फट् स्वाहा ।');
    expect(getYoginiMantraByNameNe('धान्या').beejMantra).toBe('ॐ श्रींधनदे धान्यै स्वाहा ।');
    expect(getYoginiMantraByNameNe('भ्रामरी').beejMantra).toBe('ॐ भ्रामरि जगतामधीश्वरि भ्रामरि क्लीं स्वाहा ।');
    expect(getYoginiMantraByNameNe('भद्रिका').beejMantra).toBe('ॐ भद्रिके भद्रं देहि अभद्रं नाशय स्वाहा ।');
    expect(getYoginiMantraByNameNe('उल्का').beejMantra).toBe('ॐ उल्के मम रोगं नाशय जृम्भय स्वाहा ।');
    expect(getYoginiMantraByNameNe('सिद्धा').beejMantra).toBe('ॐ ह्रीं सिद्धे मे सर्वमानसं साधय स्वाहा ।');
    expect(getYoginiMantraByNameNe('सङ्कटा').beejMantra).toBe('ॐ ह्रीं संकटे मम रोगं नाशय स्वाहा ।');
    expect(getYoginiMantraByNameNe('विकटा').beejMantra).toBe('ॐ नमो भगवति विकटे वीरपालिके प्रसीद, प्रसीद ।');

    const sankataPlan = calculateYoginiJapaPlan('sankata', 'kaliyuga', 11);
    expect(sankataPlan.targetJapa).toBe(32000);
    expect(sankataPlan.havanCount).toBe(3200);
    expect(sankataPlan.tarpanCount).toBe(320);
  });
});

// --- nepaliCalendar.test.ts ---
describe('Bikram Sambat (BS) to Gregorian (AD) Date Converter Tests', () => {
  it('1. Accurate BS to AD conversion without estimation', () => {
    // 2052-02-01 BS -> 1995-05-15 AD
    const ad1 = convertBSToAD(2052, 2, 1);
    expect(formatADDate(ad1)).toBe('1995-05-15');

    // 2081-01-01 BS -> 2024-04-13 AD
    const ad2 = convertBSToAD(2081, 1, 1);
    expect(formatADDate(ad2)).toBe('2024-04-13');

    // 2079-01-01 BS -> 2022-04-14 AD (Thursday / बिहीबार)
    const ad3 = convertBSToAD(2079, 1, 1);
    expect(formatADDate(ad3)).toBe('2022-04-14');

    // 2000-01-01 BS -> 1943-04-14 AD
    const ad4 = convertBSToAD(2000, 1, 1);
    expect(formatADDate(ad4)).toBe('1943-04-14');
    // 2053-11-28 BS -> 1997-03-11 AD (Tuesday / मङ्गलबार)
    const ad5 = convertBSToAD(2053, 11, 28);
    expect(formatADDate(ad5)).toBe('1997-03-11');
  });

  it('2. Accurate AD to BS conversion', () => {
    // 1997-03-11 AD -> 2053-11-28 BS
    const bs0 = convertADToBS(1997, 3, 11);
    expect(bs0.year).toBe(2053);
    expect(bs0.month).toBe(11);
    expect(bs0.day).toBe(28);
    // 1995-05-15 AD -> 2052-02-01 BS
    const bs1 = convertADToBS(1995, 5, 15);
    expect(bs1.year).toBe(2052);
    expect(bs1.month).toBe(2);
    expect(bs1.day).toBe(1);

    // 2024-04-13 AD -> 2081-01-01 BS
    const bs2 = convertADToBS(2024, 4, 13);
    expect(bs2.year).toBe(2081);
    expect(bs2.month).toBe(1);
    expect(bs2.day).toBe(1);

    // 2022-04-14 AD -> 2079-01-01 BS
    const bs3 = convertADToBS(2022, 4, 14);
    expect(bs3.year).toBe(2079);
    expect(bs3.month).toBe(1);
    expect(bs3.day).toBe(1);
  });

  it('3. Accurate weekday detection', () => {
    // 2022-04-14 AD is Thursday (बिहीबार)
    const w1 = getWeekdayInfo(2022, 4, 14);
    expect(w1.varaEn).toBe('Thursday');
    expect(w1.varaNe).toBe('बिहीबार (गुरुवासर)');

    // 2024-04-13 AD is Saturday (शनिबार)
    const w2 = getWeekdayInfo(2024, 4, 13);
    expect(w2.varaEn).toBe('Saturday');
    expect(w2.varaNe).toBe('शनिबार (स्थिरवासर)');
  });

  it('4. Month days query accuracy', () => {
    // 2081 Baisakh has 31 days
    expect(getDaysInBSMonth(2081, 1)).toBe(31);

    // 2000 Jeth has 32 days
    expect(getDaysInBSMonth(2000, 2)).toBe(32);
  });
});

// --- panchang.test.ts ---
describe('getAstronomicalPanchang', () => {
  it('computes Samvatsara, Tithi, Vara, Nakshatra, Yoga, Karana and all 9 planetary Rashi transits accurately', () => {
    const p = getAstronomicalPanchang(new Date('2026-05-07T06:00:00Z'), 'Kathmandu');

    expect(p.samvatsara).toBeTruthy();
    expect(p.tithi).toBeTruthy();
    expect(p.varaNe).toBeTruthy();
    expect(p.nakshatra).toBeTruthy();
    expect(p.yoga).toBeTruthy();
    expect(p.karana).toBeTruthy();

    expect(p.sunSign).toBeTruthy();
    expect(p.moonSign).toBeTruthy();
    expect(p.guruSign).toBeTruthy();
    expect(p.mangalSign).toBeTruthy();
    expect(p.budhaSign).toBeTruthy();
    expect(p.shukraSign).toBeTruthy();
    expect(p.shaniSign).toBeTruthy();
    expect(p.rahuSign).toBeTruthy();
    expect(p.ketuSign).toBeTruthy();

    expect(p.planetaryTransits).toHaveLength(9);
    expect(p.planetaryTransits.map((t) => t.id)).toEqual([
      'sun',
      'moon',
      'jupiter',
      'mars',
      'mercury',
      'venus',
      'saturn',
      'rahu',
      'ketu',
    ]);

    for (const transit of p.planetaryTransits) {
      expect(transit.rashiNe).toBeTruthy();
      expect(transit.rashiEn).toBeTruthy();
      expect(transit.degreeStr).toBeTruthy();
      expect(transit.nakshatraNe).toBeTruthy();
      expect(transit.nakshatraPad).toBeGreaterThanOrEqual(1);
      expect(transit.nakshatraPad).toBeLessThanOrEqual(4);
    }

    const rahu = p.planetaryTransits.find((t) => t.id === 'rahu')!;
    const ketu = p.planetaryTransits.find((t) => t.id === 'ketu')!;
    expect((rahu.rashiIndex + 6) % 12).toBe(ketu.rashiIndex);
  });

  it('updates Vara and BS date when date changes across locations', () => {
    const ktm = getAstronomicalPanchang(new Date('2026-08-07T06:00:00Z'), 'Kathmandu');
    const pkr = getAstronomicalPanchang(new Date('2026-08-07T06:00:00Z'), 'Pokhara');

    expect(ktm.dayNameEn).toBe('Friday');
    expect(ktm.varaNe).toContain('शुक्र');
    expect(ktm.bsYear).toBe(2083);
    expect(ktm.locationNameNe).not.toBe(pkr.locationNameNe);
  });

  it('exposes all 77 Nepal districts grouped across 7 provinces and computes Panchang for any district', () => {
    expect(PANCHANG_77_DISTRICTS).toHaveLength(77);
    expect(PANCHANG_PROVINCE_GROUPS).toHaveLength(7);

    const totalGrouped = PANCHANG_PROVINCE_GROUPS.reduce((sum, g) => sum + g.districts.length, 0);
    expect(totalGrouped).toBe(77);

    const taplejung = getAstronomicalPanchang(new Date('2026-08-07T06:00:00Z'), 'Taplejung');
    const darchula = getAstronomicalPanchang(new Date('2026-08-07T06:00:00Z'), 'Darchula');
    const jumla = getAstronomicalPanchang(new Date('2026-08-07T06:00:00Z'), 'जुम्ला');

    expect(taplejung.locationNameNe).toContain('ताप्लेजुङ');
    expect(darchula.locationNameNe).toContain('दार्चुला');
    expect(jumla.locationNameNe).toContain('जुम्ला');
    expect(taplejung.sunrise).not.toBe(darchula.sunrise);

    expect(resolvePanchangLocation('Pokhara').districtEn).toBe('Kaski');
  });

  it('resolves international cities, supports DST timezone overrides, and populates NST sync details', () => {
    expect(PANCHANG_INTERNATIONAL_LOCATIONS.length).toBeGreaterThan(15);

    const sydneyLoc = resolvePanchangLocation('Sydney');
    expect(sydneyLoc.isInternational).toBe(true);
    expect(sydneyLoc.tz).toBe(10);

    // DST override for New York EDT (UTC-4 instead of EST UTC-5)
    const nyEdt = resolvePanchangLocation('New York', -4);
    expect(nyEdt.tz).toBe(-4);
    expect(nyEdt.desc).toContain('UTC-04:00');

    const refDate = new Date('2026-08-07T06:00:00Z');
    const dubai = getAstronomicalPanchang(refDate, 'Dubai');
    const ny = getAstronomicalPanchang(refDate, 'New York', -4);

    expect(dubai.nstSync.isAbroad).toBe(true);
    expect(dubai.nstSync.localUtcLabel).toBe('UTC+04:00');
    expect(dubai.nstSync.diffMinutesFromNst).toBe(-105);
    expect(dubai.nstSync.sunriseNst).toBeTruthy();
    expect(dubai.nstSync.abhijitNst).toBeTruthy();
    expect(dubai.nstSync.ritualSyncNoteNe).toBeTruthy();

    expect(ny.nstSync.localUtcLabel).toBe('UTC-04:00');
    expect(ny.nstSync.diffMinutesFromNst).toBe(-585);
    expect(ny.sunrise).not.toBe(ny.nstSync.sunriseNst);
  });

  it('converts times accurately between Nepal Standard Time and international zones including day shifts', () => {
    const baseDate = new Date('2026-08-07T12:00:00Z');

    // 07:15 AM NST (+5.75) -> Dubai (+4.0): 1h45m earlier = 05:30 AM same day
    const dubaiMorning = convertTimeBetweenZones('07:15 AM', NEPAL_STD_TZ_HOURS, 4.0, baseDate);
    expect(dubaiMorning.formattedEn).toBe('05:30 AM');
    expect(dubaiMorning.dayShift).toBe(0);

    // 07:15 AM NST (+5.75) -> New York EDT (-4.0): 9h45m earlier = 09:30 PM previous day
    const nyPrevEvening = convertTimeBetweenZones('07:15 AM', NEPAL_STD_TZ_HOURS, -4.0, baseDate);
    expect(nyPrevEvening.formattedEn).toBe('09:30 PM (Prev Day)');
    expect(nyPrevEvening.dayShift).toBe(-1);
    expect(nyPrevEvening.targetDateIso).toBe('2026-08-06');

    // 10:30 PM NST (+5.75) -> Sydney (+10.0): 4h15m later = 02:45 AM next day
    const sydNextMorning = convertTimeBetweenZones('10:30 PM', NEPAL_STD_TZ_HOURS, 10.0, baseDate);
    expect(sydNextMorning.formattedEn).toBe('02:45 AM (Next Day)');
    expect(sydNextMorning.dayShift).toBe(1);
    expect(sydNextMorning.targetDateIso).toBe('2026-08-08');

    expect(formatTimeDiffFromNst(NEPAL_STD_TZ_HOURS).diffMinutes).toBe(0);
    expect(formatTimeDiffFromNst(10).diffMinutes).toBe(255);
  });

  it('computes exact-moment live Tithi and wall-clock BS date when exactMoment=true', () => {
    // 2026-11-20T00:45:00Z = 06:30 NST (Shukla Dashami ending at ~07:31 AM NST)
    const morning = getAstronomicalPanchang(new Date('2026-11-20T00:45:00Z'), 'Kathmandu', undefined, true);
    expect(morning.tithiNumber).toBe(10);
    expect(morning.tithi).toContain('दशमी');
    expect(morning.tithiEndsToday).toBe(true);
    expect(morning.bsDateStr).toBe('२०८३ मंसिर ४ गते');

    // 2026-11-20T13:38:50Z = 19:23:50 NST (Shukla Ekadashi prevailing; ends tomorrow morning)
    const evening = getAstronomicalPanchang(new Date('2026-11-20T13:38:50Z'), 'Kathmandu', undefined, true);
    expect(evening.tithiNumber).toBe(11);
    expect(evening.tithi).toContain('एकादशी');
    expect(evening.tithiEndsToday).toBe(false);
    expect(evening.bsDateStr).toBe('२०८३ मंसिर ४ गते');
    expect(evening.isExactMoment).toBe(true);

    // Legacy sunrise mode (exactMoment=false) retains sunrise Tithi behavior
    const legacy = getAstronomicalPanchang(new Date('2026-11-20T13:38:50Z'), 'Kathmandu');
    expect(legacy.tithiNumber).toBe(10);
  });
});

// --- rashifalPeriodDistinctness.test.ts ---
describe('getLiveDailyRashifal (Distinct Daily / Weekly / Monthly / Yearly)', () => {
  it('produces strictly distinct predictions, period labels, transit summaries, timelines, and remedies across all 4 periods in Nepali and English', () => {
    const targetDate = new Date('2026-12-30T06:00:00Z');
    const periods = ['daily', 'weekly', 'monthly', 'yearly'] as const;

    for (const lang of ['ne', 'en'] as const) {
      const byPeriod = periods.map((p) => getLiveDailyRashifal(targetDate, p, lang));

      for (const list of byPeriod) {
        expect(list).toHaveLength(12);
      }

      // Check every single Rashi (0..11) differs across all 4 periods
      for (let i = 0; i < 12; i++) {
        const preds = new Set(byPeriod.map((list) => list[i].prediction));
        const labels = new Set(byPeriod.map((list) => list[i].periodLabel));
        const summaries = new Set(byPeriod.map((list) => list[i].transitSummary));
        const remedies = new Set(byPeriod.map((list) => list[i].remedy));
        const timelines = new Set(
          byPeriod.map((list) => JSON.stringify(list[i].timeline || []))
        );

        expect(preds.size).toBe(4);
        expect(labels.size).toBe(4);
        expect(summaries.size).toBe(4);
        expect(remedies.size).toBe(4);
        expect(timelines.size).toBe(4);
        for (const list of byPeriod) {
          expect(list[i].prediction).not.toContain('undefined');
          expect(list[i].transitSummary).toBeTruthy();
          expect(list[i].focusLabel).toBeTruthy();
          expect(list[i].focusHighlight).toBeTruthy();
          expect(list[i].cautionNote).toBeTruthy();
          expect((list[i].timeline || []).length).toBeGreaterThanOrEqual(2);
        }
      }
    }
  });

  it('gives distinct daily predictions for all 12 signs in both Nepali and English', () => {
    const targetDate = new Date('2026-12-30T06:00:00Z');
    for (const lang of ['ne', 'en'] as const) {
      const daily = getLiveDailyRashifal(targetDate, 'daily', lang);
      const uniquePredictions = new Set(daily.map((r) => r.prediction));
      expect(uniquePredictions.size).toBe(12);
    }
  });

  it('changes forecasts dynamically when advancing day, week, month, or year (including BS year label)', () => {
    const base = new Date('2026-12-30T06:00:00Z');
    const nextDay = new Date('2027-01-01T06:00:00Z'); // +2 days so Moon changes sign cleanly
    const nextWeek = new Date('2027-01-07T06:00:00Z');
    const nextMonth = new Date('2027-02-01T06:00:00Z');
    const nextYear = new Date('2027-12-30T06:00:00Z');

    const d1 = getLiveDailyRashifal(base, 'daily', 'ne');
    const d2 = getLiveDailyRashifal(nextDay, 'daily', 'ne');
    expect(d1.some((r, idx) => r.prediction !== d2[idx].prediction)).toBe(true);

    const w1 = getLiveDailyRashifal(base, 'weekly', 'ne');
    const w2 = getLiveDailyRashifal(nextWeek, 'weekly', 'ne');
    expect(w1[0].periodLabel).not.toBe(w2[0].periodLabel);
    expect(w1.some((r, idx) => r.prediction !== w2[idx].prediction)).toBe(true);

    const m1 = getLiveDailyRashifal(base, 'monthly', 'ne');
    const m2 = getLiveDailyRashifal(nextMonth, 'monthly', 'ne');
    expect(m1[0].periodLabel).not.toBe(m2[0].periodLabel);
    expect(m1.some((r, idx) => r.prediction !== m2[idx].prediction)).toBe(true);

    const y1 = getLiveDailyRashifal(base, 'yearly', 'ne');
    const y2 = getLiveDailyRashifal(nextYear, 'yearly', 'ne');
    expect(y1[0].periodLabel).toContain('२०८३');
    expect(y2[0].periodLabel).toContain('२०८४');
    expect(y2[0].prediction).not.toContain('२०८३');
    expect(y1.some((r, idx) => r.transitSummary !== y2[idx].transitSummary)).toBe(true);
  });

  it('enforces progressive detail depth (daily < weekly < monthly < yearly) and strictly distinct Disha Shool-safe Vedic directions for all 12 signs', () => {
    const targetDate = new Date('2026-12-30T06:00:00Z');
    const p = getAstronomicalPanchang(targetDate);

    for (const lang of ['ne', 'en'] as const) {
      const daily = getLiveDailyRashifal(targetDate, 'daily', lang);
      const weekly = getLiveDailyRashifal(targetDate, 'weekly', lang);
      const monthly = getLiveDailyRashifal(targetDate, 'monthly', lang);
      const yearly = getLiveDailyRashifal(targetDate, 'yearly', lang);

      for (let i = 0; i < 12; i++) {
        // Strict progressive depth hierarchy
        expect(daily[i].prediction.length).toBeLessThan(weekly[i].prediction.length);
        expect(weekly[i].prediction.length).toBeLessThan(monthly[i].prediction.length);
        expect(monthly[i].prediction.length).toBeLessThan(yearly[i].prediction.length);

        // Structured deep sections scale up strictly
        expect(daily[i].deepSections?.length ?? 0).toBe(0);
        expect(weekly[i].deepSections?.length).toBe(1);
        expect(monthly[i].deepSections?.length).toBe(3);
        expect(yearly[i].deepSections?.length).toBe(5);

        // Timelines scale for monthly & yearly (4 weeks / 4 quarters)
        expect(monthly[i].timeline?.length).toBe(4);
        expect(yearly[i].timeline?.length).toBe(4);

        // All 4 periods MUST have strictly distinct lucky directions with Vedic explanation
        const dirs = [
          daily[i].luckyDirection,
          weekly[i].luckyDirection,
          monthly[i].luckyDirection,
          yearly[i].luckyDirection,
        ];
        expect(new Set(dirs).size).toBe(4);
        expect(daily[i].directionReason).toBeTruthy();
        expect(weekly[i].directionReason).toBeTruthy();
        expect(monthly[i].directionReason).toBeTruthy();
        expect(yearly[i].directionReason).toBeTruthy();

        // Daily lucky direction must never clash with today's Disha Shool
        if (lang === 'ne') {
          expect(p.dishaShool.includes(daily[i].luckyDirection!)).toBe(false);
        }
      }
    }
  });
});

// --- sankalpaEngine.test.ts ---
describe('Vedic Brihat, Nitya & Sankshipta Sankalpa Engine', () => {
  it('converts all 30 Tithi numbers accurately to Sanskrit Saptami-Vibhakti locative forms', () => {
    expect(getSanskritTithiLocative(1)).toBe('प्रतिपदि');
    expect(getSanskritTithiLocative(7)).toBe('सप्तम्याम्');
    expect(getSanskritTithiLocative(8)).toBe('अष्टम्याम्');
    expect(getSanskritTithiLocative(11)).toBe('एकादश्याम्');
    expect(getSanskritTithiLocative(15)).toBe('पौर्णमास्याम्');
    expect(getSanskritTithiLocative(22)).toBe('सप्तम्याम्');
    expect(getSanskritTithiLocative(30)).toBe('अमावास्यायाम्');

    expect(getNextTithiNumber(7)).toBe(8);
    expect(getNextTithiNumber(30)).toBe(1);
  });

  it('extracts base Rashi names and Sanskrit Vara stems cleanly', () => {
    expect(extractBaseRashiName('तुला (Libra)')).toBe('तुला');
    expect(extractBaseRashiName('सिंह (Leo) · वक्री')).toBe('सिंह');
    expect(extractBaseRashiName('मकर (Capricorn)')).toBe('मकर');

    expect(getSanskritVaraStem('सोमबार (सोमवासर)')).toBe('सोम');
    expect(getSanskritVaraStem('मङ्गलबार')).toBe('भौम');
    expect(getSanskritVaraStem('बिहीबार')).toBe('गुरु');
    expect(getSanskritVaraStem('शनिबार')).toBe('शनि');
  });

  it('auto-populates live Panchang fields into the complete Nepal Brihat Sankalpa text', () => {
    const panchang = getAstronomicalPanchang(new Date(2026, 10, 16, 12, 0, 0), 'Sankhuwasabha');
    const input = createDefaultSankalpaInput();
    input.provinceNe = 'कोशी';
    input.mandalaNe = 'संखुवासभा';
    input.gramaNe = 'खाँदबारी';
    input.kshetraNe = 'तुम्लिङटार';
    input.gotra = 'कश्यप';
    input.yajamanaName = 'रामप्रसाद';
    input.titleSuffix = 'शर्मणोहं';
    input.karishyeForm = 'अहं करिष्ये';
    input.tithiJoinMode = 'tadupari';

    const { fullText, fields, deshaClause } = buildSankalpaText(panchang, input);

    expect(deshaClause).toContain('नेपालदेशान्तर्गत कोशी प्रदेशे संखुवासभा मण्डले खाँदबारी ग्रामान्तर्गत तुम्लिङटार क्षेत्रे');
    expect(fullText).toContain('हरि ॐ तत्सत् तत्सत् तत्सत् विष्णुः विष्णुः विष्णुः');
    expect(fullText).toContain('मुक्तिनाथ स्वर्गद्वारी पुलस्त्य वराहक्षेत्रादि');
    expect(fullText).toContain('ने मुनिना पालिते');
    expect(fullText).toContain(`${fields.samvatsara} नाम्नि सम्वत्सरे`);
    expect(fullText).toContain(`${fields.sunRashi}राशिस्थिते श्रीसूर्ये`);
    expect(fullText).toContain(`${fields.guruRashi}राशिस्थिते देवगुरौ`);
    expect(fullText).toContain(`${fields.moonRashi}राशिस्थिते चन्द्रमसि`);
    expect(fullText).toContain('तदनन्तरम् (तदुपरि)');
    expect(fullText).toContain('कश्यप गोत्रोत्पन्नस्य यजुर्वेदाध्यायी रामप्रसाद-शर्मणोहं');
    expect(fullText).toContain('दुर्गासप्तशती');
    expect(fullText).toContain('अहं करिष्ये ।');
    expect(fullText).toContain('तन्मे मनः शिवसङ्कल्पमस्तु ॥');
  });

  it('inserts nearby rivers, temples, Devi-Devata, and other landmarks as distinct color-coded segments', () => {
    const panchang = getAstronomicalPanchang(new Date(2026, 10, 16, 12, 0, 0), 'Sankhuwasabha');
    const input = createDefaultSankalpaInput();
    input.nearbyRivers = ['अरुण नदी', 'सभाखोला', 'अरुण नदी']; // includes duplicate
    input.nearbyTemples = ['मनकामना मन्दिर', 'हलेसी महादेव'];
    input.nearbyDeities = ['जालपादेवी', 'कुलदेवता'];
    input.nearbyOthers = ['मकालु हिमशैल'];

    const { fullText, segments, addedSummary } = buildSankalpaText(panchang, input);

    expect(addedSummary.rivers).toEqual(['अरुण नदी', 'सभाखोला']);
    expect(addedSummary.temples).toEqual(['मनकामना मन्दिर', 'हलेसी महादेव']);
    expect(addedSummary.deities).toEqual(['जालपादेवी', 'कुलदेवता']);
    expect(addedSummary.others).toEqual(['मकालु हिमशैल']);
    expect(addedSummary.totalAddedCount).toBe(7);

    // Ensure fullText exactly matches joined segments
    expect(segments.map((s) => s.text).join('')).toBe(fullText);

    // Ensure distinct segment kinds exist for color-coded UI rendering
    const riverSeg = segments.find((s) => s.kind === 'addedRiver');
    const templeSeg = segments.find((s) => s.kind === 'addedTemple');
    const deitySegs = segments.filter((s) => s.kind === 'addedDeity');
    const otherSeg = segments.find((s) => s.kind === 'addedOther');

    expect(riverSeg?.text).toBe('अरुण नदी, सभाखोला');
    expect(templeSeg?.text).toBe('मनकामना मन्दिर, हलेसी महादेव');
    expect(deitySegs.length).toBe(2); // appears in Shaktipeeth/Sthan Devata clause AND Pritaye clause
    expect(deitySegs[0].text).toBe('जालपादेवी, कुलदेवता');
    expect(otherSeg?.text).toContain('मकालु हिमशैल');
  });

  it('supports abroad location formatting, normalization, and compact Nitya Sankalpa with nearby items', () => {
    expect(normalizeAddedItems([' अरुण ', '', 'अरुण', 'वरुण'])).toEqual(['अरुण', 'वरुण']);
    expect(getLocalSacredSuggestions('कोशी', 'संखुवासभा').rivers).toContain('अरुण नदी');

    const panchang = getAstronomicalPanchang(new Date(2026, 10, 16, 12, 0, 0), 'Sydney');
    const input = createDefaultSankalpaInput();
    input.mode = 'nitya';
    input.deshaScope = 'abroad';
    input.countryNe = 'अष्ट्रेलिया';
    input.mandalaNe = 'सिड्नी';
    input.gramaNe = 'प्यारामट्टा';
    input.kshetraNe = 'मन्दिर';
    input.gotra = 'भारद्वाज';
    input.yajamanaName = 'सीता';
    input.titleSuffix = 'देव्याहं';
    input.karishyeForm = 'वयं करिष्यामहे';
    input.nearbyRivers = ['प्यारामट्टा नदी'];
    input.nearbyTemples = ['श्रीराम मन्दिर'];
    input.nearbyDeities = ['कुलदेवता'];

    const { fullText, segments, deshaClause } = buildSankalpaText(panchang, input);
    expect(deshaClause).toContain('अष्ट्रेलिया देशान्तर्गत सिड्नी मण्डले प्यारामट्टा ग्रामान्तर्गत मन्दिर क्षेत्रे');
    expect(fullText).toContain('भारद्वाज गोत्रोत्पन्नस्य');
    expect(fullText).toContain('सीता-देव्याहं');
    expect(fullText).toContain('वयं करिष्यामहे ।');
    expect(fullText).not.toContain('श्रीमद्भागवत पाठ कर्मणि');
    expect(segments.some((s) => s.kind === 'addedRiver')).toBe(true);
    expect(segments.some((s) => s.kind === 'addedTemple')).toBe(true);
    expect(segments.some((s) => s.kind === 'addedDeity')).toBe(true);
  });

  it('supports Sankshipta Sankalpa format with 26 Karma presets and unlimited + multi-karma chaining', () => {
    expect(SANKSHIPTA_KARMA_PRESETS.length).toBe(26);
    expect(SANKSHIPTA_KARMA_PRESETS[0]).toBe(KARMA_EMPTY_PLACEHOLDER);
    expect(SANKSHIPTA_KARMA_PRESETS).toContain('श्रीकृष्णपूजनं');
    expect(SANKSHIPTA_KARMA_PRESETS).toContain('दीपकलशगणेशादिपूजनं');
    expect(SANKSHIPTA_KARMA_PRESETS).toContain('व्रतपूजनं');

    expect(normalizeKarmaItems([KARMA_EMPTY_PLACEHOLDER, 'श्रीगणेशपूजनं', 'श्रीगणेशपूजनं', 'हवनकर्म'])).toEqual([
      'श्रीगणेशपूजनं',
      'हवनकर्म',
    ]);
    expect(formatMultiKarmaPhrase([])).toBe('(अमुक) पूजनं');
    expect(formatMultiKarmaPhrase(['श्रीकृष्णपूजनं'])).toBe('श्रीकृष्णपूजनं');
    expect(formatMultiKarmaPhrase(['श्रीगणेशपूजनं', 'नवग्रहपूजनं'])).toBe('श्रीगणेशपूजनं नवग्रहपूजनं च');
    expect(
      formatMultiKarmaPhrase(['श्रीगणेशपूजनं', 'नवग्रहपूजनं', 'सत्यनारायणपूजनं', 'हवनकर्म'])
    ).toBe('श्रीगणेशपूजनं, नवग्रहपूजनं, सत्यनारायणपूजनं, हवनकर्म च');

    const panchang = getAstronomicalPanchang(new Date(2026, 10, 16, 12, 0, 0), 'Sankhuwasabha');

    // Default Amuka placeholders + single Karma
    const defaultInput = createDefaultSankalpaInput();
    defaultInput.mode = 'sankshipta';
    defaultInput.selectedKarmas = ['श्रीकृष्णपूजनं'];

    const defaultRes = buildSankalpaText(panchang, defaultInput);
    expect(defaultRes.fullText).toContain('हरिः ॐ तत्सत् ३ ॐ विष्णुः ३');
    expect(defaultRes.fullText).toContain('बौद्धावतारे तस्य प्रथमचरणे भूर्लोके जम्बूद्वीपे भारतवर्षे भरतखण्डे आर्यावर्ते, हिमवत्खण्डे नेपालदेशे पशुपतेः, गुह्यकाल्याश्च समीपे अमुक स्थाने इह पुण्यभूमौ षष्टिसंवत्सराणां मध्ये');
    expect(defaultRes.fullText).toContain('राशिस्थिते चन्द्रमसि,');
    expect(defaultRes.fullText).toContain('राशी स्थिते श्रीसूर्ये,');
    expect(defaultRes.fullText).toContain('राशी स्थिते देवगुरौ, अन्येषु शेषेषु ग्रहेषु यथायथाराशिस्थितेषु सत्सु');
    expect(defaultRes.fullText).toContain('(अमुक) गोत्रः/गोत्रा, (अमुक) प्रवरः/प्रवरा (अमुक) शर्माहं/वर्माहं/गुप्तोऽहं/देव्यहं');
    expect(defaultRes.fullText).toContain('सकलपापक्षयपूर्वकं श्रीपरमेश्वरप्रीतये श्रीकृष्णपूजनं अहं करिष्ये ।');

    // Personalized Gotra, Pravara, Location, and 5 stacked Karmas
    const customInput = createDefaultSankalpaInput();
    customInput.mode = 'sankshipta';
    customInput.provinceNe = 'कोशी';
    customInput.mandalaNe = 'संखुवासभा';
    customInput.gramaNe = 'खाँदबारी';
    customInput.gotra = 'कश्यप';
    customInput.pravara = 'कश्यप, अवत्सार, नैध्रुव';
    customInput.yajamanaName = 'हरिप्रसाद';
    customInput.titleSuffix = 'शर्मणोहं';
    customInput.selectedKarmas = [
      'दीपकलशगणेशादिपूजनं',
      'नवग्रहपूजनं',
      'सत्यनारायणपूजनं',
      'हवनकर्म',
      'वास्तुशान्तिपूजनं',
    ];

    const customRes = buildSankalpaText(panchang, customInput);
    expect(customRes.segments.map((s) => s.text).join('')).toBe(customRes.fullText);
    expect(customRes.fullText).toContain('कोशी प्रदेशे संखुवासभा मण्डले खाँदबारी ग्रामे स्थाने');
    expect(customRes.fullText).toContain('कश्यप गोत्रः, कश्यप, अवत्सार, नैध्रुव प्रवरः हरिप्रसाद शर्माहं');
    expect(customRes.fullText).toContain(
      'दीपकलशगणेशादिपूजनं, नवग्रहपूजनं, सत्यनारायणपूजनं, हवनकर्म, वास्तुशान्तिपूजनं च अहं करिष्ये ।'
    );
  });

  it('supports Pratijna Sankalpa mode with live Panchang, Nepal Palika/Janapada, Gotra/Pravara, and Karma sync', () => {
    const panchang = getAstronomicalPanchang(new Date(2026, 10, 16, 12, 0, 0), 'Sankhuwasabha');
    const input = createDefaultSankalpaInput();
    input.mode = 'pratijna';
    input.provinceNe = 'कोशी';
    input.mandalaNe = 'संखुवासभा';
    input.gramaNe = 'खाँदबारी';
    input.kshetraNe = 'तुम्लिङटार';
    input.gotra = 'कश्यप';
    input.pravara = 'कश्यप, अवत्सार, नैध्रुव';
    input.yajamanaName = 'रामप्रसाद';
    input.ishtaDevata = 'श्रीसाम्बसदाशिव';
    input.nearbyRivers = ['अरुण नदी'];
    input.selectedKarmas = ['रुद्राभिषेकं', 'हवनकर्म'];

    const res = buildSankalpaText(panchang, input);
    expect(res.segments.map((s) => s.text).join('')).toBe(res.fullText);
    expect(res.fullText).toContain('सगरमाथा-गौरीशङ्कराद्यधिष्ठित-हिमालयस्य दक्षिणपार्श्वे नेपालदेशे');
    expect(res.fullText).toContain('कोशी प्रदेशे, संखुवासभा जनपदे, खाँदबारी ग्रामपालिकायां/नगरपालिकायां तुम्लिङटार नगरे/ग्रामे');
    expect(res.fullText).toContain('अरुण नदी नदीतटे/सन्निधौ');
    expect(res.fullText).toContain(`${res.fields.samvatsara} नाम्नि संवत्सरे`);
    expect(res.fullText).toContain('कश्यप गोत्रः, कश्यप, अवत्सार, नैध्रुव प्रवरः');
    expect(res.fullText).toContain('रामप्रसाद नामा अहं सपत्नीकः सपरिवारः अहं');
    expect(res.fullText).toContain('श्रीसाम्बसदाशिव देवताप्रीतये');
    expect(res.fullText).toContain('रुद्राभिषेकं हवनकर्म च ब्राह्मणद्वारा कारयिष्ये/करिष्ये ।');
    expect(res.fullText).toContain('दीपकलशगणेशादीनां पूजनं ब्राह्मणवरणं पुण्याहवाचनञ्च करिष्ये ।');
  });

  it('auto-fills live Tithi/Miti, Panchang, location, and Yajamana fields across all Puja Sankalpa formats with high-contrast segment kinds', () => {
    const panchang = getAstronomicalPanchang(new Date(2026, 10, 16, 12, 0, 0), 'Kathmandu');
    const location = resolvePanchangLocation('Kathmandu');
    const fields = extractPanchangSankalpaFields(panchang);
    const profile = createDefaultSankalpaInput(location);
    profile.gotra = 'भारद्वाज';
    profile.pravara = 'त्र्यार्षेय';
    profile.yajamanaName = 'श्यामप्रसाद';
    profile.kshetraNe = 'पशुपति क्षेत्र';
    profile.nearbyRivers = ['बागमती नदी'];

    // 1. Rudri / Naga / Vastu Sankalpa template
    const rudriSankalpa =
      'नेपालदेशे (अमुक) स्थाने (अमुक) नगरे/ग्रामे (अमुक) नदीतटे/सन्निधौ (अमुक) नाम्नि संवत्सरे श्रीसूर्ये (अमुकायने) (अमुक) ऋतौ (अमुक) मासे (अमुक) पक्षे (अमुक) तिथौ (अमुक) वासरे (अमुक) नक्षत्रे (अमुक) योगे (अमुक) करणे (अमुक) राशिस्थिते श्रीसूर्ये (अमुक) राशिस्थिते देवगुरौ (अमुक) राशिस्थिते चन्द्रमसि, (अमुक) गोत्रः/गोत्रा (अमुक) प्रवरः/प्रवरा (अमुक) नामा/नाम्नी अहं करिष्ये ॥';
    const rudriSegments = resolveLiveSankalpaBlockSegments(rudriSankalpa, panchang, profile, location);
    const rudriResolved = resolveLiveSankalpaBlockText(rudriSankalpa, panchang, profile, location);

    expect(rudriSegments.map((s) => s.text).join('')).toBe(rudriResolved);
    expect(rudriResolved).not.toContain('अमुक');
    expect(rudriResolved).toContain(fields.samvatsara);
    expect(rudriResolved).toContain(fields.chandraMasa);
    expect(rudriResolved).toContain(fields.sunRashi);
    expect(rudriResolved).toContain('पशुपति क्षेत्र नगरे/ग्रामे');
    expect(rudriResolved).toContain('बागमती नदी नदीतटे/सन्निधौ');
    expect(rudriResolved).toContain('भारद्वाज गोत्रः');
    expect(rudriResolved).toContain('त्र्यार्षेय प्रवरः');
    expect(rudriResolved).toContain('श्यामप्रसाद नामा');
    expect(rudriSegments.some((s) => s.kind === 'panchang')).toBe(true);
    expect(rudriSegments.some((s) => s.kind === 'desha')).toBe(true);
    expect(rudriSegments.some((s) => s.kind === 'yajamana')).toBe(true);
    expect(rudriSegments.some((s) => s.kind === 'addedRiver')).toBe(true);

    // 2. Durga Saptashati planetary + Samvatsara Sankalpa template
    const saptashatiSankalpa =
      'यथानामसंवत्सरे अमुकायने अमुकमासे अमुकपक्षे अमुकतिथौ अमुकवासरान्वितायाम् अमुकनक्षत्रे शुभे योगे शुभकरणे अमुकामुकराशिस्थितेषु चन्द्रभौमबुधगुरुशुक्रशनिषु अमुकराशिस्थिते सूर्ये अमुकगोत्रोत्पन्नः अमुकशर्माहं करिष्ये ।';
    const chandiResolved = resolveLiveSankalpaBlockText(saptashatiSankalpa, panchang, profile, location);
    expect(chandiResolved).not.toContain('अमुक');
    expect(chandiResolved).not.toContain('यथानामसंवत्सरे');
    expect(chandiResolved).toContain(`${fields.moonRashi}–`);
    expect(chandiResolved).toContain(`${fields.sunRashi}राशिस्थिते सूर्ये`);
    expect(chandiResolved).toContain('भारद्वाज गोत्रोत्पन्नः');
    expect(chandiResolved).toContain('श्यामप्रसाद शर्माहं');

    // 3. Agnisthapana / Saptah Mandap abbreviated Desha-Kala + Sandhi Gotra/Name
    const mandapSankalpa =
      'ॐ तत्सत् ॐ विष्णुरित्यादि देशकालौ स्मृत्वा अद्येहामुकगोत्रस्यामुकशर्मणो मम गृहे अद्येह अमुकगोत्रः अमुकशर्मा अहं दक्षिणां (अमुक) शर्मणे सम्प्रददे ।';
    const mandapSegments = resolveLiveSankalpaBlockSegments(mandapSankalpa, panchang, profile, location);
    const mandapResolved = mandapSegments.map((s) => s.text).join('');
    expect(mandapResolved).toContain(fields.samvatsara);
    expect(mandapResolved).toContain('भारद्वाज गोत्रस्य श्यामप्रसाद शर्मणो');
    expect(mandapResolved).toContain('भारद्वाज गोत्रः श्यामप्रसाद शर्माहं');
    // Acharya recipient stays visibly highlighted as unfilled for priest to speak live
    expect(mandapSegments.some((s) => s.kind === 'unfilled' && s.text.includes('अमुक'))).toBe(true);
  });

  it('recognizes Devanagari tithiEndApprox transitions and resolves exact-moment live Tithi without stale sunrise Tithi', () => {
    // 1. Exact-moment evening on 2026-11-20 (19:23 NST): Ekadashi prevails and does NOT change again today
    const eveningPanchang = getAstronomicalPanchang(new Date('2026-11-20T13:38:50Z'), 'Kathmandu', undefined, true);
    const eveningFields = extractPanchangSankalpaFields(eveningPanchang);
    expect(eveningFields.currentTithiLoc).toBe('एकादश्याम्');
    expect(eveningFields.hasSameDayTithiChange).toBe(false);
    expect(eveningFields.tithiPhrase).toBe('एकादश्याम्');

    const eveningInput = createDefaultSankalpaInput();
    eveningInput.tithiJoinMode = 'auto';
    const eveningSankalpa = buildSankalpaText(eveningPanchang, eveningInput);
    expect(eveningSankalpa.fullText).toContain('एकादश्याम् शुभपुण्यतिथौ');
    expect(eveningSankalpa.fullText).not.toContain('दशम्याम्');
    expect(eveningSankalpa.fullText).not.toContain('तदुपरि');

    // 2. Exact-moment morning on 2026-11-20 (06:30 NST): Dashami ends at 07:31 AM -> auto tadupari Ekadashi
    const morningPanchang = getAstronomicalPanchang(new Date('2026-11-20T00:45:00Z'), 'Kathmandu', undefined, true);
    const morningFields = extractPanchangSankalpaFields(morningPanchang);
    expect(morningFields.currentTithiLoc).toBe('दशम्याम्');
    expect(morningFields.hasSameDayTithiChange).toBe(true);
    expect(morningFields.tithiPhrase).toBe('दशम्याम् तदनन्तरम् (तदुपरि) एकादश्याम्');

    const morningInput = createDefaultSankalpaInput();
    morningInput.tithiJoinMode = 'auto';
    const morningSankalpa = buildSankalpaText(morningPanchang, morningInput);
    expect(morningSankalpa.fullText).toContain('दशम्याम् तदनन्तरम् (तदुपरि) एकादश्याम् शुभपुण्यतिथौ');

    // 3. Fallback when tithiEndsToday is undefined but tithiEndApprox uses Devanagari digits
    const syntheticMorning = { ...morningPanchang, tithiEndsToday: undefined, tithiEndApprox: '०७:३१ (०७:३१ AM)' };
    expect(extractPanchangSankalpaFields(syntheticMorning).hasSameDayTithiChange).toBe(true);
  });

  it('computes accurate Purnimanta Chandramasa from New Moons (Dec 27, 2026 is पौष, not माघ)', () => {
    const dec27 = getAstronomicalPanchang(new Date('2026-12-27T15:57:00Z'), 'Kathmandu', undefined, true);
    expect(dec27.solarMasa).toBe('पौष');
    expect(dec27.chandraMasa).toBe('पौष');
    const dec27Sankalpa = buildSankalpaText(dec27, createDefaultSankalpaInput());
    expect(dec27Sankalpa.fullText).toContain('सौरेण पौष मासे चान्द्रेण पौष कृष्णपक्षे');
    expect(dec27Sankalpa.fullText).not.toContain('चान्द्रेण माघ');

    // After Pausha Purnima (2027-01-22), Purnimanta Krishna Paksha becomes माघ
    const jan25 = getAstronomicalPanchang(new Date('2027-01-25T06:00:00Z'), 'Kathmandu', undefined, true);
    expect(jan25.chandraMasa).toBe('माघ');

    // Haribodhini Ekadashi period (2026-11-20) is कार्तिक शुक्ल पक्ष, not मार्गशीर्ष
    const nov20 = getAstronomicalPanchang(new Date('2026-11-20T06:00:00Z'), 'Kathmandu', undefined, true);
    expect(nov20.chandraMasa).toBe('कार्तिक');
  });
});

// --- vastuEngine.test.ts ---
describe('Vedic Vastu Shastra Engine', () => {
  it('1. Includes all requested tanks, toilet, staircase, study room, guest room, and other household spaces', () => {
    const ids = new Set(VASTU_ROOMS.map((r) => r.id));
    expect(ids.has('underground_tank')).toBe(true);
    expect(ids.has('overhead_tank')).toBe(true);
    expect(ids.has('septic_tank')).toBe(true);
    expect(ids.has('toilet')).toBe(true);
    expect(ids.has('staircase')).toBe(true);
    expect(ids.has('study')).toBe(true);
    expect(ids.has('guest_room')).toBe(true);
    expect(ids.has('dining')).toBe(true);
    expect(ids.has('store')).toBe(true);
    expect(ids.has('parking')).toBe(true);
    expect(ids.has('kids_room')).toBe(true);
    expect(ids.has('balcony')).toBe(true);
    expect(ids.has('garden')).toBe(true);
    expect(VASTU_COMPASS_GRID.length).toBe(9);
  });

  it('2. Differentiates Underground Water Tank (NE/N/E best) vs Overhead Water Tank (SW/W/S best)', () => {
    const ugNE = analyzeVastuPlacement('underground_tank', 'NE', 'ne');
    expect(ugNE.status).toBe('favorable');

    const ugSW = analyzeVastuPlacement('underground_tank', 'SW', 'ne');
    expect(ugSW.status).toBe('unfavorable');
    expect(ugSW.doshaName).toContain('नैऋत्य');

    const ohSW = analyzeVastuPlacement('overhead_tank', 'SW', 'ne');
    expect(ohSW.status).toBe('favorable');

    const ohNE = analyzeVastuPlacement('overhead_tank', 'NE', 'ne');
    expect(ohNE.status).toBe('unfavorable');
  });

  it('3. Validates Septic Tank, Toilet, and Staircase rules properly', () => {
    const septicNW = analyzeVastuPlacement('septic_tank', 'NW', 'ne');
    expect(septicNW.status).toBe('favorable');

    const septicNE = analyzeVastuPlacement('septic_tank', 'NE', 'ne');
    expect(septicNE.status).toBe('unfavorable');
    expect(septicNE.doshaName).toContain('ईशान');

    const toiletNW = analyzeVastuPlacement('toilet', 'NW', 'ne');
    expect(toiletNW.status).toBe('favorable');

    const toiletNE = analyzeVastuPlacement('toilet', 'NE', 'ne');
    expect(toiletNE.status).toBe('unfavorable');

    const stairsSW = analyzeVastuPlacement('staircase', 'SW', 'ne');
    expect(stairsSW.status).toBe('favorable');

    const stairsCenter = analyzeVastuPlacement('staircase', 'Center', 'ne');
    expect(stairsCenter.status).toBe('unfavorable');
    expect(stairsCenter.doshaName).toContain('ब्रह्मस्थान');
  });

  it('4. Validates Study Room, Guest Room, Kitchen, Pooja & English localization', () => {
    const studyNE = analyzeVastuPlacement('study', 'NE', 'ne');
    expect(studyNE.status).toBe('favorable');

    const guestNW = analyzeVastuPlacement('guest_room', 'NW', 'ne');
    expect(guestNW.status).toBe('favorable');

    const guestSW = analyzeVastuPlacement('guest_room', 'SW', 'en');
    expect(guestSW.status).toBe('unfavorable');
    expect(guestSW.remedies.length).toBeGreaterThan(0);

    // Backward-compatible bathroom alias still works
    const bathAlias = analyzeVastuPlacement('bathroom', 'NW', 'ne');
    expect(bathAlias.status).toBe('favorable');
  });
});
