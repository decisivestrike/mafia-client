'use client';

import { useToastManager } from '@/presentation/ui/Toast/useToastManager';

export function useToast() {
  return useToastManager();
}
