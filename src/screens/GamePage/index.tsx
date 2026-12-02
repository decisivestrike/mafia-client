'use client';

import { useQuery } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
import { use, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import useWebSocket from 'react-use-websocket';
import styles from './game-page.module.css';
import { getLobbyOptions } from '@/entities/game/api/get-by-id';
import { PlayerNode } from '@/entities/game/features/game-loop';
import { useGameId, useGameIdActions } from '@/entities/game/stores/game-id-store';
import { HttpError } from '@/shared/api/errors';
import { tokenService } from '@/shared/api/token-service';
import { BoundedPage } from '@/shared/components/BoundedPage';
import { Button } from '@/shared/components/Button';
import { Center } from '@/shared/components/Center';
import { Spinner } from '@/shared/components/Spinner';
import { BASE_URL } from '@/shared/env';

import type {
  ClientMessage,
  Player,
  ServerMessage,
} from '@/entities/game/features/game-loop';

const loadTokensPromise = tokenService.loadTokens();

export function GamePage() {
  use(loadTokensPromise);

  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const gameId = useGameId();
  const { removeGameId } = useGameIdActions();

  const [events, setEvents] = useState<ServerMessage[]>([]);

  const { sendMessage } = useWebSocket(`ws://${BASE_URL}/rooms/${id}`, {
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
  });

  const { data, isPending, isError, error } = useQuery({
    ...getLobbyOptions(id),
    retry: (failureCount, err) => {
      if (err instanceof HttpError && err.status === 404) {
        return false;
      }

      return failureCount < 2;
    },
  });

  const [selectedPlayer, _setSelectedPlayer] = useState<number | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const players = useMemo<Player[]>(() => {
    for (let i = events.length - 1; i >= 0; i -= 1) {
      const event = events[i];

      if (event.event === 'GameState') {
        return event.payload.players;
      }
    }

    return (data?.participants ?? []).map(participant =>
      Object.assign({}, participant, { isAlive: true }),
    );
  }, [data, events]);

  const playerPositions = useMemo(
    () =>
      players.map((_, i) => {
        const angle = (i / players.length) * 2 * Math.PI - Math.PI / 2;

        return {
          left: `${50 + 38 * Math.cos(angle)}%`,
          top: `${50 + 38 * Math.sin(angle)}%`,
        };
      }),
    [players],
  );

  useEffect(() => {
    chatEndRef.current?.scrollTo(0, chatEndRef.current.scrollHeight);
  }, [events]);

  const onLeaveButtonClick = useCallback(() => {
    const message: ClientMessage = {
      topic: 'Lobby',
      action: 'Leave',
      payload: { roomId: id },
    };

    sendMessage(JSON.stringify(message));

    removeGameId();

    router.replace('/profile');
  }, [router, sendMessage, id, removeGameId]);

  if (isPending) {
    return (
      <Center>
        <Spinner />
      </Center>
    );
  }

  if (isError) {
    if (error instanceof HttpError && error.status === 404) {
      if (id === gameId) {
        setTimeout(removeGameId, 0);
      }

      setTimeout(() => router.replace('/profile'), 0);

      return (
        <Center>
          <Spinner />
        </Center>
      );
    }

    throw error;
  }

  return (
    <BoundedPage maxWidth="80rem">
      <div className={styles.Grid}>
        <div className={styles.MainArea}>
          {/* Players circle */}
          <div className={styles.PlayersPanel}>
            <h2 className={styles.SectionTitle}>ПОДОЗРЕВАЕМЫЕ</h2>

            <div className={styles.CircleContainer}>
              <div className={styles.CircleCenter}>
                <div className={styles.CenterDiamond} />
                <div className={styles.CenterGlow} />
              </div>

              {players.map((player, i) => {
                const pos = playerPositions[i];
                const isSelected = selectedPlayer === i;

                return (
                  <PlayerNode
                    key={player.id}
                    player={player}
                    isSelected={isSelected}
                    positionStyle={pos}
                  />
                );
              })}
            </div>
          </div>

          <div className={styles.ChatPanel}>
            <div className={styles.ChatHeader}>
              <h2 className={styles.SectionTitle}>События</h2>
            </div>

            <div className={styles.ChatMessages} ref={chatEndRef}>
              {events.map(message => (
                <div key={message.timestamp} className={styles.SystemMessage}>
                  {messageToText(message)}
                </div>
              ))}
            </div>
          </div>

          <Button onClick={onLeaveButtonClick}>Выйти</Button>
        </div>
      </div>
    </BoundedPage>
  );
}

function messageToText(message: ServerMessage): string | null {
  if (message.event === 'UserConnect' || message.event === 'UserLeave') {
    return message.payload.name;
  }

  if ('text' in message.payload) {
    return message.payload.text;
  }

  return null;
}
