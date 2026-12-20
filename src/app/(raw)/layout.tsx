import { ToastProvider } from '@/features/toast';

import type { ReactNode } from 'react';

export default function RawLayout({ children }: { children: ReactNode }) {
  return <ToastProvider>{children}</ToastProvider>;
}
