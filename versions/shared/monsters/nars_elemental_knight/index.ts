import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 715,
  Name: 'Nars Elemental Knight',
  // Season 19 (MonsterList 715): Data/Monster/Monster276.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 275, scale: 1 },
  maxHealth: 92000,
});
