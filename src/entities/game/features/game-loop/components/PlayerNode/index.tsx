import { Skull, HatGlasses } from 'lucide-react';
import styles from './player-node.module.css';
import { cn } from '@/shared/lib/utils';

import type { Player } from '../../events/common';

type PlayerNodeProps = {
  player: Player;
  isSelected: boolean;
  positionStyle: React.CSSProperties;
};

export function PlayerNode({ player, isSelected, positionStyle }: PlayerNodeProps) {
  const hasVotes = isSelected && player.isAlive;

  return (
    <div className={styles.PlayerNode} style={positionStyle}>
      <button
        type="button"
        disabled={!player.isAlive}
        className={`${styles.PlayerButton} ${isSelected ? styles.PlayerButtonSelected : ''}`}
      >
        <div
          className={cn(
            styles.PlayerCard,
            !player.isAlive
              ? styles.PlayerCardDead
              : isSelected
                ? styles.PlayerCardSelected
                : styles.PlayerCardAlive,
          )}
        >
          <span className={styles.PlayerIcon}>
            <HatGlasses />
          </span>
          <span
            className={`${styles.PlayerName} ${isSelected ? styles.PlayerNameSelected : ''}`}
          >
            {player.name}
          </span>
        </div>

        {hasVotes && (
          <div className={styles.VoteBadge}>
            <span className={styles.VoteCount}>1</span>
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
