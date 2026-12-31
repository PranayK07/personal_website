'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { useScrollAnimation } from '@/hooks/useScrollAnimation';
import { MAP_VIEWBOX, US_STATE_PATHS, CITY_XY } from '@/components/usaMapData';

type Medal = 'gold' | 'silver' | 'bronze' | null;

interface Hackathon {
  id: string;
  name: string;
  year: string;
  track: string;
  placement: string;
  medal: Medal;
  built: string;
  learned: string;
  city: string;
  state: string;
  projectId: string;
  x: number;
  y: number;
}

// New Haven hosts two events; nudge the markers apart so both stay hoverable.
const NH = CITY_XY.newHaven;

const HACKATHONS: Hackathon[] = [
  {
    id: 'codelinc',
    name: 'CodeLinc 10',
    year: '2025',
    track: 'General',
    placement: '2nd Place Overall',
    medal: 'silver',
    built:
      'FinMate — an AI-powered financial assistant built with Claude Sonnet on AWS Bedrock and a RAG agent workflow for personalized employee-benefits guidance, backed by Lambda, API Gateway, EC2, S3, and MySQL on RDS.',
    learned:
      'My first hackathon ever. Learned to rapidly scope and ship a production-ready app under pressure, balance AI capability with real user needs, design scalable cloud infrastructure, and build a full RAG pipeline with an emphasis on AI safety and guardrails.',
    city: 'Greensboro',
    state: 'NC',
    projectId: 'project-finmate',
    x: CITY_XY.greensboro.x,
    y: CITY_XY.greensboro.y,
  },
  {
    id: 'iquhack',
    name: 'MIT iQuHACK 2026',
    year: '2026',
    track: 'State Street × Classiq Quantum Finance Challenge',
    placement: '3rd Place',
    medal: 'bronze',
    built:
      'A 95% Value at Risk framework comparing classical Monte Carlo sampling with a quantum estimator. An interpolation-based quantile-inversion pipeline reduced evaluation steps by 30–40% and extended the analysis to fat-tailed and skewed distributions with CVaR and EVaR.',
    learned:
      'Deepened my grasp of amplitude estimation and quantum risk analysis, and the challenge of encoding probabilistic models onto quantum systems. Sharpened research and technical-writing skills by running literature reviews, designing experiments, and co-authoring a publication-quality paper.',
    city: 'Cambridge',
    state: 'MA',
    projectId: 'project-var',
    x: CITY_XY.cambridge.x,
    y: CITY_XY.cambridge.y,
  },
  {
    id: 'bitcamp',
    name: 'Bitcamp 2026',
    year: '2026',
    track: 'Game Development',
    placement: '1st Place — Best Moonshot Hack',
    medal: 'gold',
    built:
      'EchoLocate — an AI-powered digital-forensics game set in a lunar cyber city. The simulation modeled 12 infrastructure nodes across four segmented subnets and sustained 60 FPS after throughput and event-latency optimizations.',
    learned:
      'Learned to design engaging gameplay around complex technical concepts, orchestrate multiple AI agents in a real-time app, and balance system complexity with UX, while building game systems on a modern web stack and visualizing cybersecurity workflows.',
    city: 'College Park',
    state: 'MD',
    projectId: 'project-echolocate',
    x: CITY_XY.collegePark.x,
    y: CITY_XY.collegePark.y,
  },
  {
    id: 'yquantum',
    name: 'YQuantum 2026',
    year: '2026',
    track: 'QuantumCT × RTX × qBraid Challenge',
    placement: '2nd Place',
    medal: 'silver',
    built:
      'Quantum Courier — a hybrid quantum-classical pipeline that decomposed capacitated vehicle-routing problems into QUBO and Ising subproblems and benchmarked Gurobi, genetic algorithms, QAOA, DQI, and QITE on simulators and live IBM and Rigetti hardware.',
    learned:
      'Built a stronger understanding of quantum optimization and the limits of current hardware. Learned that problem formulation, decomposition, and encoding often matter as much as the algorithm, and gained experience benchmarking where hybrid systems give a real advantage.',
    city: 'New Haven',
    state: 'CT',
    projectId: 'project-schrodingers-husky',
    x: NH.x - 34,
    y: NH.y - 10,
  },
  {
    id: 'yhack',
    name: 'YHack 2026',
    year: '2026',
    track: 'K2 Think Track',
    placement: 'Finalist & Honorable Mention',
    medal: null,
    built:
      'Veritas — a medical-bill auditing application that orchestrated document, legal, email, and voice agents. Built with Next.js, TypeScript, Auth0, and Supabase, it handled inconsistent bill and explanation-of-benefits formats while integrating real-time communication and retrieval APIs.',
    learned:
      'Learned to make multi-agent workflows reliable under strict API and time constraints, especially when real-time voice calls, retrieval systems, and inconsistent healthcare documents all have different failure modes.',
    city: 'New Haven',
    state: 'CT',
    projectId: 'project-veritas',
    x: NH.x + 16,
    y: NH.y + 28,
  },
];

