'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useScrollAnimation } from '@/hooks/useScrollAnimation';

interface Project {
  id: string;
  title: string;
  role: string;
  company?: string;
  date: string;
  description: string;
  technologies: string[];
  githubUrl?: string;
}

const projects: Project[] = [
  {
    id: 'project-agentic-cache',
    title: 'Distributed Agentic KV-Tool Cache Co-Design',
    role: 'ML Systems Researcher',
    company: 'UConn Research Extension',
    date: 'Jan 2026 – Aug 2026',
    description:
      'Prototyped a two-level cache that combines token-prefix KV blocks with reusable tool-call results for agentic workloads. Integrated vLLM and SGLang serving paths, traced prefill, cache transfer, and decode bottlenecks, and evaluated cache-aware routing and disaggregated serving with reproducible load tests covering TTFT, inter-token latency, throughput, hit rate, tail latency, and GPU memory pressure.',
    technologies: [
      'Python',
      'vLLM',
      'SGLang',
      'KV Cache',
      'LLM Serving',
      'CUDA',
      'Performance Profiling',
    ],
  },
  {
    id: 'project-echolocate',
    title: 'EchoLocate',
    role: 'Game & Systems Engineer',
    company: 'Bitcamp 2026 (1st Place — Best Moonshot Hack)',
    date: 'Apr 2026',
    description:
      'Shipped an AI-powered digital-forensics game set in a lunar cyber city during a 36-hour build sprint, winning Best Moonshot out of more than 220 projects. Modeled 12 infrastructure nodes across four segmented subnets and increased simulation throughput 3.2× while cutting event latency 61% by batching 50K packet and log events, caching graph traversals, and optimizing Phaser.js and React render paths.',
    technologies: [
      'TypeScript',
      'React',
      'Phaser.js',
      'TCP/IP',
      'Network Simulation',
      'Performance Optimization',
    ],
  },
  {
    id: 'project-schrodingers-husky',
    title: 'Quantum Courier',
    role: 'Quantum Developer',
    company: 'YQuantum 2026 (2nd Place — QuantumCT × RTX × qBraid)',
    date: 'Apr 2026',
    description:
      'Built a hybrid quantum-classical pipeline that decomposed capacitated vehicle-routing problems into QUBO and Ising subproblems. Benchmarked Gurobi, genetic algorithms, QAOA, DQI, and QITE across six routing instances and live IBM and Rigetti hardware through qBraid, comparing correctness, scaling, and performance.',
    technologies: ['Python', 'QUBO', 'QAOA', 'DQI', 'QITE', 'qBraid', 'Gurobi'],
  },
  {
    id: 'project-veritas',
    title: 'Veritas',
    role: 'Full-Stack AI Engineer',
    company: 'YHack 2026 (K2 Think Finalist & Honorable Mention)',
    date: 'Mar 2026',
    description:
      'Built and deployed a medical-bill auditing application that coordinated document, legal, email, and voice agents, earning finalist recognition and an honorable mention out of 200 projects. Used Next.js, TypeScript, Auth0, and Supabase, and improved reliability under API constraints by debugging real-time calls, optimizing retrieval, and validating inconsistent bill and explanation-of-benefits data.',
    technologies: [
      'Next.js',
      'TypeScript',
      'Supabase',
      'Auth0',
      'Twilio',
      'ElevenLabs',
      'LLM Agents',
    ],
  },
  {
    id: 'project-var',
    title: 'Value at Risk Estimation',
    role: 'Researcher & Developer',
    company: 'MIT iQuHack 2026 (3rd Place, State Street x Classiq Challenge)',
    date: 'Jan 2026',
    description:
      'Developed a 95% Value at Risk framework comparing classical Monte Carlo sampling with a quantum estimator for high-precision tail probabilities. Replaced bisection with interpolation-based quantile inversion to reduce evaluation steps by 30–40%, then extended the analysis to Student-t and log-normal returns with CVaR and EVaR to expose tail-risk underestimation under Gaussian assumptions.',
    technologies: [
      'Python',
      'Quantum Computing',
      'Quantitative Risk Modeling',
      'Statistical Analysis',
      'Optimization',
    ],
    githubUrl:
      'https://github.com/UConn-Quantum-Computing/MIT-iQuHack-2026-State-Street-Classiq',
  },
  {
    id: 'project-finmate',
    title: 'FinMate',
    role: 'Backend Engineer',
    company: 'CodeLinc 10 Hackathon (2nd Place, $2,500 Award)',
    date: 'Oct 2025',
    description:
      'Developed an AI-powered financial assistant using Claude Sonnet on AWS Bedrock and a RAG-based agent workflow for personalized employee-benefits guidance, earning second place and a $2,500 award. Architected the backend across Lambda, API Gateway, EC2, S3, and MySQL on RDS, and led retrieval and data-pipeline optimization that improved responsiveness by approximately 35%.',
    technologies: [
      'AWS Bedrock',
      'Claude Sonnet 4',
      'Lambda',
      'API Gateway',
      'RDS (MySQL)',
      'S3',
      'EC2',
      'TypeScript',
    ],
    githubUrl: 'https://github.com/SujayCh07/codelinc10',
  },
  {
    id: 'project-flowiq',
    title: 'FlowIQ',
    role: 'Full Stack Developer',
    date: 'Oct 2025',
    description:
      'Engineered a customer-facing analytics platform for automated data tracking and AI-assisted performance insights. Built the interface with React, TypeScript, Tailwind CSS, Recharts, and React Query, then designed modular services with MongoDB persistence and AWS and GCP integrations for scalable, interactive analysis.',
    technologies: [
      'React',
      'TypeScript',
      'Tailwind CSS',
      'Recharts',
      'react-query',
      'Vite',
      'MongoDB',
      'AWS',
    ],
    githubUrl: 'https://github.com/PranayK07/FlowIQ',
  },
  {
    id: 'project-stationery',
    title: 'Stationery',
    role: 'Mobile Developer',
    company: 'Congressional App Challenge',
    date: 'Jan 2025 – Mar 2025',
    description:
      'Built a Kotlin Android application with MongoDB that delivered personalized, data-driven career exploration and received Special Recognition for Innovation in the Congressional App Challenge. Iterated on the mobile workflows through beta testing and user feedback while collaborating on the experience in Android Studio and Figma.',
    technologies: ['Kotlin', 'MongoDB', 'Android Studio', 'NoSQL', 'Figma'],
    githubUrl: 'https://github.com/PranayK07/Stationery',
  },
  {
    id: 'project-bobcatlib',
    title: 'BobcatLib',
    role: 'Software Engineer',
    company: 'Bobcat Robotics – FRC Team 177',
    date: 'May 2024',
    description:
      'Developed a modular Java robotics library with reusable interfaces and optimized control algorithms for Bobcat Robotics. Translated robot requirements into scalable technical components and documented the library so future FRC teams could maintain and extend it.',
    technologies: ['Java', 'WPILib', 'Gradle', 'Git', 'FRC Robotics'],
    githubUrl: 'https://github.com/BobcatRobotics/BobcatLib',
  },
  {
    id: 'project-face-svm',
    title: 'Face Classification with SVMs',
    role: 'Independent Project',
    company: '',
    date: 'Jun 2025',
    description:
      'Built and evaluated face-classification models on the LFW Deep Funneled dataset using PCA and support vector machines with linear, RBF, and polynomial kernels. Implemented feature extraction, dimensionality reduction, and comparative model evaluation with scikit-learn and OpenCV, selecting the RBF classifier based on its accuracy.',
    githubUrl: 'https://github.com/PranayK07/SVM_regressiontest',
    technologies: ['Python', 'scikit-learn', 'PCA', 'SVM', 'OpenCV'],
  },
];

