'use client';

import dynamic from 'next/dynamic';

const LobbyPage = dynamic(() => import('@/_pages/lobby').then(m => m.LobbyPage), {
  ssr: false,
});

export default LobbyPage;
