import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 869,
  Name: 'Temple Gargoyle',
  // Season 19 (MonsterList 869): Data/Monster/Monster375.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 374, scale: 1 },
  maxHealth: 3027000,
});
