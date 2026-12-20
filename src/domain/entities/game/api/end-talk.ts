import { mutationOptions } from '@tanstack/react-query';
import { fetchRoomAuthorized } from '@/infrastructure/api/room-token-service';
import { createVoidRequest } from '@/infrastructure/api/utils';

export const endTalk = createVoidRequest()((gameId: string) =>
  fetchRoomAuthorized(`/games/${gameId}/end-talk`, gameId, {
    method: 'POST',
  }),
);

export const endTalkOptions = mutationOptions({
  mutationKey: ['games', 'end-talk'],
  mutationFn: (gameId: string) => endTalk(gameId),
});
