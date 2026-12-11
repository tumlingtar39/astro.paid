import { describe, it, expect } from 'vitest';
import {
  calculateAshtakootGuna,
  matchKundalis,
  matchKundalisFromBirthDetails
} from '../utils/milanEngine';
import { KundaliInput } from '../types';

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
