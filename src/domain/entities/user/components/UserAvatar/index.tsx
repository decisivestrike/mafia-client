'use client';

import { useQuery } from '@tanstack/react-query';
import { cva, type VariantProps } from 'class-variance-authority';
import { HatGlasses } from 'lucide-react';
import styles from './user-avatar.module.css';
import { avatarOptions } from '@/domain/entities/user/api/get-avatar';
import { useObjectUrl } from '@/infrastructure/lib/hooks/useObjectUrl';
import { cn } from '@/infrastructure/lib/utils';
import { Avatar } from '@/shared/ui/Avatar';

const userAvatarVariants = cva(styles.Root, {
  variants: {
    size: {
      small: styles.Small,
      medium: styles.Medium,
      large: styles.Large,
    },
  },
  defaultVariants: {
    size: 'medium',
  },
});

const fallbackIconSize = {
  small: 16,
  medium: 64,
  large: 72,
} as const;

export type UserAvatarProps = {
  className?: string;
  /** Готовый URL аватара. Без него загружается аватар текущего пользователя */
  src?: string;
} & VariantProps<typeof userAvatarVariants>;

export function UserAvatar({ size = 'medium', className, src }: UserAvatarProps) {
  const { data: avatar } = useQuery({
    ...avatarOptions,
    enabled: src === undefined,
  });
  const currentAvatarUrl = useObjectUrl(avatar);

  return (
    <Avatar.Root className={cn(userAvatarVariants({ size }), className)}>
      <Avatar.Image src={src ?? currentAvatarUrl} alt="Аватар" />
      <Avatar.Fallback>
        <HatGlasses size={fallbackIconSize[size ?? 'medium']} color="lightgray" />
      </Avatar.Fallback>
    </Avatar.Root>
  );
}
