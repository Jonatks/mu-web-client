import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 850,
  Name: '(Elite) Scorched Wizard',
  // Season 19 (MonsterList 850): Data/Monster/Monster357.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 356, scale: 1 },
  maxHealth: 3048000,
});
