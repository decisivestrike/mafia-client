import { parseApiError } from '@/shared/api/errors';
import { tokenService } from '@/shared/api/token-service';
import { fetchApi } from '@/shared/api/wrappers';

import type { RegisterSchema } from '../model/schemas/register-schema';
import type { ApiError } from '@/shared/api/errors';
import type { AccessTokenResponse } from '@/shared/api/token-service';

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