// Chronological route through the locations — reinforces the "circuit" idea.
const ROUTE_ORDER = ['codelinc', 'iquhack', 'yhack', 'bitcamp', 'yquantum'];
const ROUTE_POINTS = ROUTE_ORDER.map((id) => {
  const h = HACKATHONS.find((x) => x.id === id)!;
  return `${h.x},${h.y}`;
}).join(' ');

const MEDAL_LABEL: Record<Exclude<Medal, null>, string> = {
  gold: 'Gold',
  silver: 'Silver',
  bronze: 'Bronze',
};

// ── Derived stats ──────────────────────────────────────────────────────
const entered = HACKATHONS.length;
const podium = HACKATHONS.filter((h) => h.medal !== null).length;
const podiumRate = Math.round((podium / entered) * 100);
const golds = HACKATHONS.filter((h) => h.medal === 'gold').length;
const silvers = HACKATHONS.filter((h) => h.medal === 'silver').length;
const bronzes = HACKATHONS.filter((h) => h.medal === 'bronze').length;
const quantumPodiums = HACKATHONS.filter(
  (h) => /quantum/i.test(h.track) && h.medal !== null,
).length;

const MEDAL_COUNTS: { medal: Exclude<Medal, null>; abbr: string; count: number }[] = [
  { medal: 'gold', abbr: 'G', count: golds },
  { medal: 'silver', abbr: 'S', count: silvers },
  { medal: 'bronze', abbr: 'B', count: bronzes },
];

const TOOLTIP_CLOSE_DELAY_MS = 150;

function medalClass(medal: Medal): string {
  if (medal === 'gold') return 'medal-dot medal-dot--gold';
  if (medal === 'silver') return 'medal-dot medal-dot--silver';
  if (medal === 'bronze') return 'medal-dot medal-dot--bronze';
  return 'medal-dot medal-dot--none';
}

function medalFill(medal: Medal): string {
  if (medal === 'gold') return 'var(--medal-gold)';
  if (medal === 'silver') return 'var(--medal-silver)';
  if (medal === 'bronze') return 'var(--medal-bronze)';
  return 'none';
}

function scrollToProject(projectId: string) {
  const el = document.getElementById(projectId);
  if (!el) return;
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({
    behavior: prefersReducedMotion ? 'auto' : 'smooth',
    block: 'start',
  });
  el.focus({ preventScroll: true });
  el.classList.remove('project-highlight');
  // Force reflow so the animation can replay on repeat clicks.
  void el.offsetWidth;
  el.classList.add('project-highlight');
  window.setTimeout(() => el.classList.remove('project-highlight'), 1800);
}

function StatCell({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="border-t border-[var(--ghost-border)] pt-4">
      <p className="font-mono-label text-[0.58rem] uppercase tracking-[0.18em] text-[var(--secondary)]">
        {label}
      </p>
      <div className="mt-2 font-display text-2xl font-medium tracking-[-0.02em] text-[var(--on-surface)] sm:text-[1.75rem]">
        {children}
      </div>
    </div>
  );
}

