// PDG fixed-target kinematics; energies in TeV, c = 1.
// Proton mass rounded to 0.938272 GeV; negligible at the displayed precision.
export const protonMassTeV = 0.000938272;
export const lhcComTeV = 13.6;
export const fccComTeV = 85;

/** Nucleon-pair COM estimate; E is total primary energy in EeV.
 * A > 1 uses the equal-energy-per-nucleon approximation (ignores binding/Fermi motion).
 */
export function fixedTargetComTeV(energyEeV: number, massNumber = 1): number {
  if (
    !Number.isFinite(energyEeV) ||
    !Number.isInteger(massNumber) ||
    massNumber < 1 ||
    (energyEeV * 1e6) / massNumber < protonMassTeV
  ) {
    throw new RangeError(
      'Require finite total energy per nucleon >= rest energy and integer A >= 1',
    );
  }
  return Math.sqrt(2 * protonMassTeV ** 2 + (2 * protonMassTeV * energyEeV * 1e6) / massNumber);
}

export function convertedError(energyEeV: number, minusEeV: number, plusEeV: number) {
  const central = fixedTargetComTeV(energyEeV);
  return {
    minus: central - fixedTargetComTeV(energyEeV - minusEeV),
    plus: fixedTargetComTeV(energyEeV + plusEeV) - central,
  };
}
