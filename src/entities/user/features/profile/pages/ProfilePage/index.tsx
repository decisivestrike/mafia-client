import { ProfileCard } from '@/entities/user/features/profile/components/ProfileCard';
import { BoundedPage } from '@/shared/components/BoundedPage';
import { Heading } from '@/shared/components/Heading';

export function ProfilePage() {
  return (
    <BoundedPage maxWidth="64rem">
      <Heading>Досье</Heading>
      <ProfileCard />
    </BoundedPage>
  );
}
