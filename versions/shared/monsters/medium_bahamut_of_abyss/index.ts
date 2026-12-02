import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 834,
  Name: 'Medium Bahamut of Abyss',
  // Season 19 (MonsterList 834): Data/Monster/Monster351.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 350, scale: 1 },
  maxHealth: 1515000,
});
