import { describe, expect, it } from 'vitest';
import { applyGameEvents } from './game-view';

import type { GameState, Role } from './game';
import type { ReceivedGameMessage } from './game-view';

const timestamp = '2026-03-18T14:18:57.306565';

function player(id: string, name: string, isAlive = true) {
  return { id, name, email: `${id}@example.com`, isAlive };
}

function gameState(overrides: Partial<GameState> = {}): GameState {
  return {
    id: 'game-1',
    players: [player('1', 'Alice'), player('2', 'Bob')],
    admin: player('1', 'Alice'),
    startDate: timestamp,
    assignedRole: 'Citizen',
    winnerTeam: null,
    gameStatus: 'In progress',
    gameStage: 'DayIntro',
    finishDate: null,
    roundCount: 1,
    ...overrides,
  };
}

function stateSent(payload: GameState = gameState()): ReceivedGameMessage {
  return {
    topic: 'Game',
    event: 'GameStateSent',
    source: 'System',
    timestamp,
    receivedAt: 1000,
    payload,
  };
}

function actionRequested(receivedAt = 2000): ReceivedGameMessage {
  return {
    topic: 'Game',
    event: 'GameActionRequested',
    source: 'Commentator',
    timestamp,
    receivedAt,
    payload: { text: 'Выберите действие', timeout: 30 },
  };
}

function stageChanged(
  newStage: GameState['gameStage'],
  receivedAt = 2000,
): ReceivedGameMessage {
  return {
    topic: 'Game',
    event: 'StageChanged',
    source: 'System',
    timestamp,
    receivedAt,
    payload: { newStage, text: `Стадия: ${newStage}` },
  };
}

function candidatesAnnounced(receivedAt = 2500): ReceivedGameMessage {
  return {
    topic: 'Game',
    event: 'VoteCandidatesAnnounced',
    source: 'Commentator',
    timestamp,
    receivedAt,
    payload: {
      text: 'Кандидаты: Alice, Bob',
      candidates: [
        { id: '1', name: 'Alice' },
        { id: '2', name: 'Bob' },
      ],
    },
  };
}

function roleReceived(role: Role, receivedAt = 3000): ReceivedGameMessage {
  return {
    topic: 'Game',
    event: 'RoleReceived',
    source: 'Commentator',
    timestamp,
    receivedAt,
    payload: { text: `Ваша роль: ${role}`, role },
  };
}

function actionResult(text: string, receivedAt = 3000): ReceivedGameMessage {
  return {
    topic: 'Game',
    event: 'RoleActionResultSent',
    source: 'System',
    timestamp,
    receivedAt,
    payload: { text },
  };
}

