import { curated } from './data';
import { Cite, Formula } from './Evidence';
import { fixedTargetComTeV, convertedError, lhcComTeV, fccComTeV } from './collisionEnergy';
import './collision-energy.css';

const rays = curated.events
  .filter((e) => e.kind === 'cosmic-ray')
  .slice()
  .reverse();
export const amaterasuCom = fixedTargetComTeV(
  curated.events.find((e) => e.id === 'ta-20210527')!.energy,
);

export function CollisionEnergyPlot() {
  const rows = [
    { name: 'LHC · achieved', energy: lhcComTeV, kind: 'achieved' },
    { name: 'FCC-hh · proposed', energy: fccComTeV, kind: 'proposed' },
    ...rays.map((e) => ({
      name: e.name + ' · p',
      energy: fixedTargetComTeV(e.energy),
      kind: 'inferred',
    })),
  ];
  return (
    <figure className="collision-plot" aria-label="Centre-of-mass energy comparison">
      <div className="collision-axis" aria-hidden="true">
        <span>0</span>
        <span>300</span>
        <span>600</span>
        <span>900</span>
      </div>
      {rows.map((row) => (
        <div className={'collision-row ' + row.kind} key={row.name}>
          <span className="collision-name">{row.name}</span>
          <span className="collision-track" aria-hidden="true">
            <span style={{ width: (100 * row.energy) / 900 + '%' }} />
          </span>
          <span className="collision-value">
            {row.energy < 20 ? row.energy : Math.round(row.energy)}
            <span className="sr-only"> TeV</span>
          </span>
        </div>
      ))}
      <figcaption>
        √s<sub>NN</sub> [TeV] · linear scale · p = assumed proton primary; central estimates
      </figcaption>
    </figure>
  );
}

function errorText(energy: number, minus: number, plus: number) {
  const error = convertedError(energy, minus, plus);
  return '−' + error.minus.toFixed(0) + ' / +' + error.plus.toFixed(0);
}

