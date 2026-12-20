import { mutationOptions } from '@tanstack/react-query';
import { createRequest, fetchAuthorized } from '@/infrastructure/api/utils';

import type { Lobby } from '../model/lobby';

interface CreateLobbyData {
  maxPlayers: number;
}

const createLobby = createRequest<Lobby>()((data: CreateLobbyData) =>
  fetchAuthorized('/lobbies', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  }),
);

export const lobbyCreationOptions = mutationOptions({
  mutationKey: ['lobbies'],
  mutationFn: (data: CreateLobbyData) => createLobby(data),
});
