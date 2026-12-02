import { mutationOptions } from '@tanstack/react-query';
import { createRequest, fetchAuthorized } from '@/shared/api/utils';

import type { Lobby } from '../model/lobby';

const createLobby = createRequest<Lobby>()((maxPlayers: number) =>
  fetchAuthorized('/lobbies', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ maxPlayers }),
  }),
);

export const lobbyCreationOptions = mutationOptions({
  mutationKey: ['lobbies'],
  mutationFn: (maxPlayers: number) => createLobby(maxPlayers),
});
