import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 738,
  Name: 'Ferea Fighter',
  // Season 19 (MonsterList 738): Data/Monster/Monster288.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 287, scale: 1 },
  maxHealth: 160000,
});
