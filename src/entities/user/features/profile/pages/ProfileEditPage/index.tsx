import { ProfileEditCard } from '../../components/ProfileEditCard';
import { BoundedPage } from '@/shared/components/BoundedPage';
import { Heading } from '@/shared/components/Heading';

export function ProfileEditPage() {
  return (
    <BoundedPage maxWidth="48rem">
      <Heading>Редактирование</Heading>
      <ProfileEditCard />
    </BoundedPage>
  );
}
