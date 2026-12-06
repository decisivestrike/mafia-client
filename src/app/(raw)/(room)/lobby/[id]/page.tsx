'use client';

import dynamic from 'next/dynamic';

const LobbyPage = dynamic(
  () => import('@/screens/LobbyPage').then(m => m.LobbyPage),
  { ssr: false },
);

export default LobbyPage;