export function CollisionEnergyGuide() {
  return (
    <section className="surface collision-guide" id="collision-energy">
      <span className="eyebrow cyan">COSMIC RAYS / COLLIDER BENCHMARKS</span>
      <h2>Hundreds of TeV in the centre of mass</h2>
      <p>
        A cosmic ray strikes an approximately stationary atmospheric target. Most of its laboratory
        energy carries the collision products forward; only the invariant centre-of-mass energy is
        available in their rest frame. Counter-propagating collider beams instead cancel their
        momenta, giving √s ≈ 2E<sub>beam</sub> for equal ultrarelativistic beams.
      </p>
      <div
        className="collision-equation"
        tabIndex={0}
        role="region"
        aria-label="Fixed-target energy equation"
      >
        <Formula
          value={String.raw`s = (p_1+p_2)^2 = 2m_p^2+2m_pE_{\rm lab},\qquad \sqrt{s}\simeq\sqrt{2m_pE_{\rm lab}}\quad(c=1)`}
        />
      </div>
      <p>
        For a proton primary on a stationary proton, m<sub>p</sub> ≈ 0.938272 GeV and 1 EeV = 10⁹
        GeV. Thus 244 EeV gives ≈677 TeV, and 320 EeV gives ≈775 TeV. These are calculated
        proton–proton equivalents of reconstructed air-shower energies. They are not measurements of
        a controlled proton–proton collision.
      </p>
      <Cite ids={['pdg-fixed-target', 'ta-paper', 'fly']} />
      <div
        className="collision-table-scroll"
        tabIndex={0}
        role="region"
        aria-label="Collider and cosmic-ray comparison table"
      >
        <table>
          <caption>Central energies; cosmic-ray rows assume proton primaries (A = 1).</caption>
          <thead>
            <tr>
              <th>Collision / evidence</th>
              <th>Lab energy of primary</th>
              <th>
                √s or √s<sub>NN</sub>
              </th>
              <th>
                × LHC
                <br />
                13.6 TeV
              </th>
              <th>
                × FCC-hh
                <br />
                85 TeV
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th>LHC · achieved p–p</th>
              <td>6.8 TeV / beam</td>
              <td>13.6 TeV</td>
              <td>1.0</td>
              <td>{(lhcComTeV / fccComTeV).toFixed(2)}</td>
            </tr>
            <tr>
              <th>FCC-hh · proposed p–p</th>
              <td>42.5 TeV / beam</td>
              <td>85 TeV</td>
              <td>{(fccComTeV / lhcComTeV).toFixed(2)}</td>
              <td>1.0</td>
            </tr>
            {rays.map((e) => (
              <tr key={e.id}>
                <th>{e.name} · inferred, A = 1</th>
                <td>{e.energy} EeV</td>
                <td>≈{Math.round(fixedTargetComTeV(e.energy))} TeV</td>
                <td>{(fixedTargetComTeV(e.energy) / lhcComTeV).toFixed(1)}</td>
                <td>{(fixedTargetComTeV(e.energy) / fccComTeV).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        <strong>The comparison is about 50–57× the LHC.</strong> A value near 750 here is an energy
        in TeV, not a multiplier of LHC collision energy. Reaching 750×13.6 TeV would require 10,200
        TeV (10.2 PeV) COM, far beyond the FCC-hh baseline.
      </p>

      <h3>FCC-hh: a proposed 2070s machine, not an assured capability</h3>
      <p>
        The May 2026 integrated-programme study specifies an <strong>85 TeV baseline</strong> with
        14 T dipoles and possible beam operation in the early-to-mid 2070s, following FCC-ee.
        Higher-field magnet research explores 85–120 TeV options. The 85 TeV baseline is used
        consistently for the ratios above. CERN describes the construction decision as still ahead;
        this is a scenario contingent on approval, funding and technical development.
      </p>
      <Cite ids={['cern-lhc-energy', 'fcc-integrated-2026', 'cern-fcc-decision']} />

      <h3>Composition and energy uncertainties matter</h3>
      <p>
        For a nucleus of mass number A and total lab energy E, the approximate energy per projectile
        nucleon is E/A, giving √s<sub>NN</sub> ≈ √(2m<sub>N</sub>E/A). At the same reconstructed
        primary energy, the nucleon-pair COM scale falls by approximately 1/√A. Using A = 56 as an
        illustrative iron hypothesis gives{' '}
        <strong>{fixedTargetComTeV(244, 56).toFixed(1)} TeV for Amaterasu</strong> and{' '}
        <strong>{fixedTargetComTeV(320, 56).toFixed(1)} TeV for Oh-My-God</strong>. These are
        alternative assumptions, not composition determinations. Nuclear binding and Fermi motion
        are neglected. The comparison uses a target nucleon, not the COM of the entire air nucleus.
      </p>
      <ul className="collision-errors">
        {rays.map((e) => (
          <li key={e.id}>
            <strong>{e.name}:</strong>{' '}
            {e.statMinus !== null && e.statPlus !== null && (
              <>
                lab ±{e.statPlus} EeV (stat) → COM {errorText(e.energy, e.statMinus, e.statPlus)}{' '}
                TeV (stat);{' '}
              </>
            )}
            {e.sysMinus !== null && e.sysPlus !== null && (
              <>
                lab −{e.sysMinus} / +{e.sysPlus} EeV (sys) → COM{' '}
                {errorText(e.energy, e.sysMinus, e.sysPlus)} TeV (sys).
              </>
            )}
            {e.total !== null && (
              <>
                lab ±{e.total} EeV (quoted total) → COM {errorText(e.energy, e.total, e.total)} TeV
                (total; split unavailable).
              </>
            )}
          </li>
        ))}
      </ul>
      <p>
        Each quoted lab-energy bound is transformed through the square root separately. Statistical
        and systematic errors are not combined. The unknown composition is an additional model
        dependence, not included in those bars. The event register below retains the original energy
        measurements, uncertainty definitions and sources.
      </p>
      <Cite ids={['ta-paper', 'fly', 'pdg-fixed-target']} />

      <h3>High energy alone does not replace a collider</h3>
      <p>
        Rare air showers provide valuable high-energy interaction tests, but have uncontrolled
        initial states and indirect reconstruction. Colliders supply known beams, repeatable
        collisions, high statistics and instrumented final states. In either setting, a hard parton
        collision carries only a fraction of the nucleon-pair energy: ŝ = x₁x₂s<sub>NN</sub>. This
        energy comparison is not a new-particle mass reach or evidence against the Standard Model.
        No forecast here guarantees that an accelerator will reach the proton-primary cosmic-ray
        equivalents.
      </p>
      <p className="muted">
        Comparison reviewed 6 December 2026. Cosmic-ray measurement records retain their original
        review history.
      </p>
    </section>
  );
}
