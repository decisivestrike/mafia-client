import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef } from 'react';
import { getLobbiesOptions } from '@/domain/entities/lobby/api/get-lobbies';
import { useRoomSessionActions } from '@/domain/entities/room/stores/room-session-store';
import { useEnterRoom } from '@/features/room-eventloop';
import { useToast } from '@/features/toast';

import type { LobbyRoomData } from './useLobbyData';

type Flags = Pick<
  LobbyRoomData,
  | 'gameStarted'
  | 'lobbyDeleted'
  | 'kickedMe'
  | 'isLobbyNotFound'
  | 'isForbidden'
  | 'isSessionReplaced'
>;

/** Обрабатывает переходы: вход в игру и выход из лобби по событиям. */
export function useLobbyNavigation(
  roomId: string,
  {
    gameStarted,
    lobbyDeleted,
    kickedMe,
    isLobbyNotFound,
    isForbidden,
    isSessionReplaced,
  }: Flags,
) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const toastManager = useToast();
  const { removeRoom } = useRoomSessionActions();
  const enterGameRoom = useEnterRoom('game');
  const isLeavingRef = useRef(false);
  const hasEnteredGameRef = useRef(false);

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
      // После старта игры навигация уже переключена на игру, а фоновые 404
      // от удалённого лобби не должны перехватывать переход.
      if (isLeavingRef.current || hasEnteredGameRef.current) {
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
    if (isLobbyNotFound) {
      leaveLobbyView('lobby-not-found', 'Лобби больше не существует');
    }
  }, [isLobbyNotFound, leaveLobbyView]);

  useEffect(() => {
    if (isForbidden) {
      leaveLobbyView('lobby-forbidden', 'Вы не участник этого лобби');
    }
  }, [isForbidden, leaveLobbyView]);

  useEffect(() => {
    if (isSessionReplaced) {
      leaveLobbyView(
        'room-session-replaced',
        'Сессия открыта в другой вкладке или на другом устройстве',
      );
    }
  }, [isSessionReplaced, leaveLobbyView]);

  return { enterGame, leaveLobbyView };
}
