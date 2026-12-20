import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useCallback } from 'react';
import { addBotsOptions } from '@/domain/entities/lobby/api/add-bots';
import { getLobbiesOptions } from '@/domain/entities/lobby/api/get-lobbies';
import { getLobbyOptions } from '@/domain/entities/lobby/api/get-lobby';
import { kickLobbyUserOptions } from '@/domain/entities/lobby/api/kick-lobby';
import { leaveLobbyOptions } from '@/domain/entities/lobby/api/leave-lobby';
import { startLobbyOptions } from '@/domain/entities/lobby/api/start-lobby';
import { defaultRoleSet } from '@/domain/entities/lobby/model/lobby-settings';
import { useRoomSessionActions } from '@/domain/entities/room/stores/room-session-store';
import { useToast } from '@/features/toast';
import { HttpError } from '@/infrastructure/api/errors';

interface Navigation {
  enterGame: (gameId: string) => void;
}

/** Действия в лобби: старт игры, выход, кик игрока и добавление ботов. */
export function useLobbyActions(roomId: string, { enterGame }: Navigation) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const toastManager = useToast();
  const { removeRoom } = useRoomSessionActions();

  const { mutate: startGame, isPending: isStarting } = useMutation({
    ...startLobbyOptions,
    onSuccess: ({ gameId }) => {
      // Лобби к этому моменту уже удалено на сервере, поэтому обновляем
      // только список: запрос текущего лобби вернул бы 404.
      void queryClient.invalidateQueries({
        queryKey: getLobbiesOptions.queryKey,
        exact: true,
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

  const finishLeave = useCallback(() => {
    void queryClient.invalidateQueries({
      queryKey: getLobbiesOptions.queryKey,
    });
    removeRoom();
    router.replace('/profile');
  }, [queryClient, removeRoom, router]);

  const { mutate: leaveLobby, isPending: isLeaving } = useMutation({
    ...leaveLobbyOptions,
    onSuccess: finishLeave,
    onError: error => {
      // Лобби уже нет — считаем, что вышли из него
      if (error instanceof HttpError && error.status === 404) {
        finishLeave();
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

  const { mutate: addBots, isPending: isAddingBots } = useMutation({
    ...addBotsOptions,
    onSuccess: lobby => {
      // Ответ уже содержит ботов с isBot, поэтому обновляем кэш напрямую.
      queryClient.setQueryData(getLobbyOptions(roomId).queryKey, lobby);
    },
    onError: error => {
      toastManager.add({
        id: 'cant-add-bots',
        timeout: 4000,
        title: 'Не удалось добавить бота',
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

  const onAddBotButtonClick = useCallback(() => {
    addBots({ lobbyId: roomId, count: 1 });
  }, [addBots, roomId]);

  return {
    isLeaving,
    isStarting,
    isKicking,
    isAddingBots,
    kickTargetId: kickVariables?.targetId,
    onLeaveButtonClick,
    onStartButtonClick,
    onKickButtonClick,
    onAddBotButtonClick,
  };
}
