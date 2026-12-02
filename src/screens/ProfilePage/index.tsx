import styles from './profile-page.module.css';
import {
  AchievementsCard,
  ProfileCard,
  RolesCard,
} from '@/entities/user/features/profile';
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
