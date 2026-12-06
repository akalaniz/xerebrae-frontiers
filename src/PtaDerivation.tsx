import { Cite, Formula } from './Evidence';
function Eq({ children }: { children: string }) {
  return (
    <div className="pta-equation" tabIndex={0} role="region" aria-label="Derivation equation">
      <Formula value={String.raw`\displaystyle ` + children} />
    </div>
  );
}
export function PtaDerivation() {
  return (
    <section className="surface pta-derivation" id="pta-derivation">
      <span className="eyebrow violet">FROM THE NULL GEODESIC TO THE ANGULAR CORRELATION</span>
      <h2>Deriving the Hellings–Downs curve</h2>
      <p>
        Assume weak, plane, transverse-traceless GR waves; a stationary, isotropic, unpolarized
        background; and Earth–pulsar distances large compared with the GW wavelength. Distinct
        pulsar terms are taken to be incoherent. Gaussianity is not needed for this ensemble
        two-point function, although it is often assumed in the likelihood.
      </p>
      <p>
        The derivation below evaluates the Earth-term sky integral explicitly. We use Ω̂ for the
        wave’s <em>propagation</em> direction (opposite the direction to its source), p̂ₐ from Earth
        to pulsar a, Lₐ for its distance, and c for the speed of light.
      </p>
      <div className="derivation-step">
        <span className="step-number">01</span>
        <div>
          <h3>Integrate the photon frequency shift</h3>
          <Eq>{String.raw`ds^2=-c^2dt^2+(\delta_{ij}+h_{ij})\,dx^i dx^j,\quad h_{ij}(t,\mathbf x)=h_{ij}(t-\hat\Omega\cdot\mathbf x/c)`}</Eq>
          <p>
            To first order, evaluate the perturbed null geodesic on the unperturbed photon path
            x(t′) = c(t − t′)p̂ₐ. Define z as the fractional redshift, with residual sign chosen so
            that ṙ = z; reversing the sign of every residual leaves the correlation unchanged.
          </p>
          <Eq>{String.raw`z_a(t)=\frac12p_a^i p_a^j\int_{t-L_a/c}^{t}\partial_{t'}h_{ij}(t',\mathbf x(t'))\,dt'`}</Eq>
          <p>
            The partial derivative holds position fixed. Along the ray, the plane-wave phase has
            derivative du/dt′ = 1 + Ω̂·p̂ₐ. Integrating gives the endpoint difference:
          </p>
          <Eq>{String.raw`z_a(t,\hat\Omega)=\frac{p_a^i p_a^j}{2(1+\hat\Omega\cdot\hat p_a)}\left[h_{ij}(t,\mathbf0)-h_{ij}(t-L_a/c,L_a\hat p_a)\right]`}</Eq>
          <Eq>{String.raw`\Delta h_{ij}=h_{ij}(t)-h_{ij}\!\left(t-\frac{L_a}{c}(1+\hat\Omega\cdot\hat p_a)\right),\qquad r_a(t)=\int^t z_a(t')\,dt'`}</Eq>
          <p>
            The first endpoint is the Earth term; the retarded endpoint is the pulsar term. The
            denominator comes from propagation along the photon path, not from a fitted noise model.
          </p>
        </div>
      </div>
      <div className="derivation-step">
        <span className="step-number">02</span>
        <div>
          <h3>Separate polarization from geometry</h3>
          <Eq>{String.raw`h_{ij}=\sum_{A=+,\times}h_Ae^A_{ij},\qquad e^A_{ij}e^{A'ij}=2\delta_{AA'}`}</Eq>
          <Eq>{String.raw`F_a^A(\hat\Omega)=\frac{p_a^i p_a^j e^A_{ij}(\hat\Omega)}{2(1+\hat\Omega\cdot\hat p_a)}`}</Eq>
          <p>
            F is the tensor antenna response of one Earth–pulsar line of sight. For Fourier
            convention exp(2πift), the timing residual becomes:
          </p>
          <Eq>{String.raw`\tilde r_a(f,\hat\Omega)=\sum_A\frac{F_a^A(\hat\Omega)}{2\pi if}\,Q_a(f,\hat\Omega)\,\tilde h_A(f,\hat\Omega)`}</Eq>
          <Eq>{String.raw`Q_a=1-\exp\!\left[-\frac{2\pi ifL_a}{c}(1+\hat\Omega\cdot\hat p_a)\right]`}</Eq>
        </div>
      </div>
      <div className="derivation-step">
        <span className="step-number">03</span>
        <div>
          <h3>Average over an isotropic stochastic background</h3>
          <Eq>{String.raw`\left\langle\tilde h_A(f,\hat\Omega)\tilde h^*_{A'}(f',\hat\Omega')\right\rangle\propto\delta_{AA'}\delta(f-f')\delta^2(\hat\Omega,\hat\Omega')\,S_h(f)`}</Eq>
          <p>
            Stationarity makes frequency components diagonal; isotropy and equal uncorrelated tensor
            polarizations leave a sky average of the geometric responses. The time-integrated strain
            spectrum supplies a common factor proportional to Sₕ(f)/(2πf)².
          </p>
          <Eq>{String.raw`\left\langle\tilde r_a(f)\tilde r_b^*(f')\right\rangle_{\rm GW}=\delta(f-f')\,S_r(f)\,\Gamma_{ab}`}</Eq>
          <p>
            Define Sᵣ so that Γₐₐ = 1. For distinct, well-separated pulsars with fL/c ≫ 1,
            oscillatory pulsar factors average away, leaving:
          </p>
          <Eq>{String.raw`\Gamma_E(\theta)=\frac{3}{8\pi}\int_{S^2}d\hat\Omega\sum_A F_a^A(\hat\Omega)F_b^A(\hat\Omega),\qquad \hat p_a\cdot\hat p_b=\cos\theta`}</Eq>
          <p>
            This is an ensemble/short-wavelength limit, not literal cancellation in each
            realization. Pulsar terms remain important in autocorrelation, coherent
            individual-source analyses and configurations where the distinct-pulsar incoherence
            approximation fails.
          </p>
        </div>
      </div>
      <div className="derivation-step">
        <span className="step-number">04</span>
        <div>
          <h3>Contract the polarization tensors</h3>
          <p>
            Write q = cos θ, μ = Ω̂·p̂ₐ and ν = Ω̂·p̂ᵦ. The transverse projector is Pᵢⱼ = δᵢⱼ − ΩᵢΩⱼ.
            Summing the two polarizations gives:
          </p>
          <Eq>{String.raw`\sum_A e^A_{ij}e^A_{kl}=P_{ik}P_{jl}+P_{il}P_{jk}-P_{ij}P_{kl}`}</Eq>
          <Eq>{String.raw`K(\mu,\nu;q)\equiv\sum_A F_a^AF_b^A=\frac{2(q-\mu\nu)^2-(1-\mu^2)(1-\nu^2)}{4(1+\mu)(1+\nu)}`}</Eq>
          <p>
            Choose p̂ₐ = (0,0,1) and p̂ᵦ = (√(1 − q²),0,q). With μ as the polar coordinate of Ω̂ and φ
            its azimuth:
          </p>
          <Eq>{String.raw`d\hat\Omega=d\mu\,d\phi,\qquad \nu=q\mu+\sqrt{1-q^2}\sqrt{1-\mu^2}\cos\phi`}</Eq>
        </div>
      </div>
      <div className="derivation-step">
        <span className="step-number">05</span>
        <div>
          <h3>Perform the azimuthal integral</h3>
          <p>The useful identity follows from (1 + qμ)² − (1 − q²)(1 − μ²) = (μ + q)²:</p>
          <Eq>{String.raw`\int_0^{2\pi}\frac{d\phi}{1+\nu}=\frac{2\pi}{|\mu+q|},\qquad \int_0^{2\pi}\nu\,d\phi=2\pi q\mu`}</Eq>
          <p>
            At μ = −q, treat the combined expression by its limit; the isolated reciprocal integral
            is singular. Expanding (q − μν)² = [(q + μ) − μ(1 + ν)]² before integrating cancels the
            apparent singularity:
          </p>
          <Eq>{String.raw`\int_0^{2\pi}K\,d\phi=\frac{\pi}{2(1+\mu)}\left[2|\mu+q|-1-3q\mu-\mu^2+q\mu^3\right]`}</Eq>
          <Eq>{String.raw`\Gamma_E=\frac3{16}\int_{-1}^{1}\frac{2|\mu+q|-1-3q\mu-\mu^2+q\mu^3}{1+\mu}\,d\mu`}</Eq>
        </div>
      </div>
      <div className="derivation-step">
        <span className="step-number">06</span>
        <div>
          <h3>Split at μ = −q and integrate</h3>
          <p>
            The absolute value changes sign at −q. Polynomial division reduces the integrand to two
            elementary branches:
          </p>
          <Eq>{String.raw`\frac{2|\mu+q|-1-3q\mu-\mu^2+q\mu^3}{1+\mu}=\begin{cases}q\mu^2-(1+q)\mu-1-2q,&\mu<-q,\\q\mu^2-(1+q)\mu+3-2q+\frac{4(q-1)}{1+\mu},&\mu>-q.\end{cases}`}</Eq>
          <p>
            The polynomial terms integrate to 2 + 2q/3. The remaining term gives 4(q − 1)[ln 2 −
            ln(1 − q)], which supplies the logarithm:
          </p>
          <Eq>{String.raw`\Gamma_E=\frac3{16}\left[2+\frac{2q}{3}+4(1-q)\ln\!\left(\frac{1-q}{2}\right)\right]`}</Eq>
          <Eq>{String.raw`\boxed{\Gamma_E(\theta)=\frac32x\ln x-\frac14x+\frac12,\qquad x=\frac{1-q}{2}}`}</Eq>
          <p>
            This expression extends continuously to θ = 0 using x ln x → 0. It gives ΓE(0) = ½ and
            ΓE(π) = ¼.
          </p>
        </div>
      </div>
      <div className="derivation-step">
        <span className="step-number">07</span>
        <div>
          <h3>Restore the same-pulsar term and check the normalization</h3>
          <p>
            For a = b, QₐQₐ* contains two nonoscillatory pieces, Earth–Earth and pulsar–pulsar. The
            latter adds an equal contribution; the oscillatory cross terms average away. A direct
            normalization check for one line of sight is:
          </p>
          <Eq>{String.raw`\sum_A(F_a^A)^2=\frac14(1-\mu)^2,\quad\int d\hat\Omega\sum_A(F_a^A)^2=\frac{4\pi}{3}`}</Eq>
          <p>
            Multiplication by 3/(8π) gives the Earth-term ½; doubling it for the same pulsar gives
            1. Thus:
          </p>
          <Eq>{String.raw`\boxed{\Gamma_{ab}=\frac32x\ln x-\frac14x+\frac12+\frac12\delta_{ab}}`}</Eq>
          <p>
            δₐᵦ labels pulsar identity. A factor ⅔ applied to the complete function is another
            convention; it must be accompanied by a compensating spectral convention. No delta spike
            as a function of angle is plotted for distinct pulsars.
          </p>
        </div>
      </div>
      <div className="derivation-step">
        <span className="step-number">08</span>
        <div>
          <h3>Locate the minimum</h3>
          <Eq>{String.raw`\frac{d\Gamma_E}{dx}=\frac32\ln x+\frac54=0\quad\Rightarrow\quad x_{\min}=e^{-5/6}`}</Eq>
          <Eq>{String.raw`\theta_{\min}=\cos^{-1}(1-2e^{-5/6})\simeq82.48^\circ,\qquad \Gamma_{\min}=\frac12-\frac32e^{-5/6}\simeq-0.152`}</Eq>
          <p>
            At 90°, x = ½ and Γ ≈ −0.145. The opposite-sky rebound to ¼ follows from ln 1 = 0, not
            from a change in wave frequency.
          </p>
        </div>
      </div>
      <p className="pta-callout">
        <strong>Scope of the result:</strong> Γ describes an ensemble-average isotropic tensor
        background. Anisotropy, additional polarizations, finite-distance coherence and realization
        variance can alter the measured correlations. This derivation does not determine the
        background amplitude or prove an astrophysical source population.
      </p>
      <Cite ids={['pta-hd-original', 'pta-hd-derivation', 'pta-hd-formula']} />
    </section>
  );
}
