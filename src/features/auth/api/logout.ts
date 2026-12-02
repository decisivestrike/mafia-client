import { tokenService } from '@/shared/api/token-service';
import { fetchApi } from '@/shared/api/wrappers';

import type { ApiError } from '@/shared/api/errors';

export async function logout(): Promise<ApiError | null> {
  const response = await fetchApi('/users/logout', {
    method: 'POST',
    credentials: 'include',
  });

  if (response.ok) {
    tokenService.deleteAccessToken();
    return null;
  }

  return (await response.json()) as ApiError;
}
