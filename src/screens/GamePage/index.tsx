'use client';

import { useParams } from 'next/navigation';
import { GameRoom } from '@/entities/game/features/game-room';

export function GamePage() {
  const { id } = useParams<{ id: string }>();

  return <GameRoom roomId={id} />;
}
