'use client';

import styles from './lobby-card.module.css';
import { useEnterRoom } from '@/features/room-eventloop';
import { Button } from '@/shared/components/Button';
import { Card } from '@/shared/components/Card';
import { Separator } from '@/shared/components/Separator';

import type { Lobby } from '@/entities/lobby/model/lobby';

interface Props {
  lobby: Lobby;
}

function getAdminName(lobby: Lobby): string {
  const admin = lobby.participants.find(
    participant => participant.id === lobby.adminId,
  );

  return admin?.name ?? 'Неизвестно';
}

function CardLine({ name, value }: { name: string; value: string }) {
  return (
    <div className={styles.Line}>
      <span className={styles.Name}>{name}</span>
      <span className={styles.Value}>{value}</span>
    </div>
  );
}

export function LobbyCard({ lobby }: Props) {
  const enterLobby = useEnterRoom('lobby');

  const adminName = getAdminName(lobby);

  return (
    <Card className={styles.Root}>
      <h5>Названия</h5>
      <Separator orientation="horizontal" className={styles.Separator} />
      <CardLine name="Глава" value={adminName} />
      <CardLine
        name="Игроки"
        value={`${lobby.participants.length} / ${lobby.maxPlayers}`}
      />
      <Button className={styles.Button} onClick={() => enterLobby(lobby.id)}>
        Войти
      </Button>
    </Card>
  );
}
