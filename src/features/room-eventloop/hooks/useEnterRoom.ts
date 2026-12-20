'use client';

import { useRouter } from 'next/navigation';
import { useCallback } from 'react';
import { useRoomSessionActions } from '@/domain/entities/room/stores/room-session-store';

import type { RoomPhase } from '@/domain/entities/room';

export function useEnterRoom(phase: RoomPhase) {
  const router = useRouter();
  const { setRoom } = useRoomSessionActions();

  return useCallback(
    (roomId: string) => {
      setRoom(roomId, phase);
      router.replace(`/${phase}/${roomId}`);
    },
    [phase, router, setRoom],
  );
}
