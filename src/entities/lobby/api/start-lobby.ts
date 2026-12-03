import { mutationOptions } from '@tanstack/react-query';
import { createRequest, fetchAuthorized } from '@/shared/api/utils';

import type { Role } from '@/entities/game';

export interface StartLobbyData {
  lobbyId: string;
  roleSet: Role[];
}

export interface StartLobbyResponse {
  gameId: string;
}

export const startLobby = createRequest<StartLobbyResponse>()(
  ({ lobbyId, roleSet }: StartLobbyData) =>
    fetchAuthorized(`/lobbies/${lobbyId}/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ roleSet }),
    }),
);

export const startLobbyOptions = mutationOptions({
  mutationKey: ['lobbies', 'start'],
  mutationFn: (data: StartLobbyData) => startLobby(data),
});
