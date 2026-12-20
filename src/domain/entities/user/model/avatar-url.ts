/** Публичный путь к аватару пользователя */
export function getUserAvatarPath(userId: string): string {
  return `/users/${userId}/avatar`;
}
