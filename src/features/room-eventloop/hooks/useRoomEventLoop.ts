'use client';

import { use, useCallback, useMemo, useState } from 'react';
import useWebSocket from 'react-use-websocket';
import { isLobbyServerMessage } from '@/entities/room/model/messages';
import { tokenService } from '@/shared/api/token-service';
import { BASE_URL } from '@/shared/env';

import type { ClientMessage, ServerMessage } from '@/entities/room/model/messages';

export function useRoomEventLoop(roomId: string) {
  // Не загружаем токены на этапе импорта модуля: barrel используют и
  // статически пререндеренные страницы без комнаты.
  const [loadTokensPromise] = useState(() => tokenService.loadTokens());

  use(loadTokensPromise);

  const [events, setEvents] = useState<ServerMessage[]>([]);
  const [isForbidden, setIsForbidden] = useState(false);

  const { sendMessage: sendRawMessage } = useWebSocket(
    `ws://${BASE_URL}/rooms/${roomId}`,
    {
      queryParams: {
        authorization: `Bearer ${tokenService.getAccessToken()}`,
      },
      onMessage(message) {
        const event = JSON.parse(message.data) as ServerMessage;

        setEvents(events => [...events, event]);
      },
      onClose(event) {
        if (event.code === 4403) {
          setIsForbidden(true);
        } else if (event.code === 401) {
          void tokenService.refreshTokens();
        }
      },
      // 4403 — пользователь не состоит в комнате: переподключаться бессмысленно
      shouldReconnect: event => event.code !== 4403,
      share: true,
    },
  );

  const sendMessage = useCallback(
    (message: ClientMessage) => {
      sendRawMessage(JSON.stringify(message));
    },
    [sendRawMessage],
  );

  const lobbyEvents = useMemo(() => events.filter(isLobbyServerMessage), [events]);

  return { events, lobbyEvents, isForbidden, sendMessage };
}
