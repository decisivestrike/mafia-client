'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { useRoomEventLoop } from '../hooks/useRoomEventLoop';
import { parseRoomPath } from '../model/room-path';
import { RoomEventLoopContext } from './room-eventloop-context';
import { useRoomSessionActions } from '@/domain/entities/room/stores/room-session-store';

import type { ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

export function RoomEventLoopProvider({ children }: Props) {
  const pathname = usePathname();
  const path = parseRoomPath(pathname);
  const roomId = path?.roomId ?? null;
  const phase = path?.phase ?? null;
  const value = useRoomEventLoop(roomId);
  const { setRoom } = useRoomSessionActions();

  useEffect(() => {
    if (roomId === null || phase === null) return;

    setRoom(roomId, phase);
  }, [phase, roomId, setRoom]);

  return (
    <RoomEventLoopContext.Provider value={value}>
      {children}
    </RoomEventLoopContext.Provider>
  );
}
