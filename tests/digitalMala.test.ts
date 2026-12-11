import { describe, expect, it } from 'vitest';
import {
  BEADS_PER_MALA,
  MALA_MATERIALS,
  computeDigitalMalaState,
  stepDigitalMala,
} from '../utils/digitalMala';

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
