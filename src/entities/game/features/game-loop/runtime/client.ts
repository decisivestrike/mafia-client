import type { GameClientMessage } from '../events/game/actions';
import type { LobbyClientMessage } from '../events/lobby/actions';
import type { ClientMessage } from '../events/messages';

export class MafiaClient {
  private readonly websocket: WebSocket;
  private isGame = false;

  constructor(
    uri: string,
    handleLobbyMessage: (message: LobbyClientMessage) => void,
    handleGameMessage: (message: GameClientMessage) => void,
  ) {
    this.websocket = new WebSocket(uri);

    this.websocket.addEventListener('message', e => {
      // Не гарантируется что придет валидный message
      const message: ClientMessage = JSON.parse(e.data);

      if (this.isGame) {
        handleGameMessage(message as GameClientMessage);
      } else {
        handleLobbyMessage(message as LobbyClientMessage);
      }
    });
  }

  // private sendJson(message: object) {
  //   this.websocket.send(JSON.stringify(message));
  // }

  // private handleLobbyAction(message: LobbyClientMessage) {
  //   switch (message.action) {
  //     case 'Start':
  //     case 'Kick':
  //     case 'Delete':
  //     case 'Leave':
  //     default:
  //   }
  // }
}
