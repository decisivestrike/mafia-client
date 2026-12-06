'use client';

import { createContext } from 'react';

import type { useRoomEventLoop } from '../hooks/useRoomEventLoop';

export type RoomEventLoopValue = ReturnType<typeof useRoomEventLoop>;

export const RoomEventLoopContext = createContext<RoomEventLoopValue | null>(null);
