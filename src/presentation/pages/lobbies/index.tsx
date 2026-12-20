import styles from './lobbies.module.css';
import { LobbyList, Searchbar } from '@/features/lobbies-list';
import { LobbyCreationButton } from '@/features/lobby-creation';
import { BoundedPage } from '@/presentation/ui/BoundedPage';
import { Heading } from '@/presentation/ui/Heading';

export function LobbiesPage() {
  return (
    <BoundedPage maxWidth="72rem" className={styles.Wrapper}>
      <Heading>Операции</Heading>
      <div className={styles.Group}>
        <Searchbar />
        <LobbyCreationButton />
      </div>
      <LobbyList />
    </BoundedPage>
  );
}
