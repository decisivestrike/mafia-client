import { mutationOptions } from '@tanstack/react-query';
import { toHttpError } from '@/infrastructure/api/errors';
import { fetchAuthorized } from '@/infrastructure/api/utils';

export async function setAvatar(avatar: Blob): Promise<Blob> {
  const formData = new FormData();
  formData.append('file', avatar, 'avatar.png');

  const response = await fetchAuthorized('/users/avatar', {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw await toHttpError(response);
  }

  const blob = await response.blob();

  if (blob.type === avatar.type) {
    return blob;
  }

  return new Blob([blob], { type: avatar.type });
}

export const setAvatarOptions = mutationOptions({
  mutationKey: ['profile', 'avatar'],
  mutationFn: setAvatar,
});
