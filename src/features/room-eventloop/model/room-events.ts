import type { RoomServerMessage } from './received-message';
import type { ServerMessage } from '@/domain/entities/room/model/messages';

export const MAX_ROOM_EVENTS = 2000;

function isGameStateMessage(event: ServerMessage) {
  return event.topic === 'Game' && event.event === 'GameStateSent';
}

/**
 * Добавляет событие в журнал комнаты и подрезает его.
 *
 * Состояние игры восстанавливается из последнего `GameStateSent`, поэтому
 * снимок и всё, что пришло после него, сохраняются: иначе инкрементальный
 * reducer потеряет базу. Для лобби, где снимка нет, журнал ограничен
 * `MAX_ROOM_EVENTS`.
 */
export function appendRoomEvent(
  events: RoomServerMessage[],
  event: RoomServerMessage,
): RoomServerMessage[] {
  const next = [...events, event];

  if (next.length <= MAX_ROOM_EVENTS) {
    return next;
  }

  for (let index = next.length - 1; index >= 0; index -= 1) {
    if (isGameStateMessage(next[index])) {
      return next.slice(index);
    }
  }

  return next.slice(-MAX_ROOM_EVENTS);
}
