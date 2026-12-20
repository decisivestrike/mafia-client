import { mutationOptions } from '@tanstack/react-query';
import { fetchRoomAuthorized } from '@/infrastructure/api/room-token-service';
import { createVoidRequest } from '@/infrastructure/api/utils';

export interface GameTargetActionData {
  gameId: string;
  targetId: string;
}

export const roleAction = createVoidRequest()(
  ({ gameId, targetId }: GameTargetActionData) =>
    fetchRoomAuthorized(`/games/${gameId}/role-action`, gameId, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetId }),
    }),
);

export const roleActionOptions = mutationOptions({
  mutationKey: ['games', 'role-action'],
  mutationFn: (data: GameTargetActionData) => roleAction(data),
});
