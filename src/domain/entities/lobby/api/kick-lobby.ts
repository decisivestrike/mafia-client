import { mutationOptions } from '@tanstack/react-query';
import { createRequest, fetchAuthorized } from '@/infrastructure/api/utils';

export interface KickLobbyData {
  lobbyId: string;
  targetId: string;
}

export interface KickLobbyResponse {
  userId: string;
}

export const kickLobbyUser = createRequest<KickLobbyResponse>()(
  ({ lobbyId, targetId }: KickLobbyData) =>
    fetchAuthorized(`/lobbies/${lobbyId}/kick`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetId }),
    }),
);

export const kickLobbyUserOptions = mutationOptions({
  mutationKey: ['lobbies', 'kick'],
  mutationFn: (data: KickLobbyData) => kickLobbyUser(data),
});
