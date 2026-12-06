import type { GameStage, GameState, Role } from './game';
import type {
  EventSource,
  GameEvent,
  GamePlayerRef,
  GameServerMessage,
} from './messages';

export type ReceivedGameMessage = GameServerMessage & {
  receivedAt?: number;
};

export type GameActionKind = 'speech' | 'vote' | 'role-action';

export interface GameActionRequest {
  kind: GameActionKind;
  text: string;
  timeout: number;
  receivedAt: number;
}

export interface GameFeedEntry {
  key: string;
  event: GameEvent;
  source: EventSource;
  text: string;
  receivedAt: number;
  playerId?: string;
  targetId?: string;
}

/** Результат личного действия игрока (проверка, лечение и т.п.). */
export interface GameActionResult {
  text: string;
  receivedAt: number;
}

export interface GameViewState {
  game: GameState | null;
  myRole: Role | null;
  messages: GameFeedEntry[];
  lastResult: GameActionResult | null;
  action: GameActionRequest | null;
  candidates: GamePlayerRef[];
  votes: Record<string, number>;
  lastNightDeaths: GamePlayerRef[];
  isFinished: boolean;
}

export function createGameViewState(): GameViewState {
  return {
    game: null,
    myRole: null,
    messages: [],
    lastResult: null,
    action: null,
    candidates: [],
    votes: {},
    lastNightDeaths: [],
    isFinished: false,
  };
}

function getActionKind(stage: GameStage | null): GameActionKind | null {
  switch (stage) {
    case 'DayIntro':
    case 'DayTalk':
      return 'speech';
    case 'DayVote':
      return 'vote';
    case 'Night':
      return 'role-action';
    default:
      return null;
  }
}

function messageKey(event: ReceivedGameMessage): string {
  const playerId = 'player' in event.payload ? event.payload.player.id : undefined;
  const targetId = 'target' in event.payload ? event.payload.target.id : undefined;

  return [event.timestamp, event.event, playerId ?? '', targetId ?? ''].join(':');
}

function toFeedEntry(event: ReceivedGameMessage): GameFeedEntry | null {
  if (event.event === 'GameStateSent') return null;

  const text = 'text' in event.payload ? event.payload.text : '';
  const playerId = 'player' in event.payload ? event.payload.player.id : undefined;
  const targetId = 'target' in event.payload ? event.payload.target.id : undefined;

  return {
    key: messageKey(event),
    event: event.event,
    source: event.source,
    text,
    receivedAt: event.receivedAt ?? Date.now(),
    playerId,
    targetId,
  };
}

function appendMessage(
  state: GameViewState,
  event: ReceivedGameMessage,
): GameViewState {
  const entry = toFeedEntry(event);

  if (entry === null || state.messages.some(message => message.key === entry.key)) {
    return state;
  }

  return { ...state, messages: [...state.messages, entry] };
}

function markPlayersDead(
  game: GameState | null,
  playerIds: Set<string>,
): GameState | null {
  if (game === null) return null;

  return {
    ...game,
    players: game.players.map(player =>
      playerIds.has(player.id) ? { ...player, isAlive: false } : player,
    ),
  };
}

function applyGameEvent(
  state: GameViewState,
  event: ReceivedGameMessage,
): GameViewState {
  switch (event.event) {
    case 'GameStateSent':
      return {
        ...state,
        game: event.payload,
        myRole: event.payload.assignedRole,
        isFinished: event.payload.gameStatus === 'Finished' || state.isFinished,
        action: null,
        // lastResult не сбрасываем: результат проверки переживает
        // переподключение, а новая игра в этой же комнате не начнётся.
        // При переподключении во время второго тура кандидаты сохраняются.
        candidates: event.payload.gameStage === 'DayVote' ? state.candidates : [],
        votes: {},
        lastNightDeaths: [],
      };

    case 'RoleReceived':
      // Роль показывается отдельным блоком результатов, а не в ленте.
      return { ...state, myRole: event.payload.role };

    case 'StageChanged': {
      const game =
        state.game === null
          ? null
          : { ...state.game, gameStage: event.payload.newStage };

      return appendMessage(
        {
          ...state,
          game,
          action: null,
          // Второй тур голосования сохраняет кандидатов первого.
          candidates: event.payload.newStage === 'DayVote' ? state.candidates : [],
          votes: {},
          lastNightDeaths: [],
        },
        event,
      );
    }

    case 'GameActionRequested': {
      const kind = getActionKind(state.game?.gameStage ?? null);

      return appendMessage(
        {
          ...state,
          action:
            kind === null
              ? null
              : {
                  kind,
                  text: event.payload.text,
                  timeout: event.payload.timeout,
                  receivedAt: event.receivedAt ?? Date.now(),
                },
        },
        event,
      );
    }

    case 'TalkEnded':
    case 'RoleTurnEnded':
      return appendMessage({ ...state, action: null }, event);

    case 'RoleActionResultSent':
      // Результат проверки/действия не тонет в ленте комментатора.
      return {
        ...state,
        action: null,
        lastResult: {
          text: event.payload.text,
          receivedAt: event.receivedAt ?? Date.now(),
        },
      };

    case 'VoteCast': {
      const targetId = event.payload.target.id;

      return appendMessage(
        {
          ...state,
          action: null,
          votes: {
            ...state.votes,
            [targetId]: (state.votes[targetId] ?? 0) + 1,
          },
        },
        event,
      );
    }

    case 'VoteCandidatesAnnounced':
      return appendMessage(
        {
          ...state,
          action: null,
          candidates: event.payload.candidates,
        },
        event,
      );

    case 'NightEnded': {
      const deadIds = new Set(event.payload.deadPlayers.map(player => player.id));

      return appendMessage(
        {
          ...state,
          action: null,
          candidates: [],
          votes: {},
          game: markPlayersDead(state.game, deadIds),
          lastNightDeaths: event.payload.deadPlayers,
        },
        event,
      );
    }

    case 'PlayerLynched': {
      const playerId = event.payload.player.id;

      return appendMessage(
        {
          ...state,
          action: null,
          candidates: [],
          votes: {},
          game: markPlayersDead(state.game, new Set([playerId])),
        },
        event,
      );
    }

    case 'GameFinished':
      return appendMessage(
        {
          ...state,
          action: null,
          candidates: [],
          isFinished: true,
          game:
            state.game === null ? null : { ...state.game, gameStatus: 'Finished' },
        },
        event,
      );

    case 'TalkStarted':
    case 'VoteStarted':
    case 'LynchSkipped':
    case 'RoleTurnStarted':
      return appendMessage(state, event);

    default:
      return state;
  }
}

/** Восстанавливает состояние экрана игры из журнала серверных событий. */
export function applyGameEvents(events: ReceivedGameMessage[]): GameViewState {
  return events.reduce(applyGameEvent, createGameViewState());
}
