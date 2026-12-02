import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 672,
  Name: 'Uruk Elemental Knight',
  // Season 19 (MonsterList 672): Data/Monster/Monster262.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 261, scale: 1 },
  maxHealth: 80000,
});
