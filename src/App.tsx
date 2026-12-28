import { restoreBrowserSnapshot, snapshotKey } from './cache';
import { useEffect, useRef, useState } from 'react';
import initial from '../public/data/snapshot.json';
import augerData from '../public/data/auger.json';
import { Refresh, Snapshot, mergeReports, topics, isStale, type Topic } from '../shared/schema';
import { curated, sources, facilities, Auger, prettyDate } from './data';
import { MuonPlot, FrequencyPlot, AperturePlot } from './Charts';
import { CollisionEnergyPlot, CollisionEnergyGuide, amaterasuCom } from './CosmicCollision';
import { lhcComTeV, fccComTeV } from './collisionEnergy';
import { InspiralFrequency, FrequencyGuide } from './FrequencyGuide';
import PtaGuide, { PtaClue } from './PtaGuide';
import GzkGuide from './GzkGuide';
import {
  Precision,
  FacilityCards,
  FacilityCard,
  EventRegister,
  NeutrinoContext,
  News,
  Methodology,
  Cite,
} from './Evidence';
const nav = [
  ['overview', 'Briefing'],
  ['precision', 'Precision Physics'],
  ['cosmic', 'Cosmic Messengers'],
  ['gw', 'Gravitational Waves'],
  ['telescopes', 'Telescopes'],
  ['sources', 'Sources & Methodology'],
];
const titles: Record<string, [string, string, string]> = {
  overview: [
    'EXPERIMENTAL INTELLIGENCE / BRIEFING 01',
    'At the edge of what we know.',
    'Measurements, uncertainties and the experiments that could change the picture.',
  ],
  precision: [
    'STANDARD MODEL / STRESS TESTS',
    'Precision Physics',
    'Separate a measured discrepancy from its interpretation.',
  ],
  cosmic: [
    'ASTROPARTICLE PHYSICS / MESSENGERS',
    'Cosmic Messengers',
    'Extreme primary energies, neutrino candidates and unresolved source populations.',
  ],
  gw: [
    'GENERAL RELATIVITY / MULTIMESSENGER',
    'Gravitational Waves',
    'Published events, detector capabilities and future observatories.',
  ],
  telescopes: [
    'ASTROPHYSICS & COSMOLOGY / OBSERVATORIES',
    'Telescopes',
    'Instrument capabilities, mission stages and the next observing frontier.',
  ],
  pta: [
    'GENERAL RELATIVITY / PULSAR TIMING',
    'Pulsar Timing Arrays',
    'What the detector measures, what the evidence supports, and how the Hellings–Downs curve is derived.',
  ],
  sources: [
    'SCIENTIFIC RECORD / TRANSPARENCY',
    'Sources & Methodology',
    'Trace the evidence. Understand what is known, inferred and still unreviewed.',
  ],
};
function getRoute() {
  const r = window.location.hash.replace(/^#\/?/, '');
  if (r === 'precision/clocks') return 'precision';
  return nav.some(([id]) => id === r) || r === 'pta' ? r : 'overview';
}
function jump(id: string) {
  document.getElementById(id)?.scrollIntoView({
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    block: 'start',
  });
}
export default function App() {
  const [route, setRoute] = useState(getRoute),
    [snapshot, setSnapshot] = useState(() => restoreBrowserSnapshot(initial)),
    [busy, setBusy] = useState<string[]>([]),
    [messages, setMessages] = useState<Record<string, string>>({}),
    [online, setOnline] = useState(navigator.onLine),
    [upcoming, setUpcoming] = useState(false);
  const directChecks = useRef<Record<string, number>>({});
  useEffect(() => {
    try {
      localStorage.setItem(snapshotKey, JSON.stringify(snapshot));
    } catch {
      /* Storage denied or full: keep the validated in-memory snapshot. */
    }
  }, [snapshot]);
  const heading = useRef<HTMLHeadingElement>(null);
  const busyRef = useRef(new Set<string>());
  const events = [...curated.events, ...Auger.parse(augerData).events];
  const api =
    location.hostname === '127.0.0.1'
      ? 'http://127.0.0.1:8787'
      : import.meta.env.VITE_REFRESH_API_BASE || '';
  useEffect(() => {
    function focusClock() {
      if (location.hash !== '#/precision/clocks') return false;
      const section = document.getElementById('clocks');
      section?.focus({ preventScroll: true });
      section?.scrollIntoView();
      return true;
    }
    focusClock();
    const change = () => {
      setRoute(getRoute());
      window.scrollTo(0, 0);
      requestAnimationFrame(() => {
        if (!focusClock()) heading.current?.focus();
      });
    };
    const network = () => setOnline(navigator.onLine);
    window.addEventListener('hashchange', change);
    window.addEventListener('online', network);
    window.addEventListener('offline', network);
    return () => {
      window.removeEventListener('hashchange', change);
      window.removeEventListener('online', network);
      window.removeEventListener('offline', network);
    };
  }, []);
  useEffect(() => {
    if ('serviceWorker' in navigator && import.meta.env.PROD)
      navigator.serviceWorker.register(import.meta.env.BASE_URL + 'sw.js').catch(() => {
        /* Core snapshot remains bundled if browser storage is unavailable. */
      });
  }, []);
  async function refresh(topic: Topic) {
    if (busyRef.current.has(topic)) return;
    busyRef.current.add(topic);
    setBusy([...busyRef.current]);
    setMessages((m) => ({ ...m, [topic]: 'Checking ' + topic + ' sources…' }));
    try {
      if (!api) {
        let directFailure = '';
        if (directChecks.current[topic] && Date.now() - directChecks.current[topic] < 600000) {
          setMessages((m) => ({
            ...m,
            [topic]:
              'Direct source cooldown: last-good data retained; checked ' +
              Math.round((Date.now() - directChecks.current[topic]) / 1000) +
              's ago. Retry after 10 minutes.',
          }));
          return;
        }
        if (['precision', 'telescopes', 'upcoming-space'].includes(topic)) {
          const { collectTopic } = await import('../shared/adapters');
          const direct = await collectTopic(topic, snapshot.reports);
          directChecks.current[topic] = Date.now();
          directFailure = direct.checks
            .filter((c) => !c.ok)
            .map((c) => c.sourceId + ': ' + c.error)
            .join(' · ');
          if (direct.checks.every((c) => c.ok)) {
            setSnapshot((s) => ({
              ...s,
              checkedAt: direct.checkedAt,
              reports: mergeReports(s.reports, direct.reports),
              checks: [
                ...s.checks.filter((c) => !direct.checks.some((n) => n.sourceId === c.sourceId)),
                ...direct.checks,
              ],
            }));
            setMessages((m) => ({
              ...m,
              [topic]:
                'Direct public CORS query · ' +
                direct.checks
                  .map((c) => c.sourceId + ': OK (' + c.count + ' returned)')
                  .join(' · ') +
                '. Curated scientific values unchanged.',
            }));
            return;
          }
        }
        const r = await fetch(import.meta.env.BASE_URL + 'data/snapshot.json', {
          cache: 'no-store',
          signal: AbortSignal.timeout(20000),
        });
        if (!r.ok) throw new Error('Snapshot HTTP ' + r.status);
        const data = Snapshot.parse(await r.json());
        setSnapshot((s) => ({ ...data, reports: mergeReports(s.reports, data.reports) }));
        setMessages((m) => ({
          ...m,
          [topic]:
            'Snapshot mode — live search not configured. Reloaded published snapshot.' +
            (directFailure
              ? ' Direct-source failure: ' + directFailure
              : ' No internet search performed for this topic.'),
        }));
        return;
      }
      const response = await fetch(api + '/api/refresh?topic=' + topic, {
        signal: AbortSignal.timeout(25000),
      });
      if (!response.ok)
        throw new Error(
          'Refresh HTTP ' +
            response.status +
            (response.headers.get('Retry-After')
              ? ' · retry after ' + response.headers.get('Retry-After') + 's'
              : ''),
        );
      const data = Refresh.parse(await response.json());
      if (data.topic !== topic) throw new Error('Wrong topic response');
      setSnapshot((s) => ({
        ...s,
        checkedAt: data.checkedAt,
        reports: mergeReports(s.reports, data.reports),
        checks: [
          ...s.checks.filter((c) => !data.checks.some((n) => n.sourceId === c.sourceId)),
          ...data.checks,
        ],
      }));
      const count = data.reports.filter(
        (r) => !snapshot.reports.some((p) => p.sourceId === r.sourceId && p.id === r.id),
      ).length;
      const changed = data.reports.filter((r) =>
        snapshot.reports.some(
          (p) =>
            p.sourceId === r.sourceId &&
            p.id === r.id &&
            (p.title !== r.title || p.revision !== r.revision || p.retracted !== r.retracted),
        ),
      ).length;
      const status = data.checks
        .map((c) => c.sourceId + ': ' + (c.ok ? 'OK (' + c.count + ' returned)' : c.error))
        .join(' · ');
      setMessages((m) => ({
        ...m,
        [topic]:
          status +
          ' · ' +
          count +
          ' new / ' +
          changed +
          ' updated · ' +
          (data.cached
            ? 'cached, ' + Math.round(data.cacheAgeSeconds) + 's old'
            : 'source checked ' + new Date(data.checkedAt).toLocaleTimeString()) +
          '. Curated scientific values unchanged.',
      }));
    } catch (e) {
      setMessages((m) => ({
        ...m,
        [topic]:
          (e instanceof Error ? e.message : 'Request failed') +
          ' — retained last-good snapshot. Source may be offline, blocked by CORS or unavailable.',
      }));
    } finally {
      busyRef.current.delete(topic);
      setBusy([...busyRef.current]);
    }
  }
  async function refreshAll() {
    for (let i = 0; i < topics.length; i += 2)
      await Promise.all(topics.slice(i, i + 2).map(refresh));
  }
  const headingInfo = titles[route],
    success = sources.filter((s) => s.retrievedAt && !s.failure).length;
  const refreshButton = (topic: Topic, label: string) => (
    <button
      className="secondary"
      disabled={busy.includes(topic)}
      onClick={() => void refresh(topic)}
    >
      <span aria-hidden="true">↻</span> {busy.includes(topic) ? 'Checking…' : label}
    </button>
  );
  return (
    <div className="app">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="masthead">
        <a className="brand" href="#/overview">
          <img src={import.meta.env.BASE_URL + 'mark.svg'} alt="" width="36" height="36" />
          <div>
            XEREBRAE<span>FRONTIERS OF PHYSICS</span>
          </div>
        </a>
        <div className="header-context">
          <span className="small-label">
            A LIVE INTELLIGENCE DASHBOARD FOR THE EXPERIMENTAL FRONTIER
          </span>
          <span className="meta">
            Curated review {curated.reviewedAt} · {success}/{sources.length} source URLs retrieved
          </span>
        </div>
        <button
          className="refresh-all"
          disabled={busy.length > 0}
          onClick={() => void refreshAll()}
        >
          <span aria-hidden="true">↻</span> {busy.length ? 'Checking sources…' : 'Refresh all'}
        </button>
      </header>
      <nav aria-label="Primary navigation">
        {nav.map(([id, name], i) => (
          <a
            href={'#/' + id}
            key={id}
            aria-current={route === id || (route === 'pta' && id === 'gw') ? 'page' : undefined}
          >
            <span className="nav-index" aria-hidden="true">
              {String(i).padStart(2, '0')}
            </span>
            {name}
          </a>
        ))}
      </nav>
      <div className="healthbar">
        <span>
          <span className={'dot ' + (!online ? 'offline' : '')} />
          {online
            ? api
              ? location.hostname === '127.0.0.1'
                ? 'LOCAL / LIVE SOURCE QUERIES'
                : 'LIVE SOURCE QUERIES'
              : 'SNAPSHOT MODE'
            : 'OFFLINE / BUNDLED EVIDENCE'}
        </span>
        <span>
          Source check {prettyDate(snapshot.checkedAt)} UTC ·{' '}
          {snapshot.checks.filter((c) => c.ok).length}/{snapshot.checks.length} adapters succeeded
          {isStale(snapshot.checkedAt) ? ' · STALE SNAPSHOT' : ''}
        </span>
        <a href="#/sources">Coverage & provenance ↗</a>
      </div>
      <main id="main">
        <div className="page-heading">
          <div>
            <div className="eyebrow">{headingInfo[0]}</div>
            <h1 ref={heading} tabIndex={-1}>
              {headingInfo[1]}
            </h1>
            <p>{headingInfo[2]}</p>
          </div>
          <span className="edition">
            05 DEC
            <br />
            <strong>2026</strong>
          </span>
        </div>
        {Object.keys(messages).length > 0 && (
          <div className="refresh-results" role="status" aria-live="polite">
            {Object.entries(messages).map(([topic, text]) => (
              <p key={topic}>
                <strong>{topic}</strong> {text}
              </p>
            ))}
          </div>
        )}
        {!online && (
          <p className="notice">
            Offline. Reading the bundled and last-good evidence. Refresh requires a connection.
          </p>
        )}
        {route === 'overview' && (
          <>
            <div className="overview-grid">
              <section className="brief-panel precision-panel">
                <div className="panel-top">
                  <span className="eyebrow green">01 / PRECISION PHYSICS</span>
                  <a href="#/precision" aria-label="Open Precision Physics">
                    ↗
                  </a>
                </div>
                <div className="panel-title">
                  <h2>
                    Muon anomalous
                    <br />
                    magnetic moment
                  </h2>
                  <div className="kpi green">
                    127<span>ppb · FNAL precision</span>
                  </div>
                </div>
                <div
                  className="muon-definition"
                  aria-label="a mu equals g mu minus two, divided by two"
                >
                  a<sub>μ</sub> = (g<sub>μ</sub> − 2) / 2
                </div>
                <MuonPlot compact />
                <div className="panel-bottom">
                  <p>
                    <strong>FNAL aμ</strong> (116592070.5 ± 14.8) × 10⁻¹¹ · World average vs SM
                    (2025) <strong>0.60σ</strong>
                    <a className="clock-entry" href="#/precision/clocks">
                      New experimental frontier: thorium-229 nuclear clocks →{' '}
                      <span>Testing for drift in fundamental constants</span>
                    </a>
                  </p>
                  <a href="#/precision">
                    Compare muon g−2 & W-boson mass & thorium nuclear clocks <span>→</span>
                  </a>
                </div>
              </section>
              <section className="brief-panel cosmic-panel">
                <div className="panel-top">
                  <span className="eyebrow cyan">02 / COSMIC MESSENGERS</span>
                  <a href="#/cosmic" aria-label="Open Cosmic Messengers">
                    ↗
                  </a>
                </div>
                <div className="panel-title">
                  <h2>
                    Cosmic rays vs colliders:
                    <br />
                    centre-of-mass energy
                  </h2>
                  <div className="kpi cyan">
                    {Math.round(amaterasuCom / lhcComTeV)}×<span>LHC · Amaterasu (p)</span>
                  </div>
                </div>
                <div className="tags">
                  <span>Proton-primary assumption</span>
                  <span>FCC-hh · 2070s scenario</span>
                </div>
                <CollisionEnergyPlot />
                <div className="panel-bottom">
                  <p>
                    Amaterasu: 244 EeV lab → <strong>≈{Math.round(amaterasuCom)} TeV COM</strong> if
                    a proton. ≈{Math.round(amaterasuCom / fccComTeV)}× proposed FCC-hh; heavier
                    nuclei reduce √s<sub>NN</sub>.
                  </p>
                  <a href="#/cosmic">
                    COM comparison, assumptions & events <span>→</span>
                  </a>
                </div>
              </section>
              <section className="brief-panel gw-panel">
                <div className="panel-top">
                  <span className="eyebrow violet">03 / GRAVITATIONAL WAVES</span>
                  <a href="#/gw" aria-label="Open Gravitational Waves">
                    ↗
                  </a>
                </div>
                <div className="panel-title">
                  <h2>Greater mass → lower frequency</h2>
                </div>
                <div className="tags">
                  <span>GR / compact binaries</span>
                  <span>Schwarzschild ISCO approximation</span>
                </div>
                <InspiralFrequency />
                <FrequencyPlot compact />
                <div className="panel-bottom">
                  <p>
                    M = total mass; z = redshift.{' '}
                    <strong>
                      <a href="#/pta" className="pta-inline-clue">
                        Nanohertz pulsar timing ↗
                      </a>{' '}
                      probes binaries long before merger.
                    </strong>{' '}
                    The formula estimates late inspiral.
                  </p>
                  <a href="#/gw">
                    Mass, frequency & observatories <span>→</span>
                  </a>
                </div>
              </section>
              <section className="brief-panel telescope-panel">
                <div className="panel-top">
                  <span className="eyebrow amber">04 / TELESCOPES</span>
                  <a href="#/telescopes" aria-label="Open Telescopes">
                    ↗
                  </a>
                </div>
                <div className="panel-title">
                  <h2>
                    The instruments defining
                    <br />
                    our next questions.
                  </h2>
                  <div className="kpi amber">
                    6.5<span>m · Webb aperture</span>
                  </div>
                </div>
                <div className="tags">
                  <span>Astrophysics / cosmology</span>
                  <span>Capabilities & maturity</span>
                </div>
                <AperturePlot />
                <div className="panel-bottom">
                  <p>
                    <strong>HWO has a different remit.</strong> UV, visible and near-IR science; its
                    2040s ambition is not a firm launch commitment.
                  </p>
                  <a href="#/telescopes">
                    Review mission status <span>→</span>
                  </a>
                </div>
              </section>
            </div>
            <div className="briefing-note">
              <span className="eyebrow">READING THE FRONTIER</span>
              <p>
                A source puzzle is not a particle-physics anomaly. An upper bound is not a
                detection. A fresh retrieval is not a new scientific result.
              </p>
            </div>
            <div className="section-title">
              <h2>Developments that changed the interpretation</h2>
              <a href="#/precision">All precision dossiers →</a>
            </div>
            <div className="timeline">
              {curated.timeline.slice(0, 4).map((t) => (
                <article key={t.title}>
                  <time>{t.date}</time>
                  <h3>{t.title}</h3>
                  <p>{t.detail}</p>
                  <Cite ids={[t.source]} />
                </article>
              ))}
            </div>
            <Cite
              ids={['fnal-final', 'wp25', 'ta-paper', 'auger-catalog', 'o4', 'lisa', 'webb', 'hwo']}
            />
          </>
        )}
        {route === 'precision' && (
          <>
            <div className="toolbar">
              {refreshButton('precision', 'Refresh precision results')}
              <button className="secondary" onClick={() => jump('latest-reports')}>
                Latest publications ↓
              </button>
              <button className="secondary" onClick={() => jump('clocks')}>
                Nuclear clocks
              </button>
              <button className="secondary" onClick={() => jump('future-experiments')}>
                Future experiments ↓
              </button>
            </div>
            <Precision />
            <section id="future-experiments">
              <div className="section-title">
                <h2>Future experiments & independent methods</h2>
              </div>
              <FacilityCards topic="precision" upcomingOnly />
            </section>
            <News topic="precision" reports={snapshot.reports} />
          </>
        )}
        {route === 'cosmic' && (
          <>
            <div className="toolbar">
              {refreshButton('cosmic', 'Refresh cosmic messengers')}
              <button className="secondary" onClick={() => jump('gzk-lorentz')}>
                GZK & Lorentz invariance ↓
              </button>
              <button className="secondary" onClick={() => jump('event-register')}>
                Extreme-event catalog ↓
              </button>
              <button className="secondary" onClick={() => jump('detectors')}>
                Upcoming detectors & upgrades ↓
              </button>
              <button className="secondary" onClick={() => jump('latest-reports')}>
                Latest papers ↓
              </button>
            </div>
            <CollisionEnergyGuide />
            <GzkGuide />
            <div className="two-col">
              <section className="surface">
                <span className="eyebrow cyan">RECONSTRUCTED PRIMARY ENERGY</span>
                <h2>100 EeV = 10²⁰ eV</h2>
                <p>
                  The extreme-energy selection is narrower than the general UHECR category.
                  Water-Cherenkov tanks, scintillators, fluorescence and radio observe the air
                  shower; primary energy and composition are inferred.
                </p>
                <Cite ids={['auger-catalog', 'ta-paper', 'fly']} />
              </section>
              <section className="surface">
                <span className="eyebrow violet">HIGH-ENERGY NEUTRINOS</span>
                <h2>KM3-230213A · ~220 PeV</h2>
                <p>
                  Detected 13 Feb 2023; announced 12 Feb 2025. Inferred neutrino energy is not
                  measured secondary-muon energy. No established source. IceCube’s September 2026
                  follow-up found no evidence for a source in 15 years of data under the tested time
                  hypotheses; its flux constraints do not establish the KM3 event’s origin.
                </p>
                <Cite ids={['km3', 'ice-follow']} />
              </section>
            </div>
            <EventRegister events={events} />
            <NeutrinoContext />
            <section id="detectors">
              <div className="section-title">
                <h2>Observatories, detection methods & upgrades</h2>
              </div>
              <p className="muted">
                IceCube Upgrade and Gen2 are separate projects. ARCA targets high-energy neutrinos;
                ORCA primarily studies oscillations. Stage and effective-volume unknowns remain
                explicit.
              </p>
              <FacilityCards topic="cosmic" />
            </section>
            <News topic="cosmic" reports={snapshot.reports} />
          </>
        )}
        {route === 'gw' && (
          <>
            <div className="toolbar">
              {refreshButton('gw', 'Refresh gravitational waves')}
              <a className="secondary" href="#/pta">
                What is a PTA? →
              </a>
              <button className="secondary" onClick={() => jump('latest-reports')}>
                Latest events ↓
              </button>
              <button className="secondary" onClick={() => jump('gw-detectors')}>
                Upcoming observatories ↓
              </button>
            </div>
            <div className="two-col">
              <section className="surface">
                <span className="eyebrow violet">FREQUENCY COVERAGE</span>
                <h2>Different bands. Different sources.</h2>
                <FrequencyPlot />
                <Cite ids={['lisa', 'pta', 'gw-status', 'gw-bands']} />
              </section>
              <section className="surface">
                <span className="eyebrow">PUBLIC ALERTS ≠ CATALOG EVENTS</span>
                <h2>Confirmation has a lifecycle.</h2>
                <p>
                  Published GWOSC catalog records appear below. Candidate alerts can be revised or
                  retracted; no unreviewed alert is promoted here to a confirmed event.
                </p>
                <p>
                  O4 ended on 18 November 2025. Current detector uptime, IR1 and O5 schedules
                  require their own dated sources.
                </p>
                <Cite ids={['o4', 'gw-status', 'alerts']} />
                <a
                  className="text-link"
                  href="https://gracedb.ligo.org/"
                  target="_blank"
                  rel="noreferrer"
                >
                  Open official candidate / retraction stream ↗
                </a>
              </section>
            </div>
            <PtaClue />
            <FrequencyGuide />
            <section id="gw-detectors">
              <div className="section-title">
                <h2>Ground, space & pulsar timing</h2>
              </div>
              <FacilityCards topic="gw" />
            </section>
            <News topic="gw" reports={snapshot.reports} />
          </>
        )}
        {route === 'telescopes' && (
          <>
            <div className="toolbar">
              {refreshButton('telescopes', 'Refresh telescope news')}
              <button
                className="secondary"
                onClick={() => {
                  setUpcoming(!upcoming);
                  setTimeout(() => jump('upcoming-space'), 0);
                }}
              >
                {upcoming ? 'Close upcoming mission panel' : 'Upcoming space telescopes'}
              </button>
            </div>
            <div className="featured-missions">
              {['hubble', 'webb', 'hwo'].map((id) => (
                <FacilityCard key={id} facility={facilities.find((f) => f.id === id)!} />
              ))}
            </div>
            <section className="surface">
              <AperturePlot />
              <Cite ids={['hubble', 'webb', 'hwo']} />
            </section>
            {upcoming && (
              <section id="upcoming-space" className="upcoming-panel">
                <div className="section-title">
                  <h2>Upcoming space & ground programs</h2>
                  {refreshButton('upcoming-space', 'Update upcoming space telescopes')}
                </div>
                <p className="muted">
                  The update queries only upcoming-space reports. Use the roster filter to separate
                  ground and space facilities. Forecast dates do not imply operations.
                </p>
                <FacilityCards topic="telescopes" upcomingOnly />
                <News topic="upcoming-space" reports={snapshot.reports} />
              </section>
            )}
            <div className="section-title">
              <h2>Observatory roster</h2>
              <span>Current stage is never assumed from a name</span>
            </div>
            <FacilityCards topic="telescopes" initial={6} />
            <News topic="telescopes" reports={snapshot.reports} />
          </>
        )}
        {route === 'pta' && <PtaGuide />}
        {route === 'sources' && <Methodology />}
      </main>
      <footer>
        <a className="footer-brand" href="#/overview">
          XEREBRAE <span>/ FRONTIERS OF PHYSICS</span>
        </a>
        <span>Evidence first. Interpretation explicit.</span>
        <a href="#/sources">Sources, licenses & corrections ↗</a>
      </footer>
    </div>
  );
}
