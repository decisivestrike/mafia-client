import type { Role, RoomPayload } from '../common';

export interface LobbyStartPayload {
  roomId: string;
  roleSet: Role[];
}

export interface LobbyKickPayload {
  roomId: string;
  targetId: string;
}

export type LobbyClientMessage =
  | {
      topic: 'Lobby';
      action: 'Start';
      timestamp?: string;
      payload: LobbyStartPayload;
    }
  | {
      topic: 'Lobby';
      action: 'Kick';
      timestamp?: string;
      payload: LobbyKickPayload;
    }
  | {
      topic: 'Lobby';
      action: 'Delete' | 'Leave';
      timestamp?: string;
      payload: RoomPayload;
    };
