'use client';

import { useToastManager } from '@/shared/ui/Toast/useToastManager';

export function useToast() {
  return useToastManager();
}
