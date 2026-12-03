'use client';

import { useLobbyRoom } from '../../hooks/useLobbyRoom';
import { DebugEvents } from './DebugEvents';
import styles from './lobby-room.module.css';
import { ParticipantsList } from './ParticipantsList';
import { BoundedPage } from '@/shared/components/BoundedPage';
import { Button } from '@/shared/components/Button';
import { Center } from '@/shared/components/Center';
import { Heading } from '@/shared/components/Heading';
import { Spinner } from '@/shared/components/Spinner';

interface Props {
  roomId: string;
}

export function LobbyRoom({ roomId }: Props) {
  const {
    events,
    lobby,
    profileId,
    participants,
    isPending,
    isError,
    error,
    isLobbyNotFound,
    isAdmin,
    isLeaving,
    isStarting,
    isKicking,
    kickTargetId,
    onLeaveButtonClick,
    onStartButtonClick,
    onKickButtonClick,
  } = useLobbyRoom(roomId);

  if (isPending) {
    return (
      <Center>
        <Spinner />
      </Center>
    );
  }

  if (isError) {
    if (isLobbyNotFound) {
      return (
        <Center>
          <Spinner />
        </Center>
      );
    }

    throw error;
  }

  if (lobby === undefined) {
    return (
      <Center>
        <Spinner />
      </Center>
    );
  }

  return (
    <BoundedPage maxWidth="42rem">
      <div className={styles.Header}>
        <Heading>Лобби</Heading>
        <span className={styles.Counter}>
          {participants.length} / {lobby.maxPlayers}
        </span>
      </div>

      <ParticipantsList
        participants={participants}
        adminId={lobby.adminId}
        profileId={profileId}
        isAdmin={isAdmin}
        isKicking={isKicking}
        kickTargetId={kickTargetId}
        onKick={onKickButtonClick}
      />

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

      <DebugEvents events={events} />
    </BoundedPage>
  );
}
