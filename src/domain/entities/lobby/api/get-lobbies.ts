import { queryOptions } from '@tanstack/react-query';
import { createRequest, fetchAuthorized } from '@/infrastructure/api/utils';

import type { Lobby } from '../model/lobby';

export const getLobbies = createRequest<Lobby[]>()(() =>
  fetchAuthorized('/lobbies'),
);

export const getLobbiesOptions = queryOptions({
  queryKey: ['lobbies'],
  queryFn: getLobbies,
});
