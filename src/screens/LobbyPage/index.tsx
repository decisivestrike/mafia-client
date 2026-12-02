'use client';

import { useParams } from 'next/navigation';
import { LobbyRoom } from '@/entities/lobby/features/lobby-room';

export function LobbyPage() {
  const { id } = useParams<{ id: string }>();

  return <LobbyRoom roomId={id} />;
}
