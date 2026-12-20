'use client';

import { Monitor, Moon, Sun, type LucideIcon } from 'lucide-react';
import { useTheme } from 'next-themes';
import styles from './theme-selector.module.css';
import { useIsHydrated } from '@/infrastructure/lib/hooks/useIsHydrated';
import { cn } from '@/infrastructure/lib/utils';

import type { Theme } from '../model/theme';

interface ThemeOption {
  value: Theme;
  label: string;
  hint: string;
  icon: LucideIcon;
  swatch: string;
}

const themeOptions: ThemeOption[] = [
  {
    value: 'dark',
    label: 'Тёмная',
    hint: 'Нуар',
    icon: Moon,
    swatch: styles.SwatchDark,
  },
  {
    value: 'light',
    label: 'Светлая',
    hint: 'Дневное досье',
    icon: Sun,
    swatch: styles.SwatchLight,
  },
  {
    value: 'system',
    label: 'Системная',
    hint: 'По системе',
    icon: Monitor,
    swatch: styles.SwatchSystem,
  },
];

export function ThemeSelector() {
  const isHydrated = useIsHydrated();
  const { theme, setTheme } = useTheme();

  return (
    <div className={styles.Grid} role="group" aria-label="Тема интерфейса">
      {themeOptions.map(({ value, label, hint, icon: Icon, swatch }) => {
        const active = isHydrated && theme === value;

        return (
          <button
            key={value}
            className={cn(styles.Option, active ? styles.OptionActive : undefined)}
            type="button"
            aria-pressed={active}
            onClick={() => setTheme(value)}
          >
            <span className={cn(styles.Swatch, swatch)}>
              <Icon className={styles.SwatchIcon} strokeWidth={1.5} />
            </span>
            <span className={styles.Text}>
              <span className={styles.Label}>{label}</span>
              <span className={styles.Hint}>{hint}</span>
            </span>
            {active && <span className={styles.Dot} />}
          </button>
        );
      })}
    </div>
  );
}
