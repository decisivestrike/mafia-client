'use client';

import styles from './results-panel.module.css';
import { ROLE_LABELS } from '@/domain/entities/game/model/game-labels';

import type { Role } from '@/domain/entities/game/model/game';
import type { GameActionResult } from '@/domain/entities/game/model/game-view';

interface Props {
  role: Role | null;
  result: GameActionResult | null;
}

const timeFormatter = new Intl.DateTimeFormat('ru-RU', {
  hour: '2-digit',
  minute: '2-digit',
});

export function ResultsPanel({ role, result }: Props) {
  return (
    <section className={styles.Panel}>
      <h2 className={styles.Title}>РЕЗУЛЬТАТЫ</h2>

      <div className={styles.Row}>
        <span className={styles.Label}>ВАША РОЛЬ</span>
        <span className={styles.Role}>
          {role === null ? '—' : ROLE_LABELS[role]}
        </span>
      </div>

      <div className={styles.Row}>
        <div className={styles.ResultHeader}>
          <span className={styles.Label}>ПОСЛЕДНИЙ РЕЗУЛЬТАТ</span>
          {result !== null && (
            <span className={styles.Time}>
              {timeFormatter.format(result.receivedAt)}
            </span>
          )}
        </div>
        {result === null ? (
          <span className={styles.Empty}>Результатов пока нет.</span>
        ) : (
          <span className={styles.Result}>{result.text}</span>
        )}
      </div>
    </section>
  );
}
