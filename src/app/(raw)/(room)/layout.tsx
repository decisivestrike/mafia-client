import { RoomEventLoopProvider } from '@/features/room-eventloop';

import type { ReactNode } from 'react';

export default function RoomLayout({ children }: { children: ReactNode }) {
  return <RoomEventLoopProvider>{children}</RoomEventLoopProvider>;
}
