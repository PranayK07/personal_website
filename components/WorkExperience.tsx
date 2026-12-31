'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useScrollAnimation } from '@/hooks/useScrollAnimation';

interface Experience {
  title: string;
  company: string;
  location?: string;
  date: string;
  description: string;
  technologies: string[];
}

const experiences: Experience[] = [
  {
    title: 'AI Engineering Intern',
    company: 'Voya Financial',
    date: 'Jun 2026 – Aug 2026',
    description:
      'Architected a multi-agent fraudulent-claims workflow with UiPath and Azure OpenAI that supported approximately 450 claims per day and reduced analyst review time by 20–30%. Built a Python and LangChain evaluation suite spanning 739 runs across 348 documents to reach UAT in three weeks, and developed deterministic PDF-forensics checks that improved fraud-signal detection by 40%.',
    technologies: [
      'Python',
      'LangChain',
      'UiPath',
      'Azure OpenAI',
      'Multi-Agent Systems',
      'MCP',
    ],
  },
  {
    title: 'AI/ML Researcher',
    company: 'University of Connecticut Undergraduate Research',
    location: 'Storrs, CT',
    date: 'Jan 2026 – Aug 2026',
    description:
      'Co-designed DynaMAS, a Python framework for multi-agent LLM routing that used conditional computation and early exits to reduce output-token use by 46.1% and end-to-end latency by 47.8% across code, math, and RAG benchmarks. Developed a Scout–Judge validation cascade, led ablation and reliability studies, and co-authored a NeurIPS 2026 submission on the work.',
    technologies: [
      'Python',
      'PyTorch',
      'LangChain',
      'LLM Routing',
      'vLLM',
      'SGLang',
      'ML Evaluation',
    ],
  },
  {
    title: 'Founding Developer',
    company: 'DeepSalud',
    location: 'Remote',
    date: 'Oct 2025 – Jun 2026',
    description:
      'Built and deployed an agentic patient-outreach platform that secured $50K in early-stage funding and was adopted by two clinics. Engineered the production backend with Python, FastAPI, RAG, PostgreSQL, REST APIs, FHIR-aware validation, audit logging, Docker, and AWS, while establishing CI/CD, automated testing, monitoring, and release practices for a regulated healthcare environment.',
    technologies: [
      'Python',
      'FastAPI',
      'PostgreSQL',
      'RAG',
      'FHIR',
      'Docker',
      'AWS',
    ],
  },
  {
    title: 'Analyst',
    company: 'Hillside Ventures',
    location: 'Storrs, CT',
    date: 'Jan 2026 – May 2026',
    description:
      'Sourced and screened more than 40 early-stage fintech, AI, and SaaS startups and produced diligence for over 10 companies. Built three-statement models, unit-economics analyses, market sizing, DCF valuations, and KPI benchmarks to support investment memos and partner reviews.',
    technologies: [
      'Financial Modeling',
      'Market Research',
      'DCF',
      'Unit Economics',
      'Data Analysis',
    ],
  },
  {
    title: 'Programming Lead',
    company: 'Bobcat Robotics – FRC Team 177',
    location: 'South Windsor, CT',
    date: '2023 – 2025',
    description:
      'Led development of a modular robotics software library with reusable interfaces and control algorithms. Worked with the broader team to turn robot requirements into maintainable Java systems and wrote documentation so future teams could extend the platform.',
    technologies: [
      'Java',
      'WPILib',
      'Gradle',
      'Git',
      'Robotics',
      'Motion Control',
      'Team Leadership',
    ],
  },
  {
    title: 'AI/ML Researcher',
    company: 'University of Connecticut Biometric ML Research',
    location: 'Storrs, CT',
    date: 'May 2024 – Aug 2024',
    description:
      'Co-developed face-recognition privacy models for biometric cryptography with ResNet, DenseNet, and support vector machines, achieving 92% accuracy. Built CUDA-accelerated feature extraction in Python and PyTorch that reduced runtime by 40% across more than 400K structured and unstructured samples, then documented model tradeoffs for research collaborators.',
    technologies: [
      'Python',
      'PyTorch',
      'scikit-learn',
      'CUDA',
      'OpenCV',
      'Computer Vision',
    ],
  },
  {
    title: 'Physics Lab Assistant',
    company: 'The McCarron Group, University of Connecticut',
    location: 'Storrs, CT',
    date: 'May 2023 – Sep 2023',
    description:
      'Automated Python-based data collection and visualization for high-precision laser-calibration experiments. Applied statistical regression and numerical programming to calibrate instruments, translated results into reproducible analyses, and prepared technical reports and demonstrations for more than 50 researchers.',
    technologies: [
      'Python',
      'Pandas',
      'NumPy',
      'SciPy',
      'Matplotlib',
      'Statistical Analysis',
    ],
  },
];

