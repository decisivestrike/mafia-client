'use client';

import { usePathname, useRouter } from 'next/navigation';
import { isActiveItem, navItems } from '../shared';
import styles from './desktop-navbar.module.css';
import { cn } from '@/presentation/lib/cn';
import { Tooltip } from '@/presentation/ui/Tooltip';

export function DesktopNavbar() {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <header className={styles.Header}>
      <nav className={styles.Nav}>
        {navItems.map(item => {
          const Icon = item.icon;
          const active = isActiveItem(pathname, item.path);

          return (
            <Tooltip key={item.path} content={item.label} side="right">
              <button
                className={cn(
                  styles.NavButton,
                  active ? styles.NavButtonActive : undefined,
                )}
                type="button"
                aria-label={item.label}
                aria-current={active ? 'page' : undefined}
                onClick={() => router.push(item.path)}
              >
                <Icon className={styles.NavIcon} strokeWidth={1.5} />
              </button>
            </Tooltip>
          );
        })}
      </nav>
    </header>
  );
}
