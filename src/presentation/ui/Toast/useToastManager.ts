'use client';

import { Toast } from '@base-ui/react/toast';

export function useToastManager<Data extends object = any>() {
  return Toast.useToastManager<Data>();
}
