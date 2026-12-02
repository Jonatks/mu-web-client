import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 745,
  Name: 'Bass',
  // Season 19 (MonsterList 745): Data/Monster/Monster301.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 300, scale: 1 },
  maxHealth: 120000,
});
