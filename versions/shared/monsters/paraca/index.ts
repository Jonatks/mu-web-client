import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 743,
  Name: 'Paraca',
  // Season 19 (MonsterList 743): Data/Monster/Monster299.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 298, scale: 1 },
  maxHealth: 240000,
});
