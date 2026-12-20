import { Center } from '@/presentation/ui/Center';

import type { ReactNode } from 'react';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return <Center>{children}</Center>;
}
