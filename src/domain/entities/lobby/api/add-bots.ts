import { mutationOptions } from '@tanstack/react-query';
import { createRequest, fetchAuthorized } from '@/infrastructure/api/utils';

import type { Lobby } from '../model/lobby';

export interface AddBotsData {
  lobbyId: string;
  count: number;
}

export const addBotsToLobby = createRequest<Lobby>()(
  ({ lobbyId, count }: AddBotsData) =>
    fetchAuthorized(`/lobbies/${lobbyId}/bots`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ count }),
    }),
);

export const addBotsOptions = mutationOptions({
  mutationKey: ['lobbies', 'bots'],
  mutationFn: (data: AddBotsData) => addBotsToLobby(data),
});
