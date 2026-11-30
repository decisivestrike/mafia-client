import type { GameStage, GameStatus, Player, Role, Team } from '../common';

export interface GameTextPayload {
  text: string;
}

export interface GameActionRequestPayload {
  text: string;
  timeout: number;
}

export interface StageChangedPayload {
  newStage: GameStage;
  text: string;
}

export interface RoleReceivedPayload {
  text: string;
  role: Role;
}

export interface GameStatePayload {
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

export type GameServerMessage =
  | {
      event: 'GameStarted' | 'GameFinished' | 'Event' | 'Info' | 'Error';
      timestamp: string;
      payload: GameTextPayload;
    }
  | {
      event: 'ActionRequest';
      timestamp: string;
      payload: GameActionRequestPayload;
    }
  | {
      event: 'StageChanged';
      timestamp: string;
      payload: StageChangedPayload;
    }
  | {
      event: 'RoleReceived';
      timestamp: string;
      payload: RoleReceivedPayload;
    }
  | {
      event: 'GameState';
      timestamp: string;
      payload: GameStatePayload;
    };
