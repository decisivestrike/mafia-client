import { ParticipantItem } from './ParticipantItem';
import styles from './participants-list.module.css';
import { Card } from '@/presentation/ui/Card';

import type { LobbyParticipant } from '@/domain/entities/lobby/model/lobby-participants';

interface Props {
  participants: LobbyParticipant[];
  adminId: string;
  profileId?: string;
  isAdmin: boolean;
  isKicking: boolean;
  kickTargetId?: string;
  onKick: (targetId: string) => void;
}

export function ParticipantsList({
  participants,
  adminId,
  profileId,
  isAdmin,
  isKicking,
  kickTargetId,
  onKick,
}: Props) {
  return (
    <Card className={styles.Card}>
      <ul className={styles.Participants}>
        {participants.map(participant => {
          const isParticipantAdmin = participant.id === adminId;
          const canKick =
            isAdmin && !isParticipantAdmin && participant.id !== profileId;

          return (
            <ParticipantItem
              key={participant.id}
              participant={participant}
              isParticipantAdmin={isParticipantAdmin}
              canKick={canKick}
              isKickPending={isKicking && kickTargetId === participant.id}
              onKick={onKick}
            />
          );
        })}
      </ul>
    </Card>
  );
}
