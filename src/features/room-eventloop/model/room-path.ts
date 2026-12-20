import type { RoomPhase } from '@/domain/entities/room';

export interface RoomPath {
  phase: RoomPhase;
  roomId: string;
}

/** Разбирает pathname комнаты: `/lobby/:id` или `/game/:id`. */
export function parseRoomPath(pathname: string): RoomPath | null {
  const segments = pathname.split('/').filter(Boolean);
  const [phase, roomId] = segments;

  if (
    segments.length !== 2 ||
    (phase !== 'lobby' && phase !== 'game') ||
    roomId === undefined
  ) {
    return null;
  }

  return { phase, roomId };
}
