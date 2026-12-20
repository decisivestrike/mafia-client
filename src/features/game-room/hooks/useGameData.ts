import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { applyGameEvents } from '@/domain/entities/game/model/game-view';
import { profileInfoOptions } from '@/domain/entities/user/api/get-profile-info';
import { useRoomEvents } from '@/features/room-eventloop';

import type { GameState, Role } from '@/domain/entities/game/model/game';
import type {
  GameActionRequest,
  GameActionResult,
  GameFeedEntry,
} from '@/domain/entities/game/model/game-view';
import type { GamePlayerRef } from '@/domain/entities/game/model/messages';
import type { RoomGameMessage } from '@/features/room-eventloop';

export interface GameRoomData {
  game: GameState | null;
  myRole: Role | null;
  profileId: string | undefined;
  messages: GameFeedEntry[];
  lastResult: GameActionResult | null;
  action: GameActionRequest | null;
  candidates: GamePlayerRef[];
  votes: Record<string, number>;
  lastNightDeaths: GamePlayerRef[];
  isFinished: boolean;
  isWaiting: boolean;
  isConnecting: boolean;
  isForbidden: boolean;
  isSessionReplaced: boolean;
  isConnectionError: boolean;
}

const EMPTY_EVENTS: RoomGameMessage[] = [];

/** Собирает состояние игры из общего журнала событий комнаты. */
export function useGameData(roomId: string): GameRoomData {
  const room = useRoomEvents();
  const isSameRoom = room.roomId === roomId;
  const events = isSameRoom ? room.gameEvents : EMPTY_EVENTS;
  const view = useMemo(() => applyGameEvents(events), [events]);

  const { data: profile } = useQuery(profileInfoOptions);

  const isForbidden = isSameRoom && room.isForbidden;
  const isSessionReplaced = isSameRoom && room.isSessionReplaced;

  return {
    ...view,
    profileId: profile?.id,
    isWaiting: view.game === null && !isForbidden && !isSessionReplaced,
    isConnecting: isSameRoom && room.isConnecting,
    isForbidden,
    isSessionReplaced,
    isConnectionError: isSameRoom && room.isConnectionError,
  };
}
