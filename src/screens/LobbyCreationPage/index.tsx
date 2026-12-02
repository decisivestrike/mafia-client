import {
  LobbyCreationForm,
  ReturnButton,
} from '@/entities/lobby/features/lobby-creation';
import { BoundedPage } from '@/shared/components/BoundedPage';
import { Heading } from '@/shared/components/Heading';

export function LobbyCreationPage() {
  return (
    <BoundedPage maxWidth="42rem">
      <ReturnButton />
      <Heading>Новая операция</Heading>
      <LobbyCreationForm />
    </BoundedPage>
  );
}
