import { User, UserGroup, Settings } from 'lucide-react';

export const navItems = [
  { icon: User, label: 'Досье', path: '/profile' as const },
  { icon: UserGroup, label: 'Лобби', path: '/lobbies' as const },
  { icon: Settings, label: 'Настройки', path: '/settings' as const },
] as const;

export function isActiveItem(pathname: string, path: string): boolean {
  return pathname === path;
}
