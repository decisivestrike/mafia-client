import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef } from 'react';
import { useRoomSessionActions } from '@/domain/entities/room/stores/room-session-store';
import { useToast } from '@/features/toast';

interface Flags {
  isForbidden: boolean;
  isSessionReplaced: boolean;
  isFinished: boolean;
}

/** Переходы и очистка сессии при завершении игры или потере доступа. */
export function useGameNavigation({
  isForbidden,
  isSessionReplaced,
  isFinished,
}: Flags) {
  const router = useRouter();
  const toastManager = useToast();
  const { removeRoom } = useRoomSessionActions();
  const isLeavingRef = useRef(false);

  const finishLeave = useCallback(() => {
    if (isLeavingRef.current) return;

    isLeavingRef.current = true;
    removeRoom();
    router.replace('/profile');
  }, [removeRoom, router]);

  useEffect(() => {
    if (!isFinished) return;

    // Игра удалена на сервере: снимаем привязку к комнате, но остаёмся
    // на экране результатов до явного выхода.
    removeRoom();
  }, [isFinished, removeRoom]);

  useEffect(() => {
    if (isFinished || !isSessionReplaced) return;

    toastManager.add({
      id: 'room-session-replaced',
      timeout: 4000,
      title: 'Сессия открыта в другой вкладке или на другом устройстве',
    });
    finishLeave();
  }, [finishLeave, isFinished, isSessionReplaced, toastManager]);

  useEffect(() => {
    if (isFinished || !isForbidden) return;

    toastManager.add({
      id: 'game-forbidden',
      timeout: 4000,
      title: 'Вы не участник этой игры',
    });
    finishLeave();
  }, [finishLeave, isFinished, isForbidden, toastManager]);

  return { finishLeave };
}
