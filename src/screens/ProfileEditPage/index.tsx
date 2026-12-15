import { ProfileEditCard } from '@/entities/user/features/profile';
import { BoundedPage } from '@/shared/ui/BoundedPage';
import { Heading } from '@/shared/ui/Heading';

export function ProfileEditPage() {
  return (
    <BoundedPage maxWidth="48rem">
      <Heading>Редактирование</Heading>
      <ProfileEditCard />
    </BoundedPage>
  );
}
