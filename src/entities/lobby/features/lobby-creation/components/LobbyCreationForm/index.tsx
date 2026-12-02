'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { SectionLabel } from '../SectionLabel';
import styles from './lobby-creation-form.module.css';
import { lobbyCreationOptions } from '@/entities/lobby/api/create-lobby';
import { getLobbiesOptions } from '@/entities/lobby/api/get-lobbies';
import {
  createLobbySchema,
  maxPlayers,
  minPlayers,
} from '@/entities/lobby/model/create-lobby-schema';
import { useEnterRoom } from '@/features/room-eventloop';
import { useToast } from '@/features/toast';
import { Button } from '@/shared/components/Button';
import { Card } from '@/shared/components/Card';
import { Field } from '@/shared/components/Field';
import { Form } from '@/shared/components/Form';
import { useFormErrors } from '@/shared/lib/forms/useFormErrors';

export function LobbyCreationForm() {
  const { formErrors, validateForm } = useFormErrors(createLobbySchema);
  const toastManager = useToast();
  const queryClient = useQueryClient();
  const enterLobby = useEnterRoom('lobby');

  const { mutate: createLobby } = useMutation({
    ...lobbyCreationOptions,
    onSuccess: lobby => {
      void queryClient.invalidateQueries({
        queryKey: getLobbiesOptions.queryKey,
      });

      enterLobby(lobby.id);
    },
    onError: error => {
      toastManager.add({
        title: 'Ошибка',
        description: error.message,
      });
    },
  });

  const onSubmit = useCallback(
    async (formValues: Form.Values) => {
      const data = validateForm(formValues);

      if (data !== null) {
        createLobby(data.maxPlayers);
      }
    },
    [createLobby, validateForm],
  );

  return (
    <Form errors={formErrors} onFormSubmit={onSubmit} className={styles.Form}>
      <LobbyNameFormSection />
      <LobbySettingsFormSection />
      <Button type="submit">Создать операцию</Button>
    </Form>
  );
}

function LobbyNameFormSection() {
  return (
    <Card className={styles.Card}>
      <SectionLabel>Название операции</SectionLabel>
    </Card>
  );
}

function LobbySettingsFormSection() {
  return (
    <Card className={styles.Card}>
      <SectionLabel>Настройки игры</SectionLabel>
      <Field.Root name="maxPlayers">
        <Field.Label>Максимум игроков</Field.Label>
        <Field.Control
          type="number"
          min={minPlayers}
          max={maxPlayers}
          defaultValue={10}
        />
        <Field.Error />
      </Field.Root>
    </Card>
  );
}
