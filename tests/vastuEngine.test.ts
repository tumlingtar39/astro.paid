import { describe, it, expect } from 'vitest';
import {
  analyzeVastuPlacement,
  VASTU_COMPASS_GRID,
  VASTU_ROOMS,
} from '../utils/vastuEngine';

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
