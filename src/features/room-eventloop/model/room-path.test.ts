import { describe, expect, it } from 'vitest';
import { parseRoomPath } from './room-path';

describe('parseRoomPath', () => {
  it('разбирает лобби', () => {
    expect(parseRoomPath('/lobby/room-1')).toEqual({
      phase: 'lobby',
      roomId: 'room-1',
    });
  });

  it('разбирает игру', () => {
    expect(parseRoomPath('/game/room-1')).toEqual({
      phase: 'game',
      roomId: 'room-1',
    });
  });

  it('игнорирует завершающий слэш', () => {
    expect(parseRoomPath('/game/room-1/')).toEqual({
      phase: 'game',
      roomId: 'room-1',
    });
  });

  it('возвращает null для не-комнатных маршрутов', () => {
    expect(parseRoomPath('/profile')).toBeNull();
    expect(parseRoomPath('/lobby')).toBeNull();
    expect(parseRoomPath('/lobby/room-1/extra')).toBeNull();
    expect(parseRoomPath('/rooms/room-1')).toBeNull();
  });
});
