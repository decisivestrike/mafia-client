import styles from './lobbies-page.module.css';
import { LobbyList, Searchbar } from '@/entities/lobby/features/lobbies-list';
import { LobbyCreationButton } from '@/entities/lobby/features/lobby-creation';
import { BoundedPage } from '@/shared/components/BoundedPage';
import { Heading } from '@/shared/components/Heading';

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
