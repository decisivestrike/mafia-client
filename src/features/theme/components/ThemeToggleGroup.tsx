'use client';

import { useTheme } from 'next-themes';
import { useCallback, useMemo } from 'react';
import styles from './theme-toggle-group.module.css';
import { Toggle } from '@/shared/components/Toggle';
import { ToggleGroup } from '@/shared/components/ToggleGroup';
import { useIsHydrated } from '@/shared/lib/hooks/useIsHydrated';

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
