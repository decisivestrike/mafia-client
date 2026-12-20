import styles from './bounded-page.module.css';
import { cn } from '@/infrastructure/lib/utils';

import type { CSSProperties, ReactNode } from 'react';

type E = 'px' | 'rem' | 'em' | '%';
type Size = `${string}${E}`;

type BoundedPageProps = {
  maxWidth?: Size;
  className?: string;
  children?: ReactNode;
};

export function BoundedPage({ className, maxWidth, children }: BoundedPageProps) {
  const vars = {
    '--page-max-width': maxWidth,
  } as CSSProperties;

  return (
    <div className={cn(styles.Page, className)} style={vars}>
      {children}
    </div>
  );
}
