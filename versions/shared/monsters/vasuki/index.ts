import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 744,
  Name: 'Vasuki',
  // Season 19 (MonsterList 744): Data/Monster/Monster300.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 299, scale: 1 },
  maxHealth: 125000,
});