function MedalChip({ medal, placement }: { medal: Medal; placement: string }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className={medalClass(medal)} aria-hidden />
      <span className="font-mono-label text-[0.6rem] uppercase tracking-[0.12em] text-[var(--secondary)]">
        {placement}
      </span>
    </span>
  );
}

export default function HackathonCircuit() {
  const [ref, isVisible] = useScrollAnimation(0.12);
  const [selectedId, setSelectedId] = useState<string>(HACKATHONS[0].id);
  const [tooltipId, setTooltipId] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState<string>('');
  const closeTimerRef = useRef<number | null>(null);

  const detail = HACKATHONS.find((h) => h.id === selectedId) ?? HACKATHONS[0];
  const tooltipEvent = HACKATHONS.find((h) => h.id === tooltipId) ?? null;
  const [vbX, vbY, vbW, vbH] = MAP_VIEWBOX.split(' ').map(Number);

  const clearTooltipTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const scheduleTooltipClose = useCallback(() => {
    clearTooltipTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setTooltipId(null);
      closeTimerRef.current = null;
    }, TOOLTIP_CLOSE_DELAY_MS);
  }, [clearTooltipTimer]);

  const selectEvent = useCallback((h: Hackathon) => {
    setSelectedId((prev) => {
      if (prev !== h.id) {
        setAnnouncement(`Showing ${h.name}, ${h.placement}, ${h.city}, ${h.state}.`);
      }
      return h.id;
    });
  }, []);

  const showTooltip = useCallback(
    (h: Hackathon) => {
      clearTooltipTimer();
      selectEvent(h);
      setTooltipId(h.id);
    },
    [clearTooltipTimer, selectEvent],
  );

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (tooltipId === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        clearTooltipTimer();
        setTooltipId(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [tooltipId, clearTooltipTimer]);

  const handleSelect = useCallback(
    (h: Hackathon) => {
      selectEvent(h);
      scrollToProject(h.projectId);
    },
    [selectEvent],
  );

  return (
    <section id="hackathons" className="px-4 py-[var(--spacing-section)] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[var(--content-max)]">
        <div ref={ref} className={`scroll-fade-in ${isVisible ? 'visible' : ''}`}>
          <header className="mb-12 max-w-3xl">
            <p className="ds-section-meta">05 // Circuit</p>
            <h2 className="ds-section-title mt-4">Hackathon circuit</h2>
            <p className="mt-6 max-w-[58ch] font-body text-[0.9375rem] leading-[1.6] text-[var(--secondary)]">
              An East Coast run of build sprints across fintech, quantum, security, and social impact.
              Hover a marker to preview the event; click it to jump to the build.
            </p>
          </header>

          {/* Polite status region for detail panel selection updates */}
          <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
            {announcement}
          </div>

          {/* ── Active event detail — persists across focus changes, defaults to first ── */}
          <article
            key={detail.id}
            className="hack-detail mb-8 border border-[var(--ghost-border)] bg-[var(--surface-container-low)] p-6 sm:p-8"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-8">
              <div className="min-w-0">
                <div className="flex items-center gap-3">
                  <span className={medalClass(detail.medal)} aria-hidden />
                  <h3 className="font-display text-lg font-medium tracking-[-0.01em] text-[var(--on-surface)] sm:text-xl">
                    {detail.name}
                  </h3>
                </div>
                <p className="mt-2 font-mono-label text-[0.58rem] uppercase tracking-[0.14em] text-[var(--secondary)]">
                  {detail.placement} · {detail.city}, {detail.state} · {detail.track}
                </p>
              </div>
              <button
                type="button"
                onClick={() => scrollToProject(detail.projectId)}
                className="ds-btn-secondary inline-flex shrink-0 items-center gap-2 !py-2 !px-3 !text-[0.6rem]"
              >
                View project
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden />
              </button>
            </div>
            <dl className="mt-6 grid gap-6 sm:grid-cols-2">
              <div>
                <dt className="font-mono-label text-[0.55rem] uppercase tracking-[0.18em] text-[var(--secondary)]">
                  Built
                </dt>
                <dd className="mt-1.5 font-body text-[0.875rem] leading-[1.6] text-[color-mix(in_srgb,var(--on-surface)_82%,var(--secondary))]">
                  {detail.built}
                </dd>
              </div>
              <div>
                <dt className="font-mono-label text-[0.55rem] uppercase tracking-[0.18em] text-[var(--secondary)]">
                  Learned
                </dt>
                <dd className="mt-1.5 font-body text-[0.875rem] leading-[1.6] text-[color-mix(in_srgb,var(--on-surface)_82%,var(--secondary))]">
                  {detail.learned}
                </dd>
              </div>
            </dl>
          </article>

          {/* ── Map ────────────────────────────────────────────────── */}
          <div className="grid gap-8 lg:grid-cols-[1.45fr_1fr] lg:items-stretch">
            <div className="ds-card relative p-4 sm:p-6">
              <div className="relative">
                <svg
                  viewBox={MAP_VIEWBOX}
                  className="block h-auto w-full"
                  role="img"
                  aria-label="Map of the eastern United States with hackathon locations"
                  preserveAspectRatio="xMidYMid meet"
                >
                  <g className="map-states">
                    {US_STATE_PATHS.map((s) => (
                      <path key={s.name} d={s.d} className="map-state" />
                    ))}
                  </g>
                  <polyline points={ROUTE_POINTS} className="map-route" />
                  {/* Static visual pins shown only on narrow viewports where interactive map buttons are hidden */}
                  <g className="map-marker-static" aria-hidden="true">
                    {HACKATHONS.map((h) => (
                      <circle
                        key={h.id}
                        cx={h.x}
                        cy={h.y}
                        r={10}
                        fill={medalFill(h.medal)}
                        stroke={h.medal === null ? 'var(--secondary)' : 'var(--surface)'}
                        strokeWidth={h.medal === null ? 3 : 2.5}
                      />
                    ))}
                  </g>
                </svg>

                {/* Interactive markers overlaid as buttons for native focus/a11y */}
                {HACKATHONS.map((h) => {
                  const left = ((h.x - vbX) / vbW) * 100;
                  const top = ((h.y - vbY) / vbH) * 100;
                  const isSelected = selectedId === h.id;
                  const isTooltipOpen = tooltipId === h.id;
                  return (
                    <button
                      key={h.id}
                      type="button"
                      className={`map-marker ${isSelected ? 'is-active' : ''}`}
                      style={{ left: `${left}%`, top: `${top}%` }}
                      aria-label={`${h.name} — ${h.placement}. View project.`}
                      aria-current={isSelected ? 'true' : undefined}
                      aria-describedby={isTooltipOpen ? `map-tooltip-${h.id}` : undefined}
                      onMouseEnter={() => showTooltip(h)}
                      onMouseLeave={scheduleTooltipClose}
                      onFocus={() => showTooltip(h)}
                      onBlur={() => setTooltipId((cur) => (cur === h.id ? null : cur))}
                      onClick={() => handleSelect(h)}
                    >
                      <span className={medalClass(h.medal)} aria-hidden />
                    </button>
                  );
                })}

                {/* Tooltip */}
                {tooltipEvent && (
                  <div
                    id={`map-tooltip-${tooltipEvent.id}`}
                    role="tooltip"
                    className="map-tooltip"
                    style={{
                      left: `${((tooltipEvent.x - vbX) / vbW) * 100}%`,
                      top: `${((tooltipEvent.y - vbY) / vbH) * 100}%`,
                    }}
                    onMouseEnter={clearTooltipTimer}
                    onMouseLeave={scheduleTooltipClose}
                  >
                    <p className="font-display text-sm font-medium tracking-[-0.01em] text-[var(--on-surface)]">
                      {tooltipEvent.name}
                    </p>
                    <p className="mt-1 font-body text-xs text-[var(--secondary)]">
                      {tooltipEvent.city}, {tooltipEvent.state}
                    </p>
                    <div className="mt-2">
                      <MedalChip medal={tooltipEvent.medal} placement={tooltipEvent.placement} />
                    </div>
                  </div>
                )}
              </div>

              {/* Legend */}
              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[var(--ghost-border)] pt-4">
                {(['gold', 'silver', 'bronze'] as const).map((m) => (
                  <span key={m} className="inline-flex items-center gap-2">
                    <span className={medalClass(m)} aria-hidden />
                    <span className="font-mono-label text-[0.58rem] uppercase tracking-[0.14em] text-[var(--secondary)]">
                      {MEDAL_LABEL[m]}
                    </span>
                  </span>
                ))}
                <span className="inline-flex items-center gap-2">
                  <span className={medalClass(null)} aria-hidden />
                  <span className="font-mono-label text-[0.58rem] uppercase tracking-[0.14em] text-[var(--secondary)]">
                    Finalist
                  </span>
                </span>
              </div>
            </div>

            {/* ── Event list — internally scrollable, fills the map's height on lg+ ── */}
            {/* The wrapper is `lg:relative` and the list is absolutely filled so it
                doesn't drive the grid row height — the map defines the row height and
                the list matches it exactly, bottoms aligned at every width. */}
            <div className="lg:relative">
              <ul className="flex flex-col gap-3 overscroll-contain lg:absolute lg:inset-0 lg:overflow-y-auto lg:pr-2 [scrollbar-color:var(--ghost-border)_transparent] [scrollbar-width:thin] motion-reduce:scroll-auto motion-safe:scroll-smooth">
                {HACKATHONS.map((h) => {
                const isSelected = selectedId === h.id;
                return (
                  <li key={h.id}>
                    <button
                      type="button"
                      className={`hack-card w-full text-left ${isSelected ? 'is-active' : ''}`}
                      aria-current={isSelected ? 'true' : undefined}
                      onMouseEnter={() => showTooltip(h)}
                      onMouseLeave={scheduleTooltipClose}
                      onFocus={() => selectEvent(h)}
                      onClick={() => handleSelect(h)}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-display text-[0.95rem] font-medium tracking-[-0.01em] text-[var(--on-surface)]">
                            {h.name}
                          </p>
                          <p className="mt-0.5 font-mono-label text-[0.58rem] uppercase tracking-[0.12em] text-[var(--secondary)]">
                            {h.city}, {h.state} · {h.track}
                          </p>
                        </div>
                        <ArrowRight
                          className="hack-card-arrow mt-0.5 h-4 w-4 shrink-0 text-[var(--secondary)]"
                          strokeWidth={1.5}
                          aria-hidden
                        />
                      </div>
                      <div className="mt-2.5">
                        <MedalChip medal={h.medal} placement={h.placement} />
                      </div>
                      <span className="sr-only"> — View associated project</span>
                    </button>
                  </li>
                );
                })}
              </ul>
            </div>
          </div>

          {/* ── Stat band ──────────────────────────────────────────── */}
          <div className="mt-14 grid grid-cols-2 gap-x-8 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
            <StatCell label="Hackathons">{entered}</StatCell>
            <StatCell label="Podium rate">{podiumRate}%</StatCell>
            <StatCell label="Medals G / S / B">
              <span className="inline-flex items-center gap-3 text-xl sm:text-2xl">
                {MEDAL_COUNTS.map(({ medal, abbr, count }) => (
                  <span key={medal} className="inline-flex items-center gap-1.5">
                    <span className={medalClass(medal)} aria-hidden />
                    <span
                      aria-hidden="true"
                      className="font-mono-label text-[0.65rem] uppercase tracking-[0.1em] text-[var(--secondary)]"
                    >
                      {abbr}
                    </span>
                    <span className="sr-only">{MEDAL_LABEL[medal]}: </span>
                    <span>{count}</span>
                  </span>
                ))}
              </span>
            </StatCell>
            <StatCell label="Domains spanned">5</StatCell>
            <StatCell label="Quantum podiums">{quantumPodiums}</StatCell>
          </div>
        </div>
      </div>
    </section>
  );
}
