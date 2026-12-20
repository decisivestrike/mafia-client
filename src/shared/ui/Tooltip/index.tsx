import { Tooltip as TooltipBase } from '@base-ui/react/tooltip';
import { type ReactElement, type ReactNode } from 'react';
import styles from './tooltip.module.css';
import { cn } from '@/infrastructure/lib/utils';

type Side = 'top' | 'right' | 'bottom' | 'left';

interface Props {
  content: ReactNode;
  children: ReactElement;
  side?: Side;
  delay?: number;
  className?: string;
}

export function Tooltip({
  content,
  children,
  side = 'top',
  delay = 200,
  className,
}: Props) {
  return (
    <TooltipBase.Root>
      <TooltipBase.Trigger render={children} delay={delay} />
      <TooltipBase.Portal>
        <TooltipBase.Positioner
          side={side}
          sideOffset={8}
          className={styles.Positioner}
        >
          <TooltipBase.Popup className={cn(styles.Popup, className)}>
            {content}
          </TooltipBase.Popup>
        </TooltipBase.Positioner>
      </TooltipBase.Portal>
    </TooltipBase.Root>
  );
}
