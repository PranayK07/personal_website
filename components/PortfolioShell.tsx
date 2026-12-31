'use client';

import { useEffect, useState, useCallback, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import SiteHeader from '@/components/SiteHeader';
import { useSiteReveal } from '@/components/SiteRevealContext';
import type { LastUpdated } from '@/lib/getLastUpdated';

const SECTION_IDS = ['home', 'chat', 'work', 'hackathons', 'projects', 'stack', 'contact'] as const;
const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

export default function PortfolioShell({
  children,
  lastUpdated,
}: {
  children: ReactNode;
  lastUpdated: LastUpdated;
}) {
  const { isRevealed, prefersReducedMotion } = useSiteReveal();
  const [activeId, setActiveId] = useState<string>('home');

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
      {/* ── Sticky nav — always mounted for AT/keyboard, slides in on reveal ─ */}
      <motion.div
        data-reveal-target="true"
        initial={false}
        animate={isRevealed ? { y: 0, opacity: 1 } : { y: '-100%', opacity: 0 }}
        transition={
          prefersReducedMotion
            ? { duration: 0 }
            : { duration: 0.5, ease: EASE_OUT_EXPO }
        }
        className={`fixed top-0 left-0 right-0 z-50 ${
          isRevealed ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        <SiteHeader activeId={activeId} lastUpdated={lastUpdated} />
      </motion.div>

      {/* ── Main content ──────────────────────────────────────────────── */}
      {children}
    </>
  );
}
