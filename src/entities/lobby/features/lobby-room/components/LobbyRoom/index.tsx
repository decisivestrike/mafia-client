'use client';

import { useQuery } from '@tanstack/react-query';
import { HatGlasses } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo } from 'react';
import styles from './lobby-room.module.css';
import { getLobbyOptions } from '@/entities/lobby/api/get-lobby';
import { useRoomSessionActions } from '@/entities/room/stores/room-session-store';
import { useEnterRoom, useRoomEventLoop } from '@/features/room-eventloop';
import { HttpError } from '@/shared/api/errors';
import { BoundedPage } from '@/shared/components/BoundedPage';
import { Button } from '@/shared/components/Button';
import { Card } from '@/shared/components/Card';
import { Center } from '@/shared/components/Center';
import { Heading } from '@/shared/components/Heading';
import { Spinner } from '@/shared/components/Spinner';

import type { ClientMessage } from '@/entities/room/model/messages';

interface Props {
  roomId: string;
}

interface Participant {
  id: string;
  name: string;
}

export function LobbyRoom({ roomId }: Props) {
  const router = useRouter();
  const { setRoom, removeRoom } = useRoomSessionActions();
  const enterGameRoom = useEnterRoom('game');
  const { events, sendMessage } = useRoomEventLoop(roomId);

  const { data, isPending, isError, error } = useQuery({
    ...getLobbyOptions(roomId),
    retry: (failureCount, err) => {
      if (err instanceof HttpError && err.status === 404) {
        return false;
      }

      return failureCount < 2;
    },
  });

  useEffect(() => {
    setRoom(roomId, 'lobby');
  }, [roomId, setRoom]);

  const participants = useMemo<Participant[]>(() => {
    const result: Participant[] = (data?.participants ?? []).map(({ id, name }) => ({
      id,
      name,
    }));

    for (const event of events) {
      if (event.event === 'UserConnect') {
        if (!result.some(participant => participant.id === event.payload.id)) {
          result.push(event.payload);
        }
      } else if (event.event === 'UserLeave') {
        const index = result.findIndex(
          participant => participant.id === event.payload.id,
        );

        if (index !== -1) {
          result.splice(index, 1);
        }
      }
    }

    return result;
  }, [data, events]);

  const gameStarted = events.some(event => event.event === 'GameStarted');
  const lobbyNotFound =
    isError && error instanceof HttpError && error.status === 404;

  useEffect(() => {
    if (gameStarted || lobbyNotFound) {
      enterGameRoom(roomId);
    }
  }, [enterGameRoom, gameStarted, lobbyNotFound, roomId]);

  const onLeaveButtonClick = useCallback(() => {
    const message: ClientMessage = {
      topic: 'Lobby',
      action: 'Leave',
      payload: { roomId },
    };

    sendMessage(message);
    removeRoom();

    router.replace('/profile');
  }, [removeRoom, roomId, router, sendMessage]);

  if (isPending) {
    return (
      <Center>
        <Spinner />
      </Center>
    );
  }

  if (isError) {
    if (lobbyNotFound) {
      return (
        <Center>
          <Spinner />
        </Center>
      );
    }

    throw error;
  }

  if (data === undefined) {
    return (
      <Center>
        <Spinner />
      </Center>
    );
  }

  const admin = participants.find(participant => participant.id === data.adminId);

  return (
    <BoundedPage maxWidth="42rem">
      <div className={styles.Header}>
        <Heading>Лобби</Heading>
        <span className={styles.Counter}>
          {participants.length} / {data.maxPlayers}
        </span>
      </div>

      <Card className={styles.Card}>
        <div className={styles.AdminRow}>
          <span className={styles.Label}>Глава</span>
          <span className={styles.AdminName}>{admin?.name ?? 'Неизвестно'}</span>
        </div>

        <ul className={styles.Participants}>
          {participants.map(participant => (
            <li key={participant.id} className={styles.Participant}>
              <span className={styles.Icon}>
                <HatGlasses size={18} />
              </span>
              <span className={styles.Name}>{participant.name}</span>
              {participant.id === data.adminId && (
                <span className={styles.Badge}>админ</span>
              )}
            </li>
          ))}
        </ul>
      </Card>

      <Button onClick={onLeaveButtonClick} variant="text" size="small">
        Выйти
      </Button>
    </BoundedPage>
  );
}
