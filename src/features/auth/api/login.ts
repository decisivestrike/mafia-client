import { parseApiError } from '@/infrastructure/api/errors';
import { tokenService } from '@/infrastructure/api/token-service';
import { fetchApi } from '@/infrastructure/api/wrappers';

import type { LoginSchema } from '../model/schemas/login-schema';
import type { ApiError } from '@/infrastructure/api/errors';
import type { AccessTokenResponse } from '@/infrastructure/api/token-service';

export async function login({
  name,
  password,
}: LoginSchema): Promise<ApiError | null> {
  const formData = new FormData();
  formData.append('username', name);
  formData.append('password', password);

  const response = await fetchApi('/users/login', {
    method: 'POST',
    body: formData,
    credentials: 'include',
  });

  if (!response.ok) {
    return parseApiError(response);
  }

  const tokens = (await response.json()) as AccessTokenResponse;
  tokenService.setAccessToken(tokens.accessToken);

  return null;
}
