import { useState } from 'react';
import { Cite, Formula } from './Evidence';
import { hellingsDowns, hdMinimumAngle } from './pta';

export function CorrelationExplorer() {
  const [angle, setAngle] = useState(90),
    [normalization, setNormalization] = useState('unit');
  const scale = normalization === 'unit' ? 1 : 2 / 3;
  const px = (a: number) => 60 + a * 2.7;
  const py = (g: number) => 295 - g * 230;
  const curve = Array.from({ length: 361 }, (_, i) => {
    const a = i / 2;
    return (i ? 'L' : 'M') + px(a).toFixed(2) + ' ' + py(scale * hellingsDowns(a)).toFixed(2);
  }).join(' ');
  const points = [
    ['Distinct pulsars, θ → 0°', 0, false],
    ['Minimum, 82.48°', hdMinimumAngle, false],
    ['Right angle, 90°', 90, false],
    ['Opposite sky, 180°', 180, false],
    ['Same pulsar, a = b', 0, true],
  ] as const;
  return (
    <section className="surface hd-explorer" id="pta-correlation">
      <span className="eyebrow violet">THEORETICAL EXPECTATION · NOT OBSERVATIONAL DATA</span>
      <h2>Angle on the sky predicts the correlation.</h2>
      <p>
        θ is the separation of two pulsar directions as seen from Earth. Γ is a dimensionless
        overlap factor for the gravitational-wave contribution to their timing covariance—not the
        raw Pearson correlation of noisy data.
      </p>
      <div className="pta-equation" tabIndex={0} role="region" aria-label="Hellings–Downs equation">
        <Formula
          value={String.raw`\Gamma_{ab}(\theta)=\frac32 x\ln x-\frac14x+\frac12+\frac12\delta_{ab}`}
        />
      </div>
      <div
        className="pta-equation"
        tabIndex={0}
        role="region"
        aria-label="Angular variable definition"
      >
        <Formula
          value={String.raw`x=\frac{1-\cos\theta}{2}=\sin^2\!\frac{\theta}{2},\qquad \lim_{x\to0^+}x\ln x=0`}
        />
      </div>
      <div className="hd-layout">
        <div>
          <figure className="hd-figure">
            <svg viewBox="0 0 600 365" role="img" aria-labelledby="hd-title hd-description">
              <title id="hd-title">Hellings–Downs angular correlation</title>
              <desc id="hd-description">
                The distinct-pulsar curve starts at one half, falls to minus 0.152 near 82.48
                degrees, and rises to one quarter at 180 degrees in the unit-autocorrelation
                convention. The same-pulsar value is a separate point at one. All values are
                multiplied by two thirds in the alternate convention.
              </desc>
              {[-0.2, 0, 0.25, 0.5, 0.75, 1].map((v) => (
                <g key={v}>
                  <line
                    x1="60"
                    x2="546"
                    y1={py(v)}
                    y2={py(v)}
                    stroke={v === 0 ? '#d9ac6e' : '#28364b'}
                    strokeDasharray={v === 0 ? '5 5' : undefined}
                  />
                  <text x="47" y={py(v) + 5} textAnchor="end">
                    {v}
                  </text>
                </g>
              ))}
              {[0, 30, 60, 90, 120, 150, 180].map((a) => (
                <g key={a}>
                  <line x1={px(a)} x2={px(a)} y1="50" y2="341" stroke="#28364b" />
                  <text x={px(a)} y="359" textAnchor="middle">
                    {a}°
                  </text>
                </g>
              ))}
              <text x="60" y="23">
                Γ · dimensionless
              </text>
              <path d={curve} fill="none" stroke="#bd9af5" strokeWidth="3" />
              <circle cx={px(0)} cy={py(scale)} r="5" fill="#f2c78c" />
              <text x="75" y={py(scale) + 5}>
                Same pulsar · {scale.toFixed(3)}
              </text>
              <circle cx={px(0)} cy={py(scale * 0.5)} r="4" fill="#bd9af5" />
              <text x="75" y={py(scale * 0.5) - 10}>
                Distinct-pulsar limit
              </text>
              <line
                x1={px(angle)}
                x2={px(angle)}
                y1={py(scale * hellingsDowns(angle))}
                y2="341"
                stroke="#78ddcc"
                strokeDasharray="4 4"
              />
              <circle
                cx={px(angle)}
                cy={py(scale * hellingsDowns(angle))}
                r="6"
                fill="#78ddcc"
                stroke="#0b1220"
                strokeWidth="2"
              />
            </svg>
            <figcaption>
              Angular separation θ [degrees] · violet: distinct pulsars · amber dot: autocorrelation
            </figcaption>
          </figure>
          <label className="angle-control" htmlFor="pta-angle">
            Pulsar separation{' '}
            <output aria-live="polite">
              {angle.toFixed(1)}° · Γ = {(scale * hellingsDowns(angle)).toFixed(3)}
            </output>
          </label>
          <input
            id="pta-angle"
            type="range"
            min="0"
            max="180"
            step="0.5"
            value={angle}
            onChange={(e) => setAngle(Number(e.target.value))}
          />
          <label className="normalization-control">
            Normalization
            <select
              aria-label="Normalization"
              value={normalization}
              onChange={(e) => setNormalization(e.target.value)}
            >
              <option value="unit">Unit autocorrelation (standard here)</option>
              <option value="two-thirds">Multiply Γ by 2/3</option>
            </select>
          </label>
        </div>
        <div className="hd-reading">
          <h3>Read the shape</h3>
          <p>
            <strong>Positive:</strong> the GW-induced residuals tend to vary together.{' '}
            <strong>Negative:</strong> they tend to vary oppositely. Neither describes attraction,
            repulsion or a binary orbit between these pulsars.
          </p>
          <table>
            <caption>Calculated reference values</caption>
            <thead>
              <tr>
                <th>Geometry</th>
                <th>Γ</th>
              </tr>
            </thead>
            <tbody>
              {points.map(([name, a, same]) => (
                <tr key={name}>
                  <td>{name}</td>
                  <td>{(scale * hellingsDowns(a, same)).toFixed(3)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            <strong>δₐᵦ is a Kronecker delta:</strong> 1 for the same pulsar, 0 for distinct
            pulsars. It is not a Dirac delta in sky angle. Two distinct pulsars approaching the same
            direction have cross-correlation ½ in the standard approximation, not 1.
          </p>
          <p>
            Multiplying the whole function by ⅔ gives the alternative ⅓ zero-angle cross-correlation
            convention and ⅔ autocorrelation. The associated spectral normalization must change
            consistently; the physics does not.
          </p>
        </div>
      </div>
      <Cite ids={['pta-hd-formula', 'pta-hd-derivation', 'pta-hd-original']} />
    </section>
  );
}
