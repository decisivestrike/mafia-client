'use client';

import { useCallback, useMemo, useState } from 'react';
import { useGameRoom } from '../../hooks/useGameRoom';
import { ActionTimer } from './ActionTimer';
import { EventFeed } from './EventFeed';
import styles from './game-room.module.css';
import { ResultsPanel } from './ResultsPanel';
import { PlayerNode } from '@/domain/entities/game/components/PlayerNode';
import {
  ROLE_LABELS,
  STAGE_LABELS,
  TEAM_LABELS,
} from '@/domain/entities/game/model/game-labels';
import { BoundedPage } from '@/presentation/ui/BoundedPage';
import { Button } from '@/presentation/ui/Button';
import { Card } from '@/presentation/ui/Card';
import { Center } from '@/presentation/ui/Center';
import { Spinner } from '@/presentation/ui/Spinner';

import type { Player } from '@/domain/entities/game/model/game';
import type { GameActionKind } from '@/domain/entities/game/model/game-view';

interface Props {
  roomId: string;
}

const ACTION_HINTS: Record<Exclude<GameActionKind, 'speech'>, string> = {
  vote: 'Выберите игрока на схеме, чтобы отдать голос.',
  'role-action': 'Выберите цель на схеме.',
};

export function GameRoom({ roomId }: Props) {
  const {
    game,
    myRole,
    profileId,
    messages,
    lastResult,
    action,
    candidates,
    votes,
    isFinished,
    isConnecting,
    isForbidden,
    isSessionReplaced,
    isConnectionError,
    isPending,
    isActionSubmitted,
    isLeaving,
    onTargetSelect,
    onEndTalk,
    onLeave,
    finishLeave,
  } = useGameRoom(roomId);

  const [selection, setSelection] = useState<{
    actionKey: number | null;
    playerId: string;
  } | null>(null);

  const players = useMemo(() => game?.players ?? [], [game]);
  const actionKey = action?.receivedAt ?? null;
  const selectedId =
    selection !== null && selection.actionKey === actionKey
      ? selection.playerId
      : null;

  const positions = useMemo(
    () =>
      players.map((_, index) => {
        const angle =
          (index / Math.max(players.length, 1)) * 2 * Math.PI - Math.PI / 2;

        return {
          left: `${50 + 38 * Math.cos(angle)}%`,
          top: `${50 + 38 * Math.sin(angle)}%`,
        };
      }),
    [players],
  );

  const candidateIds = useMemo(
    () => new Set(candidates.map(candidate => candidate.id)),
    [candidates],
  );

  const canSelectTarget = action !== null && action.kind !== 'speech' && !isFinished;

  const isSelectable = useCallback(
    (player: Player) => {
      if (!canSelectTarget || !player.isAlive) return false;

      if (action?.kind === 'vote') {
        if (player.id === profileId) return false;
        if (candidateIds.size > 0) return candidateIds.has(player.id);
      }

      return true;
    },
    [action?.kind, candidateIds, canSelectTarget, profileId],
  );

  const onSelect = useCallback(
    (playerId: string) => {
      setSelection({ actionKey, playerId });
      onTargetSelect(playerId);
    },
    [actionKey, onTargetSelect],
  );

  const self = players.find(player => player.id === profileId);
  const isSelfDead = self !== undefined && !self.isAlive;
  const aliveCount = players.filter(player => player.isAlive).length;
  const selectedPlayer = players.find(player => player.id === selectedId);

  if (isForbidden || isSessionReplaced) {
    return (
      <Center>
        <Spinner />
      </Center>
    );
  }

  if (game === null) {
    if (isConnectionError) {
      return (
        <Center>
          <Card className={styles.ErrorCard}>
            <p className={styles.Label}>СОЕДИНЕНИЕ</p>
            <h1 className={styles.Title}>Не удалось подключиться к игре</h1>
            <p className={styles.ErrorText}>
              Проверьте соединение и вернитесь в профиль, чтобы попробовать снова.
            </p>
            <Button onClick={finishLeave}>Вернуться в профиль</Button>
          </Card>
        </Center>
      );
    }

    return (
      <Center>
        <Spinner />
      </Center>
    );
  }

  if (isFinished) {
    const resultText = messages.at(-1)?.text ?? 'Игра завершена.';

    return (
      <BoundedPage maxWidth="42rem">
        <Card className={styles.FinishedCard}>
          <p className={styles.Label}>ИГРА ЗАВЕРШЕНА</p>
          <h1 className={styles.FinishedTitle}>Итог</h1>
          <p className={styles.FinishedText}>{resultText}</p>
          {game.winnerTeam !== null && (
            <p className={styles.Winner}>
              Победители: {TEAM_LABELS[game.winnerTeam]}
            </p>
          )}
          <div className={styles.FinishedActions}>
            <Button onClick={finishLeave}>Вернуться в профиль</Button>
          </div>
        </Card>
      </BoundedPage>
    );
  }

  const roleLabel = myRole === null ? '—' : ROLE_LABELS[myRole];

  return (
    <BoundedPage maxWidth="80rem">
      <div className={styles.Grid}>
        <header className={styles.Header}>
          <div>
            <p className={styles.Label}>ИГРА · РАУНД {game.roundCount}</p>
            <h1 className={styles.Title}>{STAGE_LABELS[game.gameStage]}</h1>
            <div className={styles.StatusRow}>
              <span className={styles.StatusBadge}>Роль: {roleLabel}</span>
              <span className={styles.StatusDot}>·</span>
              <span className={styles.StatusBadge}>Живых: {aliveCount}</span>
              {isSelfDead && (
                <>
                  <span className={styles.StatusDot}>·</span>
                  <span className={styles.StatusAlert}>Вы выбыли</span>
                </>
              )}
              {isConnecting && (
                <>
                  <span className={styles.StatusDot}>·</span>
                  <span className={styles.StatusAlert}>Переподключение</span>
                </>
              )}
              {isConnectionError && (
                <>
                  <span className={styles.StatusDot}>·</span>
                  <span className={styles.StatusAlert}>Соединение потеряно</span>
                </>
              )}
            </div>
          </div>

          {action !== null && (
            <ActionTimer key={action.receivedAt} action={action} />
          )}
        </header>

        <div className={styles.MainArea}>
          <section className={styles.PlayersPanel}>
            <h2 className={styles.SectionTitle}>ИГРОКИ</h2>

            <div className={styles.CircleContainer}>
              <div className={styles.CircleCenter}>
                <div className={styles.CenterDiamond} />
                <div className={styles.CenterGlow} />
              </div>

              {players.map((player, index) => (
                <PlayerNode
                  key={player.id}
                  player={player}
                  isSelf={player.id === profileId}
                  isSelected={selectedId === player.id}
                  isSelectable={isSelectable(player)}
                  votes={votes[player.id] ?? 0}
                  positionStyle={positions[index]}
                  onSelect={onSelect}
                />
              ))}
            </div>

            <div className={styles.ActionPanel}>
              {action === null ? (
                <p className={styles.ActionHint}>
                  {isSelfDead
                    ? 'Вы выбыли. Наблюдайте за игрой.'
                    : 'Ожидайте своей очереди.'}
                </p>
              ) : (
                <>
                  <p className={styles.ActionText}>{action.text}</p>

                  {action.kind === 'speech' ? (
                    <Button
                      onClick={onEndTalk}
                      disabled={isActionSubmitted || isPending || isSelfDead}
                    >
                      {isPending
                        ? 'Отправка...'
                        : isActionSubmitted
                          ? 'Речь завершена'
                          : 'Закончить речь'}
                    </Button>
                  ) : (
                    <>
                      <p className={styles.ActionHint}>
                        {isActionSubmitted
                          ? 'Действие отправлено. Ожидайте результата.'
                          : ACTION_HINTS[action.kind]}
                      </p>
                      {selectedPlayer !== undefined && !isActionSubmitted && (
                        <p className={styles.ActionSelected}>
                          Цель: {selectedPlayer.name}
                        </p>
                      )}
                      {action.kind === 'vote' && candidates.length > 0 && (
                        <p className={styles.ActionSelected}>
                          Кандидаты:{' '}
                          {candidates.map(candidate => candidate.name).join(', ')}
                        </p>
                      )}
                    </>
                  )}
                </>
              )}
            </div>
          </section>

          <aside className={styles.SidePanel}>
            <ResultsPanel role={myRole} result={lastResult} />
            <EventFeed messages={messages} />

            <div className={styles.LeaveRow}>
              <Button
                onClick={onLeave}
                variant="text"
                size="small"
                disabled={isLeaving}
              >
                {isLeaving ? 'Выход...' : 'Покинуть игру'}
              </Button>
            </div>
          </aside>
        </div>
      </div>
    </BoundedPage>
  );
}
