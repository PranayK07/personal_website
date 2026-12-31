'use client';

import { useEffect, useState, useCallback, type ReactNode } from 'react';
import SiteHeader from '@/components/SiteHeader';
import { useSiteReveal } from '@/components/SiteRevealContext';
import type { LastUpdated } from '@/lib/getLastUpdated';

const SECTION_IDS = ['home', 'chat', 'work', 'hackathons', 'projects', 'stack', 'contact'] as const;

export default function PortfolioShell({
  children,
  lastUpdated,
}: {
  children: ReactNode;
  lastUpdated: LastUpdated;
}) {
  const { heroProgress, prefersReducedMotion } = useSiteReveal();
  const [activeId, setActiveId] = useState<string>('home');
  // Nav bar shows once heroProgress > 0.7 (content has fully animated in)
  const showNav = prefersReducedMotion || heroProgress > 0.7;

  const updateScroll = useCallback(() => {
    const mid = window.innerHeight * 0.35;
    for (let i = SECTION_IDS.length - 1; i >= 0; i--) {
      const id = SECTION_IDS[i];
      const el = document.getElementById(id);
      if (!el) continue;
      const { top } = el.getBoundingClientRect();
      if (top <= mid) {
        setActiveId(id);
        break;
      }
    }
  }, []);

  useEffect(() => {
    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, [updateScroll]);

  return (
    <>
      {/* ── Sticky nav — always mounted, slides in with CSS transform/opacity ── */}
      <SiteHeader
        activeId={activeId}
        lastUpdated={lastUpdated}
        className={`site-header-reveal ${showNav ? 'site-header-reveal--visible' : 'site-header-reveal--hidden'}`}
      />

      {/* ── Main content ──────────────────────────────────────────────── */}
      {children}
    </>
  );
}
