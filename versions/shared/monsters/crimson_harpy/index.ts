import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 897,
  Name: 'Crimson Harpy',
  // Season 19 (MonsterList 897): Data/Monster/Monster396.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 395, scale: 1 },
  maxHealth: 5050125,
});
