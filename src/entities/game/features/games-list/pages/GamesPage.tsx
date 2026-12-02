import { LobbyList } from '../components/LobbyList';
import { Searchbar } from '../components/Searchbar';
import styles from './games-page.module.css';
import { GameCreationButton } from '@/entities/game/features/game-creation/components/CreateGameButton';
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
