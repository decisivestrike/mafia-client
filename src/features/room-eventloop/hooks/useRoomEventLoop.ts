'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import useWebSocket from 'react-use-websocket';
import { appendRoomEvent } from '../model/room-events';
import {
  isGameServerMessage,
  isLobbyServerMessage,
} from '@/domain/entities/room/model/messages';
import { HttpError } from '@/infrastructure/api/errors';
import { roomTokenService } from '@/infrastructure/api/room-token-service';
import { tokenService } from '@/infrastructure/api/token-service';
import { BASE_URL } from '@/infrastructure/config/env';

import type {
  RoomGameMessage,
  RoomLobbyMessage,
  RoomServerMessage,
} from '../model/received-message';
import type { ServerMessage } from '@/domain/entities/room/model/messages';

type RoomConnectionStatus =
  | 'idle'
  | 'connecting'
  | 'ready'
  | 'forbidden'
  | 'replaced'
  | 'error';

interface RoomConnection {
  roomId: string | null;
  events: RoomServerMessage[];
  token: string | null;
  status: RoomConnectionStatus;
}

const MAX_ROOM_TOKEN_REISSUES = 1;

const idleConnection: RoomConnection = {
  roomId: null,
  events: [],
  token: null,
  status: 'idle',
};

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

function isGameFinishedMessage(event: ServerMessage) {
  return event.topic === 'Game' && event.event === 'GameFinished';
}

export function useRoomEventLoop(roomId: string | null) {
  const [connection, setConnection] = useState<RoomConnection>(() =>
    roomId === null ? idleConnection : initialConnection(roomId),
  );

  const current =
    roomId === null
      ? idleConnection
      : connection.roomId === roomId
        ? connection
        : initialConnection(roomId);

  const roomIdRef = useRef(roomId);
  const reissueCountRef = useRef(0);
  const isFinishedRef = useRef(false);

  const reissueToken = useCallback(async () => {
    const targetRoomId = roomIdRef.current;

    if (targetRoomId === null || isFinishedRef.current) return;

    setConnection(previous =>
      previous.roomId === targetRoomId
        ? { ...previous, token: null, status: 'connecting' }
        : previous,
    );
    roomTokenService.clear(targetRoomId);

    try {
      const token = await roomTokenService.ensureToken(targetRoomId);

      if (roomIdRef.current !== targetRoomId || isFinishedRef.current) return;

      setConnection(previous =>
        previous.roomId === targetRoomId
          ? { ...previous, token, status: 'connecting' }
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
    isFinishedRef.current = false;

    if (roomId === null) {
      // oxlint-disable-next-line react/set-state-in-effect
      setConnection(idleConnection);
      return;
    }

    const targetRoomId = roomId;
    setConnection(initialConnection(targetRoomId));

    let cancelled = false;

    async function connect() {
      try {
        await tokenService.loadTokens();
        const token = await roomTokenService.ensureToken(targetRoomId);

        if (cancelled) return;

        setConnection(previous =>
          previous.roomId === targetRoomId
            ? { ...previous, token, status: 'connecting' }
            : previous,
        );
      } catch (error) {
        if (cancelled) return;

        setConnection(previous =>
          previous.roomId === targetRoomId
            ? {
                ...previous,
                token: null,
                status: isRoomAccessDenied(error) ? 'forbidden' : 'error',
              }
            : previous,
        );
      }
    }

    void connect();

    return () => {
      cancelled = true;
    };
  }, [roomId]);

  const wsUrl =
    current.roomId === null || current.token === null
      ? null
      : `ws://${BASE_URL}/rooms/${current.roomId}`;

  useWebSocket(wsUrl, {
    protocols: current.token === null ? undefined : ['room-token', current.token],
    onOpen() {
      setConnection(previous =>
        previous.roomId === roomId && previous.status === 'connecting'
          ? { ...previous, status: 'ready' }
          : previous,
      );
    },
    onMessage(message) {
      const event = JSON.parse(message.data) as ServerMessage;
      const received: RoomServerMessage = {
        ...event,
        receivedAt: Date.now(),
      };

      if (isGameFinishedMessage(event)) {
        isFinishedRef.current = true;
      }

      setConnection(previous =>
        previous.roomId === roomId
          ? {
              ...previous,
              events: appendRoomEvent(previous.events, received),
            }
          : previous,
      );
    },
    onClose(event) {
      if (isFinishedRef.current) return;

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
        return;
      }

      setConnection(previous =>
        previous.roomId === roomId
          ? { ...previous, status: 'connecting' }
          : previous,
      );
    },
    onReconnectStop() {
      setConnection(previous =>
        previous.roomId === roomId ? { ...previous, status: 'error' } : previous,
      );
    },
    // 4401 обрабатывается повторным выпуском токена, 4403 и 4001 —
    // окончательные причины, переподключаться бессмысленно.
    shouldReconnect: event =>
      !isFinishedRef.current &&
      event.code !== 4401 &&
      event.code !== 4403 &&
      event.code !== 4001,
    reconnectAttempts: 5,
    share: true,
  });

  const lobbyEvents = useMemo(
    () => current.events.filter(isLobbyServerMessage) as RoomLobbyMessage[],
    [current.events],
  );
  const gameEvents = useMemo(
    () => current.events.filter(isGameServerMessage) as RoomGameMessage[],
    [current.events],
  );

  return {
    roomId: current.roomId,
    events: current.events,
    lobbyEvents,
    gameEvents,
    isConnecting: current.status === 'connecting',
    isForbidden: current.status === 'forbidden',
    isSessionReplaced: current.status === 'replaced',
    isConnectionError: current.status === 'error',
  };
}
