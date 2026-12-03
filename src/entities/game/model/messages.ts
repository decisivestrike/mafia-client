import type { GameStage, GameState, Role } from './game';
import type { RoomPayload, TextPayload } from '@/entities/room';

export type GameAction = 'Vote' | 'RoleAction' | 'EndTalk' | 'Leave';

export type GameEvent =
  | 'GameFinished'
  | 'Event'
  | 'Info'
  | 'Error'
  | 'ActionRequest'
  | 'StageChanged'
  | 'RoleReceived'
  | 'GameState';

export interface GameTargetPayload extends RoomPayload {
  targetId: string | null;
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

export type GameClientMessage =
  | {
      topic: 'Game';
      action: 'Vote' | 'RoleAction';
      timestamp?: string;
      payload: GameTargetPayload;
    }
  | {
      topic: 'Game';
      action: 'EndTalk' | 'Leave';
      timestamp?: string;
      payload: RoomPayload;
    };

export type GameServerMessage =
  | {
      topic: 'Game';
      event: 'GameFinished' | 'Event' | 'Info' | 'Error';
      timestamp: string;
      payload: TextPayload;
    }
  | {
      topic: 'Game';
      event: 'ActionRequest';
      timestamp: string;
      payload: GameActionRequestPayload;
    }
  | {
      topic: 'Game';
      event: 'StageChanged';
      timestamp: string;
      payload: StageChangedPayload;
    }
  | {
      topic: 'Game';
      event: 'RoleReceived';
      timestamp: string;
      payload: RoleReceivedPayload;
    }
  | {
      topic: 'Game';
      event: 'GameState';
      timestamp: string;
      payload: GameState;
    };
