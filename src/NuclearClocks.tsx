import { source } from './data';

const clocks = [
  {
    id: 'th-yb',
    label: 'Th / Yb⁺',
    scale: 3e-12,
    reference: 'Single Yb⁺ ion · ≈23 h',
    method: 'CaF₂ absorption lock · 20 s cycle',
    systematic:
      'No full uncertainty budget. Moving the beam shifted line centres by up to 1.7 kHz.',
    repeat: '≈5 × 10⁻¹³ between days after realignment.',
  },
  {
    id: 'th-ts1',
    label: 'Th / cavity',
    scale: 5e-13,
    reference: 'Silicon cavity via comb · ≈13,600 s',
    method: 'CaF₂ · optimized TS1 phototube',
    systematic:
      '185 Hz per line centre from temperature calibration. The instability estimate is in-loop.',
    repeat: 'Two crystals differed by (2.8 ± 0.6) × 10⁻¹³ in one apparatus.',
  },
];
function Paper({ id }: { id: string }) {
  const paper = source(id)!;
  return (
    <a href={paper.url} target="_blank" rel="noreferrer">
      {paper.name} ↗
    </a>
  );
}
export function NuclearClocks() {
  return (
    <section id="clocks" tabIndex={-1} className="surface clocks" aria-labelledby="clock-title">
      <div className="eyebrow green">
        Demonstrated precision instrument · searches and constraints
      </div>
      <h2 id="clock-title">Nuclear clocks & fundamental constants</h2>
      <p>
        A 148.4 nm laser probes the transition between the ground state and a long-lived excited
        state of the thorium-229 nucleus. Its small energy arises from nearly cancelling nuclear
        contributions. A slight change in the fine-structure constant α could therefore shift this
        frequency much more, fractionally, than an electronic clock frequency.
      </p>
      <div className="clock-grid">
        <figure>
          <h3>Does the dimensionless ratio R(t) drift or oscillate?</h3>
          <div className="clock-flow">
            <div>
              <b>²²⁹Th · nuclear</b>
              <b>⁸⁷Sr or Yb⁺ · electronic</b>
            </div>
            <span>→</span>
            <div>
              Frequency comb
              <strong>
                R(t) = ν<sub>Th</sub>(t) / ν<sub>ref</sub>(t)
              </strong>
            </div>
          </div>
          <figcaption>
            <Paper id="th-sr" /> measured R = 4.707072615078(5) against strontium-87 over two weeks
            in CaF₂ at 150 K. The team did not evaluate the full systematic uncertainty.
          </figcaption>
        </figure>
        <figure>
          <h3>Fractional instability · Allan deviation</h3>
          {[100, 1000].map((t) => (
            <div className="clock-set" key={t}>
              <span>τ = {t} s</span>
              <div>
                {clocks.map((c) => {
                  const y = c.scale / Math.sqrt(t);
                  return (
                    <div className="clock-bar" key={c.id}>
                      {c.label}
                      <div>
                        <i style={{ width: (100 * y) / 3e-13 + '%' }} />
                      </div>
                      {y.toExponential(1).replace('.0e', 'e').replace('e-', 'e−')}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
          <figcaption>
            Lower is steadier. Common linear scale. Values evaluate the published 1/√τ fits at the
            indicated averaging times. They do not measure absolute accuracy.
          </figcaption>
        </figure>
      </div>
      <table aria-label="Demonstrated thorium clock performance">
        <thead>
          <tr>
            {['Apparatus', 'Reference · run length', 'Systematic effects', 'Reproducibility'].map(
              (x) => (
                <th key={x}>{x}</th>
              ),
            )}
          </tr>
        </thead>
        <tbody>
          {clocks.map((c) => (
            <tr key={c.id}>
              <td>
                <Paper id={c.id} />
                <br />
                {c.method}
              </td>
              <td data-label="Reference · run length">{c.reference}</td>
              <td data-label="Systematic effects">{c.systematic}</td>
              <td data-label="Reproducibility">{c.repeat}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="clock-grid">
        <div>
          <h3>What did the search exclude?</h3>
          <p>
            <strong>No significant oscillation or established Standard Model discrepancy.</strong>{' '}
            The Th/Yb⁺ search covered ≈12 µHz–50 mHz (1/run length to 1/cycle). No peak crossed the
            global 5% false-alarm threshold. The authors set local 95% amplitude limits at each
            frequency.
          </p>
          <details>
            <summary>From frequency ratios to dark-matter couplings</summary>
            <p>
              For α varying alone, ΔR/R ≈ (K<sub>Th</sub> − K<sub>ref</sub>) Δα/α, where K = ∂ln
              ν/∂ln α. The authors used K<sub>Th</sub> = 10⁴ or 10⁵ and K<sub>Yb⁺</sub> ≈ 1. That
              factor of ten reflects nuclear modelling, separate from measurement noise.
            </p>
            <p>
              For an oscillating scalar field φ supplying most local dark matter, Δα/α = dₑ κφ in
              the paper’s convention. Divide the ratio amplitude limit by |ΔK| and the assumed
              dimensionless field amplitude κφ₀ to bound the photon coupling |dₑ| at mc² = hf.
              Separate scenarios constrain quark and gluon couplings. <Paper id="th-yb" />
            </p>
          </details>
        </div>
        <div>
          <h3>What would make a signal convincing?</h3>
          <p>
            Longer runs separate gradual drift from slow oscillations. Reducing laser and reference
            noise reveals weaker periodic signals. Monitoring temperature and fixing the beam
            position tests whether crystal shifts mimic either effect.
          </p>
          <p>
            Two groups independently locked lasers to thorium. A candidate signal would need to
            recur across laboratories with the expected reference dependence. Trapped thorium ions
            could test whether it survives outside a crystal.
          </p>
        </div>
      </div>
    </section>
  );
}
