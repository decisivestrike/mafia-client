import { parseApiError } from '@/infrastructure/api/errors';
import { tokenService } from '@/infrastructure/api/token-service';
import { fetchApi } from '@/infrastructure/api/wrappers';

import type { RegisterSchema } from '../model/schemas/register-schema';
import type { ApiError } from '@/infrastructure/api/errors';
import type { AccessTokenResponse } from '@/infrastructure/api/token-service';

export async function register({
  email,
  name,
  password,
}: RegisterSchema): Promise<ApiError | null> {
  const response = await fetchApi('/users/register', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, username: name, password }),
    credentials: 'include',
  });

  if (!response.ok) {
    return parseApiError(response);
  }

  const tokens = (await response.json()) as AccessTokenResponse;
  tokenService.setAccessToken(tokens.accessToken);

  return null;
}
