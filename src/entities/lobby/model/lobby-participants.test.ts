import { describe, expect, it } from 'vitest';
import { applyLobbyEvents } from './lobby-participants';

import type { LobbyServerMessage } from './messages';

const timestamp = '2026-03-18T14:18:57.306565';

function joined(id: string, name: string): LobbyServerMessage {
  return {
    topic: 'Lobby',
    event: 'UserJoined',
    timestamp,
    payload: { id, name },
  };
}

function left(id: string, name: string): LobbyServerMessage {
  return {
    topic: 'Lobby',
    event: 'UserLeft',
    timestamp,
    payload: { id, name },
  };
}

function connected(id: string, name: string): LobbyServerMessage {
  return {
    topic: 'Lobby',
    event: 'UserConnected',
    timestamp,
    payload: { id, name },
  };
}

function disconnected(id: string, name: string): LobbyServerMessage {
  return {
    topic: 'Lobby',
    event: 'UserDisconnected',
    timestamp,
    payload: { id, name },
  };
}

function kicked(userId: string): LobbyServerMessage {
  return {
    topic: 'Lobby',
    event: 'UserKicked',
    timestamp,
    payload: { userId },
  };
}

describe('applyLobbyEvents', () => {
  it('считает участников из HTTP-ответа онлайн по умолчанию', () => {
    const result = applyLobbyEvents(
      [
        { id: '1', name: 'admin' },
        { id: '2', name: 'player' },
      ],
      [],
    );

    expect(result).toEqual([
      {
        id: '1',
        name: 'admin',
        avatarUrl: '/users/1/avatar',
        isOnline: true,
      },
      {
        id: '2',
        name: 'player',
        avatarUrl: '/users/2/avatar',
        isOnline: true,
      },
    ]);
  });

  it('берёт avatarUrl из HTTP-ответа', () => {
    const result = applyLobbyEvents(
      [{ id: '1', name: 'admin', avatarUrl: '/users/1/avatar?v=2' }],
      [],
    );

    expect(result).toEqual([
      {
        id: '1',
        name: 'admin',
        avatarUrl: '/users/1/avatar?v=2',
        isOnline: true,
      },
    ]);
  });

  it('строит avatarUrl для вошедшего участника по id', () => {
    const result = applyLobbyEvents([], [joined('2', 'player')]);

    expect(result).toEqual([
      {
        id: '2',
        name: 'player',
        avatarUrl: '/users/2/avatar',
        isOnline: true,
      },
    ]);
  });

  it('добавляет вошедших и убирает вышедших участников', () => {
    const result = applyLobbyEvents(
      [{ id: '1', name: 'admin' }],
      [joined('1', 'admin'), joined('2', 'player'), left('1', 'admin')],
    );

    expect(result).toEqual([
      {
        id: '2',
        name: 'player',
        avatarUrl: '/users/2/avatar',
        isOnline: true,
      },
    ]);
  });

  it('не дублирует участника при повторном UserJoined', () => {
    const result = applyLobbyEvents(
      [],
      [joined('2', 'player'), joined('2', 'player')],
    );

    expect(result).toEqual([
      {
        id: '2',
        name: 'player',
        avatarUrl: '/users/2/avatar',
        isOnline: true,
      },
    ]);
  });

  it('не теряет avatarUrl из HTTP-ответа при повторном UserJoined', () => {
    const result = applyLobbyEvents(
      [{ id: '2', name: 'player', avatarUrl: '/users/2/avatar?v=2' }],
      [joined('2', 'player')],
    );

    expect(result).toEqual([
      {
        id: '2',
        name: 'player',
        avatarUrl: '/users/2/avatar?v=2',
        isOnline: true,
      },
    ]);
  });

  it('убирает кикнутого участника по userId', () => {
    const result = applyLobbyEvents(
      [
        { id: '1', name: 'admin' },
        { id: '2', name: 'player' },
      ],
      [kicked('2')],
    );

    expect(result).toEqual([
      {
        id: '1',
        name: 'admin',
        avatarUrl: '/users/1/avatar',
        isOnline: true,
      },
    ]);
  });

  it('меняет онлайн-статус по UserConnected и UserDisconnected', () => {
    const result = applyLobbyEvents(
      [{ id: '1', name: 'admin' }],
      [disconnected('1', 'admin'), connected('1', 'admin')],
    );

    expect(result).toEqual([
      {
        id: '1',
        name: 'admin',
        avatarUrl: '/users/1/avatar',
        isOnline: true,
      },
    ]);
  });

  it('добавляет неизвестного участника по событию подключения', () => {
    const result = applyLobbyEvents([], [disconnected('3', 'late')]);

    expect(result).toEqual([
      {
        id: '3',
        name: 'late',
        avatarUrl: '/users/3/avatar',
        isOnline: false,
      },
    ]);
  });

  it('не меняет состав на LobbyDeleted и GameStarted', () => {
    const result = applyLobbyEvents(
      [{ id: '1', name: 'admin' }],
      [
        {
          topic: 'Lobby',
          event: 'LobbyDeleted',
          timestamp,
          payload: { id: 'lobby' },
        },
        {
          topic: 'Lobby',
          event: 'GameStarted',
          timestamp,
          payload: { text: 'Игра началась' },
        },
      ],
    );

    expect(result).toEqual([
      {
        id: '1',
        name: 'admin',
        avatarUrl: '/users/1/avatar',
        isOnline: true,
      },
    ]);
  });
});
