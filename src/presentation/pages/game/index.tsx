'use client';

import { useParams } from 'next/navigation';
import { GameRoom } from '@/features/game-room';

export function GamePage() {
  const { id } = useParams<{ id: string }>();

  return <GameRoom roomId={id} />;
}
