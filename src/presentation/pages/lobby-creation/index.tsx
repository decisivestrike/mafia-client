import { LobbyCreationForm, ReturnButton } from '@/features/lobby-creation';
import { BoundedPage } from '@/presentation/ui/BoundedPage';
import { Heading } from '@/presentation/ui/Heading';

export function LobbyCreationPage() {
  return (
    <BoundedPage maxWidth="42rem">
      <ReturnButton />
      <Heading>Новая операция</Heading>
      <LobbyCreationForm />
    </BoundedPage>
  );
}
