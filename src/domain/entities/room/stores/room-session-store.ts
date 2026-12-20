'use client';

import { atom, useAtomValue, useSetAtom } from 'jotai';
import { useCallback } from 'react';
import { roomTokenService } from '@/infrastructure/api/room-token-service';
import {
  deleteCookie,
  setCookie,
  type CookieOptions,
} from '@/infrastructure/storage/cookie';

import type { RoomPhase, RoomSession } from '../model/room';

const roomIdCookieName = 'roomId';
const roomPhaseCookieName = 'roomPhase';

const cookieOptions: CookieOptions = {
  path: '/',
  sameSite: 'Strict',
};

const roomSessionAtom = atom<RoomSession | null>(null);

export function useRoomSession() {
  return useAtomValue(roomSessionAtom);
}

export function useRoomSessionActions() {
  const setRoomSession = useSetAtom(roomSessionAtom);

  const setRoom = useCallback(
    (roomId: string, phase: RoomPhase) => {
      setRoomSession({ roomId, phase });
      setCookie(roomIdCookieName, roomId, cookieOptions);
      setCookie(roomPhaseCookieName, phase, cookieOptions);
    },
    [setRoomSession],
  );

  const removeRoom = useCallback(() => {
    setRoomSession(null);
    roomTokenService.clear();
    deleteCookie(roomIdCookieName, cookieOptions);
    deleteCookie(roomPhaseCookieName, cookieOptions);
  }, [setRoomSession]);

  return { setRoom, removeRoom };
}
