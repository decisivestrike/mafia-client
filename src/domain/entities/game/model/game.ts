import type { User } from '@/domain/entities/user';

export type Team = 'None' | 'CitizenTeam' | 'MafiaTeam' | 'Neutral';

export type Role =
  | 'Citizen'
  | 'MafiaMember'
  | 'Sheriff'
  | 'Doctor'
  | 'MafiaDon'
  | 'Prostitute'
  | 'Maniac'
  | 'DeputySheriff'
  | 'Shapeshifter';

export type GameStatus = 'In progress' | 'Paused' | 'Finished';

export type GameStage = 'DayIntro' | 'DayTalk' | 'DayVote' | 'Night';

export interface Player extends User {
  isAlive: boolean;
}

export interface GameState {
  id: string;
  players: Player[];
  admin: Player;
  startDate: string; // ISO datetime
  assignedRole: Role;
  winnerTeam: Team | null;
  gameStatus: GameStatus;
  gameStage: GameStage;
  finishDate: string | null; // ISO datetime
  roundCount: number;
}
