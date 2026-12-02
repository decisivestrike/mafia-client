'use client';

import { useToastManager } from '@/shared/components/Toast/useToastManager';

export function useToast() {
  return useToastManager();
}
