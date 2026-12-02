import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 736,
  Name: 'Ferea Knight',
  // Season 19 (MonsterList 736): Data/Monster/Monster286.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 285, scale: 1 },
  maxHealth: 135000,
});
