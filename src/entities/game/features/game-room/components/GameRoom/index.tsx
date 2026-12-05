'use client';

import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import styles from './game-room.module.css';
import { leaveGameOptions } from '@/entities/game/api/leave-game';
import { PlayerNode } from '@/entities/game/components/PlayerNode';
import { isGameServerMessage } from '@/entities/room/model/messages';
import { useRoomSessionActions } from '@/entities/room/stores/room-session-store';
import { useRoomEventLoop } from '@/features/room-eventloop';
import { useToast } from '@/features/toast';
import { HttpError } from '@/shared/api/errors';
import { BoundedPage } from '@/shared/components/BoundedPage';
import { Button } from '@/shared/components/Button';
import { Center } from '@/shared/components/Center';
import { Spinner } from '@/shared/components/Spinner';

import type { GameServerMessage, Player } from '@/entities/game';

interface Props {
  roomId: string;
}

export function GameRoom({ roomId }: Props) {
  const router = useRouter();
  const toastManager = useToast();
  const { setRoom, removeRoom } = useRoomSessionActions();
  const { events, isForbidden, isSessionReplaced } = useRoomEventLoop(roomId);
  const gameEvents = useMemo(() => events.filter(isGameServerMessage), [events]);

  const [selectedPlayer, _setSelectedPlayer] = useState<number | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const isLeavingRef = useRef(false);

  useEffect(() => {
    setRoom(roomId, 'game');
  }, [roomId, setRoom]);

  const finishLeave = useCallback(() => {
    if (isLeavingRef.current) return;

    isLeavingRef.current = true;
    removeRoom();
    router.replace('/profile');
  }, [removeRoom, router]);

  const { mutate: leaveGame, isPending: isLeaving } = useMutation({
    ...leaveGameOptions,
    onSuccess: finishLeave,
    onError: error => {
      // Игра уже удалена — считаем, что вышли из неё
      if (error instanceof HttpError && error.status === 404) {
        finishLeave();
        return;
      }

      toastManager.add({
        id: 'cant-leave-game',
        timeout: 4000,
        title: 'Не удалось выйти из игры',
        description: error.message,
      });
    },
  });

  useEffect(() => {
    if (!isForbidden && !isSessionReplaced) return;
    if (isLeavingRef.current) return;

    toastManager.add({
      id: isSessionReplaced ? 'room-session-replaced' : 'game-forbidden',
      timeout: 4000,
      title: isSessionReplaced
        ? 'Сессия открыта в другой вкладке или на другом устройстве'
        : 'Вы не участник этой игры',
    });
    finishLeave();
  }, [finishLeave, isForbidden, isSessionReplaced, toastManager]);

  const players = useMemo<Player[]>(() => {
    for (let i = gameEvents.length - 1; i >= 0; i -= 1) {
      const event = gameEvents[i];

      if (event.event === 'GameStateSent') {
        return event.payload.players;
      }
    }

    return [];
  }, [gameEvents]);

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
  }, [gameEvents]);

  const onLeaveButtonClick = useCallback(() => {
    if (isLeavingRef.current) return;

    leaveGame(roomId);
  }, [leaveGame, roomId]);

  if (players.length === 0) {
    return (
      <Center>
        <Spinner />
      </Center>
    );
  }

  return (
    <BoundedPage maxWidth="80rem">
      <div className={styles.Grid}>
        <div className={styles.MainArea}>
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
              {gameEvents.map(message => {
                const text = messageToText(message);

                if (text === null) {
                  return null;
                }

                return (
                  <div
                    key={`${message.timestamp}-${message.event}`}
                    className={styles.SystemMessage}
                  >
                    {text}
                  </div>
                );
              })}
            </div>
          </div>

          <Button onClick={onLeaveButtonClick} disabled={isLeaving}>
            {isLeaving ? 'Выход...' : 'Выйти'}
          </Button>
        </div>
      </div>
    </BoundedPage>
  );
}

function messageToText(message: GameServerMessage): string | null {
  if ('text' in message.payload) {
    return message.payload.text;
  }

  return null;
}
