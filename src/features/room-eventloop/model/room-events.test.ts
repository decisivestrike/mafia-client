import { describe, expect, it } from 'vitest';
import { appendRoomEvent, MAX_ROOM_EVENTS } from './room-events';

import type {
  RoomGameMessage,
  RoomLobbyMessage,
  RoomServerMessage,
} from './received-message';

function lobbyEvent(index: number): RoomLobbyMessage {
  return {
    topic: 'Lobby',
    event: 'UserJoined',
    timestamp: `lobby-${index}`,
    receivedAt: index,
    payload: { id: `${index}`, name: `User ${index}` },
  };
}

function gameState(index: number): RoomGameMessage {
  const player = {
    id: '1',
    name: 'Alice',
    email: 'alice@example.com',
    isAlive: true,
  };

  return {
    topic: 'Game',
    event: 'GameStateSent',
    source: 'System',
    timestamp: `state-${index}`,
    receivedAt: index,
    payload: {
      id: 'game-1',
      players: [player],
      admin: player,
      startDate: '',
      assignedRole: 'Citizen',
      winnerTeam: null,
      gameStatus: 'In progress',
      gameStage: 'DayIntro',
      finishDate: null,
      roundCount: 1,
    },
  };
}

function talkStarted(index: number): RoomGameMessage {
  return {
    topic: 'Game',
    event: 'TalkStarted',
    source: 'Commentator',
    timestamp: `talk-${index}`,
    receivedAt: index,
    payload: {
      text: `Говорит игрок ${index}`,
      player: { id: '1', name: 'Alice' },
    },
  };
}

describe('appendRoomEvent', () => {
  it('добавляет событие в журнал', () => {
    const events = appendRoomEvent([], lobbyEvent(0));

    expect(events).toHaveLength(1);
  });

  it('ограничивает журнал лобби', () => {
    let events: RoomServerMessage[] = [];

    for (let index = 0; index <= MAX_ROOM_EVENTS; index += 1) {
      events = appendRoomEvent(events, lobbyEvent(index));
    }

    expect(events).toHaveLength(MAX_ROOM_EVENTS);
    expect(events[0]?.receivedAt).toBe(1);
  });

  it('сохраняет снимок игры и события после него', () => {
    const snapshot = gameState(0);
    let events: RoomServerMessage[] = [snapshot];

    for (let index = 1; index <= MAX_ROOM_EVENTS; index += 1) {
      events = appendRoomEvent(events, talkStarted(index));
    }

    expect(events[0]).toBe(snapshot);
    expect(events).toHaveLength(MAX_ROOM_EVENTS + 1);
  });
});
