import type { User } from '@/domain/entities/user';

export interface Lobby {
  id: string;
  adminId: string;
  maxPlayers: number;
  participants: User[];
}
