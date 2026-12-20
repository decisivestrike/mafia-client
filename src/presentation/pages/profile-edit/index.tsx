import { ProfileEditCard } from '@/features/user-profile';
import { BoundedPage } from '@/presentation/ui/BoundedPage';
import { Heading } from '@/presentation/ui/Heading';

export function ProfileEditPage() {
  return (
    <BoundedPage maxWidth="48rem">
      <Heading>Редактирование</Heading>
      <ProfileEditCard />
    </BoundedPage>
  );
}
