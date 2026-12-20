import { useMutation } from '@tanstack/react-query';
import { useCallback, useRef, useState } from 'react';
import { endTalkOptions } from '@/domain/entities/game/api/end-talk';
import { leaveGameOptions } from '@/domain/entities/game/api/leave-game';
import { roleActionOptions } from '@/domain/entities/game/api/role-action';
import { voteOptions } from '@/domain/entities/game/api/vote';
import { useToast } from '@/features/toast';
import { HttpError } from '@/infrastructure/api/errors';

import type { GameRoomData } from './useGameData';

interface Navigation {
  finishLeave: () => void;
}

const sessionErrorTypes = new Set([
  'RoomSessionReplaced',
  'RoomSessionInvalid',
  'RoomAccessDenied',
]);

function isSessionError(error: unknown) {
  return error instanceof HttpError && sessionErrorTypes.has(error.type);
}

/** Игровые действия: голос, ночной ход, конец речи и выход. */
export function useGameActions(
  roomId: string,
  data: GameRoomData,
  { finishLeave }: Navigation,
) {
  const toastManager = useToast();
  const [submittedKey, setSubmittedKey] = useState<string | null>(null);
  const submittedKeyRef = useRef<string | null>(null);

  const actionKey =
    data.action === null
      ? null
      : `${data.action.kind}:${data.action.receivedAt}:${data.action.text}`;

  const resetSubmitted = useCallback(() => {
    submittedKeyRef.current = null;
    setSubmittedKey(null);
  }, []);

  const handleActionError = useCallback(
    (error: Error, title: string, toastId: string) => {
      resetSubmitted();

      if (isSessionError(error)) {
        toastManager.add({
          id: 'room-session-replaced',
          timeout: 4000,
          title: 'Игровая сессия завершена',
          description: error.message,
        });
        finishLeave();
        return;
      }

      if (error instanceof HttpError && error.status === 404) {
        toastManager.add({
          id: 'game-not-found',
          timeout: 4000,
          title: 'Игра больше не существует',
        });
        finishLeave();
        return;
      }

      toastManager.add({
        id: toastId,
        timeout: 4000,
        title,
        description: error.message,
      });
    },
    [finishLeave, resetSubmitted, toastManager],
  );

  const { mutate: vote, isPending: isVoting } = useMutation({
    ...voteOptions,
    onError: error =>
      handleActionError(error, 'Не удалось проголосовать', 'cant-vote'),
  });

  const { mutate: roleAction, isPending: isRoleActing } = useMutation({
    ...roleActionOptions,
    onError: error =>
      handleActionError(error, 'Не удалось выполнить действие', 'cant-role-action'),
  });

  const { mutate: endTalk, isPending: isEndingTalk } = useMutation({
    ...endTalkOptions,
    onError: error =>
      handleActionError(error, 'Не удалось закончить речь', 'cant-end-talk'),
  });

  const { mutate: leave, isPending: isLeaving } = useMutation({
    ...leaveGameOptions,
    onSuccess: finishLeave,
    onError: error => {
      if (error instanceof HttpError && error.status === 404) {
        finishLeave();
        return;
      }

      if (isSessionError(error)) {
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

  const self = data.game?.players.find(player => player.id === data.profileId);
  const isSelfAlive = self?.isAlive ?? true;

  const submit = useCallback(
    (run: () => void) => {
      if (actionKey === null || submittedKeyRef.current === actionKey) {
        return;
      }

      submittedKeyRef.current = actionKey;
      setSubmittedKey(actionKey);
      run();
    },
    [actionKey],
  );

  const onTargetSelect = useCallback(
    (targetId: string) => {
      if (data.action === null || data.isFinished || !isSelfAlive) return;

      const action = data.action;

      submit(() => {
        if (action.kind === 'vote') {
          vote({ gameId: roomId, targetId });
          return;
        }

        if (action.kind === 'role-action') {
          roleAction({ gameId: roomId, targetId });
        }
      });
    },
    [data.action, data.isFinished, isSelfAlive, roleAction, roomId, submit, vote],
  );

  const onEndTalk = useCallback(() => {
    if (data.action === null || data.action.kind !== 'speech') return;
    if (data.isFinished || !isSelfAlive) return;

    submit(() => endTalk(roomId));
  }, [data.action, data.isFinished, endTalk, isSelfAlive, roomId, submit]);

  const onLeave = useCallback(() => {
    if (isLeaving) return;

    leave(roomId);
  }, [isLeaving, leave, roomId]);

  return {
    isPending: isVoting || isRoleActing || isEndingTalk,
    isActionSubmitted: actionKey !== null && submittedKey === actionKey,
    isLeaving,
    onTargetSelect,
    onEndTalk,
    onLeave,
  };
}
