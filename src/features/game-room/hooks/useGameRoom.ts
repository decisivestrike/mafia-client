import { useGameActions } from './useGameActions';
import { useGameData } from './useGameData';
import { useGameNavigation } from './useGameNavigation';

/** Состояние и действия игровой комнаты для `GameRoom`. */
export function useGameRoom(roomId: string) {
  const data = useGameData(roomId);
  const navigation = useGameNavigation({
    isForbidden: data.isForbidden,
    isSessionReplaced: data.isSessionReplaced,
    isFinished: data.isFinished,
  });
  const actions = useGameActions(roomId, data, navigation);

  return { ...data, ...actions, finishLeave: navigation.finishLeave };
}
