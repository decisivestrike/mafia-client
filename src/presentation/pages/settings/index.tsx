import styles from './settings.module.css';
import { LanguageSection, ThemeSection } from '@/features/settings';
import { BoundedPage } from '@/presentation/ui/BoundedPage';
import { Heading } from '@/presentation/ui/Heading';

export function SettingsPage() {
  return (
    <BoundedPage maxWidth="48rem">
      <Heading>Настройки</Heading>
      <div className={styles.Sections}>
        <ThemeSection />
        <LanguageSection />
      </div>
    </BoundedPage>
  );
}
