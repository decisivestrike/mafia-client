import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo, useRef } from 'react';
import { getLobbyOptions } from '@/domain/entities/lobby/api/get-lobby';
import { applyLobbyEvents } from '@/domain/entities/lobby/model/lobby-participants';
import { profileInfoOptions } from '@/domain/entities/user/api/get-profile-info';
import { useRoomEvents } from '@/features/room-eventloop';
import { HttpError } from '@/infrastructure/api/errors';

import type { Lobby } from '@/domain/entities/lobby/model/lobby';
import type { LobbyParticipant } from '@/domain/entities/lobby/model/lobby-participants';
import type {
  RoomLobbyMessage,
  RoomServerMessage,
  ServerMessage,
} from '@/features/room-eventloop';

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

const EMPTY_EVENTS: RoomServerMessage[] = [];
const EMPTY_LOBBY_EVENTS: RoomLobbyMessage[] = [];

/** Читает лобби, профиль и события комнаты, собирая производные данные. */
export function useLobbyData(roomId: string): LobbyRoomData {
  const room = useRoomEvents();

  const isSameRoom = room.roomId === roomId;
  const events = isSameRoom ? room.events : EMPTY_EVENTS;
  const lobbyEvents = isSameRoom ? room.lobbyEvents : EMPTY_LOBBY_EVENTS;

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

  const queryClient = useQueryClient();
  const handledJoinRef = useRef<string | null>(null);

  const participants = useMemo(
    () => applyLobbyEvents(lobby?.participants ?? [], lobbyEvents),
    [lobby?.participants, lobbyEvents],
  );

  const latestJoin = useMemo(() => {
    for (let index = lobbyEvents.length - 1; index >= 0; index -= 1) {
      const event = lobbyEvents[index];

      if (event.event === 'UserJoined') return event;
    }

    return null;
  }, [lobbyEvents]);

  // `UserJoined` не содержит `isBot`: обновляем лобби, чтобы показать бейдж
  // бота у участников, которые не добавляли его сами.
  useEffect(() => {
    if (latestJoin === null) return;

    const key = `${latestJoin.receivedAt}:${latestJoin.payload.id}`;
    if (handledJoinRef.current === key) return;

    handledJoinRef.current = key;

    const isKnown = lobby?.participants.some(
      participant => participant.id === latestJoin.payload.id,
    );

    if (isKnown) return;

    void queryClient.invalidateQueries({
      queryKey: getLobbyOptions(roomId).queryKey,
    });
  }, [latestJoin, lobby, queryClient, roomId]);

  const gameStarted = lobbyEvents.some(event => event.event === 'GameStarted');
  const lobbyDeleted = lobbyEvents.some(event => event.event === 'LobbyDeleted');
  const kickedMe =
    profile !== undefined &&
    lobbyEvents.some(
      event => event.event === 'UserKicked' && event.payload.userId === profile.id,
    );
  // 404 во время фонового обновления (например, когда лобби уже
  // превратилось в игру) не должен выкидывать со страницы: считаем лобби
  // отсутствующим, только если данных не было вовсе.
  const isLobbyNotFound =
    lobby === undefined &&
    isError &&
    error instanceof HttpError &&
    error.status === 404;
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
    isForbidden: isSameRoom && room.isForbidden,
    isSessionReplaced: isSameRoom && room.isSessionReplaced,
    gameStarted,
    lobbyDeleted,
    kickedMe,
  };
}
