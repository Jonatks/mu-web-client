import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 896,
  Name: 'Crimson Minos',
  // Season 19 (MonsterList 896): Data/Monster/Monster395.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 394, scale: 1 },
  maxHealth: 4967715,
});
