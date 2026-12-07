import { curated, type CosmicEvent } from './data';
export function MuonPlot({ compact = false }: { compact?: boolean }) {
  const step = compact ? 22 : 43,
    row = compact ? 13 : 31;
  const offset = 116592033,
    min = -310,
    max = 170,
    x = (v: number) => 180 + ((v - offset - min) / (max - min)) * 440;
  return (
    <figure className="plot muon-plot" tabIndex={0}>
      <svg
        viewBox={'0 0 690 ' + (compact ? 118 : 238)}
        role="img"
        aria-label="Muon anomalous moment comparison. Experiment and WP2025 overlap within uncertainty; the historical WP2020 is lower. All bars are one standard deviation."
      >
        {[-300, -200, -100, 0, 100].map((v) => (
          <g key={v}>
            <line
              x1={x(v + offset)}
              x2={x(v + offset)}
              y1="14"
              y2={compact ? 94 : 183}
              className="gridline"
            />
            <text x={x(v + offset)} y={compact ? 113 : 202} textAnchor="middle">
              {v / 100}
            </text>
          </g>
        ))}
        {curated.muon.map((m, i) => (
          <g
            key={m.id}
            className={m.type}
            style={{
              color:
                m.type === 'experiment'
                  ? '#77d8b9'
                  : m.type === 'historical'
                    ? '#8999b0'
                    : '#d6b3ff',
            }}
          >
            <text x="2" y={row + 4 + i * step} className="rowlabel">
              {
                {
                  fnal: 'Fermilab measurement',
                  world: 'FNAL + BNL average',
                  wp25: 'SM theory · 2025',
                  wp20: 'SM theory · 2020',
                }[m.id as 'fnal' | 'world' | 'wp25' | 'wp20']
              }
            </text>
            <line
              x1={x(m.value - m.uncertainty)}
              x2={x(m.value + m.uncertainty)}
              y1={row + i * step}
              y2={row + i * step}
              stroke="currentColor"
              strokeWidth="3"
            />
            <path
              d={
                'M' +
                x(m.value - m.uncertainty) +
                ' ' +
                (row - 6 + i * step) +
                'v12 M' +
                x(m.value + m.uncertainty) +
                ' ' +
                (row - 6 + i * step) +
                'v12'
              }
              stroke="currentColor"
            />
            <circle cx={x(m.value)} cy={row + i * step} r="4.5" fill="currentColor" />
            <text x="684" y={row + 4 + i * step} textAnchor="end">
              {m.value > offset ? '+' : ''}
              {((m.value - offset) / 100).toFixed(3)}
            </text>
          </g>
        ))}
        {!compact && (
          <text x="400" y="231" textAnchor="middle">
            Δaμ = aμ − aμ(SM 2025) [10⁻⁹] · 1σ intervals
          </text>
        )}
      </svg>
      <figcaption>
        {compact
          ? 'Δaμ = aμ − aμ(SM 2025) [10⁻⁹] · bars: 1σ'
          : 'Offset axis; no zero-origin magnitude comparison. FNAL and world average are correlated; theory evaluations are not combined.'}
      </figcaption>
    </figure>
  );
}
export function WPlot() {
  const x = (v: number) => 170 + ((v - 80320) / 140) * 440;
  return (
    <figure className="plot" tabIndex={0}>
      <svg
        viewBox="0 0 680 270"
        role="img"
        aria-label="W mass comparison of CDF, CMS, ATLAS, LHCb and the referenced SM fit; total one-sigma errors. LHCb total calculated in quadrature from the four published error components."
      >
        {[80340, 80380, 80420, 80460].map((v) => (
          <g key={v}>
            <line x1={x(v)} x2={x(v)} y1="10" y2="225" className="gridline" />
            <text x={x(v)} y="251" textAnchor="middle">
              {v}
            </text>
          </g>
        ))}
        {curated.wMass.map((m, i) => (
          <g key={m.label}>
            <text x="0" y={34 + i * 44}>
              {m.label}
            </text>
            <line
              x1={x(m.value - m.uncertainty)}
              x2={x(m.value + m.uncertainty)}
              y1={30 + i * 44}
              y2={30 + i * 44}
              stroke={i === 0 ? '#e9b67b' : '#77d8b9'}
              strokeWidth="3"
            />
            <circle cx={x(m.value)} cy={30 + i * 44} r="4" fill="#eaf1f8" />
          </g>
        ))}
      </svg>
      <figcaption>
        mW [MeV] · 1σ totals; LHCb components added in quadrature · no combined average
      </figcaption>
    </figure>
  );
}
export function EnergyPlot({
  events,
  compact = false,
  threshold = null,
}: {
  events: CosmicEvent[];
  compact?: boolean;
  threshold?: number | null;
}) {
  const shown = compact
    ? events.filter((e) => e.kind === 'cosmic-ray').slice(0, 3)
    : events.slice(0, 14);
  const x = (v: number) => 160 + ((Math.log10(v) + 1) / 5) * 440;
  const height = 60 + shown.length * 32;
  return (
    <figure className="plot" tabIndex={0}>
      <svg
        viewBox={'0 0 690 ' + height}
        role="img"
        aria-label="Log-scale reconstructed primary energy with published uncertainty bars. Cosmic rays and neutrino estimates are labeled separately."
      >
        {[0.1, 1, 10, 100, 1000].map((v) => (
          <g key={v}>
            <line x1={x(v)} x2={x(v)} y1="5" y2={height - 34} className="gridline" />
            <text x={x(v)} y={height - 12} textAnchor="middle">
              {v}
            </text>
          </g>
        ))}
        {threshold !== null && threshold > 0 && (
          <g>
            <line
              x1={x(threshold)}
              x2={x(threshold)}
              y1="5"
              y2={height - 34}
              className="threshold"
            />
            <text x={x(threshold) + 5} y="12">
              ≥{threshold} EeV
            </text>
          </g>
        )}
        {shown.map((e, i) => {
          const lo = e.statMinus ?? e.total,
            hi = e.statPlus ?? e.total;
          return (
            <g key={e.id} style={{ color: e.kind === 'neutrino' ? '#d6b3ff' : '#76d5ed' }}>
              <text x="0" y={25 + i * 32}>
                {e.name}
              </text>
              {e.conditionalRange && (
                <line
                  x1={x(e.conditionalRange.low)}
                  x2={x(e.conditionalRange.high)}
                  y1={21 + i * 32}
                  y2={21 + i * 32}
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeDasharray="2 3"
                />
              )}
              {lo !== null && hi !== null && (
                <line
                  x1={x(Math.max(0.01, e.energy - lo))}
                  x2={x(e.energy + hi)}
                  y1={21 + i * 32}
                  y2={21 + i * 32}
                  stroke="currentColor"
                  strokeWidth="3"
                />
              )}
              {e.sysMinus !== null && e.sysPlus !== null && (
                <line
                  x1={x(e.energy - e.sysMinus)}
                  x2={x(e.energy + e.sysPlus)}
                  y1={27 + i * 32}
                  y2={27 + i * 32}
                  stroke="currentColor"
                  strokeDasharray="4 3"
                />
              )}
              <circle cx={x(e.energy)} cy={21 + i * 32} r="4" fill="currentColor" />
              <text x="680" y={25 + i * 32} textAnchor="end">
                {e.energy}
              </text>
            </g>
          );
        })}
      </svg>
      <figcaption>
        Energy [EeV], logarithmic
        {threshold !== null && threshold > 0
          ? ' · dashed vertical: selected threshold ' + threshold + ' EeV'
          : ' · no primary threshold applied'}
        {!compact
          ? ' · solid bars: published reconstruction/statistical or total; dashed horizontal: systematic. Dotted horizontal: conditional 90% neutrino range. Missing intervals are not zero.'
          : ''}
      </figcaption>
    </figure>
  );
}
export function FrequencyPlot({ compact = false }: { compact?: boolean }) {
  const step = compact ? 28 : 37;
  const bands = [
    { name: 'Pulsar timing', min: 1e-9, max: 1e-7, color: '#8ea1c7' },
    { name: 'LISA · design', min: 1e-4, max: 0.1, color: '#c5a2f2' },
    { name: 'Ground interferometers', min: 10, max: 1000, color: '#9d7fe9' },
  ];
  const x = (n: number) => 180 + ((Math.log10(n) + 9) / 12) * 430;
  return (
    <figure className="plot" tabIndex={0}>
      <svg
        viewBox={compact ? '0 0 690 118' : '0 0 690 165'}
        role="img"
        aria-label="Representative frequency coverage: pulsar timing nanohertz, LISA millihertz, ground detectors tens to thousands of hertz. Bands are not sensitivity curves."
      >
        {[-9, -6, -3, 0, 3].map((v) => (
          <g key={v}>
            <line
              x1={x(10 ** v)}
              x2={x(10 ** v)}
              y1="5"
              y2={compact ? 90 : 120}
              className="gridline"
            />
            <text x={x(10 ** v)} y={compact ? 112 : 147} textAnchor="middle">
              10^{v}
            </text>
          </g>
        ))}
        {bands.map((b, i) => (
          <g key={b.name}>
            <text x="0" y={28 + i * step}>
              {b.name}
            </text>
            <rect
              x={x(b.min)}
              y={15 + i * step}
              width={x(b.max) - x(b.min)}
              height="15"
              fill={b.color}
              opacity=".75"
            />
          </g>
        ))}
      </svg>
      <figcaption>
        Observed GW frequency [Hz] · detector bands, not masses or sensitivity curves
      </figcaption>
    </figure>
  );
}
export function AperturePlot() {
  return (
    <figure className="aperture" tabIndex={0}>
      <svg
        viewBox="0 0 640 155"
        role="img"
        aria-label="Primary mirror aperture comparison: Hubble 2.4 meters and Webb 6.5 meters. HWO aperture is not finalized in this dataset."
      >
        <defs>
          <pattern id="mirrorGrid" width="15" height="15" patternUnits="userSpaceOnUse">
            <path d="M0 0h15v15" fill="none" stroke="#bc985e" strokeWidth=".5" />
          </pattern>
        </defs>
        <circle cx="95" cy="65" r={(62 * 2.4) / 6.5} fill="url(#mirrorGrid)" stroke="#e9ba7e" />
        <circle cx="300" cy="65" r="62" fill="url(#mirrorGrid)" stroke="#e9ba7e" />
        <circle cx="520" cy="65" r="44" fill="none" stroke="#758298" strokeDasharray="4 5" />
        <text x="520" y="72" textAnchor="middle" fontSize="25">
          ?
        </text>
        <text x="95" y="146" textAnchor="middle">
          Hubble · 2.4 m
        </text>
        <text x="300" y="146" textAnchor="middle">
          Webb · 6.5 m
        </text>
        <text x="520" y="146" textAnchor="middle">
          HWO · design trades
        </text>
      </svg>
      <figcaption>Aperture comparison · HWO circle is conceptual, not a size estimate</figcaption>
    </figure>
  );
}
