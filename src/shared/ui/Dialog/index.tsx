import { Dialog as DialogBase } from '@base-ui/react/dialog';
import styles from './dialog.module.css';
import { cn } from '@/infrastructure/lib/utils';

export namespace Dialog {
  export function Root(props: DialogBase.Root.Props) {
    return <DialogBase.Root {...props} />;
  }

  export function Portal(props: DialogBase.Portal.Props) {
    return <DialogBase.Portal {...props} />;
  }

  export function Backdrop({ className, ...props }: DialogBase.Backdrop.Props) {
    return (
      <DialogBase.Backdrop
        className={cn(styles.Backdrop, className as string)}
        {...props}
      />
    );
  }

  export function Viewport({ className, ...props }: DialogBase.Viewport.Props) {
    return (
      <DialogBase.Viewport
        className={cn(styles.Viewport, className as string)}
        {...props}
      />
    );
  }

  export function Popup({ className, ...props }: DialogBase.Popup.Props) {
    return (
      <DialogBase.Popup
        className={cn(styles.Popup, className as string)}
        {...props}
      />
    );
  }

  export function Title({ className, ...props }: DialogBase.Title.Props) {
    return (
      <DialogBase.Title
        className={cn(styles.Title, className as string)}
        {...props}
      />
    );
  }

  export function Description({
    className,
    ...props
  }: DialogBase.Description.Props) {
    return (
      <DialogBase.Description
        className={cn(styles.Description, className as string)}
        {...props}
      />
    );
  }

  export function Close(props: DialogBase.Close.Props) {
    return <DialogBase.Close {...props} />;
  }
}
