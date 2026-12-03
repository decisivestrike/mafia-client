import type { LobbyServerMessage } from './messages';

export interface LobbyParticipant {
  id: string;
  name: string;
  isOnline: boolean;
}

/**
 * Накладывает события лобби на состав, полученный по HTTP.
 * События применяются в порядке поступления и являются источником истины.
 */
export function applyLobbyEvents(
  participants: { id: string; name: string }[],
  events: LobbyServerMessage[],
): LobbyParticipant[] {
  const result = new Map<string, LobbyParticipant>();

  function setOnline(id: string, name: string, isOnline: boolean) {
    const participant = result.get(id);

    result.set(id, {
      id,
      name: participant?.name ?? name,
      isOnline,
    });
  }

  for (const participant of participants) {
    result.set(participant.id, { ...participant, isOnline: true });
  }

  for (const event of events) {
    switch (event.event) {
      case 'UserJoined':
        result.set(event.payload.id, {
          id: event.payload.id,
          name: event.payload.name,
          isOnline: true,
        });
        break;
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
