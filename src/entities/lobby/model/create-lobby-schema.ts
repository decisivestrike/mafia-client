import * as z from 'zod';
import { maxPlayers, minPlayers } from './lobby-settings';

export type CreateLobbySchema = z.infer<typeof createLobbySchema>;

export const createLobbySchema = z.object({
  maxPlayers: z.coerce
    .number()
    .min(minPlayers, `Минимум ${minPlayers} игроков`)
    .max(maxPlayers, `Максимум ${maxPlayers} игроков`),
});
