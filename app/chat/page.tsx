import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import MonolithBackdrop from '@/components/MonolithBackdrop';
import ChatPageClient from './ChatPageClient';

export const metadata: Metadata = {
  title: 'Chat | Pranay Kakkar',
  description:
    "Chat with Pranay Kakkar's AI assistant to ask about projects, engineering experience, research, and technical skills.",
};

export default function ChatPage() {
  return (
    <>
      <MonolithBackdrop />

      <nav aria-label="Back navigation" className="fixed left-4 top-4 z-[60] sm:left-6">
        <Link
          href="/"
          className="flex items-center gap-2 border border-[var(--ghost-border)] bg-[color-mix(in_srgb,var(--surface)_85%,transparent)] px-4 py-2 font-mono-label text-[0.65rem] uppercase tracking-[0.12em] text-[var(--secondary)] backdrop-blur-[20px] transition-colors duration-150 [transition-timing-function:var(--ease-snap)] hover:border-[color-mix(in_srgb,var(--outline)_50%,transparent)] hover:text-[var(--on-surface)]"
          aria-label="Go back home"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.25} aria-hidden="true" />
          Back
        </Link>
      </nav>

      <main>
        <h1 className="sr-only">Chat with Pranay Kakkar&apos;s AI Assistant</h1>
        <p className="sr-only">
          Ask questions about Pranay Kakkar&apos;s software engineering experience, projects,
          research, and technical skills.
        </p>
        <ChatPageClient />
      </main>
    </>
  );
}
