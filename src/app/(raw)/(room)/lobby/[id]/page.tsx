'use client';

import dynamic from 'next/dynamic';

const LobbyPage = dynamic(
  () => import('@/presentation/pages/lobby').then(m => m.LobbyPage),
  {
    ssr: false,
  },
);

export default LobbyPage;
