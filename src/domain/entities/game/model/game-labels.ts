import type { GameStage, Role, Team } from './game';

export const ROLE_LABELS: Record<Role, string> = {
  Citizen: 'Мирный житель',
  MafiaMember: 'Мафия',
  Sheriff: 'Шериф',
  Doctor: 'Доктор',
  MafiaDon: 'Дон мафии',
  Prostitute: 'Проститутка',
  Maniac: 'Маньяк',
  DeputySheriff: 'Заместитель шерифа',
  Shapeshifter: 'Оборотень',
};

export const STAGE_LABELS: Record<GameStage, string> = {
  DayIntro: 'Утро',
  DayTalk: 'День · обсуждение',
  DayVote: 'День · голосование',
  Night: 'Ночь',
};

export const TEAM_LABELS: Record<Team, string> = {
  None: '—',
  CitizenTeam: 'Мирные жители',
  MafiaTeam: 'Мафия',
  Neutral: 'Нейтралы',
};
