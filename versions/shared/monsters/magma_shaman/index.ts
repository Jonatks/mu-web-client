import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 913,
  Name: 'Magma Shaman',
  // Season 19 (MonsterList 913): Data/Monster/Monster420.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 419, scale: 1 },
  maxHealth: 6040100,
});
