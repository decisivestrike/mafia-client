import styles from './profile.module.css';
import { AchievementsCard, ProfileCard, RolesCard } from '@/features/user-profile';
import { BoundedPage } from '@/presentation/ui/BoundedPage';
import { Heading } from '@/presentation/ui/Heading';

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
