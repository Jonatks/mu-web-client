import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 839,
  Name: '(Elite) Great Bahamut of Abyss',
  // Season 19 (MonsterList 839): Data/Monster/Monster353.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 352, scale: 1 },
  maxHealth: 800000,
});
