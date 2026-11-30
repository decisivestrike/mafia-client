import type { GameClientMessage } from './game/actions';
import type { GameServerMessage } from './game/events';
import type { LobbyClientMessage } from './lobby/actions';
import type { LobbyServerMessage } from './lobby/events';

export type ClientMessage = LobbyClientMessage | GameClientMessage;

export type ServerMessage = LobbyServerMessage | GameServerMessage;
