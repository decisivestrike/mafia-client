import type { GameServerMessage } from '@/entities/game/model/messages';
import type { LobbyServerMessage } from '@/entities/lobby/model/messages';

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
