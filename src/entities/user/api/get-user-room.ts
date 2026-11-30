import { queryOptions } from '@tanstack/react-query';
import { fetchAuthorized } from '@/shared/api';
import { createRequest } from '@/shared/api';

import type { UserStatus } from '../model/user-room-info';

export const getUserRoom = createRequest<UserStatus>()(() =>
  fetchAuthorized('/users/room'),
);

export const userRoomOptions = queryOptions({
  queryKey: ['user-room'],
  queryFn: getUserRoom,
});
