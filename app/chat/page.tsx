'use client';

import { Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Chat from '@/components/Chat';
import { ArrowLeft } from 'lucide-react';
import MonolithBackdrop from '@/components/MonolithBackdrop';

function ChatPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialMessage = searchParams.get('message');

  const handleClose = () => {
    router.push('/');
  };

  return (
    <>
      <MonolithBackdrop />

      <Chat
        isOpen={true}
        setIsOpen={handleClose}
        initialMessage={initialMessage}
        fullPage={true}
        headerLeading={
          <button
            type="button"
            onClick={handleClose}
            className="flex shrink-0 items-center gap-1.5 border border-[var(--ghost-border)] bg-[color-mix(in_srgb,var(--surface)_85%,transparent)] px-3 py-1.5 font-mono-label text-[0.65rem] uppercase tracking-[0.12em] text-[var(--secondary)] transition-colors duration-150 [transition-timing-function:var(--ease-snap)] hover:border-[color-mix(in_srgb,var(--outline)_50%,transparent)] hover:text-[var(--on-surface)]"
            aria-label="Go back home"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.25} aria-hidden />
            Back
          </button>
        }
      />
    </>
  );
}

export default function ChatPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[var(--surface)]">
          <p className="font-mono-label text-sm text-[var(--secondary)]">Loading…</p>
        </div>
      }
    >
      <ChatPageContent />
    </Suspense>
  );
}
