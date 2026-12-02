import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 832,
  Name: 'Bahamut of Abyss',
  // Season 19 (MonsterList 832): Data/Monster/Monster349.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 348, scale: 1 },
  maxHealth: 1515000,
});
