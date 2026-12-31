'use client';

import { motion } from 'framer-motion';
import Hero from '@/components/Hero';
import WorkExperience from '@/components/WorkExperience';
import TechStack from '@/components/TechStack';
import HackathonCircuit from '@/components/HackathonCircuit';
import Projects from '@/components/Projects';
import Contact from '@/components/Contact';
import AIChat from '@/components/AIChat';
import { useSiteReveal } from '@/components/SiteRevealContext';

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

export default function HomePageContent() {
  const { heroProgress, prefersReducedMotion } = useSiteReveal();
  // Reveal the rest of the page once the hero is well into its animation
  const showContent = prefersReducedMotion || heroProgress > 0.65;

  return (
    <>
      <Hero />
      <motion.div
        className="site-reveal-content"
        initial={false}
        animate={showContent ? { opacity: 1, y: 0 } : { opacity: 0, y: 32 }}
        transition={
          prefersReducedMotion
            ? { duration: 0 }
            : { duration: 0.55, ease: EASE_OUT_EXPO, delay: 0.05 }
        }
      >
        <section id="chat" className="px-4 py-[var(--spacing-section)] sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[var(--content-max)]">
            <AIChat />
          </div>
        </section>
        <WorkExperience />
        <HackathonCircuit />
        <Projects />
        <TechStack />
        <Contact />
      </motion.div>
    </>
  );
}
