import styles from './debug-events.module.css';

import type { ServerMessage } from '@/features/room-eventloop';

interface Props {
  events: ServerMessage[];
}

export function DebugEvents({ events }: Props) {
  return (
    <section className={styles.Events}>
      <span className={styles.EventsLabel}>События (debug)</span>

      {events.length === 0 ? (
        <span className={styles.EventsEmpty}>Нет событий</span>
      ) : (
        <div className={styles.EventsList}>
          {events.map((event, index) => (
            <div key={`${event.timestamp}-${event.event}`} className={styles.Event}>
              <span className={styles.EventNumber}>#{index + 1}</span>
              <pre className={styles.EventBody}>
                {JSON.stringify(event, null, 2)}
              </pre>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