describe('applyGameEvents', () => {
  it('собирает состояние из GameStateSent', () => {
    const result = applyGameEvents([stateSent()]);

    expect(result.game?.id).toBe('game-1');
    expect(result.myRole).toBe('Citizen');
    expect(result.isFinished).toBe(false);
    expect(result.messages).toEqual([]);
  });

  it('сохраняет флаг бота из GameStateSent', () => {
    const result = applyGameEvents([
      stateSent(
        gameState({
          players: [player('1', 'Alice'), { ...player('2', 'Бот-1'), isBot: true }],
        }),
      ),
    ]);

    expect(result.game?.players[1]?.isBot).toBe(true);
  });

  it('переносит источник события в запись ленты', () => {
    const result = applyGameEvents([
      stateSent(),
      actionRequested(),
      stageChanged('Night', 2500),
    ]);

    expect(result.messages.map(message => message.source)).toEqual([
      'Commentator',
      'System',
    ]);
  });

  it('определяет тип действия по стадии', () => {
    const speech = applyGameEvents([
      stateSent(gameState({ gameStage: 'DayIntro' })),
      actionRequested(),
    ]);
    const vote = applyGameEvents([
      stateSent(gameState({ gameStage: 'DayVote' })),
      actionRequested(),
    ]);
    const night = applyGameEvents([
      stateSent(gameState({ gameStage: 'Night' })),
      actionRequested(),
    ]);

    expect(speech.action?.kind).toBe('speech');
    expect(vote.action?.kind).toBe('vote');
    expect(night.action?.kind).toBe('role-action');
  });

  it('считает голоса и сбрасывает действие после VoteCast', () => {
    const result = applyGameEvents([
      stateSent(gameState({ gameStage: 'DayVote' })),
      actionRequested(),
      {
        topic: 'Game',
        event: 'VoteCast',
        source: 'Commentator',
        timestamp,
        receivedAt: 3000,
        payload: {
          text: 'Alice проголосовала за Bob',
          player: { id: '1', name: 'Alice' },
          target: { id: '2', name: 'Bob' },
        },
      },
    ]);

    expect(result.votes).toEqual({ '2': 1 });
    expect(result.action).toBeNull();
    expect(result.messages).toHaveLength(2);
  });

  it('помечает игроков выбывшими после ночи и голосования', () => {
    const result = applyGameEvents([
      stateSent(),
      {
        topic: 'Game',
        event: 'NightEnded',
        source: 'Commentator',
        timestamp,
        receivedAt: 3000,
        payload: {
          text: 'Ночью выбыли Bob',
          deadPlayers: [{ id: '2', name: 'Bob' }],
        },
      },
      {
        topic: 'Game',
        event: 'PlayerLynched',
        source: 'Commentator',
        timestamp,
        receivedAt: 4000,
        payload: {
          text: 'Alice выбыла',
          player: { id: '1', name: 'Alice' },
        },
      },
    ]);

    expect(result.game?.players).toEqual([
      { ...player('1', 'Alice', false) },
      { ...player('2', 'Bob', false) },
    ]);
    expect(result.lastNightDeaths).toEqual([{ id: '2', name: 'Bob' }]);
  });

  it('очищает временное состояние при повторном GameStateSent', () => {
    const result = applyGameEvents([
      stateSent(gameState({ gameStage: 'DayVote' })),
      actionRequested(),
      {
        topic: 'Game',
        event: 'VoteCast',
        source: 'Commentator',
        timestamp,
        receivedAt: 3000,
        payload: {
          text: 'Alice проголосовала за Bob',
          player: { id: '1', name: 'Alice' },
          target: { id: '2', name: 'Bob' },
        },
      },
      stateSent(gameState({ gameStage: 'Night', assignedRole: 'Sheriff' })),
    ]);

    expect(result.game?.gameStage).toBe('Night');
    expect(result.myRole).toBe('Sheriff');
    expect(result.action).toBeNull();
    expect(result.votes).toEqual({});
    expect(result.messages).toHaveLength(2);
  });

  it('сохраняет кандидатов при переходе ко второму туру', () => {
    const result = applyGameEvents([
      stateSent(gameState({ gameStage: 'DayVote' })),
      candidatesAnnounced(),
      stageChanged('DayVote', 3000),
    ]);

    expect(result.candidates.map(candidate => candidate.id)).toEqual(['1', '2']);
  });

  it('сохраняет кандидатов при переподключении во время голосования', () => {
    const result = applyGameEvents([
      stateSent(gameState({ gameStage: 'DayVote' })),
      candidatesAnnounced(),
      stateSent(gameState({ gameStage: 'DayVote' })),
    ]);

    expect(result.candidates).toHaveLength(2);
    expect(result.messages).toHaveLength(1);
  });

  it('сбрасывает кандидатов при переходе к другой стадии', () => {
    const result = applyGameEvents([
      stateSent(gameState({ gameStage: 'DayVote' })),
      candidatesAnnounced(),
      stageChanged('Night', 3000),
    ]);

    expect(result.game?.gameStage).toBe('Night');
    expect(result.candidates).toEqual([]);
    expect(result.messages).toHaveLength(2);
  });

  it('не дублирует повторно доставленный action request', () => {
    const event = actionRequested();

    const result = applyGameEvents([stateSent(), event, { ...event }]);

    expect(result.messages).toHaveLength(1);
  });

  it('обновляет роль без записи в ленте', () => {
    const result = applyGameEvents([stateSent(), roleReceived('Sheriff')]);

    expect(result.myRole).toBe('Sheriff');
    expect(result.messages).toEqual([]);
  });

  it('выносит результат действия из ленты', () => {
    const result = applyGameEvents([
      stateSent(),
      actionRequested(),
      actionResult('Результат проверки: мафия', 3000),
    ]);

    expect(result.action).toBeNull();
    expect(result.lastResult).toEqual({
      text: 'Результат проверки: мафия',
      receivedAt: 3000,
    });
    expect(result.messages).toHaveLength(1);
  });

  it('оставляет только последний результат действия', () => {
    const result = applyGameEvents([
      stateSent(),
      actionResult('Первый результат', 3000),
      actionResult('Второй результат', 4000),
    ]);

    expect(result.lastResult?.text).toBe('Второй результат');
    expect(result.messages).toEqual([]);
  });

  it('сохраняет результат при повторном GameStateSent', () => {
    const result = applyGameEvents([
      stateSent(),
      roleReceived('Sheriff'),
      actionResult('Результат проверки: мафия', 3000),
      stateSent(gameState({ gameStage: 'Night', assignedRole: 'Sheriff' })),
    ]);

    expect(result.myRole).toBe('Sheriff');
    expect(result.lastResult?.text).toBe('Результат проверки: мафия');
  });

  it('помечает игру завершённой', () => {
    const result = applyGameEvents([
      stateSent(),
      {
        topic: 'Game',
        event: 'GameFinished',
        source: 'Commentator',
        timestamp,
        receivedAt: 5000,
        payload: { text: 'Игра окончилась победой MafiaTeam' },
      },
    ]);

    expect(result.isFinished).toBe(true);
    expect(result.game?.gameStatus).toBe('Finished');
    expect(result.messages.at(-1)?.text).toBe('Игра окончилась победой MafiaTeam');
  });
});
