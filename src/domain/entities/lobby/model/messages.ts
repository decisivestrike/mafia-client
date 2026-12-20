import type { TextPayload } from '@/domain/entities/room';

export type LobbyEvent =
  | 'UserJoined'
  | 'UserLeft'
  | 'UserConnected'
  | 'UserDisconnected'
  | 'UserKicked'
  | 'LobbyDeleted'
  | 'GameStarted';

export interface UserEventPayload {
  id: string;
  name: string;
  isBot?: boolean;
}

export interface UserKickedPayload {
  userId: string;
}

export interface LobbyDeletedPayload {
  id: string;
}

export type LobbyServerMessage =
  | {
      topic: 'Lobby';
      event: 'UserJoined' | 'UserLeft' | 'UserConnected' | 'UserDisconnected';
      timestamp: string;
      payload: UserEventPayload;
    }
  | {
      topic: 'Lobby';
      event: 'UserKicked';
      timestamp: string;
      payload: UserKickedPayload;
    }
  | {
      topic: 'Lobby';
      event: 'LobbyDeleted';
      timestamp: string;
      payload: LobbyDeletedPayload;
    }
  | {
      topic: 'Lobby';
      event: 'GameStarted';
      timestamp: string;
      payload: TextPayload;
    };
