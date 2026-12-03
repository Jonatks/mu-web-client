import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 849,
  Name: '(Elite) Scorched Assassins',
  // Season 19 (MonsterList 849): Data/Monster/Monster356.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 355, scale: 1 },
  maxHealth: 2848000,
});
