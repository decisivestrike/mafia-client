'use client';

import dynamic from 'next/dynamic';

const GamePage = dynamic(
  () => import('@/presentation/pages/game').then(m => m.GamePage),
  {
    ssr: false,
  },
);

export default GamePage;
