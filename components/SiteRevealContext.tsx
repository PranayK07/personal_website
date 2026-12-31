'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';

type SiteRevealContextValue = {
  /** 0 = hero fullscreen, 1 = fully scrolled past hero */
  heroProgress: number;
  /** true once the user has scrolled past the hero section */
  pastHero: boolean;
  /** unified reveal state: scroll threshold, focusin, hash navigation, or reduced motion */
  isRevealed: boolean;
  /** true when OS prefers-reduced-motion: reduce matches */
  prefersReducedMotion: boolean;
  reveal: () => void;
};

const SiteRevealContext = createContext<SiteRevealContextValue | null>(null);

const SCROLL_REVEAL_THRESHOLD = 0.65;

function clamp01(v: number) {
  return Math.min(1, Math.max(0, v));
}

export function SiteRevealProvider({ children }: { children: ReactNode }) {
  const [heroProgress, setHeroProgress] = useState(0);
  const [pastHero, setPastHero] = useState(false);
  const [focusRevealed, setFocusRevealed] = useState(false);
  const [hashRevealed, setHashRevealed] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const frameRef = useRef(0);

  const isRevealed =
    heroProgress > SCROLL_REVEAL_THRESHOLD ||
    focusRevealed ||
    hashRevealed ||
    prefersReducedMotion;

  const reveal = useCallback(() => {
    if (typeof window === 'undefined') return;
    window.scrollTo({
      top: 80,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  }, [prefersReducedMotion]);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleMotionChange = () => {
      setPrefersReducedMotion(mediaQuery.matches);
    };
    handleMotionChange();
    mediaQuery.addEventListener('change', handleMotionChange);

    const handleHash = (scrollIntoViewOnMount: boolean) => {
      const hash = window.location.hash;
      if (hash && hash.length > 1) {
        setHashRevealed(true);
        document.documentElement.dataset.siteRevealed = 'true';
        if (scrollIntoViewOnMount) {
          const targetId = decodeURIComponent(hash.slice(1));
          window.requestAnimationFrame(() => {
            const targetEl = document.getElementById(targetId);
            if (targetEl) {
              targetEl.scrollIntoView({ behavior: 'auto', block: 'start' });
            }
          });
        }
      }
    };

    handleHash(true);
    const onHashChange = () => handleHash(false);
    window.addEventListener('hashchange', onHashChange);

    const handleFocusIn = (event: FocusEvent) => {
      const target = event.target;
      if (target instanceof Element && target.closest('[data-reveal-target]')) {
        setFocusRevealed(true);
      }
    };
    document.addEventListener('focusin', handleFocusIn);

    const update = () => {
      frameRef.current = 0;
      const scrollY = window.scrollY;
      const heroTransitionHeight = window.innerHeight * 0.65;
      const heroEl = document.getElementById('home');

      // Progress through the hero section (0 = at top, 1 = name should be in full layout position)
      const progress = clamp01(scrollY / heroTransitionHeight);
      setHeroProgress(progress);

      // Past hero = hero bottom has left the viewport
      const past = heroEl ? heroEl.getBoundingClientRect().bottom <= 0 : false;
      setPastHero(past);

      // Sync CSS var for non-React consumers
      document.documentElement.style.setProperty('--hero-progress', progress.toFixed(4));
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
      mediaQuery.removeEventListener('change', handleMotionChange);
      window.removeEventListener('hashchange', onHashChange);
      document.removeEventListener('focusin', handleFocusIn);
      window.removeEventListener('scroll', request);
      window.removeEventListener('resize', request);
    };
  }, []);

  useEffect(() => {
    if (isRevealed || heroProgress > 0) {
      document.documentElement.dataset.siteRevealed = 'true';
    } else {
      document.documentElement.removeAttribute('data-site-revealed');
    }
  }, [isRevealed, heroProgress]);

  return (
    <SiteRevealContext.Provider
      value={{ heroProgress, pastHero, isRevealed, prefersReducedMotion, reveal }}
    >
      {children}
    </SiteRevealContext.Provider>
  );
}

export function useSiteReveal() {
  const ctx = useContext(SiteRevealContext);
  if (!ctx) throw new Error('useSiteReveal must be used within SiteRevealProvider');
  return ctx;
}
