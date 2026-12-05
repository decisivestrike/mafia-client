import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo } from 'react';
import { getLobbyOptions } from '@/entities/lobby/api/get-lobby';
import { applyLobbyEvents } from '@/entities/lobby/model/lobby-participants';
import { useRoomSessionActions } from '@/entities/room/stores/room-session-store';
import { profileInfoOptions } from '@/entities/user/api/get-profile-info';
import { useRoomEventLoop } from '@/features/room-eventloop';
import { HttpError } from '@/shared/api/errors';

import type { Lobby } from '@/entities/lobby/model/lobby';
import type { LobbyParticipant } from '@/entities/lobby/model/lobby-participants';
import type { ServerMessage } from '@/features/room-eventloop';

export interface LobbyRoomData {
  events: ServerMessage[];
  lobby: Lobby | undefined;
  profileId: string | undefined;
  participants: LobbyParticipant[];
  isPending: boolean;
  isError: boolean;
  error: Error | null;
  isLobbyNotFound: boolean;
  isAdmin: boolean;
  isForbidden: boolean;
  isSessionReplaced: boolean;
  gameStarted: boolean;
  lobbyDeleted: boolean;
  kickedMe: boolean;
}

/** Читает лобби, профиль и события комнаты, собирая производные данные. */
export function useLobbyData(roomId: string): LobbyRoomData {
  const { setRoom } = useRoomSessionActions();
  const { events, lobbyEvents, isForbidden, isSessionReplaced } =
    useRoomEventLoop(roomId);

  const {
    data: lobby,
    isPending,
    isError,
    error,
  } = useQuery({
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
    () => applyLobbyEvents(lobby?.participants ?? [], lobbyEvents),
    [lobby?.participants, lobbyEvents],
  );

  const gameStarted = lobbyEvents.some(event => event.event === 'GameStarted');
  const lobbyDeleted = lobbyEvents.some(event => event.event === 'LobbyDeleted');
  const kickedMe =
    profile !== undefined &&
    lobbyEvents.some(
      event => event.event === 'UserKicked' && event.payload.userId === profile.id,
    );
  const isLobbyNotFound =
    isError && error instanceof HttpError && error.status === 404;
  const isAdmin =
    profile !== undefined && lobby !== undefined && profile.id === lobby.adminId;

  return {
    events,
    lobby,
    profileId: profile?.id,
    participants,
    isPending,
    isError,
    error,
    isLobbyNotFound,
    isAdmin,
    isForbidden,
    isSessionReplaced,
    gameStarted,
    lobbyDeleted,
    kickedMe,
  };
}
