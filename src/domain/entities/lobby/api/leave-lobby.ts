import { mutationOptions } from '@tanstack/react-query';
import { createRequest, fetchAuthorized } from '@/infrastructure/api/utils';

export interface LobbyLeaveResponse {
  message: string;
  lobbyId: string;
}

export const leaveLobby = createRequest<LobbyLeaveResponse>()((id: string) =>
  fetchAuthorized(`/lobbies/${id}/leave`, { method: 'POST' }),
);

export const leaveLobbyOptions = mutationOptions({
  mutationKey: ['lobbies', 'leave'],
  mutationFn: (id: string) => leaveLobby(id),
});
