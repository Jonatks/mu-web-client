import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 894,
  Name: 'Old Crimson Harpy',
  // Season 19 (MonsterList 894): Data/Monster/Monster393.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 392, scale: 1 },
  maxHealth: 220000,
});
