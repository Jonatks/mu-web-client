import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 872,
  Name: '(Elite) Temple Gargoyle',
  // Season 19 (MonsterList 872): Data/Monster/Monster375.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 374, scale: 1 },
  maxHealth: 3227000,
});
