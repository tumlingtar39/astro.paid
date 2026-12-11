import { describe, it, expect } from 'vitest';
import {
  GOTRAWALI_DATA,
  getGotraById,
  searchGotrawali,
} from '../data/gotrawaliData';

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
    expect(bhriguResults.length).toBeGreaterThanOrEqual(3);
    expect(bhriguResults.every((r) => r.entry.lineageGroup === 'bhrigu')).toBe(true);
  });
});
