'use client';

import { useToast } from '../hooks/useToast';
import styles from './toast-list.module.css';
import { Button } from '@/shared/components/Button';
import { Toast } from '@/shared/components/Toast';

const toastButton = <Button />;

export function ToastList() {
  const { toasts } = useToast();

  return toasts.map(toast => <ToastItem key={toast.id} toast={toast} />);
}

export function ToastItem({ toast }: { toast: Toast.ToastObject }) {
  let pulseClassName: string | undefined;

  if (toast.updateKey) {
    pulseClassName = toast.updateKey % 2 === 0 ? styles.PulseEven : styles.PulseOdd;
  }

  return (
    <Toast.Root key={toast.id} toast={toast} className={pulseClassName}>
      <Toast.Content>
        <div className={styles.Text}>
          <Toast.Title />
          <Toast.Description />
        </div>
        <Toast.Close render={toastButton}>Закрыть</Toast.Close>
      </Toast.Content>
    </Toast.Root>
  );
}
