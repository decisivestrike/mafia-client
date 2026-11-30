import styles from './profile-section.module.css';
import { Card } from '@/shared/components/Card';

import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

interface Props {
  title: string;
  icon: LucideIcon;
  children: ReactNode;
}

export function ProfileSection({ title, icon: Icon, children }: Props) {
  return (
    <Card className={styles.Root}>
      <div className={styles.Header}>
        <Icon className={styles.Icon} strokeWidth={1.5} />
        <h2 className={styles.Title}>{title}</h2>
      </div>
      {children}
    </Card>
  );
}
