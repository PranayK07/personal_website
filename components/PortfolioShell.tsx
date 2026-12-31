'use client';

import { useEffect, useState, useCallback, type ReactNode } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import SiteHeader from '@/components/SiteHeader';
import { useSiteReveal } from '@/components/SiteRevealContext';
import type { LastUpdated } from '@/lib/getLastUpdated';

const SECTION_IDS = ['home', 'chat', 'work', 'hackathons', 'projects', 'stack', 'contact'] as const;
const NON_HOME_SECTION_IDS = new Set<string>(SECTION_IDS.slice(1));
const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

export default function PortfolioShell({
  children,
  lastUpdated,
}: {
  children: ReactNode;
  lastUpdated: LastUpdated;
}) {
  const { heroProgress, pastHero } = useSiteReveal();
  const prefersReducedMotion = useReducedMotion();
  const [activeId, setActiveId] = useState<string>('home');
  const [hasNonHomeHash, setHasNonHomeHash] = useState<boolean>(false);

  // Keep header hidden at scrollY = 0 on "/", and reveal smoothly once scrolled
  // past the hero threshold or when loading a non-home hash route.
  const showNav = heroProgress > 0.45 || pastHero || hasNonHomeHash;

  const updateScroll = useCallback(() => {
    const hashId = window.location.hash.replace(/^#/, '');
    setHasNonHomeHash(NON_HOME_SECTION_IDS.has(hashId));

    const mid = window.innerHeight * 0.35;
    let matched: string | null = null;
    for (let i = SECTION_IDS.length - 1; i >= 0; i--) {
      const id = SECTION_IDS[i];
      const el = document.getElementById(id);
      if (!el) continue;
      const { top } = el.getBoundingClientRect();
      if (top <= mid) {
        matched = id;
        break;
      }
    }

    // If scrolled to the very bottom of the page, highlight the last section
    const atBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    if (atBottom) {
      matched = SECTION_IDS[SECTION_IDS.length - 1];
    }

    if (matched) {
      setActiveId(matched);
    } else if (NON_HOME_SECTION_IDS.has(hashId)) {
      setActiveId(hashId);
    }
  }, []);

  useEffect(() => {
    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    window.addEventListener('hashchange', updateScroll);
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
      window.removeEventListener('hashchange', updateScroll);
    };
  }, [updateScroll]);

  return (
    <>
      {/* ── Sticky nav — slides in once past hero threshold or on hash routes ── */}
      <AnimatePresence>
        {showNav && (
          <motion.div
            key="nav-shell"
            initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { y: '-100%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={prefersReducedMotion ? { opacity: 0, y: 0 } : { y: '-100%', opacity: 0 }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: 0.45, ease: EASE_OUT_EXPO }
            }
            className="pointer-events-auto"
          >
            <SiteHeader activeId={activeId} lastUpdated={lastUpdated} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Main content ──────────────────────────────────────────────── */}
      {children}
    </>
  );
}
