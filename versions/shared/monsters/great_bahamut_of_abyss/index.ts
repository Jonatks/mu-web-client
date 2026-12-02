import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 836,
  Name: 'Great Bahamut of Abyss',
  // Season 19 (MonsterList 836): Data/Monster/Monster353.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 352, scale: 1 },
  maxHealth: 1930000,
});
