'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import styles from './lobby-room.module.css';
import { getLobbiesOptions } from '@/entities/lobby/api/get-lobbies';
import { getLobbyOptions } from '@/entities/lobby/api/get-lobby';
import { kickLobbyUserOptions } from '@/entities/lobby/api/kick-lobby';
import { leaveLobbyOptions } from '@/entities/lobby/api/leave-lobby';
import { startLobbyOptions } from '@/entities/lobby/api/start-lobby';
import { applyLobbyEvents } from '@/entities/lobby/model/lobby-participants';
import { defaultRoleSet } from '@/entities/lobby/model/lobby-settings';
import { useRoomSessionActions } from '@/entities/room/stores/room-session-store';
import { profileInfoOptions } from '@/entities/user/api/get-profile-info';
import { UserAvatar } from '@/entities/user/components/UserAvatar';
import { useEnterRoom, useRoomEventLoop } from '@/features/room-eventloop';
import { useToast } from '@/features/toast';
import { HttpError } from '@/shared/api/errors';
import { apiUrl } from '@/shared/api/wrappers';
import { BoundedPage } from '@/shared/components/BoundedPage';
import { Button } from '@/shared/components/Button';
import { Card } from '@/shared/components/Card';
import { Center } from '@/shared/components/Center';
import { Heading } from '@/shared/components/Heading';
import { Spinner } from '@/shared/components/Spinner';
import { cn } from '@/shared/lib/utils';

interface Props {
  roomId: string;
}

