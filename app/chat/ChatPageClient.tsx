'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Chat from '@/components/Chat';

function MessageQuerySync({
  onMessage,
}: {
  onMessage: (message: string | null) => void;
}) {
  const searchParams = useSearchParams();
  const message = searchParams.get('message');

  useEffect(() => {
    onMessage(message);
  }, [message, onMessage]);

  return null;
}

export default function ChatPageClient() {
  const router = useRouter();
  const [initialMessage, setInitialMessage] = useState<string | null>(null);

  const handleSetIsOpen = useCallback(
    (open: boolean) => {
      if (!open) {
        router.push('/');
      }
    },
    [router]
  );

  return (
    <>
      <Suspense fallback={null}>
        <MessageQuerySync onMessage={setInitialMessage} />
      </Suspense>
      <Chat
        isOpen={true}
        setIsOpen={handleSetIsOpen}
        initialMessage={initialMessage}
        fullPage={true}
      />
    </>
  );
}
