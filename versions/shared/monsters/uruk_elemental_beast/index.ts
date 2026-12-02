import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 671,
  Name: 'Uruk Elemental Beast',
  // Season 19 (MonsterList 671): Data/Monster/Monster261.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 260, scale: 1 },
  maxHealth: 75000,
});
