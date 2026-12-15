'use client';

import dynamic from 'next/dynamic';

const GamePage = dynamic(() => import('@/screens/GamePage').then(m => m.GamePage), {
  ssr: false,
});

export default GamePage;
