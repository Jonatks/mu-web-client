import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 960,
  Name: '(Elite) Twisted Condra',
  // Season 19 (MonsterList 960): Data/Monster/Monster446.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 445, scale: 1 },
  maxHealth: 7773616,
});
