'use client';

import { useParams } from 'next/navigation';
import { LobbyRoom } from '@/features/lobby-room';

export function LobbyPage() {
  const { id } = useParams<{ id: string }>();

  return <LobbyRoom roomId={id} />;
}
