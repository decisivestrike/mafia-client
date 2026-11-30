import type { User } from '@/entities/user';

export type Topic = 'Lobby' | 'Game';

export type LobbyAction = 'Start' | 'Kick' | 'Delete' | 'Leave';

export type GameAction = 'Vote' | 'RoleAction' | 'EndTalk' | 'Leave';

export type LobbyEvent = 'UserConnect' | 'UserLeave' | 'Error';

export type GameEvent =
  | 'GameStarted'
  | 'GameFinished'
  | 'Event'
  | 'Info'
  | 'Error'
  | 'ActionRequest'
  | 'StageChanged'
  | 'RoleReceived'
  | 'GameState';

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

export interface RoomPayload {
  roomId: string;
}
