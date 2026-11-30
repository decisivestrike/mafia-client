import { SettingsSection } from './SettingsSection';
import { ThemeSelector } from '@/features/theme';

export function ThemeSection() {
  return (
    <SettingsSection title="Тема интерфейса">
      <ThemeSelector />
    </SettingsSection>
  );
}
