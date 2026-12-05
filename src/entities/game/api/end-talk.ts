import { mutationOptions } from '@tanstack/react-query';
import { fetchRoomAuthorized } from '@/shared/api/room-token-service';
import { createVoidRequest } from '@/shared/api/utils';

export const endTalk = createVoidRequest()((gameId: string) =>
  fetchRoomAuthorized(`/games/${gameId}/end-talk`, gameId, {
    method: 'POST',
  }),
);

export const endTalkOptions = mutationOptions({
  mutationKey: ['games', 'end-talk'],
  mutationFn: (gameId: string) => endTalk(gameId),
});
