import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 893,
  Name: 'Old Crimson Minos',
  // Season 19 (MonsterList 893): Data/Monster/Monster392.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 391, scale: 1 },
  maxHealth: 260000,
});