function ExperienceBlock({ experience }: { experience: Experience }) {
  return (
    <article className="group border-t border-[var(--ghost-border)] py-8 transition-colors duration-300 hover:border-[var(--outline)] sm:py-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-10">
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-lg font-medium tracking-[-0.02em] text-[var(--on-surface)] transition-transform duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] sm:text-xl group-hover:translate-x-1">
            {experience.title}
          </h3>
          <p className="mt-2 font-body text-sm font-medium text-[var(--on-surface)]">
            {experience.company}
            {experience.location && (
              <span className="font-normal text-[var(--secondary)]">
                {' '}
                · {experience.location}
              </span>
            )}
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-start gap-1 sm:items-end sm:pt-0.5">
          <time
            className="font-mono-label text-[0.65rem] uppercase tracking-[0.12em] text-[var(--secondary)]"
            dateTime={experience.date}
          >
            {experience.date}
          </time>
        </div>
      </div>
      <p className="mt-8 max-w-[65ch] font-body text-[0.9375rem] leading-[1.6] text-[color-mix(in_srgb,var(--on-surface)_82%,var(--secondary))]">
        {experience.description}
      </p>
      {experience.technologies.length > 0 && (
        <ul className="mt-8 flex flex-wrap gap-2" aria-label="Technologies">
          {experience.technologies.map((tech) => (
            <li key={tech}>
              <span className="ds-chip">{tech}</span>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

function ExperienceRailCard({ experience }: { experience: Experience }) {
  return (
    <article
      data-rail-card
      className="ds-card ds-rail-card group flex flex-col p-6 sm:p-7"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-lg font-medium tracking-[-0.02em] text-[var(--on-surface)] transition-transform duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:translate-x-1">
            {experience.title}
          </h3>
        </div>
        <time
          className="font-mono-label shrink-0 text-[0.6rem] uppercase tracking-[0.12em] text-[var(--secondary)] sm:pt-0.5"
          dateTime={experience.date}
        >
          {experience.date}
        </time>
      </div>
      <p className="mt-2 font-body text-[0.8125rem] font-medium leading-[1.45] text-[var(--on-surface)]">
        {experience.company}
        {experience.location && (
          <span className="font-normal text-[var(--secondary)]">
            {' '}
            · {experience.location}
          </span>
        )}
      </p>
      <p className="mt-5 font-body text-[0.875rem] leading-[1.6] text-[color-mix(in_srgb,var(--on-surface)_82%,var(--secondary))]">
        {experience.description}
      </p>
      {experience.technologies.length > 0 && (
        <ul className="mt-6 flex flex-wrap gap-2" aria-label="Technologies">
          {experience.technologies.map((tech) => (
            <li key={tech}>
              <span className="ds-chip">{tech}</span>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

export default function WorkExperience() {
  const [ref, isVisible] = useScrollAnimation(0.15);
  const railRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const featured = experiences.slice(0, 3);
  const railExperiences = experiences.slice(3);

  const updateArrows = useCallback(() => {
    const el = railRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanPrev(scrollLeft > 4);
    setCanNext(scrollLeft < scrollWidth - clientWidth - 4);
  }, []);

  useEffect(() => {
    updateArrows();
    const el = railRef.current;
    if (!el) return;
    el.addEventListener('scroll', updateArrows, { passive: true });
    window.addEventListener('resize', updateArrows);
    return () => {
      el.removeEventListener('scroll', updateArrows);
      window.removeEventListener('resize', updateArrows);
    };
  }, [updateArrows]);

  const scrollRail = useCallback((dir: 1 | -1) => {
    const el = railRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>('[data-rail-card]');
    const amount = card ? card.offsetWidth + 16 : el.clientWidth * 0.85;
    el.scrollBy({ left: dir * amount });
  }, []);

  return (
    <section
      id="work"
      className="px-4 py-[var(--spacing-section)] sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-[var(--content-max)]">
        <div
          ref={ref}
          className={`scroll-fade-in ${isVisible ? 'visible' : ''}`}
        >
          <header className="mb-16 max-w-3xl">
            <p className="ds-section-meta">03 // Experience</p>
            <h2 className="ds-section-title mt-4">Work & research</h2>
            <p className="mt-6 max-w-[55ch] font-body text-[0.9375rem] leading-[1.6] text-[var(--secondary)]">
              Roles where I&apos;ve shipped analysis, research, and software in
              team settings.
            </p>
          </header>
          <div className="flex flex-col gap-11">
            {featured.map((experience) => (
              <ExperienceBlock
                key={`${experience.company}-${experience.date}`}
                experience={experience}
              />
            ))}
          </div>
          {railExperiences.length > 0 && (
            <div className="mt-16">
              <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
                <div className="max-w-3xl">
                  <p className="ds-section-meta">More experience</p>
                  <p className="mt-3 max-w-[55ch] font-body text-[0.9375rem] leading-[1.6] text-[var(--secondary)]">
                    Earlier roles and research positions.
                    <span className="ml-1 text-[var(--on-surface)]">
                      Scroll or use the arrows&nbsp;→
                    </span>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className="ds-scroll-btn"
                    onClick={() => scrollRail(-1)}
                    disabled={!canPrev}
                    aria-label="Previous experiences"
                  >
                    <ChevronLeft
                      className="h-4 w-4"
                      strokeWidth={1.5}
                      aria-hidden
                    />
                  </button>
                  <button
                    type="button"
                    className="ds-scroll-btn"
                    onClick={() => scrollRail(1)}
                    disabled={!canNext}
                    aria-label="Next experiences"
                  >
                    <ChevronRight
                      className="h-4 w-4"
                      strokeWidth={1.5}
                      aria-hidden
                    />
                  </button>
                </div>
              </div>
              <div
                ref={railRef}
                className="ds-hscroll"
                role="region"
                aria-label="More experience carousel — scroll horizontally"
                tabIndex={0}
              >
                {railExperiences.map((experience) => (
                  <ExperienceRailCard
                    key={`${experience.company}-${experience.date}`}
                    experience={experience}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
