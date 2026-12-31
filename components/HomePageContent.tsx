'use client';

import { useCallback, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import { motion, AnimatePresence } from 'framer-motion';
import Hero from '@/components/Hero';
import { useSiteReveal } from '@/components/SiteRevealContext';

const BelowFoldSections = dynamic(() => import('@/components/BelowFoldSections'), {
  ssr: false,
  loading: () => null,
});

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

export default function HomePageContent() {
  const { heroProgress } = useSiteReveal();
  const prefetchedRef = useRef(false);
  // Show the rest of the page once the hero is well into its animation
  const showContent = heroProgress > 0.65;

  const prefetchBelowFold = useCallback(() => {
    if (prefetchedRef.current) return;
    prefetchedRef.current = true;
    void import('@/components/BelowFoldSections').catch(() => {
      prefetchedRef.current = false;
    });
  }, []);

  // Warm the deferred bundle once the visitor starts scrolling past 15% of the hero
  useEffect(() => {
    if (heroProgress > 0.15) {
      prefetchBelowFold();
    }
  }, [heroProgress, prefetchBelowFold]);

  // Also prefetch once during browser idle time so the chunk is ready before reveal
  useEffect(() => {
    if (prefetchedRef.current) return;

    if (typeof window.requestIdleCallback === 'function') {
      const idleId = window.requestIdleCallback(prefetchBelowFold, { timeout: 2000 });
      return () => window.cancelIdleCallback(idleId);
    }

    const timerId = window.setTimeout(prefetchBelowFold, 1500);
    return () => window.clearTimeout(timerId);
  }, [prefetchBelowFold]);

  return (
    <>
      <Hero />
      <AnimatePresence>
        {showContent && (
          <motion.div
            key="page-content"
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.55, ease: EASE_OUT_EXPO, delay: 0.05 }}
          >
            <BelowFoldSections />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
