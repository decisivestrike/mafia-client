import { mutationOptions } from '@tanstack/react-query';
import { fetchRoomAuthorized } from '@/infrastructure/api/room-token-service';
import { createVoidRequest } from '@/infrastructure/api/utils';

export interface GameTargetActionData {
  gameId: string;
  targetId: string;
}

export const vote = createVoidRequest()(
  ({ gameId, targetId }: GameTargetActionData) =>
    fetchRoomAuthorized(`/games/${gameId}/vote`, gameId, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetId }),
    }),
);

export const voteOptions = mutationOptions({
  mutationKey: ['games', 'vote'],
  mutationFn: (data: GameTargetActionData) => vote(data),
});
