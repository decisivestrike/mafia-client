import { mutationOptions } from '@tanstack/react-query';
import { createRequest, fetchAuthorized } from '@/infrastructure/api/utils';

import type { Lobby } from '../model/lobby';

export const joinLobby = createRequest<Lobby>()((id: string) =>
  fetchAuthorized(`/lobbies/${id}/join`, { method: 'POST' }),
);

export const joinLobbyOptions = mutationOptions({
  mutationKey: ['lobbies', 'join'],
  mutationFn: (id: string) => joinLobby(id),
});
