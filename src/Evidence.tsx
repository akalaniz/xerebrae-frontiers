import { useState, lazy, Suspense, Fragment } from 'react';
const MathFormula = lazy(() => import('./Math'));
import {
  curated,
  sources,
  facilities,
  source,
  prettyDate,
  type Facility,
  type CosmicEvent,
} from './data';
import { MuonPlot, WPlot, EnergyPlot } from './Charts';
import type { Report } from '../shared/schema';
export function Cite({ ids }: { ids: string[] }) {
  return (
    <div className="citations">
      {ids.map((id) => {
        const s = source(id);
        return s ? (
          <a href={s.url} key={id} target="_blank" rel="noreferrer">
            {s.name} ↗{s.failure && <span className="sr-only"> · automated retrieval failed</span>}
          </a>
        ) : null;
      })}
    </div>
  );
}
export function Formula({ value }: { value: string }) {
  return (
    <Suspense fallback={<span className="formula">{value}</span>}>
      <MathFormula value={value} />
    </Suspense>
  );
}
const labels = {
  measurement: 'Experimental measurement',
  prediction: 'Standard Model prediction',
  experimentalUncertainty: 'Experimental uncertainties',
  theoreticalUncertainty: 'Theoretical uncertainties',
  significance: 'Statistical significance',
  competing: 'Competing measurements',
  revisions: 'Revised theory / analysis',
  confirmation: 'Independent confirmation',
  future: 'Experiments that can resolve it',
};
import { NuclearClocks } from './NuclearClocks';
export function Precision() {
  const [query, setQuery] = useState(''),
    [kind, setKind] = useState('All evidence'),
    [stage, setStage] = useState('All stages'),
    [since, setSince] = useState('');
  const rows = curated.dossiers.filter(
    (d) =>
      (d.title + ' ' + d.experiment + ' ' + d.category)
        .toLowerCase()
        .includes(query.toLowerCase()) &&
      (kind === 'All evidence' || d.evidence === kind) &&
      (stage === 'All stages' || d.stage === stage) &&
      (!since || (d.publishedAt !== null && d.publishedAt >= since)),
  );
  return (
    <>
      <div className="two-col">
        <section className="surface">
          <div className="eyebrow green">REFERENCE COMPARISON / MUON g−2</div>
          <h2>Theory determines the interpretation.</h2>
          <MuonPlot />
          <Cite ids={['fnal-final', 'wp25', 'wp20']} />
        </section>
        <section className="surface">
          <div className="eyebrow amber">CROSS-EXPERIMENT CHECK / W MASS</div>
          <h2>Precision is not consensus.</h2>
          <WPlot />
          <p>
            Keep the CDF result, independent collider measurements and the selected electroweak fit
            separate.
          </p>
          <Cite ids={['cdf', 'cms', 'atlas-w', 'lhcb-w']} />
        </section>
      </div>
      <NuclearClocks />
      <div className="section-title">
        <h2>Evidence dossiers</h2>
        <span>
          {rows.length} of {curated.dossiers.length} reviewed topic summaries
        </span>
      </div>
      <div className="filters">
        <label>
          Observable / experiment
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search aμ, flavor, CMS…"
          />
        </label>
        <label>
          Evidence type
          <select value={kind} onChange={(e) => setKind(e.target.value)}>
            {['All evidence', ...new Set(curated.dossiers.map((d) => d.evidence))].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
        <label>
          Stage
          <select value={stage} onChange={(e) => setStage(e.target.value)}>
            {['All stages', ...new Set(curated.dossiers.map((d) => d.stage))].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
        <label>
          Published since
          <input type="date" value={since} onChange={(e) => setSince(e.target.value)} />
        </label>
      </div>
      {!rows.length && <p className="empty">No dossiers match these filters.</p>}
      {rows.map((d, i) => (
        <details
          className="dossier"
          key={d.id}
          open={i === 0 && query === '' && kind === 'All evidence'}
        >
          <summary>
            <div>
              <span className="eyebrow">
                {d.category} / {d.evidence}
              </span>
              <h3>{d.title}</h3>
              <p>{d.summary}</p>
            </div>
            <span className="status">{d.status}</span>
          </summary>
          <div className="dossier-body">
            <Formula value={d.symbol} />
            <div className="meta">
              Publication/revision: {prettyDate(d.publishedAt)} · scientific review:{' '}
              {curated.reviewedAt} · {d.experiment}
            </div>
            <dl className="evidence-grid">
              {Object.entries(labels).map(([key, label]) => (
                <div key={key}>
                  <dt>{label}</dt>
                  <dd>{d[key as keyof typeof labels]}</dd>
                </div>
              ))}
            </dl>
            <Cite ids={d.sources} />
          </div>
        </details>
      ))}
    </>
  );
}
export function FacilityCards({
  topic,
  initial = 6,
  upcomingOnly = false,
}: {
  topic: string;
  initial?: number;
  upcomingOnly?: boolean;
}) {
  const [filter, setFilter] = useState(upcomingOnly ? 'Upcoming' : 'All'),
    [q, setQ] = useState(''),
    [expanded, setExpanded] = useState(false);
  const selected = facilities.filter(
    (f) =>
      f.topic === topic &&
      (!upcomingOnly || f.upcoming) &&
      (!q || (f.name + ' ' + f.method + ' ' + f.site).toLowerCase().includes(q.toLowerCase())) &&
      ((filter === 'All' && !f.site.includes('historical')) ||
        (filter === 'Upcoming' && f.upcoming) ||
        (filter === 'Ground' && f.environment === 'ground') ||
        (filter === 'Space' && f.environment === 'space') ||
        (filter === 'Historical' && f.site.includes('historical')) ||
        (filter === 'Unknown' && f.stage === 'Unknown')),
  );
  const shown = expanded ? selected : selected.slice(0, initial);
  return (
    <>
      <div className="filters">
        <label>
          Find a facility
          <input
            placeholder="Name, detector, location…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </label>
        <label>
          Roster filter
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            {[
              'All',
              'Upcoming',
              ...(topic === 'telescopes' ? ['Ground', 'Space', 'Historical'] : []),
              'Unknown',
            ].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <span className="coverage">
          {selected.length} facilities · {selected.filter((f) => f.reviewedAt).length} reviewed
        </span>
      </div>
      <div className="facility-grid">
        {shown.map((f) => (
          <FacilityCard key={f.id} facility={f} />
        ))}
      </div>
      {!shown.length && <p className="empty">No facilities match this selection.</p>}
      {selected.length > initial && (
        <button className="secondary more" onClick={() => setExpanded(!expanded)}>
          {expanded
            ? 'Show fewer facilities'
            : topic === 'telescopes'
              ? 'Show more current telescopes'
              : 'Expand detector roster'}{' '}
          ({selected.length})
        </button>
      )}
    </>
  );
}
export function FacilityCard({ facility: f }: { facility: Facility }) {
  const refs = [...new Set([f.source, ...f.facts.map((fact) => fact.source)])];
  return (
    <details className="facility" data-facility={f.id}>
      <summary>
        <span className={'status ' + (f.stage === 'Unknown' ? 'unknown' : '')}>
          {f.stage === 'Unknown' ? 'Review pending' : f.stage}
        </span>
        <h3>{f.name}</h3>
        <p>{f.method}</p>
        <span className="meta">
          {f.site} <span className="expand">＋</span>
        </span>
      </summary>
      <div className="facility-detail">
        <p>{f.note}</p>
        <dl>
          {f.facts.map((fact) => (
            <Fragment key={fact.label}>
              <dt>{fact.label}</dt>
              <dd>
                {fact.value}{' '}
                <a
                  className="fact-reference"
                  href={source(fact.source)?.url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={fact.label + ' source: ' + source(fact.source)?.name}
                >
                  [{refs.indexOf(fact.source) + 1}]
                </a>
              </dd>
            </Fragment>
          ))}
          {!f.facts.length && f.launchAt && (
            <>
              <dt>Recorded milestone</dt>
              <dd>{f.launchAt}</dd>
            </>
          )}
          {!f.facts.length && f.aperture !== null && (
            <>
              <dt>Aperture</dt>
              <dd>{f.aperture} m</dd>
            </>
          )}
        </dl>
        <p className="facility-review">
          {f.stageAsOf && <>Status source dated {prettyDate(f.stageAsOf)} · </>}
          {f.reviewedAt ? <>Reviewed {prettyDate(f.reviewedAt)}</> : 'Scientific review pending'}
        </p>
        {f.id === 'pta' && (
          <a className="text-link" href="#/pta">
            How pulsar timing detects gravitational waves →
          </a>
        )}
        <ol className="facility-sources">
          {refs.map((id) => {
            const s = source(id);
            return s ? (
              <li key={id}>
                <a href={s.url} target="_blank" rel="noreferrer">
                  {s.name} ↗
                </a>
              </li>
            ) : null;
          })}
        </ol>
      </div>
    </details>
  );
}
export function EventRegister({ events }: { events: CosmicEvent[] }) {
  const [threshold, setThreshold] = useState(100),
    [q, setQ] = useState(''),
    [sort, setSort] = useState('energy'),
    [kind, setKind] = useState('cosmic-ray');
  const rows = events
    .filter(
      (e) =>
        e.kind === kind &&
        (kind === 'neutrino' || e.energy >= threshold) &&
        (e.name + ' ' + e.observatory).toLowerCase().includes(q.toLowerCase()),
    )
    .sort((a, b) =>
      sort === 'energy'
        ? b.energy - a.energy
        : sort === 'energy-asc'
          ? a.energy - b.energy
          : b.eventAt.localeCompare(a.eventAt),
    );
  const energies = rows.map((e) => e.energy);
  const sortDescription =
    sort === 'energy'
      ? 'highest energy first'
      : sort === 'energy-asc'
        ? 'lowest energy first'
        : 'newest event first';
  return (
    <section id="event-register">
      <div className="section-title">
        <h2>Extreme-event register</h2>
        <span>{rows.length} matching public records</span>
      </div>
      <p className="muted">
        Incomplete public coverage. This is not a real-time trigger stream. Primary cosmic-ray and
        inferred neutrino energies remain separate.
      </p>
      <div className="filters">
        <label>
          Messenger
          <select aria-label="Messenger" value={kind} onChange={(e) => setKind(e.target.value)}>
            <option value="cosmic-ray">Cosmic-ray primaries</option>
            <option value="neutrino">Neutrinos</option>
          </select>
        </label>
        <label>
          Primary threshold
          <select
            aria-label="Primary threshold"
            value={threshold}
            disabled={kind === 'neutrino'}
            onChange={(e) => setThreshold(Number(e.target.value))}
          >
            <option value={100}>≥100 EeV · extreme selection</option>
            <option value={50}>≥50 EeV · context</option>
            <option value={0}>All published catalog entries</option>
          </select>
        </label>
        <label>
          Search
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Event or observatory"
          />
        </label>
        <label>
          Sort
          <select aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="energy">Energy, descending</option>
            <option value="energy-asc">Energy, ascending</option>
            <option value="date">Event date, newest</option>
          </select>
        </label>
      </div>
      <p className="event-result-status" role="status" aria-live="polite" aria-atomic="true">
        {rows.length} records ·{' '}
        {kind === 'neutrino'
          ? 'neutrinos; primary threshold not applied'
          : threshold
            ? 'primary energy ≥' + threshold + ' EeV'
            : 'all primary energies'}
        {' · '}
        {sortDescription}
        {rows.length > 0 && (
          <>
            {' '}
            · range {Math.min(...energies)}–{Math.max(...energies)} EeV
          </>
        )}
      </p>
      <details className="event-plot">
        <summary>
          Energy plot · first {Math.min(14, rows.length)} of {rows.length} matching records
        </summary>
        <p className="muted">
          The plot follows the selected sort order. Lowering the threshold can leave the
          highest-energy entries unchanged; the table contains every matching record.
        </p>
        <EnergyPlot events={rows} threshold={kind === 'neutrino' ? null : threshold || null} />
      </details>
      <div
        className="table-scroll"
        key={kind + ':' + threshold + ':' + sort + ':' + q}
        tabIndex={0}
        role="region"
        aria-label="Filtered event results"
      >
        <table>
          <caption>UTC event dates; published central energies and uncertainties</caption>
          <thead>
            <tr>
              <th>Event / instrument</th>
              <th>Event UTC</th>
              <th>Publication</th>
              <th>Energy</th>
              <th>Uncertainty [EeV]</th>
              <th>Evidence</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((e) => (
              <tr key={e.id}>
                <td>
                  <strong>{e.name}</strong>
                  <small>{e.observatory}</small>
                </td>
                <td>{prettyDate(e.eventAt)}</td>
                <td>{prettyDate(e.publishedAt)}</td>
                <td className="numeric">
                  {e.energy} EeV<small>{(e.energy * 1e18).toExponential(3)} eV</small>
                </td>
                <td>
                  {e.conditionalRange ? (
                    e.conditionalRange.low +
                    '–' +
                    e.conditionalRange.high +
                    ' (' +
                    e.conditionalRange.coverage +
                    '% conditional range)'
                  ) : e.statMinus !== null ? (
                    <>
                      stat −{e.statMinus} / +{e.statPlus}
                      <small>
                        sys −{e.sysMinus ?? '?'} / +{e.sysPlus ?? '?'}
                      </small>
                    </>
                  ) : e.total !== null ? (
                    '±' + e.total + ' published'
                  ) : (
                    'Unknown interval'
                  )}
                </td>
                <td>
                  <details>
                    <summary>Source & interpretation</summary>
                    <p>{e.note}</p>
                    <Cite ids={[e.source]} />
                  </details>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <p className="empty">No events match these filters.</p>}
      </div>
    </section>
  );
}
export function News({ topic, reports }: { topic: string; reports: Report[] }) {
  const list = reports
    .filter(
      (r) =>
        r.topic === topic &&
        (topic !== 'cosmic' ||
          /neutrino|cosmic|detector|upgrade|physics|black hole|gamma|supernova|analysis|source|particle|sensitivity/i.test(
            r.title,
          )),
    )
    .slice(0, 16);
  return (
    <section id="latest-reports">
      <div className="section-title">
        <h2>{topic === 'gw' ? 'Published catalog events' : 'Latest source reports'}</h2>
        <span>Fetched metadata · not scientifically reviewed</span>
      </div>
      {!list.length ? (
        <p className="empty">
          No matching reports in this source window. A successful check can return zero new items;
          coverage is limited.
        </p>
      ) : (
        <div className="news-list">
          {list.map((r) => (
            <article key={r.sourceId + r.id}>
              <time>{prettyDate(r.publishedAt ?? r.eventAt)}</time>
              <div>
                <a href={r.url} target="_blank" rel="noreferrer">
                  {r.title} ↗
                </a>
                <p>
                  {r.sourceId} · {r.publicationStatus ?? r.kind} ·{' '}
                  {r.retracted ? 'RETRACTED' : 'New report / not yet scientifically reviewed'}
                  {r.revision ? ' · revision ' + r.revision : ''}
                </p>
                <small>
                  Event: {prettyDate(r.eventAt)} · publication: {prettyDate(r.publishedAt)} ·
                  retrieved: {prettyDate(r.retrievedAt)}
                </small>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
export function Methodology() {
  const repository = import.meta.env.VITE_REPOSITORY_URL;
  const approvedRepo =
    typeof repository === 'string' && /^https:\/\/github.com\/[\w.-]+\/[\w.-]+$/.test(repository)
      ? repository
      : null;
  return (
    <>
      <section className="surface prose">
        <div className="eyebrow">PROVENANCE / LIMITS / CORRECTIONS</div>
        <h2>A source check is not a scientific review.</h2>
        <p>
          Curated comparisons retain their review dates. Automatic adapters collect titles, dates
          and source links into a separate unreviewed report stream; they cannot change central
          values or mission stages. Public coverage is incomplete.
        </p>
        <div className="two-col">
          <div>
            <h3>Evidence interpretation</h3>
            <p>
              Measured deviations, experimental disagreement, theory-input tension, upper bounds and
              sensitivity projections have distinct labels. Oscillations extend the massless minimal
              Standard Model. Astrophysical source puzzles, gravitational waves and telescope
              discoveries are not automatically BSM evidence.
            </p>
            <h3>Dates & statistical treatment</h3>
            <p>
              Event time, publication, source revision, successful retrieval and scientific review
              are separate. Unknowns are never zeros. Muon pulls assume independent Gaussian
              experiment/theory uncertainties; correlated measurements and incompatible predictions
              are not averaged.
            </p>
          </div>
          <div>
            <h3>Refresh & privacy</h3>
            <p>
              Local development uses a loopback refresh worker. A static build without a worker
              tries verified public CORS sources for NASA and INSPIRE, then reloads its snapshot for
              unsupported or failed sources and says so. Topic feeds are bounded and allowlisted;
              zero matches is a valid outcome. No accounts, analytics, personal records or browser
              secrets are used.
            </p>
            <h3>Corrections & ownership</h3>
            <p>
              Edit data/curated.json with the source-review skill, run validation and record the
              rationale in data/pending-review.json. A GitHub correction issue template is prepared
              locally; its public link becomes available after repository approval.
            </p>
          </div>
        </div>
        {approvedRepo && (
          <p>
            <a
              href={approvedRepo + '/issues/new?template=scientific-correction.yml'}
              target="_blank"
              rel="noreferrer"
            >
              Submit a sourced scientific correction ↗
            </a>{' '}
            ·{' '}
            <a
              href={approvedRepo + '/actions/workflows/pages.yml'}
              target="_blank"
              rel="noreferrer"
            >
              Owner manual refresh (GitHub sign-in) ↗
            </a>
          </p>
        )}
        <p>
          <a
            href={import.meta.env.BASE_URL + 'data/pending-reports.json'}
            target="_blank"
            rel="noreferrer"
          >
            Download the unreviewed source-report queue ↗
          </a>
        </p>
        <h3>Graphics & licenses</h3>
        <p>
          All plots are original SVGs derived from cited values or explicitly labeled conceptual
          diagrams. No hotlinked imagery. Inter and IBM Plex Mono are bundled under the SIL Open
          Font License; KaTeX is MIT licensed. Scientific article text is not republished.
        </p>
      </section>
      <div className="section-title">
        <h2>Source registry</h2>
        <span>{sources.length} registered references</span>
      </div>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Source</th>
              <th>Domain / type</th>
              <th>Retrieved</th>
              <th>Reviewed</th>
              <th>Check state</th>
            </tr>
          </thead>
          <tbody>
            {sources.map((s) => (
              <tr key={s.id}>
                <td>
                  <a href={s.url} target="_blank" rel="noreferrer">
                    {s.name} ↗
                  </a>
                  <small>{s.allowedHost}</small>
                </td>
                <td>
                  {s.domain} / {s.type}
                </td>
                <td>{prettyDate(s.retrievedAt)}</td>
                <td>{prettyDate(s.reviewedAt)}</td>
                <td>
                  {s.failure ??
                    (s.retrievedAt ? 'Retrieved; not proof of every claim' : 'Not checked')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export function NeutrinoContext() {
  return (
    <section>
      <div className="section-title">
        <h2>Neutrino events, associations & populations</h2>
        <span>Energy definitions remain distinct</span>
      </div>
      <div className="two-col">
        {curated.neutrinoContext.map((r) => (
          <article className="surface" key={r.title}>
            <div className="eyebrow cyan">{r.date}</div>
            <h3>{r.title}</h3>
            <h2 style={{ marginTop: 14 }}>{r.value}</h2>
            <p>{r.meaning}</p>
            <p>{r.significance}</p>
            <Cite ids={[r.source]} />
          </article>
        ))}
      </div>
    </section>
  );
}
