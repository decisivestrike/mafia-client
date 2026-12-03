import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useCallback } from 'react';
import { getLobbiesOptions } from '@/entities/lobby/api/get-lobbies';
import { kickLobbyUserOptions } from '@/entities/lobby/api/kick-lobby';
import { leaveLobbyOptions } from '@/entities/lobby/api/leave-lobby';
import { startLobbyOptions } from '@/entities/lobby/api/start-lobby';
import { defaultRoleSet } from '@/entities/lobby/model/lobby-settings';
import { useRoomSessionActions } from '@/entities/room/stores/room-session-store';
import { useToast } from '@/features/toast';
import { HttpError } from '@/shared/api/errors';

interface Navigation {
  enterGame: (gameId: string) => void;
  leaveLobbyView: (id: string, title: string) => void;
}

/** Действия в лобби: старт игры, выход и кик игрока. */
export function useLobbyActions(
  roomId: string,
  { enterGame, leaveLobbyView }: Navigation,
) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const toastManager = useToast();
  const { removeRoom } = useRoomSessionActions();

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

  return {
    isLeaving,
    isStarting,
    isKicking,
    kickTargetId: kickVariables?.targetId,
    onLeaveButtonClick,
    onStartButtonClick,
    onKickButtonClick,
  };
}
