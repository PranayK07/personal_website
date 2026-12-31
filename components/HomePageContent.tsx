'use client';

import Hero from '@/components/Hero';
import WorkExperience from '@/components/WorkExperience';
import TechStack from '@/components/TechStack';
import HackathonCircuit from '@/components/HackathonCircuit';
import Projects from '@/components/Projects';
import Contact from '@/components/Contact';
import AIChat from '@/components/AIChat';

export default function HomePageContent() {
  return (
    <>
      <Hero />
      <section id="chat" className="px-4 pt-4 pb-[var(--spacing-section)] sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[var(--content-max)]">
          <div aria-hidden="true" className="mb-12 h-px w-full bg-[var(--ghost-border)] sm:mb-16" />
          <AIChat />
        </div>
      </section>
      <WorkExperience />
      <HackathonCircuit />
      <Projects />
      <TechStack />
      <Contact />
    </>
  );
}
