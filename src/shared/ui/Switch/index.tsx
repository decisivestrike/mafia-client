import { Switch as SwitchBase } from '@base-ui/react/switch';
import styles from './switch.module.css';
import { cn } from '@/infrastructure/lib/utils';

export namespace Switch {
  export function Root({ className, ...props }: SwitchBase.Root.Props) {
    return (
      <SwitchBase.Root className={cn(styles.Root, className as string)} {...props} />
    );
  }

  export function Thumb({ className, ...props }: SwitchBase.Thumb.Props) {
    return (
      <SwitchBase.Thumb
        className={cn(styles.Thumb, className as string)}
        {...props}
      />
    );
  }
}
