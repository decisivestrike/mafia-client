import { parseApiError } from '@/infrastructure/api/errors';
import { roomTokenService } from '@/infrastructure/api/room-token-service';
import { tokenService } from '@/infrastructure/api/token-service';
import { fetchApi } from '@/infrastructure/api/wrappers';

import type { ApiError } from '@/infrastructure/api/errors';

export async function logout(): Promise<ApiError | null> {
  const accessToken = tokenService.getAccessToken();
  const headers = new Headers();

  if (accessToken !== null) {
    headers.set('Authorization', `Bearer ${accessToken}`);
  }

  const response = await fetchApi('/users/logout', {
    method: 'POST',
    headers,
    credentials: 'include',
  });

  if (!response.ok) {
    return parseApiError(response);
  }

  tokenService.deleteAccessToken();
  roomTokenService.clear();

  return null;
}
