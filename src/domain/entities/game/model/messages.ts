import type { GameStage, GameState, Role } from './game';
import type { TextPayload } from '@/domain/entities/room';

/** Источник игрового события: системный текст или комментарий LLM. */
export type EventSource = 'System' | 'Commentator';

export type GameEvent =
  | 'GameFinished'
  | 'TalkStarted'
  | 'TalkEnded'
  | 'NightEnded'
  | 'VoteStarted'
  | 'VoteCast'
  | 'VoteCandidatesAnnounced'
  | 'LynchSkipped'
  | 'PlayerLynched'
  | 'RoleTurnStarted'
  | 'RoleTurnEnded'
  | 'RoleActionResultSent'
  | 'GameActionRequested'
  | 'StageChanged'
  | 'RoleReceived'
  | 'GameStateSent';

export interface GamePlayerRef {
  id: string;
  name: string;
}

export interface PlayerTextPayload {
  text: string;
  player: GamePlayerRef;
}

export interface NightEndedPayload {
  text: string;
  deadPlayers: GamePlayerRef[];
}

export interface VoteCastPayload {
  text: string;
  player: GamePlayerRef;
  target: GamePlayerRef;
}

export interface VoteCandidatesAnnouncedPayload {
  text: string;
  candidates: GamePlayerRef[];
}

export interface GameActionRequestPayload {
  text: string;
  timeout: number;
}

export interface StageChangedPayload {
  newStage: GameStage;
  text: string;
}

export interface RoleReceivedPayload {
  text: string;
  role: Role;
}

interface BaseGameMessage {
  topic: 'Game';
  timestamp: string;
  source: EventSource;
}

export type GameServerMessage =
  | (BaseGameMessage & {
      event:
        | 'GameFinished'
        | 'LynchSkipped'
        | 'RoleTurnStarted'
        | 'RoleTurnEnded'
        | 'RoleActionResultSent';
      payload: TextPayload;
    })
  | (BaseGameMessage & {
      event: 'TalkStarted' | 'TalkEnded' | 'VoteStarted' | 'PlayerLynched';
      payload: PlayerTextPayload;
    })
  | (BaseGameMessage & {
      event: 'NightEnded';
      payload: NightEndedPayload;
    })
  | (BaseGameMessage & {
      event: 'VoteCast';
      payload: VoteCastPayload;
    })
  | (BaseGameMessage & {
      event: 'VoteCandidatesAnnounced';
      payload: VoteCandidatesAnnouncedPayload;
    })
  | (BaseGameMessage & {
      event: 'GameActionRequested';
      payload: GameActionRequestPayload;
    })
  | (BaseGameMessage & {
      event: 'StageChanged';
      payload: StageChangedPayload;
    })
  | (BaseGameMessage & {
      event: 'RoleReceived';
      payload: RoleReceivedPayload;
    })
  | (BaseGameMessage & {
      event: 'GameStateSent';
      payload: GameState;
    });
