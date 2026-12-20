import type { GameServerMessage } from '@/domain/entities/game/model/messages';
import type { LobbyServerMessage } from '@/domain/entities/lobby/model/messages';
import type { ServerMessage } from '@/domain/entities/room/model/messages';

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
