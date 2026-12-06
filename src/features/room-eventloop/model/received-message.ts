import type { GameServerMessage } from '@/entities/game/model/messages';
import type { LobbyServerMessage } from '@/entities/lobby/model/messages';
import type { ServerMessage } from '@/entities/room/model/messages';

/** Серверное сообщение с моментом получения на клиенте. */
export type RoomServerMessage = ServerMessage & {
  receivedAt: number;
};

export type RoomGameMessage = GameServerMessage & {
  receivedAt: number;
};

export type RoomLobbyMessage = LobbyServerMessage & {
  receivedAt: number;
};
