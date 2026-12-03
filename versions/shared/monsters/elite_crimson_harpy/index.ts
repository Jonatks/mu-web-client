import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 900,
  Name: '(Elite) Crimson Harpy',
  // Season 19 (MonsterList 900): Data/Monster/Monster399.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 398, scale: 1 },
  maxHealth: 5218965,
});
