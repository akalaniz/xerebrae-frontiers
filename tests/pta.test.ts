import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import katex from 'katex';
import { hellingsDowns, hdMinimumAngle } from '../src/pta';
import facilities from '../data/facilities.json';
import sources from '../data/sources.json';

// Independent quadrature of tensor antenna patterns in the spherical polarization basis.
function skyOverlap(angle: number) {
  const theta = (angle * Math.PI) / 180,
    q = Math.cos(theta),
    s = Math.sin(theta);
  const nMu = 400,
    nPhi = 800;
  let sum = 0;
  for (let i = 0; i < nMu; i++) {
    const mu = -1 + ((i + 0.5) * 2) / nMu,
      t = Math.sqrt(1 - mu * mu);
    for (let j = 0; j < nPhi; j++) {
      const phi = ((j + 0.5) * 2 * Math.PI) / nPhi;
      const nu = q * mu + s * t * Math.cos(phi);
      const bTheta = s * mu * Math.cos(phi) - q * t,
        bPhi = -s * Math.sin(phi);
      sum += (0.5 * (1 - mu) * (bTheta * bTheta - bPhi * bPhi)) / (2 * (1 + nu));
    }
  }
  return (1.5 * sum) / (nMu * nPhi);
}
describe('Hellings–Downs physics', () => {
  it('distinguishes coincident directions from pulsar identity', () => {
    expect(hellingsDowns(0)).toBe(0.5);
    expect(hellingsDowns(0, true)).toBe(1);
    expect(hellingsDowns(1e-8)).toBeCloseTo(0.5, 12);
    expect(() => hellingsDowns(90, true)).toThrow();
  });
  it('reproduces the limiting values and stationary minimum', () => {
    expect(hellingsDowns(180)).toBe(0.25);
    expect(hellingsDowns(90)).toBeCloseTo(-0.1448603854, 9);
    expect(hdMinimumAngle).toBeCloseTo(82.48, 2);
    expect(hellingsDowns(hdMinimumAngle)).toBeCloseTo(0.5 - 1.5 * Math.exp(-5 / 6), 12);
    expect(hellingsDowns(hdMinimumAngle - 1)).toBeGreaterThan(hellingsDowns(hdMinimumAngle));
    expect(hellingsDowns(hdMinimumAngle + 1)).toBeGreaterThan(hellingsDowns(hdMinimumAngle));
  });
  it('agrees with an independent full-sky tensor-response integral', () => {
    for (const angle of [0, 30, 60, 90, 120, 180])
      expect(skyOverlap(angle)).toBeCloseTo(hellingsDowns(angle), 4);
  });
  it('rejects nonphysical angle input', () => {
    for (const angle of [-1, 181, NaN, Infinity]) expect(() => hellingsDowns(angle)).toThrow();
  });
  it('renders every displayed derivation equation without KaTeX errors', () => {
    for (const file of ['src/PtaDerivation.tsx', 'src/CorrelationExplorer.tsx']) {
      const content = readFileSync(file, 'utf8');
      const equations = [...content.matchAll(/String\.raw`([\s\S]*?)`/g)];
      expect(equations.length).toBeGreaterThan(1);
      for (const [, value] of equations)
        expect(() => katex.renderToString(value, { throwOnError: true })).not.toThrow();
    }
  });
});
describe('reviewed facility provenance', () => {
  it('resolves every field citation and preserves date semantics', () => {
    const ids = new Set(sources.map((s) => s.id));
    for (const f of facilities) {
      for (const fact of f.facts) {
        expect(ids.has(fact.source)).toBe(true);
        if (fact.basis === 'achieved' && fact.date) expect(fact.date <= f.reviewedAt!).toBe(true);
      }
      if (f.topic === 'telescopes') {
        expect(f.stage).not.toBe('Unknown');
        expect(f.facts.length).toBeGreaterThan(1);
        expect(f.environment).toMatch(/ground|space/);
      }
    }
  });
});
