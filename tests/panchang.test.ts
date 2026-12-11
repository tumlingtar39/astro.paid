import { describe, it, expect } from 'vitest';
import {
  convertTimeBetweenZones,
  formatTimeDiffFromNst,
  getAstronomicalPanchang,
  NEPAL_STD_TZ_HOURS,
  PANCHANG_77_DISTRICTS,
  PANCHANG_INTERNATIONAL_LOCATIONS,
  PANCHANG_PROVINCE_GROUPS,
  resolvePanchangLocation,
} from '../utils/panchang';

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

