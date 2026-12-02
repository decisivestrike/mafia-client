import { queryOptions } from '@tanstack/react-query';
import { createRequest, fetchAuthorized } from '@/shared/api/utils';

import type { Game } from '../model/game';

export const getLobbies = createRequest<Game[]>()(() => fetchAuthorized('/lobbies'));

export const getLobbiesOptions = queryOptions({
  queryKey: ['lobbies'],
  queryFn: getLobbies,
});
