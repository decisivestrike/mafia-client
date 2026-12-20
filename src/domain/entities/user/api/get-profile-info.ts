import { queryOptions } from '@tanstack/react-query';
import { fetchAuthorized, createRequest } from '@/infrastructure/api/utils';

import type { User } from '../model/user';

export const getProfileInfo = createRequest<User>()(() =>
  fetchAuthorized('/users/me'),
);

export const profileInfoOptions = queryOptions({
  queryKey: ['profile'],
  queryFn: getProfileInfo,
});
