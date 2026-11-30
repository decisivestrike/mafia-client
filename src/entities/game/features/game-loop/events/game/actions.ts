import type { RoomPayload } from '../common';

export interface GameTargetPayload {
  roomId: string;
  targetId: string | null;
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
