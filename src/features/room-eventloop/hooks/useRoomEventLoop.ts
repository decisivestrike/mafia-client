'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import useWebSocket from 'react-use-websocket';
import { isLobbyServerMessage } from '@/entities/room/model/messages';
import { HttpError } from '@/shared/api/errors';
import { roomTokenService } from '@/shared/api/room-token-service';
import { tokenService } from '@/shared/api/token-service';
import { BASE_URL } from '@/shared/env';

import type { ServerMessage } from '@/entities/room/model/messages';

type RoomConnectionStatus =
  | 'connecting'
  | 'ready'
  | 'forbidden'
  | 'replaced'
  | 'error';

interface RoomConnection {
  roomId: string;
  events: ServerMessage[];
  token: string | null;
  status: RoomConnectionStatus;
}

const MAX_ROOM_TOKEN_REISSUES = 1;

function initialConnection(roomId: string): RoomConnection {
  return {
    roomId,
    events: [],
    token: null,
    status: 'connecting',
  };
}

function isRoomAccessDenied(error: unknown) {
  return (
    error instanceof HttpError && (error.status === 403 || error.status === 404)
  );
}

export function useRoomEventLoop(roomId: string) {
  const [connection, setConnection] = useState<RoomConnection>(() =>
    initialConnection(roomId),
  );

  const current =
    connection.roomId === roomId ? connection : initialConnection(roomId);

  const roomIdRef = useRef(roomId);
  const reissueCountRef = useRef(0);

  const reissueToken = useCallback(async () => {
    const targetRoomId = roomIdRef.current;

    setConnection(previous =>
      previous.roomId === targetRoomId
        ? { ...previous, token: null, status: 'connecting' }
        : previous,
    );
    roomTokenService.clear(targetRoomId);

    try {
      const token = await roomTokenService.ensureToken(targetRoomId);

      if (roomIdRef.current !== targetRoomId) return;

      setConnection(previous =>
        previous.roomId === targetRoomId
          ? { ...previous, token, status: 'ready' }
          : previous,
      );
    } catch (error) {
      if (roomIdRef.current !== targetRoomId) return;

      const status = isRoomAccessDenied(error) ? 'forbidden' : 'error';

      setConnection(previous =>
        previous.roomId === targetRoomId ? { ...previous, status } : previous,
      );
    }
  }, []);

  useEffect(() => {
    roomIdRef.current = roomId;
    reissueCountRef.current = 0;

    let cancelled = false;

    async function connect() {
      try {
        await tokenService.loadTokens();
        const token = await roomTokenService.ensureToken(roomId);

        if (cancelled) return;

        setConnection({
          roomId,
          events: [],
          token,
          status: 'ready',
        });
      } catch (error) {
        if (cancelled) return;

        setConnection({
          roomId,
          events: [],
          token: null,
          status: isRoomAccessDenied(error) ? 'forbidden' : 'error',
        });
      }
    }

    void connect();

    return () => {
      cancelled = true;
    };
  }, [roomId]);

  useWebSocket(current.token === null ? null : `ws://${BASE_URL}/rooms/${roomId}`, {
    protocols: current.token === null ? undefined : ['room-token', current.token],
    onMessage(message) {
      const event = JSON.parse(message.data) as ServerMessage;

      setConnection(previous =>
        previous.roomId === roomId
          ? { ...previous, events: [...previous.events, event] }
          : previous,
      );
    },
    onClose(event) {
      if (event.code === 4401) {
        if (reissueCountRef.current >= MAX_ROOM_TOKEN_REISSUES) {
          setConnection(previous =>
            previous.roomId === roomId ? { ...previous, status: 'error' } : previous,
          );
          return;
        }

        reissueCountRef.current += 1;
        void reissueToken();
        return;
      }

      if (event.code === 4403) {
        setConnection(previous =>
          previous.roomId === roomId
            ? { ...previous, status: 'forbidden' }
            : previous,
        );
        return;
      }

      if (event.code === 4001) {
        setConnection(previous =>
          previous.roomId === roomId
            ? { ...previous, status: 'replaced' }
            : previous,
        );
      }
    },
    // 4401 обрабатывается повторным выпуском токена, 4403 и 4001 —
    // окончательные причины, переподключаться бессмысленно.
    shouldReconnect: event =>
      event.code !== 4401 && event.code !== 4403 && event.code !== 4001,
    reconnectAttempts: 5,
    share: true,
  });

  const lobbyEvents = useMemo(
    () => current.events.filter(isLobbyServerMessage),
    [current.events],
  );

  return {
    events: current.events,
    lobbyEvents,
    isConnecting: current.status === 'connecting',
    isForbidden: current.status === 'forbidden',
    isSessionReplaced: current.status === 'replaced',
    isConnectionError: current.status === 'error',
  };
}
