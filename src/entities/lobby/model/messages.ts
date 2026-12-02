import type { Role } from '@/entities/game';
import type { RoomPayload, TextPayload } from '@/entities/room';

export type LobbyAction = 'Start' | 'Kick' | 'Delete' | 'Leave';

export type LobbyEvent = 'UserConnect' | 'UserLeave' | 'Error' | 'GameStarted';

export interface LobbyStartPayload extends RoomPayload {
  roleSet: Role[];
}

export interface LobbyKickPayload extends RoomPayload {
  targetId: string;
}

export interface UserEventPayload {
  id: string;
  name: string;
}

export interface LobbyErrorPayload {
  text: string;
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

export type LobbyServerMessage =
  | {
      event: 'UserConnect' | 'UserLeave';
      timestamp: string;
      payload: UserEventPayload;
    }
  | {
      event: 'Error';
      timestamp: string;
      payload: LobbyErrorPayload;
    }
  | {
      event: 'GameStarted';
      timestamp: string;
      payload: TextPayload;
    };
