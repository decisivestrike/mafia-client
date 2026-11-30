export interface UserEventPayload {
  id: string;
  name: string;
}

export interface LobbyErrorPayload {
  text: string;
}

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
    };
