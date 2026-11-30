import { Award } from 'lucide-react';
import { ProfileSection } from '../ProfileSection';
import styles from './achievements-card.module.css';

export function AchievementsCard() {
  return (
    <ProfileSection title="Достижения" icon={Award}>
      <p className={styles.Empty}>Мы не придумали достижений</p>
    </ProfileSection>
  );
}
