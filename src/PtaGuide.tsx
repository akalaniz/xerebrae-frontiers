import './pta.css';
import { Cite } from './Evidence';
import { CorrelationExplorer } from './CorrelationExplorer';
import { PtaDerivation } from './PtaDerivation';
export function PtaClue() {
  return (
    <a className="pta-clue" href="#/pta">
      <span className="eyebrow violet">PULSAR TIMING EXPLAINED</span>
      <strong>How can a network of pulsars detect gravitational waves?</strong>
      <span>
        Timing residuals, the Hellings–Downs curve, detection evidence and a full derivation →
      </span>
    </a>
  );
}
export default function PtaGuide() {
  return (
    <div className="pta-guide">
      <a className="text-link" href="#/gw">
        ← Gravitational Waves
      </a>
      <div className="pta-jumps">
        {[
          ['pta-correlation', 'Explore the curve'],
          ['pta-evidence', 'Detection evidence'],
          ['pta-derivation', 'Full derivation'],
        ].map(([id, label]) => (
          <button
            key={id}
            className="secondary"
            onClick={() => document.getElementById(id)?.scrollIntoView({ block: 'start' })}
          >
            {label} ↓
          </button>
        ))}
      </div>
      <section className="surface pta-intro">
        <span className="eyebrow violet">
          GALACTIC BASELINES · NANOSECOND TIMING · YEAR-LONG WAVES
        </span>
        <h2>The pulsars are the clocks. Radio telescopes read them.</h2>
        <p className="pta-lead">
          A Pulsar Timing Array (PTA) uses millisecond pulsars distributed across the Milky Way as a
          network of clocks. A gravitational wave perturbs pulse arrival times along the
          Earth–pulsar lines of sight. The detector’s baselines span the Galaxy; its radio receivers
          are on Earth.
        </p>
        <div className="pta-steps">
          <article>
            <span className="eyebrow">01 / MEASURE</span>
            <h3>Build arrival-time records</h3>
            <p>
              Radio telescopes average many rotations into a stable pulse profile and compare it
              with a template. Individual pulses are not perfect atomic clocks. Timing precision
              varies with pulsar, telescope, bandwidth and propagation effects.
            </p>
          </article>
          <article>
            <span className="eyebrow">02 / MODEL</span>
            <h3>Find timing residuals</h3>
            <p>
              Subtract a model for rotation, position, binary motion and propagation. A residual is
              the remaining arrival-time offset, measured in seconds. Multi-frequency radio data
              help separate dispersive plasma delays from achromatic signals.
            </p>
          </article>
          <article>
            <span className="eyebrow">03 / CORRELATE</span>
            <h3>Test pairs across the sky</h3>
            <p>
              A common low-frequency signal alone is insufficient. Test whether pairs follow the
              angular correlation expected for an isotropic tensor GW background, while fitting
              instrumental, pulsar and Solar-System noise.
            </p>
          </article>
        </div>
        <Cite ids={['pta-timing', 'pta-ng15', 'pta-hd-formula']} />
        <p className="pta-callout">
          <strong>What scale of effect?</strong> For an illustrative sinusoid, residual amplitude is
          of order h/(2πf), with geometry and pulsar terms also contributing. Taking h = 2 × 10⁻¹⁵
          and f = 10 nHz gives about 32 ns. This is a calculated example, not a universal timing
          precision or measured event. One GW cycle at 10 nHz lasts 3.17 years.
        </p>
        <p>
          The radio pulses repeat in milliseconds; the gravitational modulation evolves over years.
          Nanohertz here is the GW frequency, not the pulsar spin or radio carrier frequency.
          Massive black-hole binaries in this band are generally in early inspiral.{' '}
          <a href="#/gw">See the mass–frequency explanation →</a>
        </p>
      </section>
      <CorrelationExplorer />
      <section className="surface" id="pta-evidence">
        <span className="eyebrow violet">EVIDENCE REVIEW · 6 DECEMBER 2026</span>
        <h2>What has been detected—and what remains unresolved?</h2>
        <p>
          <strong>
            Multiple PTA analyses support a nanohertz stochastic gravitational-wave background.
          </strong>{' '}
          They measure a common red process with inter-pulsar correlations. They have not identified
          the complete source population, and this is not a catalogue of individually resolved
          mergers.
        </p>
        <div
          className="pta-table-wrap"
          tabIndex={0}
          role="region"
          aria-label="PTA evidence comparison"
        >
          <table className="pta-evidence-table">
            <caption>
              Selected published results and later analysis updates; statistics are not
              interchangeable
            </caption>
            <thead>
              <tr>
                <th>Analysis</th>
                <th>Result</th>
                <th>Qualification</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th>NANOGrav · 2023</th>
                <td>
                  67 pulsars in the background search; HD correlations at approximately 3.5–4σ in
                  the reported frequentist tests.
                  <Cite ids={['pta-ng15']} />
                </td>
                <td>
                  The timing release contains 68 pulsars; 67 with sufficient baseline enter this
                  search. Significance depends on statistic and noise assumptions.
                </td>
              </tr>
              <tr>
                <th>EPTA + InPTA · 2023</th>
                <td>
                  HD evidence in the recent 10.3-year subset: Bayes factor about 60; false-alarm
                  probability about 0.1%.
                  <Cite ids={['pta-epta']} />
                </td>
                <td>
                  Evidence differs between the full and recent data sets. EPTA and InPTA contribute
                  to a combined analysis, not two wholly independent detections.
                </td>
              </tr>
              <tr>
                <th>PPTA · 2023</th>
                <td>
                  Spatial correlations consistent with a background; approximately 2σ in the
                  reported test.
                  <Cite ids={['pta-ppta']} />
                </td>
                <td>
                  Weaker spatial evidence than the common-spectrum signal; apparent amplitude also
                  changes with data span.
                </td>
              </tr>
              <tr>
                <th>CPTA · 2023</th>
                <td>
                  4.6σ HD-correlation statistic near 14 nHz.
                  <Cite ids={['pta-cpta']} />
                </td>
                <td>
                  A discrete-frequency test on a short baseline; not directly comparable with a
                  broadband significance.
                </td>
              </tr>
              <tr>
                <th>MeerKAT PTA · 2024 release</th>
                <td>
                  4.5-year data: 3–3.4σ under some noise models.
                  <Cite ids={['pta-mpta']} />
                </td>
                <td>
                  Other reasonable noise assumptions yield insignificant correlations. This
                  dependence is a reported limitation, not independent high-significance
                  confirmation.
                </td>
              </tr>
              <tr>
                <th>NANOGrav · 2026 reanalysis</th>
                <td>
                  Customized chromatic-noise models give HD/common-uncorrelated Bayes factor 1571 ±
                  14 for the specified 14-mode power-law model.
                  <Cite ids={['pta-ng26']} />
                </td>
                <td>
                  A revised analysis of the same 15-year data—not an independent experiment. Its
                  analytic frequentist significance uses a different calibration; do not convert the
                  Bayes factor into “σ”.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Independent instruments and teams provide valuable cross-checks, but overlapping pulsars,
          shared ephemerides and related analysis choices preclude multiplying reported
          significances into a naive global detection level.
        </p>
        <div className="pta-steps">
          <article>
            <h3>Individual binaries</h3>
            <p>
              Reviewed targeted searches have candidates, not confirmed standalone PTA
              continuous-wave detections. “Rohan” and “Gondor” motivate follow-up; their evidence
              changes with the background and noise model.
            </p>
            <Cite ids={['pta-cw', 'pta-ng26']} />
          </article>
          <article>
            <h3>Merger memory</h3>
            <p>
              The November 2026 MeerKAT search found no significant burst-with-memory signal. Its
              upper limits depend on sky position and event epoch; a null result does not exclude
              all such mergers.
            </p>
            <Cite ids={['pta-memory']} />
          </article>
          <article>
            <h3>Source interpretation</h3>
            <p>
              Inspiraling supermassive black-hole binaries are the leading astrophysical
              explanation. Phase transitions, cosmic strings and some early-Universe scenarios
              remain hypotheses to test. HD correlations identify a tensor-correlation pattern, not
              its source population or evidence for BSM physics by themselves.
            </p>
            <Cite ids={['pta-ng26']} />
          </article>
        </div>
      </section>
      <section className="surface">
        <h2>Why the angular pattern matters</h2>
        <p>
          A clock error produces a common, approximately monopolar pattern. Solar-System ephemeris
          errors can produce dipolar structure. Independent pulsar noise has no systematic
          inter-pulsar correlation. An isotropic GR tensor background predicts the Hellings–Downs
          shape, whose angular expansion begins at the quadrupole and includes higher multipoles—it
          is not just a simple cosine or a single quadrupole.
        </p>
        <p>
          Finite observing spans, uneven sky coverage, uncertain pulsar noise and stochastic
          realization scatter mean the measured pairs will not sit exactly on the curve. Statistical
          model comparison and consistency checks establish evidence; a visual match alone does not
          prove a GW origin.
        </p>
        <Cite ids={['pta-ng15', 'pta-hd-derivation', 'pta-ng26']} />
      </section>
      <PtaDerivation />
      <section className="surface">
        <h2>What the radio telescopes do</h2>
        <p>
          The VLA can phase its antennas together for pulsar observations: calibrated voltages form
          a sensitive beam, and the pulsar backend records time-resolved radio data. Pulsar timing
          then uses pulse profiles and arrival times, rather than an image of a gravitational wave.
          NANOGrav’s 15-year release used Arecibo, Green Bank and VLA observations.
        </p>
        <Cite ids={['pta-vla', 'pta-timing']} />
        <p>
          NANOGrav (North America), EPTA (Europe), PPTA (Australia) and InPTA (India) collaborate
          through the IPTA. CPTA/FAST and MeerKAT PTA add complementary observing capabilities.
          Membership and data combinations evolve; consult the consortium for the current
          participating groups.
        </p>
        <Cite ids={['pta-ipta', 'pta-cpta', 'pta-mpta']} />
        <p>
          Longer baselines probe lower frequencies and improve tests of the spectrum. More precisely
          timed pulsars improve angular coverage; additional radio sensitivity, including MeerKAT
          and the developing SKA, helps distinguish noise, anisotropy and individual sources. Timing
          also constrains pulsar astrometry and binary dynamics, while modelling interstellar plasma
          and Solar-System ephemeris errors.
        </p>
        <Cite ids={['pta-timing', 'pta-mpta', 'ska-plan']} />
      </section>
    </div>
  );
}
