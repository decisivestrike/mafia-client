import { queryOptions } from '@tanstack/react-query';
import { createRequest, fetchAuthorized } from '@/shared/api/utils';

import type { Game } from '../model/game';

const getLobby = createRequest<Game>()((id: string) =>
  fetchAuthorized(`/lobbies/${id}`),
);

export const getLobbyOptions = (id: string) =>
  queryOptions({
    queryKey: ['lobbies', id],
    queryFn: () => getLobby(id),
  });
