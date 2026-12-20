import styles from './role-toggle.module.css';
import { cn } from '@/presentation/lib/cn';
import { Switch } from '@/presentation/ui/Switch';

import type { LucideIcon } from 'lucide-react';

interface Props {
  icon: LucideIcon;
  title: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  onCheckedChange: (checked: boolean) => void;
}

export function RoleToggle({
  icon: Icon,
  title,
  description,
  checked,
  disabled,
  onCheckedChange,
}: Props) {
  return (
    <div className={cn(styles.Root, disabled ? styles.Disabled : undefined)}>
      <div className={styles.Info}>
        <Icon className={styles.Icon} strokeWidth={1.5} />
        <div className={styles.Text}>
          <p className={styles.Title}>{title}</p>
          <p className={styles.Description}>{description}</p>
        </div>
      </div>

      <Switch.Root
        checked={checked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
        aria-label={title}
      >
        <Switch.Thumb />
      </Switch.Root>
    </div>
  );
}
