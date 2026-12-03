import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 892,
  Name: 'Old Crimson Lycan',
  // Season 19 (MonsterList 892): Data/Monster/Monster391.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 390, scale: 1 },
  maxHealth: 200000,
});
