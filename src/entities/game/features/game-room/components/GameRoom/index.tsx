'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import styles from './game-room.module.css';
import { PlayerNode } from '@/entities/game/components/PlayerNode';
import { isGameServerMessage } from '@/entities/room/model/messages';
import { useRoomSessionActions } from '@/entities/room/stores/room-session-store';
import { useRoomEventLoop } from '@/features/room-eventloop';
import { BoundedPage } from '@/shared/components/BoundedPage';
import { Button } from '@/shared/components/Button';
import { Center } from '@/shared/components/Center';
import { Spinner } from '@/shared/components/Spinner';

import type { GameServerMessage, Player } from '@/entities/game';
import type { ClientMessage } from '@/entities/room/model/messages';

interface Props {
  roomId: string;
}

export function GameRoom({ roomId }: Props) {
  const router = useRouter();
  const { setRoom, removeRoom } = useRoomSessionActions();
  const { events, sendMessage } = useRoomEventLoop(roomId);
  const gameEvents = useMemo(() => events.filter(isGameServerMessage), [events]);

  const [selectedPlayer, _setSelectedPlayer] = useState<number | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setRoom(roomId, 'game');
  }, [roomId, setRoom]);

  const players = useMemo<Player[]>(() => {
    for (let i = gameEvents.length - 1; i >= 0; i -= 1) {
      const event = gameEvents[i];

      if (event.event === 'GameState') {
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
    const message: ClientMessage = {
      topic: 'Game',
      action: 'Leave',
      payload: { roomId },
    };

    sendMessage(message);
    removeRoom();

    router.replace('/profile');
  }, [removeRoom, roomId, router, sendMessage]);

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

          <Button onClick={onLeaveButtonClick}>Выйти</Button>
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
