import { Bot, X } from 'lucide-react';
import styles from './participant-item.module.css';
import { UserAvatar } from '@/domain/entities/user/components/UserAvatar';
import { apiUrl } from '@/infrastructure/api/wrappers';
import { cn } from '@/presentation/lib/cn';
import { Button } from '@/presentation/ui/Button';

import type { LobbyParticipant } from '@/domain/entities/lobby/model/lobby-participants';

interface Props {
  participant: LobbyParticipant;
  isParticipantAdmin: boolean;
  canKick: boolean;
  isKickPending: boolean;
  onKick: (targetId: string) => void;
}

export function ParticipantItem({
  participant,
  isParticipantAdmin,
  canKick,
  isKickPending,
  onKick,
}: Props) {
  return (
    <li
      className={cn(
        styles.Participant,
        participant.isOnline ? undefined : styles.ParticipantOffline,
      )}
    >
      {participant.isBot ? (
        <span className={cn(styles.Avatar, styles.BotAvatar)} title="Бот">
          <Bot size={16} aria-hidden />
        </span>
      ) : (
        <UserAvatar
          className={styles.Avatar}
          size="small"
          src={apiUrl(participant.avatarUrl)}
        />
      )}
      {!participant.isBot && (
        <span
          className={cn(
            styles.Status,
            participant.isOnline ? styles.Online : styles.Offline,
          )}
          title={participant.isOnline ? 'В сети' : 'Не в сети'}
        />
      )}
      <span className={styles.Name}>{participant.name}</span>
      {participant.isBot && <span className={styles.Badge}>бот</span>}
      {isParticipantAdmin && <span className={styles.Badge}>админ</span>}
      {canKick && (
        <Button
          className={styles.KickButton}
          variant="text"
          size="small"
          icon={X}
          onClick={() => onKick(participant.id)}
          disabled={isKickPending}
        >
          Кикнуть
        </Button>
      )}
    </li>
  );
}
