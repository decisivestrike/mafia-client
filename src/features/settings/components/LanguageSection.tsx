'use client';

import { useAtom } from 'jotai';
import { Globe } from 'lucide-react';
import { languageAtom, type Language } from '../model/language';
import styles from './language-section.module.css';
import { SettingsSection } from './SettingsSection';
import { cn } from '@/infrastructure/lib/utils';

interface LanguageOption {
  value: Language;
  label: string;
}

const languageOptions: LanguageOption[] = [
  { value: 'ru', label: 'Русский' },
  { value: 'en', label: 'English' },
];

export function LanguageSection() {
  const [language, setLanguage] = useAtom(languageAtom);

  return (
    <SettingsSection title="Язык" icon={Globe}>
      <div className={styles.Grid} role="group" aria-label="Язык интерфейса">
        {languageOptions.map(option => {
          const active = language === option.value;

          return (
            <button
              key={option.value}
              className={cn(styles.Option, active ? styles.OptionActive : undefined)}
              type="button"
              aria-pressed={active}
              onClick={() => setLanguage(option.value)}
            >
              {option.label}
              {active && <span className={styles.Dot} />}
            </button>
          );
        })}
      </div>
    </SettingsSection>
  );
}
