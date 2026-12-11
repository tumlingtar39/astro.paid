import { describe, it, expect } from 'vitest';
import {
  lookupGotraInfo,
  detectNameRashi,
  calculateLagnaNavamsha,
  generateMahurPatrika,
} from '../utils/mahurLagnaEngine';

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

