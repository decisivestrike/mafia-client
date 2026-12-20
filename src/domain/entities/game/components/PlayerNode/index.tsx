import { Bot, Skull, HatGlasses } from 'lucide-react';
import styles from './player-node.module.css';
import { cn } from '@/infrastructure/lib/utils';

import type { Player } from '../../model/game';
import type { CSSProperties } from 'react';

type PlayerNodeProps = {
  player: Player;
  isSelf: boolean;
  isSelected: boolean;
  isSelectable: boolean;
  votes: number;
  positionStyle: CSSProperties;
  onSelect?: (playerId: string) => void;
};

export function PlayerNode({
  player,
  isSelf,
  isSelected,
  isSelectable,
  votes,
  positionStyle,
  onSelect,
}: PlayerNodeProps) {
  const isDisabled = !player.isAlive || !isSelectable;

  return (
    <div className={styles.PlayerNode} style={positionStyle}>
      <button
        type="button"
        disabled={isDisabled}
        aria-pressed={isSelected}
        onClick={() => onSelect?.(player.id)}
        className={cn(
          styles.PlayerButton,
          isSelected ? styles.PlayerButtonSelected : undefined,
        )}
      >
        <div
          className={cn(
            styles.PlayerCard,
            !player.isAlive
              ? styles.PlayerCardDead
              : isSelected
                ? styles.PlayerCardSelected
                : styles.PlayerCardAlive,
            isSelf ? styles.PlayerCardSelf : undefined,
          )}
        >
          <span
            className={styles.PlayerIcon}
            title={player.isBot ? 'Бот' : undefined}
          >
            {player.isBot ? <Bot aria-hidden /> : <HatGlasses aria-hidden />}
          </span>
          <span
            className={cn(
              styles.PlayerName,
              isSelected ? styles.PlayerNameSelected : undefined,
            )}
          >
            {player.name}
          </span>
          {isSelf && <span className={styles.SelfMark}>вы</span>}
          {player.isBot && <span className={styles.BotMark}>бот</span>}
        </div>

        {votes > 0 && player.isAlive && (
          <div className={styles.VoteBadge}>
            <span className={styles.VoteCount}>{votes}</span>
          </div>
        )}
      </button>

      {!player.isAlive && (
        <div className={styles.DeadOverlay}>
          <Skull className={styles.DeadIcon} />
        </div>
      )}
    </div>
  );
}
