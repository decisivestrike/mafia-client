import type { Role } from '@/domain/entities/game';

export const minPlayers = 5;
export const maxPlayers = 12;
export const defaultMaxPlayers = 10;

/** Набор ролей по умолчанию, пока выбор ролей недоступен */
export const defaultRoleSet: Role[] = [
  'Citizen',
  'MafiaMember',
  'Sheriff',
  'Doctor',
];

const mafiaDivisor = 3.1;

/** Совпадает с формулой RoleDistributionService на сервере */
export function getMafiaCount(playerCount: number): number {
  return Math.max(1, Math.floor(playerCount / mafiaDivisor));
}
