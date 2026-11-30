import { AchievementsCard } from '../../components/AchievementsCard';
import { ProfileCard } from '../../components/ProfileCard';
import { RolesCard } from '../../components/RolesCard';
import styles from './profile-page.module.css';
import { BoundedPage } from '@/shared/components/BoundedPage';
import { Heading } from '@/shared/components/Heading';

export function ProfilePage() {
  return (
    <BoundedPage maxWidth="64rem">
      <Heading>Досье</Heading>
      <div className={styles.Sections}>
        <ProfileCard />
        <div className={styles.Grid}>
          <RolesCard />
          <AchievementsCard />
        </div>
      </div>
    </BoundedPage>
  );
}
