import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 942,
  Name: 'Storm Guard',
  // Season 19 (MonsterList 942): Data/Monster/Monster432.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 431, scale: 1 },
  maxHealth: 6997300,
});
