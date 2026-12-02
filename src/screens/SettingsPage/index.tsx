import styles from './settings-page.module.css';
import { LanguageSection, ThemeSection } from '@/features/settings';
import { BoundedPage } from '@/shared/components/BoundedPage';
import { Heading } from '@/shared/components/Heading';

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
