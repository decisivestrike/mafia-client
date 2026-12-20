import { mutationOptions } from '@tanstack/react-query';
import { createVoidRequest, fetchAuthorized } from '@/infrastructure/api/utils';

export const leaveGame = createVoidRequest()((gameId: string) =>
  fetchAuthorized(`/games/${gameId}/leave`, { method: 'POST' }),
);

export const leaveGameOptions = mutationOptions({
  mutationKey: ['games', 'leave'],
  mutationFn: (gameId: string) => leaveGame(gameId),
});
