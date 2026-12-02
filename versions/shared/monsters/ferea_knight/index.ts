import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 730,
  Name: 'Ferea Knight',
  // Season 19 (MonsterList 730): Data/Monster/Monster286.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 285, scale: 1 },
  maxHealth: 105000,
});
