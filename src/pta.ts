// Standard isotropic tensor overlap, with unit GW autocorrelation.
// Source: Taylor et al. (2022), Eq. 3; short-wavelength / incoherent-pulsar limit.
export function hellingsDowns(angleDegrees: number, samePulsar = false): number {
  if (!Number.isFinite(angleDegrees) || angleDegrees < 0 || angleDegrees > 180)
    throw new RangeError('Angular separation must be between 0 and 180 degrees.');
  if (samePulsar && angleDegrees !== 0)
    throw new RangeError('A pulsar has zero angular separation from itself.');
  const x = Math.sin((angleDegrees * Math.PI) / 360) ** 2;
  return 1.5 * (x === 0 ? 0 : x * Math.log(x)) - x / 4 + 0.5 + (samePulsar ? 0.5 : 0);
}
export const hdMinimumAngle = (Math.acos(1 - 2 * Math.exp(-5 / 6)) * 180) / Math.PI;
