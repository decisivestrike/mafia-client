import styles from './games-page.module.css';
import { GameCreationButton } from '@/entities/game/features/game-creation';
import { LobbyList, Searchbar } from '@/entities/game/features/games-list';
import { BoundedPage } from '@/shared/components/BoundedPage';
import { Heading } from '@/shared/components/Heading';

export function GamesPage() {
  return (
    <BoundedPage maxWidth="72rem" className={styles.Wrapper}>
      <Heading>Операции</Heading>
      <div className={styles.Group}>
        <Searchbar />
        <GameCreationButton />
      </div>
      <LobbyList />
    </BoundedPage>
  );
}
