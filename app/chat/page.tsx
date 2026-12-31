'use client';

import { Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Chat from '@/components/Chat';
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

      <Chat isOpen={true} setIsOpen={handleClose} initialMessage={initialMessage} fullPage={true} />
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
