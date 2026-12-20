import type { GameServerMessage } from '@/domain/entities/game/model/messages';
import type { LobbyServerMessage } from '@/domain/entities/lobby/model/messages';

export type ServerMessage = LobbyServerMessage | GameServerMessage;

export function isLobbyServerMessage(
  message: ServerMessage,
): message is LobbyServerMessage {
  return message.topic === 'Lobby';
}

export function isGameServerMessage(
  message: ServerMessage,
): message is GameServerMessage {
  return message.topic === 'Game';
}
