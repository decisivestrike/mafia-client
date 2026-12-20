'use client';

import { Timer } from 'lucide-react';
import { useEffect, useState } from 'react';
import styles from './action-timer.module.css';

import type { GameActionRequest } from '@/domain/entities/game/model/game-view';

interface Props {
  action: GameActionRequest;
}

const TICK_MS = 1000;

export function ActionTimer({ action }: Props) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), TICK_MS);

    return () => window.clearInterval(interval);
  }, []);

  const elapsed = Math.floor((now - action.receivedAt) / TICK_MS);
  const remaining = Math.max(action.timeout - elapsed, 0);
  const progress = action.timeout > 0 ? (remaining / action.timeout) * 100 : 0;

  return (
    <div className={styles.Timer}>
      <Timer className={styles.Icon} />
      <div>
        <p className={styles.Value}>{remaining} с</p>
        <div className={styles.Bar}>
          <div className={styles.BarFill} style={{ width: `${progress}%` }} />
        </div>
      </div>
    </div>
  );
}
