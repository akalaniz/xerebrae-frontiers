import { Cite, Formula } from './Evidence';

export default function GzkGuide() {
  return (
    <section className="surface collision-guide" id="gzk-lorentz">
      <span className="eyebrow cyan">PROPAGATION / TESTS OF FUNDAMENTAL SYMMETRIES</span>
      <h2>Greisen–Zatsepin–Kuzmin (GZK) suppression</h2>
      <p>
        Above roughly 50 EeV, protons lose energy through pion production on cosmic microwave
        background photons: p + γ → p + π⁰ or n + π⁺. This suppresses the distant-source flux; it is
        not an absolute maximum particle energy. An event above that scale alone does not establish
        new physics. This is propagation through intergalactic space, distinct from the atmospheric
        collision energy compared above.
      </p>

      <h3>Historical test · Stecker & Scully (2009)</h3>
      <Cite ids={['stecker-scully-liv-2009']} />
      <p className="muted">
        Floyd W. Stecker and Sean T. Scully · arXiv:0906.1735v2 · revised 12 August 2009 · New
        Journal of Physics 11, 085003.
      </p>
      <p>
        The paper asks whether Lorentz-invariance violation (LIV) could weaken photopion losses and
        allow the spectrum to recover at higher energies. Its proton-based model uses δ<sub>πp</sub>{' '}
        = c<sub>π</sub> − c<sub>p</sub>, the difference between pion and proton maximum attainable
        velocities, with c = 1.
      </p>
      <Formula
        value={String.raw`\delta_{\pi p}=3.0^{+1.5}_{-3.0}\times10^{-23}\quad\text{(2009 spectral fit)}`}
      />
      <p>
        <strong>The quoted range includes zero.</strong> The paper reports an upper limit of 4.5 ×
        10⁻²³. This is a historical, model-dependent constraint, not a detection. Composition,
        energy calibration and imperfect spectral fits limit its interpretation. No Gaussian
        significance or confidence level is assigned here.
      </p>
      <a
        className="text-link"
        href="https://arxiv.org/pdf/0906.1735"
        target="_blank"
        rel="noreferrer"
      >
        Read the paper PDF · GZK §2.2; LIV §§3–6 ↗
      </a>

      <h3>Later tests and what would strengthen the evidence</h3>
      <p>
        <strong>Auger · 2022:</strong> joint spectrum and shower-maximum distributions probe the
        hadronic sector; photon upper limits probe the electromagnetic sector. The collaboration
        cautions that inadequate model fits prevent interpreting a preferred LIV parameter as
        evidence for symmetry breaking. Composition-sensitive data, including AugerPrime, can help
        separate propagation effects from source and composition assumptions.
      </p>
      <Cite ids={['auger-liv-propagation-2022']} />
      <p>
        <strong>Auger · 2026:</strong> air-shower muon-number fluctuations provide a complementary
        hadronic LIV constraint. This tests a different observable and parameterization; its bound
        is not directly interchangeable with δ<sub>πp</sub> above.
      </p>
      <Cite ids={['auger-liv-muons-2026']} />
      <p>
        <strong>Scientific status:</strong> these are tests of Lorentz symmetry with potential
        relevance to physics beyond the Standard Model. An unexplained source direction or an
        exceptionally energetic shower is not, by itself, confirmed Lorentz violation.
      </p>
    </section>
  );
}
