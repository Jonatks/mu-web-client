import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 965,
  Name: 'Devil Sorcerer',
  // Season 19 (MonsterList 965): Data/Monster/Monster305.bmd, ops/s19/monster_models.tsv (medium).
  model: { type: 304, scale: 1 },
  maxHealth: 7962927,
});
