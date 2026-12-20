'use client';

import { useEffect, useRef } from 'react';
import styles from './event-feed.module.css';

import type { GameFeedEntry } from '@/domain/entities/game/model/game-view';

interface Props {
  messages: GameFeedEntry[];
}

const timeFormatter = new Intl.DateTimeFormat('ru-RU', {
  hour: '2-digit',
  minute: '2-digit',
});

function formatTime(timestamp: number): string {
  return timeFormatter.format(timestamp);
}

export function EventFeed({ messages }: Props) {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [messages.length]);

  return (
    <div className={styles.Panel}>
      <h2 className={styles.Title}>ХОД ИГРЫ</h2>

      <div className={styles.List}>
        {messages.length === 0 ? (
          <p className={styles.Empty}>Событий пока нет.</p>
        ) : (
          messages.map(entry => {
            const isCommentator = entry.source === 'Commentator';

            return (
              <div
                key={entry.key}
                className={isCommentator ? styles.Commentator : styles.System}
              >
                <div className={styles.Meta}>
                  <span className={styles.Author}>
                    {isCommentator ? 'Комментатор' : 'Система'}
                  </span>
                  <span className={styles.Time}>{formatTime(entry.receivedAt)}</span>
                </div>
                <span className={styles.Text}>{entry.text}</span>
              </div>
            );
          })
        )}
        <div ref={endRef} />
      </div>
    </div>
  );
}
