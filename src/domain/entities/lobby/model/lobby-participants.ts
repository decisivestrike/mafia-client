import { getUserAvatarPath } from '@/domain/entities/user';

import type { LobbyServerMessage } from './messages';

export interface LobbyParticipant {
  id: string;
  name: string;
  avatarUrl: string;
  isOnline: boolean;
  isBot: boolean;
}

interface LobbyParticipantSeed {
  id: string;
  name: string;
  avatarUrl?: string;
  isBot?: boolean;
}

function avatarUrlFor(id: string, avatarUrl?: string): string {
  return avatarUrl ?? getUserAvatarPath(id);
}

/**
 * Накладывает события лобби на состав, полученный по HTTP.
 * События применяются в порядке поступления и являются источником истины.
 * Флаг бота приходит только по HTTP, поэтому он сохраняется при событиях.
 */
export function applyLobbyEvents(
  participants: LobbyParticipantSeed[],
  events: LobbyServerMessage[],
): LobbyParticipant[] {
  const result = new Map<string, LobbyParticipant>();

  function setOnline(id: string, name: string, isOnline: boolean) {
    const participant = result.get(id);

    result.set(id, {
      id,
      name: participant?.name ?? name,
      avatarUrl: avatarUrlFor(id, participant?.avatarUrl),
      isOnline,
      isBot: participant?.isBot ?? false,
    });
  }

  for (const participant of participants) {
    result.set(participant.id, {
      id: participant.id,
      name: participant.name,
      avatarUrl: avatarUrlFor(participant.id, participant.avatarUrl),
      isOnline: true,
      isBot: participant.isBot ?? false,
    });
  }

  for (const event of events) {
    switch (event.event) {
      case 'UserJoined': {
        const participant = result.get(event.payload.id);

        result.set(event.payload.id, {
          id: event.payload.id,
          name: event.payload.name,
          avatarUrl: avatarUrlFor(event.payload.id, participant?.avatarUrl),
          isOnline: true,
          isBot: event.payload.isBot ?? participant?.isBot ?? false,
        });
        break;
      }
      case 'UserLeft':
        result.delete(event.payload.id);
        break;
      case 'UserKicked':
        result.delete(event.payload.userId);
        break;
      case 'UserConnected':
        setOnline(event.payload.id, event.payload.name, true);
        break;
      case 'UserDisconnected':
        setOnline(event.payload.id, event.payload.name, false);
        break;
      case 'LobbyDeleted':
      case 'GameStarted':
        break;
    }
  }

  return [...result.values()];
}
