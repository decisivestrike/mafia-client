export type RoomPhase = 'lobby' | 'game';

export type RoomId = string;

export interface RoomSession {
  roomId: RoomId;
  phase: RoomPhase;
}

export interface RoomPayload {
  roomId: RoomId;
}

export interface TextPayload {
  text: string;
}
