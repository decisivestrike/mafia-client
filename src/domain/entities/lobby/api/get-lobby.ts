import { queryOptions } from '@tanstack/react-query';
import { createRequest, fetchAuthorized } from '@/infrastructure/api/utils';

import type { Lobby } from '../model/lobby';

export const getLobby = createRequest<Lobby>()((id: string) =>
  fetchAuthorized(`/lobbies/${id}`),
);

export const getLobbyOptions = (id: string) =>
  queryOptions({
    queryKey: ['lobbies', id],
    queryFn: () => getLobby(id),
  });
