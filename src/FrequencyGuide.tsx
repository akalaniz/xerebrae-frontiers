import { Cite } from './Evidence';

export function InspiralFrequency() {
  return (
    <span className="gw-formula">
      f<sub>GW,ISCO</sub>
      <sup>obs</sup> ≈ 4.4 kHz × M<sub>☉</sub> / [(1 + z)M]
    </span>
  );
}

export function FrequencyGuide() {
  return (
    <section className="surface frequency-guide" id="mass-frequency">
      <span className="eyebrow violet">MASS, ORBIT & OBSERVED FREQUENCY</span>
      <h2>Greater mass means lower frequency at a comparable merger stage.</h2>
      <InspiralFrequency />
      <p>
        M = m₁ + m₂ is the total source-frame mass; z is cosmological redshift. ISCO means innermost
        stable circular orbit. This Schwarzschild ISCO benchmark estimates the end-of-inspiral
        scale; it is not an exact merger or ringdown frequency. Spin and mass ratio affect the
        actual waveform.
      </p>
      <table>
        <caption>
          Calculated examples at z = 0 using the approximation above; not measured events
        </caption>
        <thead>
          <tr>
            <th>Total mass M</th>
            <th>Approximate GW frequency at ISCO</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>60 M☉</td>
            <td>73 Hz</td>
          </tr>
          <tr>
            <td>10⁶ M☉</td>
            <td>4.4 mHz</td>
          </tr>
          <tr>
            <td>10⁹ M☉</td>
            <td>4.4 μHz — not nanohertz</td>
          </tr>
        </tbody>
      </table>
      <Cite ids={['gw-isco']} />
      <h3>Why inertia alone does not set the frequency</h3>
      <p>
        For a nearly circular binary in the Newtonian regime, the dominant GW harmonic has f
        <sub>GW</sub> ≈ 2f<sub>orb</sub> = √(GM/r³)/π, where r is the separation. At fixed r, larger
        M raises the frequency. At fixed r/(GM/c²), the separation scales with M and the frequency
        scales as 1/M. The characteristic time GM/c³ grows with mass. Observed frequencies are
        reduced by 1 + z.
      </p>
      <h3>Nanohertz means an earlier orbital stage</h3>
      <p>
        Pulsar timing targets slowly evolving supermassive binaries, generally long before
        coalescence. For example, a 10 nHz observed GW signal corresponds to an observed orbital
        period of about 6.3 years for the dominant circular-binary harmonic. The frequency rises as
        the orbit shrinks. The bands above describe detector coverage, not a one-to-one mass scale
        or a set of measured mergers.
      </p>
      <Cite ids={['pta-inspiral']} />
    </section>
  );
}