export function LobbyRoom({ roomId }: Props) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const toastManager = useToast();
  const { setRoom, removeRoom } = useRoomSessionActions();
  const enterGameRoom = useEnterRoom('game');
  const { events, lobbyEvents, isForbidden } = useRoomEventLoop(roomId);
  const isLeavingRef = useRef(false);
  const hasEnteredGameRef = useRef(false);

  const { data, isPending, isError, error } = useQuery({
    ...getLobbyOptions(roomId),
    retry: (failureCount, err) => {
      if (err instanceof HttpError && err.status === 404) {
        return false;
      }

      return failureCount < 2;
    },
  });

  const { data: profile } = useQuery(profileInfoOptions);

  useEffect(() => {
    setRoom(roomId, 'lobby');
  }, [roomId, setRoom]);

  const participants = useMemo(
    () => applyLobbyEvents(data?.participants ?? [], lobbyEvents),
    [data?.participants, lobbyEvents],
  );

  const gameStarted = lobbyEvents.some(event => event.event === 'GameStarted');
  const lobbyDeleted = lobbyEvents.some(event => event.event === 'LobbyDeleted');
  const kickedMe =
    profile !== undefined &&
    lobbyEvents.some(
      event => event.event === 'UserKicked' && event.payload.userId === profile.id,
    );
  const lobbyNotFound =
    isError && error instanceof HttpError && error.status === 404;

  const enterGame = useCallback(
    (gameId: string) => {
      if (hasEnteredGameRef.current || isLeavingRef.current) {
        return;
      }

      hasEnteredGameRef.current = true;
      enterGameRoom(gameId);
    },
    [enterGameRoom],
  );

  const leaveLobbyView = useCallback(
    (id: string, title: string) => {
      if (isLeavingRef.current) {
        return;
      }

      isLeavingRef.current = true;

      void queryClient.invalidateQueries({
        queryKey: getLobbiesOptions.queryKey,
      });
      removeRoom();
      toastManager.add({ id, timeout: 4000, title });
      router.replace('/lobbies');
    },
    [queryClient, removeRoom, router, toastManager],
  );

  useEffect(() => {
    if (gameStarted) {
      enterGame(roomId);
    }
  }, [enterGame, gameStarted, roomId]);

  useEffect(() => {
    if (lobbyDeleted) {
      leaveLobbyView('lobby-deleted', 'Лобби удалено');
    }
  }, [leaveLobbyView, lobbyDeleted]);

  useEffect(() => {
    if (kickedMe) {
      leaveLobbyView('lobby-kicked', 'Вас исключили из лобби');
    }
  }, [kickedMe, leaveLobbyView]);

  useEffect(() => {
    if (lobbyNotFound) {
      leaveLobbyView('lobby-not-found', 'Лобби больше не существует');
    }
  }, [lobbyNotFound, leaveLobbyView]);

  useEffect(() => {
    if (isForbidden) {
      leaveLobbyView('lobby-forbidden', 'Вы не участник этого лобби');
    }
  }, [isForbidden, leaveLobbyView]);

  const { mutate: startGame, isPending: isStarting } = useMutation({
    ...startLobbyOptions,
    onSuccess: ({ gameId }) => {
      void queryClient.invalidateQueries({
        queryKey: getLobbiesOptions.queryKey,
      });

      enterGame(gameId);
    },
    onError: error => {
      toastManager.add({
        id: 'cant-start-game',
        title: 'Не удалось начать игру',
        description: error.message,
      });
    },
  });

  const { mutate: leaveLobby, isPending: isLeaving } = useMutation({
    ...leaveLobbyOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: getLobbiesOptions.queryKey,
      });
      removeRoom();
      router.replace('/profile');
    },
    onError: error => {
      if (error instanceof HttpError && error.status === 404) {
        leaveLobbyView('lobby-not-found', 'Лобби больше не существует');
        return;
      }

      toastManager.add({
        id: 'cant-leave-lobby',
        timeout: 4000,
        title: 'Не удалось выйти из лобби',
        description: error.message,
      });
    },
  });

  const {
    mutate: kickLobbyUser,
    isPending: isKicking,
    variables: kickVariables,
  } = useMutation({
    ...kickLobbyUserOptions,
    onError: error => {
      toastManager.add({
        id: 'cant-kick-user',
        timeout: 4000,
        title: 'Не удалось исключить игрока',
        description: error.message,
      });
    },
  });

  const onStartButtonClick = useCallback(() => {
    startGame({ lobbyId: roomId, roleSet: defaultRoleSet });
  }, [roomId, startGame]);

  const onLeaveButtonClick = useCallback(() => {
    leaveLobby(roomId);
  }, [leaveLobby, roomId]);

  const onKickButtonClick = useCallback(
    (targetId: string) => {
      kickLobbyUser({ lobbyId: roomId, targetId });
    },
    [kickLobbyUser, roomId],
  );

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

  const isAdmin = profile?.id === data.adminId;

  return (
    <BoundedPage maxWidth="42rem">
      <div className={styles.Header}>
        <Heading>Лобби</Heading>
        <span className={styles.Counter}>
          {participants.length} / {data.maxPlayers}
        </span>
      </div>

      <Card className={styles.Card}>
        <ul className={styles.Participants}>
          {participants.map(participant => {
            const isParticipantAdmin = participant.id === data.adminId;
            const canKick =
              isAdmin && !isParticipantAdmin && participant.id !== profile?.id;

            return (
              <li
                key={participant.id}
                className={cn(
                  styles.Participant,
                  participant.isOnline ? undefined : styles.ParticipantOffline,
                )}
              >
                <UserAvatar
                  className={styles.Avatar}
                  size="small"
                  src={apiUrl(participant.avatarUrl)}
                />
                <span
                  className={cn(
                    styles.Status,
                    participant.isOnline ? styles.Online : styles.Offline,
                  )}
                  title={participant.isOnline ? 'В сети' : 'Не в сети'}
                />
                <span className={styles.Name}>{participant.name}</span>
                {isParticipantAdmin && <span className={styles.Badge}>админ</span>}
                {canKick && (
                  <Button
                    className={styles.KickButton}
                    variant="text"
                    size="small"
                    icon={X}
                    onClick={() => onKickButtonClick(participant.id)}
                    disabled={
                      isKicking && kickVariables?.targetId === participant.id
                    }
                  >
                    Кикнуть
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      </Card>

      <div className={styles.Actions}>
        <Button
          onClick={onLeaveButtonClick}
          variant="text"
          size="small"
          disabled={isLeaving}
        >
          {isLeaving ? 'Выход...' : 'Выйти'}
        </Button>

        {isAdmin && (
          <Button onClick={onStartButtonClick} disabled={isStarting}>
            {isStarting ? 'Запуск...' : 'Начать игру'}
          </Button>
        )}
      </div>

      <section className={styles.Events}>
        <span className={styles.EventsLabel}>События (debug)</span>

        {events.length === 0 ? (
          <span className={styles.EventsEmpty}>Нет событий</span>
        ) : (
          <div className={styles.EventsList}>
            {events.map((event, index) => (
              <div
                key={`${event.timestamp}-${event.event}`}
                className={styles.Event}
              >
                <span className={styles.EventNumber}>#{index + 1}</span>
                <pre className={styles.EventBody}>
                  {JSON.stringify(event, null, 2)}
                </pre>
              </div>
            ))}
          </div>
        )}
      </section>
    </BoundedPage>
  );
}
