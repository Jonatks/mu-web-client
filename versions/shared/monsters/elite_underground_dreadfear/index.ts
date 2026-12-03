import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 910,
  Name: '(Elite) Underground Dreadfear',
  // Season 19 (MonsterList 910): Data/Monster/Monster409.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 408, scale: 1 },
  maxHealth: 4425000,
});
