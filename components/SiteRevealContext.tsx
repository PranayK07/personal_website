'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  areRevealThresholdsEqual,
  computeRevealThresholds,
  INITIAL_REVEAL_THRESHOLDS,
  type RevealThresholds,
} from '@/lib/siteReveal';

type SiteRevealContextValue = RevealThresholds & {
  reveal: () => void;
};

const SiteRevealContext = createContext<SiteRevealContextValue | null>(null);

export function SiteRevealProvider({ children }: { children: ReactNode }) {
  const [thresholds, setThresholds] = useState<RevealThresholds>(INITIAL_REVEAL_THRESHOLDS);
  const thresholdsRef = useRef<RevealThresholds>(INITIAL_REVEAL_THRESHOLDS);
  const siteRevealedRef = useRef<boolean | null>(null);
  const frameRef = useRef(0);

  const reveal = useCallback(() => {
    if (typeof window === 'undefined') return;
    window.scrollTo({ top: 80, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const update = () => {
      frameRef.current = 0;
      const scrollY = window.scrollY;
      const nextThresholds = computeRevealThresholds(scrollY, window.innerHeight);

      if (!areRevealThresholdsEqual(thresholdsRef.current, nextThresholds)) {
        thresholdsRef.current = nextThresholds;
        setThresholds(nextThresholds);
      }

      const siteRevealed = scrollY > 4;
      if (siteRevealedRef.current !== siteRevealed) {
        siteRevealedRef.current = siteRevealed;
        if (siteRevealed) {
          document.documentElement.dataset.siteRevealed = 'true';
        } else {
          document.documentElement.removeAttribute('data-site-revealed');
        }
      }
    };

    const request = () => {
      if (frameRef.current) return;
      frameRef.current = window.requestAnimationFrame(update);
    };

    request();
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request, { passive: true });

    return () => {
      if (frameRef.current) window.cancelAnimationFrame(frameRef.current);
      window.removeEventListener('scroll', request);
      window.removeEventListener('resize', request);
    };
  }, []);

  const value = useMemo<SiteRevealContextValue>(
    () => ({
      showFooter: thresholds.showFooter,
      showContent: thresholds.showContent,
      showHeader: thresholds.showHeader,
      reveal,
    }),
    [thresholds.showFooter, thresholds.showContent, thresholds.showHeader, reveal],
  );

  return (
    <SiteRevealContext.Provider value={value}>
      {children}
    </SiteRevealContext.Provider>
  );
}

export function useSiteReveal() {
  const ctx = useContext(SiteRevealContext);
  if (!ctx) throw new Error('useSiteReveal must be used within SiteRevealProvider');
  return ctx;
}
