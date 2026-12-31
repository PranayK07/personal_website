'use client';

import AIChat from '@/components/AIChat';
import WorkExperience from '@/components/WorkExperience';
import HackathonCircuit from '@/components/HackathonCircuit';
import Projects from '@/components/Projects';
import TechStack from '@/components/TechStack';
import Contact from '@/components/Contact';

export default function BelowFoldSections() {
  return (
    <>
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
    </>
  );
}
