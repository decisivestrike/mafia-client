'use client';

import { Toast as ToastBase } from '@base-ui/react/toast';
import styles from './toast.module.css';
import { cn } from '@/infrastructure/lib/utils';

export namespace Toast {
  export type ToastObject<Data extends object = any> =
    ToastBase.Root.ToastObject<Data>;

  export function Provider(props: ToastBase.Provider.Props) {
    return <ToastBase.Provider {...props} />;
  }

  export function Portal(props: ToastBase.Portal.Props) {
    return <ToastBase.Portal {...props} />;
  }

  export function Viewport(props: ToastBase.Viewport.Props) {
    return <ToastBase.Viewport {...props} />;
  }

  export function Root({ className, ...props }: ToastBase.Root.Props) {
    return (
      <ToastBase.Root className={cn(styles.Root, className as string)} {...props} />
    );
  }

  export function Content({ className, ...props }: ToastBase.Content.Props) {
    return (
      <ToastBase.Content
        className={cn(styles.Content, className as string)}
        {...props}
      />
    );
  }

  export function Title({ className, ...props }: ToastBase.Title.Props) {
    return (
      <ToastBase.Title
        className={cn(styles.Title, className as string)}
        {...props}
      />
    );
  }

  export function Description({ className, ...props }: ToastBase.Description.Props) {
    return (
      <ToastBase.Description
        className={cn(styles.Description, className as string)}
        {...props}
      />
    );
  }

  export function Close(props: ToastBase.Close.Props) {
    return <ToastBase.Close {...props} />;
  }
}
