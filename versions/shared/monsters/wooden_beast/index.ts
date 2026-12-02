import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 787,
  Name: 'Wooden Beast',
  // Season 19 (MonsterList 787): Data/Monster/Monster325.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 324, scale: 1 },
  maxHealth: 1130000,
});
