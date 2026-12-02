import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 714,
  Name: 'Nars Elemental Beast',
  // Season 19 (MonsterList 714): Data/Monster/Monster275.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 274, scale: 1 },
  maxHealth: 90000,
});
