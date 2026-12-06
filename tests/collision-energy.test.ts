import { describe, it, expect } from 'vitest';
import { fixedTargetComTeV, convertedError, protonMassTeV } from '../src/collisionEnergy';

describe('fixed-target versus collider kinematics', () => {
  it('agrees with direct four-momentum invariants at moderate energy', () => {
    // Independent E_tot^2 - p_tot^2 calculation where numerical cancellation is mild.
    const energyTeV = 0.01;
    const momentum = Math.sqrt(energyTeV ** 2 - protonMassTeV ** 2);
    const invariant = Math.sqrt((energyTeV + protonMassTeV) ** 2 - momentum ** 2);
    expect(fixedTargetComTeV(energyTeV / 1e6)).toBeCloseTo(invariant, 12);
  });
  it('uses EeV-to-TeV units and yields ~50-57, not 750, times the LHC', () => {
    expect(fixedTargetComTeV(244)).toBeCloseTo(676.666, 2);
    expect(fixedTargetComTeV(320)).toBeCloseTo(774.915, 2);
    expect(fixedTargetComTeV(244) / 13.6).toBeCloseTo(49.75, 1);
  });
  it('reduces the per-nucleon collision energy for an iron primary', () => {
    expect(fixedTargetComTeV(244, 56)).toBeCloseTo(90.42, 1);
    expect(fixedTargetComTeV(320, 56)).toBeCloseTo(103.55, 1);
  });
  it('propagates asymmetric bounds without symmetrizing or combining errors', () => {
    const sys = convertedError(244, 76, 51);
    expect(sys.minus).toBeCloseTo(115.19, 1);
    expect(sys.plus).toBeCloseTo(67.36, 1);
    const symmetric = convertedError(320, 90, 90);
    expect(symmetric.minus).toBeGreaterThan(symmetric.plus);
  });
  it('rejects invalid energies and mass numbers', () => {
    for (const energy of [0, -1, NaN, Infinity]) expect(() => fixedTargetComTeV(energy)).toThrow();
    for (const a of [0, -1, 1.5, Infinity]) expect(() => fixedTargetComTeV(244, a)).toThrow();
  });
});
