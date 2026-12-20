import { queryOptions } from '@tanstack/react-query';
import { createRequest, fetchAuthorized } from '@/infrastructure/api/utils';

import type { UserStatus } from '../model/user-room-info';

export const getUserRoom = createRequest<UserStatus>()(() =>
  fetchAuthorized('/users/room'),
);

export const userRoomOptions = queryOptions({
  queryKey: ['user-room'],
  queryFn: getUserRoom,
});
