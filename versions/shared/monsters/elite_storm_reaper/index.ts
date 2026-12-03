import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 946,
  Name: '(Elite) Storm Reaper',
  // Season 19 (MonsterList 946): Data/Monster/Monster436.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 435, scale: 1 },
  maxHealth: 7300125,
});