function ProjectBlock({ project }: { project: Project }) {
  return (
    <article
      id={project.id}
      data-rail-card
      className="project-block ds-card ds-rail-card group flex scroll-mt-24 flex-col p-6 sm:p-7"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-lg font-medium tracking-[-0.02em] text-[var(--on-surface)] transition-transform duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:translate-x-1">
            {project.title}
          </h3>
        </div>
        <time className="font-mono-label shrink-0 text-[0.6rem] uppercase tracking-[0.12em] text-[var(--secondary)] sm:pt-0.5">
          {project.date}
        </time>
      </div>
      <p className="mt-2 font-body text-[0.8125rem] font-medium leading-[1.45] text-[var(--on-surface)]">
        {project.role}
        {project.company && (
          <span className="font-normal text-[var(--secondary)]">
            {' '}
            · {project.company}
          </span>
        )}
      </p>
      <p className="mt-5 font-body text-[0.875rem] leading-[1.6] text-[color-mix(in_srgb,var(--on-surface)_82%,var(--secondary))]">
        {project.description}
      </p>
      <ul className="mt-6 flex flex-wrap gap-2" aria-label="Technologies">
        {project.technologies.map((tech) => (
          <li key={tech}>
            <span className="ds-chip">{tech}</span>
          </li>
        ))}
      </ul>
      {project.githubUrl && (
        <p className="mt-6 pt-1">
          <a
            href={project.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="ds-btn-secondary inline-flex items-center gap-2 !normal-case !tracking-normal"
          >
            Repository
            <span aria-hidden className="text-[var(--secondary)]">
              →
            </span>
          </a>
        </p>
      )}
    </article>
  );
}

export default function Projects() {
  const [ref, isVisible] = useScrollAnimation(0.15);
  const railRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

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
      id="projects"
      className="px-4 py-[var(--spacing-section)] sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-[var(--content-max)]">
        <div
          ref={ref}
          className={`scroll-fade-in ${isVisible ? 'visible' : ''}`}
        >
          <header className="mb-10 flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-3xl">
              <p className="ds-section-meta">06 // Projects</p>
              <h2 className="ds-section-title mt-4">Shipped work</h2>
              <p className="mt-6 max-w-[55ch] font-body text-[0.9375rem] leading-[1.6] text-[var(--secondary)]">
                Hackathons, research builds, and tools I&apos;ve shipped or led.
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
                aria-label="Previous projects"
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
                aria-label="Next projects"
              >
                <ChevronRight
                  className="h-4 w-4"
                  strokeWidth={1.5}
                  aria-hidden
                />
              </button>
            </div>
          </header>
          <div
            ref={railRef}
            className="ds-hscroll"
            role="region"
            aria-label="Projects carousel — scroll horizontally"
            tabIndex={0}
          >
            {projects.map((project) => (
              <ProjectBlock key={project.title} project={project} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
