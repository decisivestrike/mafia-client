import { LanguageSection } from '../components/LanguageSection';
import { ThemeSection } from '../components/ThemeSection';
import styles from './settings-page.module.css';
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
