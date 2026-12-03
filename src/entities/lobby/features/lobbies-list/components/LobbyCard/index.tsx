'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import styles from './lobby-card.module.css';
import { getLobbiesOptions } from '@/entities/lobby/api/get-lobbies';
import { getLobbyOptions } from '@/entities/lobby/api/get-lobby';
import { joinLobbyOptions } from '@/entities/lobby/api/join-lobby';
import { useEnterRoom } from '@/features/room-eventloop';
import { useToast } from '@/features/toast';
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
  const queryClient = useQueryClient();
  const toastManager = useToast();

  const { mutate: joinLobby, isPending } = useMutation({
    ...joinLobbyOptions,
    onSuccess: joinedLobby => {
      queryClient.setQueryData(
        getLobbyOptions(joinedLobby.id).queryKey,
        joinedLobby,
      );
      void queryClient.invalidateQueries({
        queryKey: getLobbiesOptions.queryKey,
      });

      enterLobby(joinedLobby.id);
    },
    onError: error => {
      toastManager.add({
        id: 'cant-join-lobby',
        timeout: 4000,
        title: 'Не удалось войти в лобби',
        description: error.message,
      });
    },
  });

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
      <Button
        className={styles.Button}
        onClick={() => joinLobby(lobby.id)}
        disabled={isPending}
      >
        {isPending ? 'Вход...' : 'Войти'}
      </Button>
    </Card>
  );
}
