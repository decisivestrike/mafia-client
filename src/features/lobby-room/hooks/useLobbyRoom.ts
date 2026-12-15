import { useLobbyActions } from './useLobbyActions';
import { useLobbyData } from './useLobbyData';
import { useLobbyNavigation } from './useLobbyNavigation';

/** Состояние и действия комнаты лобби для `LobbyRoom`. */
export function useLobbyRoom(roomId: string) {
  const data = useLobbyData(roomId);
  const navigation = useLobbyNavigation(roomId, data);
  const actions = useLobbyActions(roomId, navigation);

  return {
    events: data.events,
    lobby: data.lobby,
    profileId: data.profileId,
    participants: data.participants,
    isPending: data.isPending,
    isError: data.isError,
    error: data.error,
    isLobbyNotFound: data.isLobbyNotFound,
    isAdmin: data.isAdmin,
    ...actions,
  };
}
