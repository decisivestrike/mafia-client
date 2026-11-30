import { Target } from 'lucide-react';
import { ProfileSection } from '../ProfileSection';
import styles from './roles-card.module.css';

export function RolesCard() {
  return (
    <ProfileSection title="Роли в операциях" icon={Target}>
      <p className={styles.Empty}>Пока мы не ведем статистику</p>
    </ProfileSection>
  );
}
