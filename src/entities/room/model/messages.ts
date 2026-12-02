import type {
  GameClientMessage,
  GameServerMessage,
} from '@/entities/game/model/messages';
import type {
  LobbyClientMessage,
  LobbyServerMessage,
} from '@/entities/lobby/model/messages';

export type ClientMessage = LobbyClientMessage | GameClientMessage;

export type ServerMessage = LobbyServerMessage | GameServerMessage;
