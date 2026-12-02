'use client';

import { useRouter } from 'next/navigation';
import { useCallback } from 'react';
import { Button } from '@/shared/components/Button';

/** Переход на страницу создания лобби */
export function LobbyCreationButton() {
  const router = useRouter();
  const goToCreationPage = useCallback(() => {
    router.push('/lobby/create');
  }, [router]);

  return <Button onClick={goToCreationPage}>Создать</Button>;
}
