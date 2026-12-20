'use client';

import { useTheme } from 'next-themes';
import { useCallback, useMemo } from 'react';
import styles from './theme-toggle-group.module.css';
import { useIsHydrated } from '@/presentation/lib/hooks/useIsHydrated';
import { Toggle } from '@/presentation/ui/Toggle';
import { ToggleGroup } from '@/presentation/ui/ToggleGroup';

import type { Theme } from '../model/theme';

export function ThemeToggleGroup({ className }: { className?: string }) {
  const isHydrated = useIsHydrated();
  const { theme, setTheme } = useTheme();

  const themeValue = useMemo<Theme[]>(
    () => (isHydrated ? [theme as Theme] : []),
    [theme, isHydrated],
  );

  const onThemeChange = useCallback(
    function (groupValue: Theme[]) {
      const theme: Theme | undefined = groupValue[0];

      if (theme !== undefined) {
        setTheme(theme);
      }
    },
    [setTheme],
  );

  return (
    <ToggleGroup<Theme>
      className={className}
      aria-label="Theme"
      value={themeValue}
      onValueChange={onThemeChange}
    >
      <Toggle<Theme> aria-label="Align left" value="dark" className={styles.Option}>
        Темная
      </Toggle>
      <Toggle<Theme>
        aria-label="Align center"
        value="light"
        className={styles.Option}
      >
        Светлая
      </Toggle>
      <Toggle<Theme>
        aria-label="Align right"
        value="system"
        className={styles.Option}
      >
        Системная
      </Toggle>
    </ToggleGroup>
  );
}
