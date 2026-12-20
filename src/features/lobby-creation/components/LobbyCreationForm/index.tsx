'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Axe, Heart, Shield, Skull } from 'lucide-react';
import { useCallback, useState } from 'react';
import { SectionLabel } from '../SectionLabel';
import styles from './lobby-creation-form.module.css';
import { PlayerCountControl } from './PlayerCountControl';
import { RoleToggle } from './RoleToggle';
import { lobbyCreationOptions } from '@/domain/entities/lobby/api/create-lobby';
import { getLobbiesOptions } from '@/domain/entities/lobby/api/get-lobbies';
import { createLobbySchema } from '@/domain/entities/lobby/model/create-lobby-schema';
import {
  defaultMaxPlayers,
  getMafiaCount,
} from '@/domain/entities/lobby/model/lobby-settings';
import { useEnterRoom } from '@/features/room-eventloop';
import { useToast } from '@/features/toast';
import { useFormErrors } from '@/presentation/lib/forms/useFormErrors';
import { Button } from '@/presentation/ui/Button';
import { Card } from '@/presentation/ui/Card';
import { Field } from '@/presentation/ui/Field';
import { Form } from '@/presentation/ui/Form';
import { Separator } from '@/presentation/ui/Separator';

const roleDefinitions = [
  {
    key: 'sheriff',
    title: 'Шериф',
    description: 'Может проверять игроков ночью',
    icon: Shield,
  },
  {
    key: 'doctor',
    title: 'Доктор',
    description: 'Может спасать игрока каждую ночь',
    icon: Heart,
  },
  {
    key: 'maniac',
    title: 'Маньяк',
    description: 'Независимая роль, убивает ночью',
    icon: Axe,
  },
] as const;

type RoleKey = (typeof roleDefinitions)[number]['key'];

const initialRoles: Record<RoleKey, boolean> = {
  sheriff: true,
  doctor: true,
  maniac: false,
};

export function LobbyCreationForm() {
  const { formErrors, validateForm } = useFormErrors(createLobbySchema);
  const toastManager = useToast();
  const queryClient = useQueryClient();
  const enterLobby = useEnterRoom('lobby');

  const [maxPlayers, setMaxPlayers] = useState(defaultMaxPlayers);
  const [roles, setRoles] = useState(initialRoles);

  const mafiaCount = getMafiaCount(maxPlayers);

  const { mutate: createLobby, isPending } = useMutation({
    ...lobbyCreationOptions,
    onSuccess: lobby => {
      void queryClient.invalidateQueries({
        queryKey: getLobbiesOptions.queryKey,
      });

      enterLobby(lobby.id);
    },
    onError: error => {
      toastManager.add({
        id: 'cant-create-lobby',
        timeout: 4000,
        title: 'Ошибка',
        description: error.message,
      });
    },
  });

  const onRoleChange = useCallback((key: RoleKey, checked: boolean) => {
    setRoles(current => ({ ...current, [key]: checked }));
  }, []);

  const onSubmit = useCallback(
    (formValues: Form.Values) => {
      const data = validateForm(formValues);

      if (data !== null) {
        createLobby({ maxPlayers: data.maxPlayers });
      }
    },
    [createLobby, validateForm],
  );

  return (
    <Form errors={formErrors} onFormSubmit={onSubmit} className={styles.Form}>
      <Card className={styles.Card}>
        <SectionLabel>Настройки игры</SectionLabel>
        <Field.Root name="name" className={styles.Field}>
          <div className={styles.FieldHeader}>
            <Field.Label className={styles.FieldLabel}>
              Название операции
            </Field.Label>
            <span className={styles.Badge}>скоро</span>
          </div>
          <Field.Control
            type="text"
            placeholder="Название появится позже"
            disabled
          />
        </Field.Root>
        <PlayerCountControl value={maxPlayers} onValueChange={setMaxPlayers} />
      </Card>

      <Card className={styles.Card}>
        <div className={styles.SectionHeader}>
          <SectionLabel>Состав ролей</SectionLabel>
          <span className={styles.Badge}>скоро</span>
        </div>

        <div className={styles.SettingRow}>
          <div className={styles.SettingInfo}>
            <Skull className={styles.SettingIcon} strokeWidth={1.5} />
            <div className={styles.SettingText}>
              <p className={styles.SettingTitle}>Мафия</p>
              <p className={styles.SettingDescription}>
                Рассчитывается автоматически
              </p>
            </div>
          </div>
          <span className={styles.SettingValue}>{mafiaCount}</span>
        </div>

        <Separator />

        <div className={styles.Roles}>
          {roleDefinitions.map(role => (
            <RoleToggle
              key={role.key}
              icon={role.icon}
              title={role.title}
              description={role.description}
              checked={roles[role.key]}
              disabled
              onCheckedChange={checked => onRoleChange(role.key, checked)}
            />
          ))}
        </div>
      </Card>

      <Button type="submit" size="medium" disabled={isPending}>
        {isPending ? (
          <>
            <span className={styles.Loader} />
            Создание операции...
          </>
        ) : (
          'Создать операцию'
        )}
      </Button>
    </Form>
  );
}
