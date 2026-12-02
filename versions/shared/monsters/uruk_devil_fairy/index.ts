import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 670,
  Name: 'Uruk Devil Fairy',
  // Season 19 (MonsterList 670): Data/Monster/Monster260.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 259, scale: 1 },
  maxHealth: 68000,
});
