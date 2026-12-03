import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 907,
  Name: 'Underground Dreadfear',
  // Season 19 (MonsterList 907): Data/Monster/Monster406.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 405, scale: 1 },
  maxHealth: 4175000,
});
