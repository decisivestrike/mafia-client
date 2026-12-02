'use client';

import { use, useCallback, useState } from 'react';
import useWebSocket from 'react-use-websocket';
import { tokenService } from '@/shared/api/token-service';
import { BASE_URL } from '@/shared/env';

import type { ClientMessage, ServerMessage } from '@/entities/room/model/messages';

export function useRoomEventLoop(roomId: string) {
  // Не загружаем токены на этапе импорта модуля: barrel используют и
  // статически пререндеренные страницы без комнаты.
  const [loadTokensPromise] = useState(() => tokenService.loadTokens());

  use(loadTokensPromise);

  const [events, setEvents] = useState<ServerMessage[]>([]);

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
        if (event.code === 401) {
          void tokenService.refreshTokens();
        }
      },
      share: true,
    },
  );

  const sendMessage = useCallback(
    (message: ClientMessage) => {
      sendRawMessage(JSON.stringify(message));
    },
    [sendRawMessage],
  );

  return { events, sendMessage };
}
