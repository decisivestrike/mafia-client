import { ThemeSection } from '../components/ThemeSection';
import { BoundedPage } from '@/shared/components/BoundedPage';
import { Heading } from '@/shared/components/Heading';

export function SettingsPage() {
  return (
    <BoundedPage maxWidth="48rem">
      <Heading>Настройки</Heading>
      <ThemeSection />
    </BoundedPage>
  );
}
