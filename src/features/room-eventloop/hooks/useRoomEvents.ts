'use client';

import { useContext } from 'react';
import { RoomEventLoopContext } from '../providers/room-eventloop-context';

export function useRoomEvents() {
  const value = useContext(RoomEventLoopContext);

  if (value === null) {
    throw new Error('useRoomEvents must be used within RoomEventLoopProvider');
  }

  return value;
}
